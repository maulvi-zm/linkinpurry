import { createRouter } from '../utils/router';
import { updateProfileRoute } from '../routes/user.route';
import { UpdateProfileRequest } from '../types/user.type';
import { updateUser } from '../repositories/user.repo';

export const profileRouter = createRouter();

profileRouter.openapi(updateProfileRoute, async (c) => {
    try {
        const { user_id } = c.req.param();
        const { name, work_history, skills, profile_photo } = await c.req.json<UpdateProfileRequest>();


        const user = await updateUser(BigInt(user_id), name, profile_photo, work_history, skills);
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
