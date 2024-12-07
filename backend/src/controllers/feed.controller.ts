import { FeedRequest, EditFeed } from '../types/feed.type';
import { createAuthRouter } from '../utils/router';
import { createFeedRoute, deleteFeedRoute, getFeedsRoute, updateFeedRoute } from '../routes/feed.route';
import { createFeed, deleteFeed, getFeedById, getFeedsWithCursorPagination, updateFeed } from '../repositories/feed.repo';
import { sendNewPostNotification } from './push.controller';
import redisClient from '../utils/redis';

export const protectedFeedRouter = createAuthRouter();

protectedFeedRouter.openapi(createFeedRoute, async (c) => {
    try {
        const user = c.get('user'); // Assuming you have middleware to extract userId
        const body = await c.req.json() as FeedRequest;

        const feed = await createFeed(BigInt(user.userId), body);

        sendNewPostNotification(BigInt(user.userId), feed.id);

        return c.json({
            success: true,
            message: 'Feed created successfully',
        }, 200);
    } catch (error) {
        console.error('Error creating feed:', error);
        return c.json({
            success: false,
            message: 'Failed to create feed',
        }, 500);
    }
});

protectedFeedRouter.openapi(updateFeedRoute, async (c) => {
    try {
        const user = c.get('user');
        const feedId = BigInt(c.req.param('id'));
        const body = await c.req.json() as EditFeed;

        // Check if feed exists and belongs to the user
        const existingFeed = await getFeedById(feedId);
        if (!existingFeed || existingFeed.user_id !== BigInt(user.userId)) {
            return c.json({
                success: false,
                message: 'Feed not found or unauthorized'
            }, 404);
        }

        const updatedFeed = await updateFeed(feedId, BigInt(user.userId), body);

        return c.json({
            success: true,
            message: 'Feed updated successfully',
        }, 200);
    } catch (error) {
        console.error('Error updating feed:', error);
        return c.json({
            success: false,
            message: 'Failed to update feed'
        }, 500);
    }
});

protectedFeedRouter.openapi(deleteFeedRoute, async (c) => {
    try {
        const user = c.get('user');
        const feedId = BigInt(c.req.param('id'));

        const existingFeed = await getFeedById(feedId);
        if (!existingFeed || existingFeed.user_id !== BigInt(user.userId)) {
            return c.json({
                success: false,
                message: 'Feed not found or unauthorized'
            }, 404);
        }

        const deletedFeed = await deleteFeed(feedId, BigInt(user.userId));

        return c.json({
            success: true,
            message: 'Feed deleted successfully',
        }, 200);
    } catch (error) {
        console.error('Error deleting feed:', error);
        return c.json({
            success: false,
            message: 'Failed to delete feed'
        }, 500);
    }
});

protectedFeedRouter.openapi(getFeedsRoute, async (c) => {
    try {
        const user = c.get('user');
        const cursor = c.req.query('cursor');
        const limit = parseInt(c.req.query('limit') || '10', 10);

        const cacheKey = `feed_response:${user.userId}:${cursor || 'initial'}:${limit}`;

        let cachedResponse = null;
        try {
            const cachedResponseStr = await redisClient.get(cacheKey);
            if (cachedResponseStr) {
                cachedResponse = JSON.parse(cachedResponseStr);
            }
        } catch (cacheError) {
            console.error('Cache retrieval error:', cacheError);
        }

        const { feeds, nextCursor } = cachedResponse ||
            await getFeedsWithCursorPagination(
                BigInt(user.userId),
                cursor ? BigInt(cursor) : undefined,
                limit
            );

        const transformedFeeds = feeds.map((feed: any) => ({
            id: feed.id.toString(),
            content: feed.content,
            createdAt: new Date(feed.created_at).toISOString(),
            updatedAt: new Date(feed.updated_at).toISOString(),
            creatorId: feed.user_id.toString(),
            creatorName: feed.user.full_name,
            creatorPhoto: feed.user.profile_photo_path
        }));

        const response = {
            success: true,
            message: 'Feeds retrieved successfully',
            body: {
                feeds: transformedFeeds,
                cursor: nextCursor ? nextCursor.toString() : null
            }
        };

        if (!cachedResponse) {
            await redisClient.set(
                cacheKey,
                JSON.stringify({ feeds, nextCursor }),
                {
                    EX: 60 * 5 // 5 minutes cache expiration
                }
            );
        }

        return c.json(response, 200);
    } catch (error) {
        console.error('Error retrieving feeds:', error);
        return c.json({
            success: false,
            message: 'Failed to retrieve feeds',
        }, 500);
    }
});
