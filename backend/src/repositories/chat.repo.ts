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
        include: {
            participants: {
                where: { id: { not: userId } },
                select: { id: true, username: true },
            },
        },
        orderBy: {
            lastMessage: { timestamp: 'desc' }, 
        },
    });

    return chats.map(chat => ({
        userId: chat.participants[0]?.id.toString() || '',
        userName: chat.participants[0]?.username || 'Unknown User',
        lastMessage: chat.lastMessage?.message || 'No messages yet',
        timestamp: chat.lastMessage?.timestamp?.getTime() || Date.now(),
    }));
}
