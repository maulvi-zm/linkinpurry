import { createAuthRouter, createRouter } from '../utils/router';
import { handleConnectionRequestRoute, getConnectionRequestsRoute, getProfileRoute, updateProfileRoute, getAllProfileRoute } from '../routes/user.route';
import { getUserProfilePhotoPath, updateUser } from '../repositories/user.repo';
import { PrismaClient } from '@prisma/client';
import path from 'path';
import * as fs from 'fs';

// Custom JSON serializer to handle BigInt
const customJSONStringify = (obj: any): string => {
    return JSON.stringify(obj, (_key, value) =>
        typeof value === 'bigint' ? value.toString() : value
    );
};

const prisma = new PrismaClient();
export const updateProfileRouter = createAuthRouter();
export const profileRouter = createRouter()

updateProfileRouter.openapi(updateProfileRoute, async (c) => {
    try {


        const { user_id } = c.req.param();

        if (c.get('user').userId !== user_id) {
            throw new Error("Forbidden access")
        }

        const data = await c.req.formData();
        const name = data.get("name");
        const work_history = data.get("work_history");
        const skills = data.get("skill");
        const profile_photo = data.get("profile_photo") as File;

        let profilePhotoPath: string | undefined;
        if (profile_photo) {
            const buffer = await profile_photo.arrayBuffer();
            profilePhotoPath = path.join(__dirname, '../..', 'uploads', profile_photo.name);

            const lastProfilePath = await getUserProfilePhotoPath(BigInt(user_id));

            if (lastProfilePath !== null) {
                const lastProfileFileName = path.basename(lastProfilePath);
                const lastProfileFilePath = path.join(__dirname, '../..', 'uploads', lastProfileFileName);

                if (fs.existsSync(lastProfileFilePath)) {
                    fs.unlinkSync(lastProfileFilePath);
                }
            }

            fs.writeFileSync(profilePhotoPath, Buffer.from(buffer));
            profilePhotoPath = 'http://localhost:3000/uploads/' + profile_photo.name;
        }

        const user = await updateUser(
            BigInt(user_id),
            name as string | undefined,
            profilePhotoPath,
            work_history as string | undefined,
            skills as string | undefined
        );

        return c.json({
            success: true,
            message: 'Profile updated successfully',
            body: JSON.parse(customJSONStringify(user)), // Handle BigInt serialization
        }, 200);
    } catch (error) {
        console.error('Profile update error:', error);
        return c.json({
            success: false,
            message: error instanceof Error ? error.message : 'Internal server error',
            body: {},
        }, 500);
    }
});

// Get profile route with BigInt handling
profileRouter.openapi(getProfileRoute, async (c) => {
    try {
        const { user_id } = c.req.param();
        const user = await prisma.user.findUnique({
            where: { id: parseInt(user_id) },
            include: {
                Feed: true,
                ConnectionFrom: true,
                ConnectionTo: true,
            },
        });

        if (!user) {
            return c.json({ success: false, message: 'User not found', body: {} }, 404);
        }

        const connectionCount = user.ConnectionFrom.length + user.ConnectionTo.length;
        const relevantPosts = user.Feed.map(feed => ({
            id: parseInt(feed.id.toString()), // Convert BigInt to string
            content: feed.content,
            author: user.username,
            avatar: user.profilePhotoPath,
            timestamp: feed.createdAt.toISOString(),
        }));

        return c.json({
            success: true,
            message: 'Profile fetched successfully',
            body: {
                username: user.username,
                name: user.fullName,
                work_history: user.workHistory,
                skills: user.skills,
                connection_count: connectionCount,
                profile_photo: user.profilePhotoPath,
                relevant_posts: relevantPosts,
            },
        }, 200);
    } catch (error) {
        console.error('Profile fetch error:', error);
        return c.json({
            success: false,
            message: 'Internal server error',
            body: {},
        }, 500);
    }
});

profileRouter.openapi(getAllProfileRoute, async (c) => {
    try {
        const users = await prisma.user.findMany({
            include: {
                ConnectionFrom: true,
                ConnectionTo: true,
            },
        });

        const profiles = users.map(user => ({
            username: user.username,
            name: user.fullName,
            work_history: user.workHistory,
            skills: user.skills,
            connection_count: user.ConnectionFrom.length + user.ConnectionTo.length,
            profile_photo: user.profilePhotoPath,
            id: user.id.toString(), // Convert BigInt to string
        }));

        return c.json({
            success: true,
            message: 'Profiles fetched successfully',
            body: profiles,
        }, 200);
    } catch (error) {
        console.error('Profiles fetch error:', error);
        return c.json({
            success: false,
            message: 'Internal server error',
            body: [],
        }, 500);
    }
});

profileRouter.openapi(getConnectionRequestsRoute, async (c) => {
    try {
        const { user_id } = c.req.param();

        const connectionRequests = await prisma.connectionRequest.findMany({
            where: { toId: BigInt(user_id) },
        });

        return c.json({
            success: true,
            message: 'Connection requests fetched successfully',
            body: connectionRequests.map(request => ({
                fromId: request.fromId.toString(),
                toId: request.toId.toString(),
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

profileRouter.openapi(handleConnectionRequestRoute, async (c) => {
    try {
        const { user_id, action } = c.req.param();
        const { fromId } = await c.req.json<{ fromId: string }>();

        const fromIdBigInt = BigInt(fromId);
        const userIdBigInt = BigInt(user_id);

        const connectionRequest = await prisma.connectionRequest.findUnique({
            where: {
                fromId_toId: {
                    fromId: fromIdBigInt,
                    toId: userIdBigInt,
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
                    fromId: fromIdBigInt,
                    toId: userIdBigInt,
                    createdAt: new Date(),
                },
            });
            await prisma.connectionRequest.delete({
                where: {
                    fromId_toId: {
                        fromId: fromIdBigInt,
                        toId: userIdBigInt,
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
                        fromId: fromIdBigInt,
                        toId: userIdBigInt,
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