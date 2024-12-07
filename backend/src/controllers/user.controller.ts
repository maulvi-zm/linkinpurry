import { createAuthRouter, createRouter } from '../utils/router';
import { getProfileRoute, updateProfileRoute, getAllProfileRoute } from '../routes/user.route';
import { getUserProfilePhotoPath, updateUser, customJSONStringify, getAllProfiles, getUserProfile } from '../repositories/user.repo';
import { isConnected } from '../repositories/connection.repo';
import path from 'path';
import * as fs from 'fs';
import { getCookie } from 'hono/cookie';
import redisClient from '../utils/redis';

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
            body: JSON.parse(customJSONStringify(user)),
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

profileRouter.openapi(getProfileRoute, async (c) => {
    try {
        const { user_id } = c.req.param();
        const user = c.get('user');
        const requester_id = user ? BigInt(user.userId) : null;

        const profileCacheKey = `profile:${user_id}`;
        const connectionCacheKey = `connection:${user_id}:${requester_id}`;

        let cachedProfile = null;
        let cachedConnection = null;

        try {
            const [profileCache, connectionCache] = await Promise.all([
                redisClient.get(profileCacheKey),
                requester_id ? redisClient.get(connectionCacheKey) : null
            ]);

            cachedProfile = profileCache ? JSON.parse(profileCache) : null;
            cachedConnection = connectionCache ? JSON.parse(connectionCache) : null;
        } catch (cacheError) {
            console.error('Cache retrieval error:', cacheError);
        }

        const userProfile = cachedProfile || await getUserProfile(BigInt(user_id));

        const is_connected = cachedConnection !== null
            ? cachedConnection
            : (requester_id ? await isConnected(BigInt(user_id), requester_id) : false);

        // cache the profile for 1 hour
        if (!cachedProfile && userProfile) {
            await redisClient.set(
                profileCacheKey,
                customJSONStringify(userProfile),
                { EX: 60 * 60 } // 1 hour cache
            );
        }

        // cache the connection for 15 minutes
        if (requester_id && cachedConnection === null) {
            await redisClient.set(
                connectionCacheKey,
                JSON.stringify(is_connected),
                { EX: 60 * 15 } // 15 minutes cache
            );
        }

        if (!userProfile) {
            return c.json({ success: false, message: 'User not found', body: {} }, 404);
        }

        const connectionCount = userProfile.connection_to.length;

        if (user && (is_connected || requester_id === userProfile.id)) {
            const relevantPosts = (userProfile.feed || []).map((feed: any) => ({
                id: feed.id.toString(),
                content: feed.content,
                creatorName: userProfile.full_name,
                creatorPhoto: userProfile.profile_photo_path,
                creatorId: userProfile.id.toString(),
                updatedAt: feed.updated_at,
                createdAt: feed.created_at,
            }));

            const baseResponse = {
                success: true,
                message: 'Profile fetched successfully',
                body: {
                    username: userProfile.username,
                    name: userProfile.full_name,
                    work_history: userProfile.work_history,
                    skills: userProfile.skills,
                    connection_count: connectionCount,
                    profile_photo: userProfile.profile_photo_path,
                    relevant_posts: user && (is_connected || requester_id === userProfile.id) ? relevantPosts : undefined,
                    is_connected: is_connected
                }
            };

            return c.json(baseResponse, 200);
        }

        const baseResponse = {
            success: true,
            message: 'Profile fetched successfully',
            body: {
                username: userProfile.username,
                name: userProfile.full_name,
                work_history: userProfile.work_history,
                skills: userProfile.skills,
                connection_count: connectionCount,
                profile_photo: userProfile.profile_photo_path,
                is_connected: is_connected
            }
        };

        return c.json(baseResponse, 200);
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

        const users = await getAllProfiles(searchQuery, requester_id);

        const profiles = await Promise.all(users.map(async (userProfile) => {
            const is_connected = requester_id ? (await isConnected(userProfile.id, requester_id)) : false;
            return {
                username: userProfile.username,
                name: userProfile.full_name,
                work_history: userProfile.work_history,
                skills: userProfile.skills,
                connection_count: userProfile.connection_from.length + userProfile.connection_to.length,
                profile_photo: userProfile.profile_photo_path,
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
