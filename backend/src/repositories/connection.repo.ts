import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const isConnected = async (userId1: string | number | bigint, userId2: string | number | bigint) => {
    const connection = await prisma.connection.findFirst({
        where: {
            from_id: BigInt(userId2),
            to_id: BigInt(userId1)
        }
    });

    return !!connection;
};

export const getConnectionRequests = async (user_id: bigint) => {
    return await prisma.connection_request.findMany({
        where: { to_id: user_id },
        include: {
            from_user: true,
        },
        orderBy: {
            created_at: 'desc'
        }
    });
};

export const handleConnectionRequest = async (to_id: bigint, from_id: bigint, action: string) => {
    const connectionRequest = await prisma.connection_request.findUnique({
        where: {
            from_id_to_id: {
                to_id,
                from_id,
            },
        },
    });

    if (!connectionRequest) {
        return null;
    }

    if (action === 'accept') {
        await prisma.connection.create({
            data: {
                to_id,
                from_id,
                created_at: new Date(),
            },
        });
        await prisma.connection_request.delete({
            where: {
                from_id_to_id: {
                    to_id,
                    from_id,
                },
            },
        });
        return 'accepted';
    } else if (action === 'reject') {
        await prisma.connection_request.delete({
            where: {
                from_id_to_id: {
                    to_id,
                    from_id,
                },
            },
        });
        return 'rejected';
    }

    return null;
};

export const requestConnection = async (from_id: bigint, to_id: bigint) => {
    const existingRequestFromIdToId = await prisma.connection_request.findUnique({
        where: {
            from_id_to_id: {
                from_id,
                to_id,
            },
        },
    });

    const existingRequestToIdFromId = await prisma.connection_request.findUnique({
        where: {
            from_id_to_id: {
                to_id: from_id,
                from_id: to_id,
            },
        },
    });

    if (existingRequestFromIdToId) {
        return 'existing';
    }

    if (existingRequestToIdFromId) {
        await prisma.connection.create({
            data: {
                from_id,
                to_id,
                created_at: new Date(),
            },
        });

        await prisma.connection.create({
            data: {
                from_id: to_id,
                to_id: from_id,
                created_at: new Date(),
            },
        });

        await prisma.connection_request.delete({
            where: {
                from_id_to_id: {
                    from_id: to_id,
                    to_id: from_id,
                },
            },
        });

        return 'accepted';
    }

    await prisma.connection_request.create({
        data: {
            from_id,
            to_id,
            created_at: new Date(),
        },
    });

    return 'sent';
};

export const deleteConnection = async (from_id: bigint, to_id: bigint) => {
    const existingConnection = await prisma.connection.findUnique({
        where: {
            from_id_to_id: {
                from_id,
                to_id,
            },
        },
    });

    if (!existingConnection) {
        return 'not_found';
    }

    await prisma.connection.delete({
        where: {
            from_id_to_id: {
                from_id,
                to_id,
            },
        },
    });


    await prisma.connection.delete({
        where: {
            from_id_to_id: {
                from_id: to_id,
                to_id: from_id,
            },
        },
    });

    // Delete all messages between the two
    await prisma.chat.deleteMany({
        where: {
            OR: [
                {
                    from_id,
                    to_id,
                },
                {
                    from_id: to_id,
                    to_id: from_id,
                },
            ],
        },
    });

    return 'deleted';
};

export const getAllConnections = async (user_id: bigint) => {
    const connections = await prisma.connection.findMany({
        where: {
            OR: [
                { from_id: user_id },
                { to_id: user_id },
            ],
        },
    });

    const connectionIds = connections.map(conn =>
        conn.from_id === user_id ? conn.to_id : conn.from_id
    );

    return await prisma.users.findMany({
        where: {
            id: {
                in: connectionIds,
            },
        },
        include: {
            feed: true,
            connection_from: true,
            connection_to: true,
        },
    });
};

export async function getRecommendations(userId: bigint) {
    const directConnections = await prisma.connection.findMany({
        where: {
            OR: [
                { from_id: userId },
                { to_id: userId },
            ],
        },
        select: {
            from_id: true,
            to_id: true,
        },
    });

    const directConnectionIds = directConnections.flatMap(conn => [conn.from_id, conn.to_id]).filter(id => id !== userId);

    const secondDegreeConnections = await prisma.connection.findMany({
        where: {
            OR: [
                { from_id: { in: directConnectionIds } },
                { to_id: { in: directConnectionIds } },
            ],
            AND: {
                NOT: {
                    OR: [
                        { from_id: userId },
                        { to_id: userId },
                    ],
                },
            },
        },
        select: {
            from_id: true,
            to_id: true,
        },
    });

    const secondDegreeConnectionIds = secondDegreeConnections.flatMap(conn => [conn.from_id, conn.to_id])
        .filter(id => !directConnectionIds.includes(id) && id !== userId);

    const thirdDegreeConnections = await prisma.connection.findMany({
        where: {
            OR: [
                { from_id: { in: secondDegreeConnectionIds } },
                { to_id: { in: secondDegreeConnectionIds } },
            ],
            AND: {
                NOT: {
                    OR: [
                        { from_id: userId },
                        { to_id: userId },
                    ],
                },
            },
        },
        select: {
            from_id: true,
            to_id: true,
        },
    });

    const thirdDegreeConnectionIds = thirdDegreeConnections.flatMap(conn => [conn.from_id, conn.to_id])
        .filter(id => !directConnectionIds.includes(id) && !secondDegreeConnectionIds.includes(id) && id !== userId);

    const allRecommendationIds = Array.from(new Set([...secondDegreeConnectionIds, ...thirdDegreeConnectionIds]));

    const recommendations = await prisma.users.findMany({
        where: {
            id: {
                in: allRecommendationIds,
            },
        },
    });

    return recommendations;
}
