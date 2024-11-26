import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const isConnected = async (userId1: string | number | bigint, userId2: string | number | bigint) => {
    const connection = await prisma.connection.findFirst({
        where: {
            OR: [
                {
                    fromId: BigInt(userId1),
                    toId: BigInt(userId2)
                },
                {
                    fromId: BigInt(userId2),
                    toId: BigInt(userId1)
                }
            ]
        }
    });
    return !!connection;
};