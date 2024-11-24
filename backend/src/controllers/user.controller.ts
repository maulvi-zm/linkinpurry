import { PrismaClient } from '@prisma/client';
import { createRouter } from '../utils/router';
import { updateProfileRoute } from '../routes/auth.route';

const prisma = new PrismaClient();
export const profileRouter = createRouter();

profileRouter.openapi(updateProfileRoute, async (c) => {
    try {
        const { user_id } = c.req.param();
        const { name, work_history, skills, profile_photo } = await c.req.parseBody<UpdateProfileRequest>();

        const user = await prisma.user.update({
            where: { id: BigInt(user_id) },
            data: {
                fullName: name,
                profilePhotoPath: profile_photo || 'default-profile-photo.png',
                workHistory: work_history || '',
                skills: skills || '',
            },
        });

        return c.json({
            success: true,
            message: 'Profile updated successfully',
            body: {},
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
