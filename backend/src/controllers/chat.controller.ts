import { createAuthRouter, createRouter } from '../utils/router';
import { getMessageHistoryRoute } from '../routes/chat.route';
import { getMessageHistory } from '../repositories/chat.repo';

export const chatRouter = createAuthRouter();

chatRouter.openapi(getMessageHistoryRoute, async (c) => {
    try {
        const { user_id } = c.req.param();
        const messages = await getMessageHistory(BigInt(user_id));

        return c.json({
            success: true,
            message: 'Message history fetched successfully',
            body: messages,
        }, 200);
    } catch (error) {
        console.error('Message history fetch error:', error);
        return c.json({
            success: false,
            message: 'Internal server error',
            body: [],
        }, 500);
    }
});