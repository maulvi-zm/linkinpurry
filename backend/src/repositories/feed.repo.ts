import { PrismaClient } from '@prisma/client';
import { FeedRequest, EditFeed } from '../types/feed.type';

const prisma = new PrismaClient();

export const createFeed = async (userId: bigint, feedData: FeedRequest) => {
    return await prisma.feed.create({
        data: {
            content: feedData.content,
            userId: userId
        },
        include: {
            User: true
        }
    });
};

export const updateFeed = async (feedId: bigint, userId: bigint, feedData: EditFeed) => {
    return await prisma.feed.update({
        where: {
            id: feedId,
            userId: userId
        },
        data: {
            content: feedData.content
        },
        include: {
            User: true
        }
    });
};

export const getFeedById = async (feedId: bigint) => {
    return await prisma.feed.findUnique({
        where: { id: feedId },
        include: {
            User: true
        }
    });
};

export const deleteFeed = async (feedId: bigint, userId: bigint) => {
    return await prisma.feed.delete({
        where: {
            id: feedId,
            userId: userId
        }
    });
}

export const getFeedsWithCursorPagination = async (
    userId: bigint,
    cursor?: bigint,
    limit: number = 10
) => {
    const feeds = await prisma.feed.findMany({
        where: {
            OR: [
                { userId: userId }, // User's own posts
                { User: { ConnectionTo: { some: { fromId: userId } } } },// Connected users' posts
                { User: { ConnectionFrom: { some: { toId: userId } } } } // Connected users' posts
            ]
        },
        include: {
            User: true // Include user details
        },
        orderBy: {
            createdAt: 'desc'
        },
        take: limit + 1, // Fetch one extra to determine if there are more pages
        ...(cursor ? {
            cursor: { id: cursor },
        } : {})
    });

    let nextCursor: bigint | undefined = undefined;
    if (feeds.length > limit) {
        const nextItem = feeds.pop(); // Remove the extra item
        nextCursor = nextItem?.id;
    }

    return {
        feeds: feeds,
        nextCursor: nextCursor
    };
};
