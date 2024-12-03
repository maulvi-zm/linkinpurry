import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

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
    const connections = await prisma.connection.findMany({
        where: {
            OR: [
                { from_id: userId },
                { to_id: userId }
            ]
        }
    });

    const connectedUserIds = connections.map(conn =>
        conn.from_id === userId ? conn.to_id : conn.from_id
    );

    const latestChats = await prisma.chat.findMany({
        where: {
            OR: [
                { from_id: userId, to_id: { in: connectedUserIds } },
                { to_id: userId, from_id: { in: connectedUserIds } }
            ]
        },
        orderBy: { timestamp: 'desc' }
    });

    const latestChatMap = new Map(
        latestChats.map(chat => [
            chat.from_id === userId ? chat.to_id : chat.from_id,
            chat
        ])
    );

    const chatList = await Promise.all(
        [...new Set(connectedUserIds)].map(async (otherUserId) => {
            const latestChat = latestChatMap.get(otherUserId);

            const otherUser = await prisma.users.findUnique({
                where: { id: otherUserId },
                select: { id: true, full_name: true },
            });

            return {
                userId: otherUser?.id.toString() || '',
                userName: otherUser?.full_name || 'Unknown User',
                lastMessage: latestChat?.message || '',
                timestamp: latestChat?.timestamp || new Date(0)
            };
        })
    );

    return chatList.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
}
