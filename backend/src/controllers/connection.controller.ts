import { createAuthRouter, createRouter } from '../utils/router';
import { getConnectionRequestsRoute, handleConnectionRequestRoute, requestConnectionRoute, getAllConnectionsRoute, getRecommendationsRoute, deleteConnectionRoute } from '../routes/connection.route';
import * as ConnectionRepo from '../repositories/connection.repo';
import { isConnected } from '../repositories/connection.repo';

export const connectionRouter = createAuthRouter();
export const publicConnectionRouter = createRouter();

connectionRouter.openapi(getConnectionRequestsRoute, async (c) => {
    try {
        const { user_id } = c.req.param();

        const connectionRequests = await ConnectionRepo.getConnectionRequests(BigInt(user_id));

        return c.json({
            success: true,
            message: 'Connection requests fetched successfully',
            body: connectionRequests.map((request: any) => ({
                id: request.from_id.toString(),
                email: request.from_user.email,
                name: request.from_user.full_name,
                username: request.from_user.username,
                createdAt: request.created_at.toISOString(),
            })),
        }, 200);
    } catch (error) {
        console.error('Connection requests fetch error:', error);
        return c.json({
            success: false,
            message: 'Internal server error',
            body: {},
        }, 500);
    }
});

connectionRouter.openapi(handleConnectionRequestRoute, async (c) => {
    try {
        const { user_id, action } = c.req.param();
        const requester = c.get('user');
        const to_id = BigInt(requester.userId);
        const from_id = BigInt(user_id);

        const result = await ConnectionRepo.handleConnectionRequest(to_id, from_id, action);

        if (result === null) {
            return c.json({
                success: false,
                message: 'Connection request not found',
            }, 404);
        }

        if (result === 'accepted') {
            return c.json({
                success: true,
                message: 'Connection request accepted',
            }, 200);
        }

        if (result === 'rejected') {
            return c.json({
                success: true,
                message: 'Connection request rejected',
            }, 200);
        }

        return c.json({
            success: false,
            message: 'Invalid action',
        }, 400);
    } catch (error) {
        console.error('Handle connection request error:', error);
        return c.json({
            success: false,
            message: 'Internal server error',
            body: {},
        }, 500);
    }
});

connectionRouter.openapi(requestConnectionRoute, async (c) => {
    try {
        const { user_id } = c.req.param();
        const requester = c.get('user');
        const from_id = BigInt(requester.userId);
        const to_id = BigInt(user_id);

        const result = await ConnectionRepo.requestConnection(from_id, to_id);

        switch (result) {
            case 'existing':
                return c.json({
                    success: false,
                    message: 'Connection request already exists',
                    body: {},
                }, 400);
            case 'accepted':
                return c.json({
                    success: true,
                    message: 'Connection request accepted',
                    body: {},
                }, 200);
            case 'sent':
                return c.json({
                    success: true,
                    message: 'Connection request sent',
                    body: {},
                }, 200);
            default:
                return c.json({
                    success: false,
                    message: 'Internal server error',
                    body: {},
                }, 500);
        }
    } catch (error) {
        console.error('Request connection error:', error);
        return c.json({
            success: false,
            message: 'Internal server error',
            body: {},
        }, 500);
    }
});


connectionRouter.openapi(deleteConnectionRoute, async (c) => {
    try {
        const { user_id } = c.req.param();
        const requester = c.get('user');
        const from_id = BigInt(requester.userId);
        const to_id = BigInt(user_id);

        const result = await ConnectionRepo.deleteConnection(from_id, to_id);

        switch (result) {
            case 'not_found':
                return c.json({
                    success: false,
                    message: 'Connection is not exists',
                    body: {},
                }, 400);
            case 'deleted':
                return c.json({
                    success: true,
                    message: 'Connection request accepted',
                    body: {},
                }, 200);
            default:
                return c.json({
                    success: false,
                    message: 'Internal server error',
                    body: {},
                }, 500);
        }
    } catch (error) {
        console.error('Request connection error:', error);
        return c.json({
            success: false,
            message: 'Internal server error',
            body: {},
        }, 500);
    }
});


publicConnectionRouter.openapi(getAllConnectionsRoute, async (c) => {
    try {
        const { user_id } = c.req.param();
        const requester = c.get('user');

        const connectedUsers = await ConnectionRepo.getAllConnections(BigInt(user_id));

        const formattedConnections = await Promise.all(connectedUsers.map(async (user: any) => {
            const is_connected: any = requester ? (await isConnected(user.id, requester.userId)) : false;
            return {
                id: user.id.toString(),
                username: user.username,
                name: user.full_name,
                work_history: user.work_history,
                skills: user.skills,
                connection_count: user.connection_to.length,
                profile_photo: user.profile_photo_path,
                is_connected: is_connected,
            };
        }));

        return c.json({
            success: true,
            message: 'Connections fetched successfully',
            body: formattedConnections,
        }, 200);
    } catch (error) {
        console.error('Get all connections error:', error);
        return c.json({
            success: false,
            message: 'Internal server error',
            body: [],
        }, 500);
    }
});

connectionRouter.openapi(getRecommendationsRoute, async (c) => {
    try {
        const { user_id } = c.req.param();

        const recommendations = await ConnectionRepo.getRecommendations(BigInt(user_id));

        const recommendationsWithConnectionStatus = await Promise.all(recommendations.map(async (user: any) => ({
            id: user.id.toString(),
            email: user.email,
            name: user.full_name,
            skills: user.skills,
            profile_photo: user.profile_photo_path,
            work_history: user.work_history,
            username: user.username,
            createdAt: user.created_at.toISOString(),
            is_connected: await isConnected(user.id, BigInt(user_id)),
        })));

        return c.json({
            success: true,
            message: 'Recommendations fetched successfully',
            body: recommendationsWithConnectionStatus,
        }, 200);
    } catch (error) {
        console.error('Recommendations fetch error:', error);
        return c.json({
            success: false,
            message: 'Internal server error',
            body: [],
        }, 500);
    }
});
