import { createAuthRouter, createRouter } from '../utils/router';
import { getProfileRoute, updateProfileRoute, getAllProfileRoute } from '../routes/user.route';
import { getUserProfilePhotoPath, updateUser } from '../repositories/user.repo';
import { PrismaClient } from '@prisma/client';
import path from 'path';
import * as fs from 'fs';
import { getCookie } from 'hono/cookie';
import { isConnected } from '../repositories/connection.repo';

// Custom JSON serializer to handle BigInt
const customJSONStringify = (obj: any): string => {
    return JSON.stringify(obj, (_key, value) =>
        typeof value === 'bigint' ? value.toString() : value
    );
};

const prisma = new PrismaClient();
export const updateProfileRouter = createAuthRouter();
export const profileRouter = createRouter();

updateProfileRouter.openapi(updateProfileRoute, async (c) => {
    try {
        const { user_id } = c.req.param();

        if (c.get('user').userId !== user_id) {
            throw new Error("Forbidden access");
        }

        const data = await c.req.formData();
        const name = data.get("name");
        const work_history = data.get("work_history");
        const skills = data.get("skills");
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
        const user = c.get('user');

        const requester_id = user ? BigInt(user.userId) : null;

        const userProfile = await prisma.user.findUnique({
            where: { id: BigInt(user_id) },
            include: {
                Feed: true,
                ConnectionFrom: true,
                ConnectionTo: true,
            },
        });

        if (!userProfile) {
            return c.json({ success: false, message: 'User not found', body: {} }, 404);
        }

        const connectionCount = userProfile.ConnectionTo.length;
        const relevantPosts = userProfile.Feed.map(feed => ({
            id: JSON.parse(customJSONStringify(feed.id)),
            content: feed.content,
            author: userProfile.username,
            avatar: userProfile.profilePhotoPath,
            timestamp: feed.createdAt.toISOString(),
        }));

        const isConnected = userProfile.ConnectionFrom.some(conn => conn.fromId === requester_id) ||
            userProfile.ConnectionTo.some(conn => conn.toId === requester_id);

        return c.json({
            success: true,
            message: 'Profile fetched successfully',
            body: {
                username: userProfile.username,
                name: userProfile.fullName,
                work_history: userProfile.workHistory,
                skills: userProfile.skills,
                connection_count: connectionCount,
                profile_photo: userProfile.profilePhotoPath,
                relevant_posts: relevantPosts,
                isConnected,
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
        console.log('Fetching all profiles', getCookie(c, 'auth.access-cookie'));
        const user = c.get('user');
        const requester_id = user ? BigInt(user.userId) : null;

        const searchQuery = c.req.query('search') || '';

        const users = await prisma.user.findMany({
            where: {
                OR: [
                    {
                        username: {
                            contains: searchQuery,
                            mode: 'insensitive',
                        }
                    },
                    {
                        fullName: {
                            contains: searchQuery,
                            mode: 'insensitive',
                        }
                    }
                ]
            },
            include: {
                ConnectionFrom: true,
                ConnectionTo: true,
            },
        });

        const profiles = await Promise.all(users.map(async (userProfile) => {
            const is_connected = requester_id ? (await isConnected(userProfile.id, requester_id)) : false;
            return {
                username: userProfile.username,
                name: userProfile.fullName,
                work_history: userProfile.workHistory,
                skills: userProfile.skills,
                connection_count: userProfile.ConnectionFrom.length + userProfile.ConnectionTo.length,
                profile_photo: userProfile.profilePhotoPath,
                is_connected: is_connected,
                id: userProfile.id.toString(),
            };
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
