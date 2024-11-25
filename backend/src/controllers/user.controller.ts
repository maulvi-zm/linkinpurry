import { createRouter } from '../utils/router';
import { getProfileRoute, updateProfileRoute, getAllProfileRoute } from '../routes/user.route';
import { UpdateProfileRequest } from '../types/user.type';
import { updateUser } from '../repositories/user.repo';
import { PrismaClient } from '@prisma/client';
import multer from 'multer';
import path from 'path';

const prisma = new PrismaClient();
const upload = multer({ dest: 'uploads/' });

export const profileRouter = createRouter();

profileRouter.openapi(updateProfileRoute, upload.single('profile_photo'), async (c) => {
    try {
        const { user_id } = c.req.param();
        const { username, name, work_history, skills } = c.req.body;
        const profile_photo = c.req.file;

        console.log('Parsed body:', { username, name, work_history, skills });
        console.log('Profile photo:', profile_photo);

        const profilePhotoPath = profile_photo ? path.join('uploads', profile_photo.filename) : undefined;

        const user = await updateUser(BigInt(user_id), username, name, profilePhotoPath, work_history, skills);
        return c.json({
            success: true,
            message: 'Profile updated successfully',
            body: user,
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