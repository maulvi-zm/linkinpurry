import { FeedRequest, EditFeed } from '../types/feed.type';
import { createAuthRouter } from '../utils/router';
import { createFeedRoute, deleteFeedRoute, updateFeedRoute } from '../routes/feed.route';
import { createFeed, deleteFeed, getFeedById, updateFeed } from '../repositories/feed.repo';

export const protectedFeedRouter = createAuthRouter();
protectedFeedRouter.openapi(createFeedRoute, async (c) => {
    try {
        const user = c.get('user'); // Assuming you have middleware to extract userId
        const body = await c.req.json() as FeedRequest;

        const feed = await createFeed(BigInt(user.userId), body);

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
        if (!existingFeed || existingFeed.userId !== BigInt(user.userId)) {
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
})


protectedFeedRouter.openapi(deleteFeedRoute, async (c) => {
    try {
        const user = c.get('user');
        const feedId = BigInt(c.req.param('id'));
        const body = await c.req.json() as EditFeed;

        // Check if feed exists and belongs to the user
        const existingFeed = await getFeedById(feedId);
        if (!existingFeed || existingFeed.userId !== BigInt(user.userId)) {
            return c.json({
                success: false,
                message: 'Feed not found or unauthorized'
            }, 404);
        }

        const deledtedFeed = await deleteFeed(feedId, BigInt(user.userId));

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
})
