import { createRouter } from '../utils/router';
import { getProfileRoute, updateProfileRoute } from '../routes/user.route';
import { UpdateProfileRequest } from '../types/user.type';
import { updateUser } from '../repositories/user.repo';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const profileRouter = createRouter();

profileRouter.openapi(updateProfileRoute, async (c) => {
    try {
        const { user_id } = c.req.param();
        const { name, profile_photo, work_history, skills } = await c.req.json<UpdateProfileRequest>();

        console.log('Parsed body:', { name, profile_photo, work_history, skills });
        console.log('User ID:', user_id);

        const user = await updateUser(BigInt(user_id), name, profile_photo, work_history, skills);
        return c.json({
            success: true,
            message: 'Profile updated successfully',
            body: {
                id: user.id.toString(), // Convert BigInt to string
                fullName: user.fullName,
                workHistory: user.workHistory,
                skills: user.skills,
                profilePhotoPath: user.profilePhotoPath,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt,
            },
        }, 200);
    } catch (error) {
        console.error('Profile update error:', error);
        return c.json({
            success: false,
            message: 'Internal server error',
            body: {},
        }, 500);
    }
});

profileRouter.openapi(getProfileRoute, async (c) => {
    try {
        const { user_id } = c.req.param();

        const user = await prisma.user.findUnique({
            where: { id: BigInt(user_id) },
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
            id: feed.id,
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