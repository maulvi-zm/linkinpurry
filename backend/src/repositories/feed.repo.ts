import { PrismaClient } from '@prisma/client';
import { FeedRequest, EditFeed } from '../types/feed.type';
import redisClient from '../utils/redis';

const prisma = new PrismaClient();

export const createFeed = async (user_id: bigint, feedData: FeedRequest) => {
    const createdFeed = await prisma.feed.create({
        data: {
            updated_at: new Date(),
            content: feedData.content,
            user_id
        },
        include: {
            user: true
        }
    });

    const cacheKey = `feeds:${user_id}:start:10`;
    await redisClient.del(cacheKey); // Invalidate cache for the user
    console.log(`Cache invalidated for key: ${cacheKey}`);

    return createdFeed;
};

export const updateFeed = async (id: bigint, user_id: bigint, feedData: EditFeed) => {
    const updatedFeed = await prisma.feed.update({
        where: {
            id,
            user_id
        },
        data: {
            content: feedData.content
        },
        include: {
            user: true
        }
    });

    const cacheKey = `feeds:${user_id}:start:10`;
    await redisClient.del(cacheKey); // Invalidate cache for the user
    console.log(`Cache invalidated for key: ${cacheKey}`);

    return updatedFeed;
};

export const getFeedById = async (id: bigint) => {
    return await prisma.feed.findUnique({
        where: { id },
        include: {
            user: true
        }
    });
};

export const deleteFeed = async (feedId: bigint, userId: bigint) => {
    const deletedFeed = await prisma.feed.delete({
        where: {
            id: feedId,
            user_id: userId
        }
    });

    const cacheKey = `feeds:${userId}:start:10`;
    await redisClient.del(cacheKey); // Invalidate cache for the user
    console.log(`Cache invalidated for key: ${cacheKey}`);

    return deletedFeed;
};

export const getFeedsWithCursorPagination = async (
    user_id: bigint,
    cursor?: bigint,
    limit: number = 10
) => {
    const cacheKey = `feeds:${user_id}:${cursor || 'start'}:${limit}`;
    const cachedFeeds = await redisClient.get(cacheKey);

    if (cachedFeeds) {
        console.log(`Cache hit for key: ${cacheKey}`);
        return JSON.parse(cachedFeeds);
    }

    console.log(`Cache miss for key: ${cacheKey}`);
    const feeds = await prisma.feed.findMany({
        where: {
            OR: [
                { user_id }, // User's own posts
                { user: { connection_to: { some: { from_id: user_id } } } }, // Connected users' posts
                { user: { connection_from: { some: { to_id: user_id } } } } // Connected users' posts
            ]
        },
        include: {
            user: true // Include user details
        },
        orderBy: {
            created_at: 'desc'
        },
        take: limit + 1, // Fetch one extra to determine if there are more pages
        ...(cursor ? {
            cursor: { id: cursor },
            skip: 1, // Skip the cursor item itself
        } : {})
    });

    let nextCursor: bigint | undefined = undefined;
    if (feeds.length > limit) {
        const nextItem = feeds.pop(); // Remove the extra item
        nextCursor = nextItem?.id;
    }

    const result = {
        feeds: feeds.map(feed => ({
            ...feed,
            id: feed.id.toString(),
            user_id: feed.user_id.toString(),
            user: {
                ...feed.user,
                id: feed.user.id.toString()
            }
        })),
        nextCursor: nextCursor ? nextCursor.toString() : null
    };

    await redisClient.set(cacheKey, JSON.stringify(result), {
        EX: 60 * 5, // Cache for 5 minutes
    });

    console.log(`Cache set for key: ${cacheKey}`);
    return result;
};