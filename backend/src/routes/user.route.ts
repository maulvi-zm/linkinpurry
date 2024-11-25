import { createRoute, z } from "@hono/zod-openapi";
import { UpdateProfileRequestSchema, UpdateProfileResponseSchema } from "../types/user.type";
import { AuthResponseSchema } from "../types/auth.type";
import { authorizationErrorResponse, errorResponse, validationErrorResponse } from "../types/response.type";

export const updateProfileRoute = createRoute({
    operationId: 'updateProfile',
    tags: ['profile'],
    method: 'put',
    path: '/profile/{user_id}',
    request: {
        params: z.object({
            user_id: z.string(),
        }),
        body: {
            content: {
                'multipart/form-data': {
                    schema: UpdateProfileRequestSchema,
                },
            },
        },
    },
    responses: {
        200: {
            content: {
                'application/json': {
                    schema: UpdateProfileResponseSchema,
                    example: {
                        success: true,
                        message: 'Profile updated successfully',
                        body: {},
                    },
                },
            },
            description: 'Profile updated successfully',
        },
        401: authorizationErrorResponse,
        500: errorResponse,
    },
});
