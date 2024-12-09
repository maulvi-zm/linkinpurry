import { PrismaClient, users } from '@prisma/client';

const prisma = new PrismaClient();


// Custom JSON serializer to handle BigInt
export const customJSONStringify = (obj: any): string => {
    return JSON.stringify(obj, (_key, value) =>
        typeof value === 'bigint' ? value.toString() : value
    );
};

export async function getName(userId: bigint): Promise<string | null | undefined> {
    const user = await prisma.users.findUnique({
        where: { id: userId },
        select: { full_name: true }
    })

    return user?.full_name;
}

export async function getUserProfilePhotoPath(userId: bigint): Promise<string | null> {
    const user = await prisma.users.findUnique({
        where: { id: userId },
        select: { profile_photo_path: true }
    });
    return user ? user.profile_photo_path : null;
}

export async function updateUser(
    userId: bigint,
    name?: string,
    profilePhotoPath?: string,
    workHistory?: string,
    skills?: string
): Promise<users> {
    return await prisma.users.update({
        where: { id: userId },
        data: {
            ...(name && { full_name: name }),
            ...(profilePhotoPath && { profile_photo_path: profilePhotoPath }),
            ...(workHistory && { work_history: workHistory }),
            ...(skills && { skills: skills })
        }
    });
}

export async function getAllProfiles(
    searchQuery: string,
    requesterId: bigint | null,
    offset: number = 0,
    limit: number = 10
) {
    const users = await prisma.users.findMany({
        where: {
            OR: [
                {
                    username: {
                        contains: searchQuery,
                        mode: 'insensitive',
                    }
                },
                {
                    full_name: {
                        contains: searchQuery,
                        mode: 'insensitive',
                    }
                }
            ]
        },
        include: {
            connection_from: true,
            connection_to: true,
        },
        skip: offset,
        take: limit,
        orderBy: {
            id: 'asc'
        }
    });

    return users;
}

export async function getUserProfile(userId: bigint) {
    return await prisma.users.findUnique({
        where: { id: userId },
        include: {
            feed: {
                orderBy: {
                    created_at: 'asc',
                },
            },
            connection_from: true,
            connection_to: true,
        },
    });
}
