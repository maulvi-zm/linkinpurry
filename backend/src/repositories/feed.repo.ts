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
