import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Custom JSON serializer to handle BigInt
export const customJSONStringify = (obj: any): string => {
    return JSON.stringify(obj, (_key, value) =>
        typeof value === 'bigint' ? value.toString() : value
    );
};

export async function getMessageHistory(userId: bigint) {
    const messages = await prisma.chat.findMany({
        where: {
            OR: [
                { from_id: userId },
                { to_id: userId },
            ],
        },
        orderBy: { timestamp: 'asc' },
    });

    return messages.map(message => ({
        user: message.from_id === userId ? 'You' : message.to_id.toString(),
        content: message.message,
        timestamp: message.timestamp.toISOString(),
    }));
}

export async function getChatList(userId: bigint) {
    const chats = await prisma.chat.findMany({
        where: {
            OR: [
                { from_id: userId },
                { to_id: userId },
            ],
        },
        orderBy: {
            timestamp: 'desc',
        },
        distinct: ['from_id', 'to_id'],
    });

    const chatList = await Promise.all(chats.map(async (chat) => {
        const otherUserId = chat.from_id === userId ? chat.to_id : chat.from_id;
        const otherUser = await prisma.users.findUnique({
            where: { id: otherUserId },
            select: { id: true, username: true },
        });

        return {
            userId: otherUser?.id.toString() || '',
            userName: otherUser?.username || 'Unknown User',
            lastMessage: chat.message,
            timestamp: chat.timestamp.getTime(),
        };
    }));

    return chatList;
}
