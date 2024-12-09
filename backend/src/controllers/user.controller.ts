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

const processFilename = (filename: string) => {
    // Change Space to _
    const newFileName = filename.replace(/\s/g, '_');

    // Remove all special characters
    const newFileName2 = newFileName.replace(/[^a-zA-Z0-9.]/g, '');

    // Add timestamp to filename
    const timestamp = new Date().getTime();

    return `${timestamp}_${newFileName2}`;

}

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
            const newFileName = processFilename(profile_photo.name);
            const buffer = await profile_photo.arrayBuffer();
            profilePhotoPath = path.join(__dirname, '../..', 'uploads', newFileName);

            const lastProfilePath = await getUserProfilePhotoPath(BigInt(user_id));

            if (lastProfilePath !== null && lastProfilePath !== "") {
                const lastProfileFileName = path.basename(lastProfilePath);
                const lastProfileFilePath = path.join(__dirname, '../..', 'uploads', lastProfileFileName);

                if (fs.existsSync(lastProfileFilePath)) {
                    fs.unlinkSync(lastProfileFilePath);
                }
            }

            fs.writeFileSync(profilePhotoPath, Buffer.from(buffer));
            profilePhotoPath = 'http://localhost:3000/uploads/' + newFileName;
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
            body: {
                username: user.username,
                name: user.full_name,
                work_history: user.work_history,
                skills: user.skills,
                profile_photo: user.profile_photo_path,
            }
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

        let cachedProfile = null;
        let cachedConnection = null;

        try {
            const profileCache = await redisClient.get(profileCacheKey)

            cachedProfile = profileCache ? JSON.parse(profileCache) : null;
        } catch (cacheError) {
            console.error('Cache retrieval error:', cacheError);
        }

        const userProfile = cachedProfile || await getUserProfile(BigInt(user_id));

        const is_connected = cachedConnection !== null
            ? cachedConnection
            : (requester_id ? await isConnected(BigInt(user_id), requester_id) : false);

        // cache the profile for 1 hour
        if (!cachedProfile && userProfile && requester_id !== userProfile.id) {
            await redisClient.set(
                profileCacheKey,
                customJSONStringify(userProfile),
                { EX: 5 * 60 } // 1 hour cache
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
        const user = c.get('user');
        const requester_id = user ? BigInt(user.userId) : null;

        const searchQuery = c.req.query('search') || '';
        const offset = parseInt(c.req.query('offset') || '0');
        const limit = parseInt(c.req.query('limit') || '10');

        const users = await getAllProfiles(
            searchQuery,
            offset,
            limit
        );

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
