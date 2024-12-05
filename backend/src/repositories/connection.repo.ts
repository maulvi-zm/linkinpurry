import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const isConnected = async (userId1: string | number | bigint, userId2: string | number | bigint) => {
    const connection = await prisma.connection.findFirst({
        where: {
            OR: [
                {
                    from_id: BigInt(userId1),
                    to_id: BigInt(userId2)
                },
                {
                    from_id: BigInt(userId2),
                    to_id: BigInt(userId1)
                }
            ]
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
                from_id,
                to_id,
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

        await prisma.connection_request.delete({
            where: {
                from_id_to_id: {
                    from_id,
                    to_id,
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
    // Implement logic to get recommendations
    // For example, you can fetch users who are not connected to the given user
    const connectedUserIds = await prisma.connection.findMany({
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

    const connectedIds = connectedUserIds.flatMap(conn => [conn.from_id, conn.to_id]);

    const recommendations = await prisma.users.findMany({
        where: {
            id: {
                notIn: connectedIds,
            },
        },
    });

    return recommendations;
}