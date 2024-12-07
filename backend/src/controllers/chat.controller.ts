import { createAuthRouter } from '../utils/router';
import { getChatRoute, getMessageHistoryRoute } from '../routes/chat.route';
import { getMessageHistory, getChatList } from '../repositories/chat.repo';

export const chatRouter = createAuthRouter();

chatRouter.openapi(getMessageHistoryRoute, async (c) => {
    try {
        const currentUser = c.get('user')
        const { user_id } = c.req.param();

        if (!user_id) {
            return c.json({ success: false, message: 'User ID is required' }, 400);
        }

        const messages = await getMessageHistory(BigInt(currentUser.userId), BigInt(user_id));
        return c.json({
            success: true,
            message: 'Message history fetched successfully',
            body: messages,
        }, 200);
    } catch (error) {
        console.error('Message history fetch error:', error);
        return c.json({
            success: false,
            message: `Failed to fetch message history: ${(error as Error).message}`,
            body: [],
        }, 500);
    }
});


chatRouter.openapi(getChatRoute, async (c) => {
    try {
        const { user } = c.var;
        if (!user) {
            return c.json({ success: false, message: 'Unauthorized access' }, 401);
        }

        const chats = await getChatList(BigInt(user.userId));
        const formattedChats = chats.map(chat => ({
            userId: chat.userId,
            userName: chat.userName,
            lastMessage: chat.lastMessage,
            timestamp: chat.timestamp,
        }));

        return c.json({
            success: true,
            message: 'Chat list fetched successfully',
            body: formattedChats,
        }, 200);
    } catch (error) {
        console.error('Chat list fetch error:', error);
        return c.json({
            success: false,
            message: `Failed to fetch chat list: ${(error as Error).message}`,
            body: [],
        }, 500);
    }
});
