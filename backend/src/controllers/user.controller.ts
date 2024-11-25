import { createRouter } from '../utils/router';
import { updateProfileRoute } from '../routes/user.route';
import { UpdateProfileRequest } from '../types/user.type';
import { updateUser } from '../repositories/user.repo';

export const profileRouter = createRouter();

profileRouter.openapi(updateProfileRoute, async (c) => {
    try {
        const { user_id } = c.req.param();
        const { name, profile_photo, work_history, skills } = await c.req.json<UpdateProfileRequest>();

        console.log('Parsed body:', {  name, profile_photo, work_history, skills });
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