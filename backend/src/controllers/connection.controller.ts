import { createAuthRouter, createRouter } from '../utils/router';
import { getConnectionRequestsRoute, handleConnectionRequestRoute, requestConnectionRoute, getAllConnectionsRoute } from '../routes/connection.route';
import { PrismaClient } from '@prisma/client';
import { isConnected } from '../repositories/connection.repo';

const prisma = new PrismaClient();
export const connectionRouter = createAuthRouter();
export const publicConnectionRouter = createRouter();

connectionRouter.openapi(getConnectionRequestsRoute, async (c) => {
    try {
        const { user_id } = c.req.param();

        const connectionRequests = await prisma.connectionRequest.findMany({
            where: { toId: BigInt(user_id) },
            include: {
                From: true,
            },
        });

        return c.json({
            success: true,
            message: 'Connection requests fetched successfully',
            body: connectionRequests.map(request => ({
                id: request.fromId.toString(),
                email: request.From.email,
                name: request.From.fullName,
                username: request.From.username,
                createdAt: request.createdAt.toISOString(),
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
        const toId = BigInt(requester.userId);
        const fromId = BigInt(user_id);

        const connectionRequest = await prisma.connectionRequest.findUnique({
            where: {
                fromId_toId: {
                    toId,
                    fromId,
                },
            },
        });

        if (!connectionRequest) {
            return c.json({
                success: false,
                message: 'Connection request not found',
            }, 404);
        }

        if (action === 'accept') {
            await prisma.connection.create({
                data: {
                    toId,
                    fromId,
                    createdAt: new Date(),
                },
            });
            await prisma.connectionRequest.delete({
                where: {
                    fromId_toId: {
                        toId,
                        fromId,
                    },
                },
            });
            return c.json({
                success: true,
                message: 'Connection request accepted',
            }, 200);
        } else if (action === 'reject') {
            await prisma.connectionRequest.delete({
                where: {
                    fromId_toId: {
                        toId,
                        fromId,
                    },
                },
            });
            return c.json({
                success: true,
                message: 'Connection request rejected',
            }, 200);
        } else {
            return c.json({
                success: false,
                message: 'Invalid action',
            }, 400);
        }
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
        const fromId = BigInt(requester.userId);
        const toId = BigInt(user_id);

        const existingRequestFromIdToId = await prisma.connectionRequest.findUnique({
            where: {
                fromId_toId: {
                    fromId,
                    toId,
                },
            },
        });

        const existingRequestToIdFromId = await prisma.connectionRequest.findUnique({
            where: {
                fromId_toId: {
                    fromId: toId,
                    toId: fromId,
                },
            },
        });

        if (existingRequestFromIdToId) {
            return c.json({
                success: false,
                message: 'Connection request already exists',
                body: {},
            }, 400);
        }

        if (existingRequestToIdFromId) {
            await prisma.connection.create({
                data: {
                    fromId: toId,
                    toId: fromId,
                    createdAt: new Date(),
                },
            });

            await prisma.connectionRequest.delete({
                where: {
                    fromId_toId: {
                        fromId: toId,
                        toId: fromId,
                    },
                },
            });

            return c.json({
                success: true,
                message: 'Connection request accepted',
                body: {},
            }, 200);
        }

        // Create a new connection request
        await prisma.connectionRequest.create({
            data: {
                fromId,
                toId,
                createdAt: new Date(),
            },
        });

        return c.json({
            success: true,
            message: 'Connection request sent',
            body: {},
        }, 200);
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

        // Get all connections for the authenticated user
        const connections = await prisma.connection.findMany({
            where: {
                OR: [
                    { fromId: BigInt(user_id) },
                    { toId: BigInt(user_id) },
                ],
            },
        });

        // Get IDs of users connected to the authenticated user
        const connectionIds = connections.map(conn =>
            conn.fromId === BigInt(user_id) ? conn.toId : conn.fromId
        );

        // Only fetch users who are connected to the authenticated user
        const connectedUsers = await prisma.user.findMany({
            where: {
                id: {
                    in: connectionIds,
                },
            },
            include: {
                Feed: true,
                ConnectionFrom: true,
                ConnectionTo: true,
            },
        });

        const formattedConnections = await Promise.all(connectedUsers.map(async (user) => {
            const is_connected: any = requester ? (await isConnected(user.id, requester.userId)) : false;
            return {
                id: user.id.toString(),
                username: user.username,
                name: user.fullName,
                work_history: user.workHistory,
                skills: user.skills,
                connection_count: user.ConnectionTo.length + user.ConnectionFrom.length,
                profile_photo: user.profilePhotoPath,
                relevant_posts: user.Feed.map(feed => ({
                    id: Number(feed.id.toString()),
                    content: feed.content,
                    author: user.username,
                    avatar: user.profilePhotoPath,
                    timestamp: feed.createdAt.toISOString(),
                })),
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
