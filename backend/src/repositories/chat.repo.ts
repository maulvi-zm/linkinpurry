import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Custom JSON serializer to handle BigInt
export const customJSONStringify = (obj: any): string => {
    return JSON.stringify(obj, (_key, value) =>
        typeof value === 'bigint' ? value.toString() : value
    );
};

export async function getMessageHistory(userId: bigint) {
    const messages = await prisma.messages.findMany({
        where: {
            OR: [
                { senderId: userId },
                { receiverId: userId },
            ],
        },
        orderBy: {
            createdAt: 'asc',
        },
    });

    return messages.map(message => ({
        user: message.senderId === userId ? 'You' : message.receiverId.toString(),
        content: message.content,
        timestamp: message.createdAt.toISOString(),
    }));
}