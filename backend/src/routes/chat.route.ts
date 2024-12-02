import { createRoute, z } from "@hono/zod-openapi";
import { UpdateProfileRequestSchema, UpdateProfileResponseSchema } from "../types/user.type";
import { authorizationErrorResponse, errorResponse, notFoundResponse } from "../types/response.type";

export const getMessageHistoryRoute = createRoute({
    operationId: 'getMessageHistory',
    tags: ['messages'],
    method: 'get',
    path: '/messages/{user_id}',
    request: {
        params: z.object({
            user_id: z.string(),
        }),
    },
    responses: {
        200: {
            content: {
                'application/json': {
                    schema: z.object({
                        success: z.boolean(),
                        message: z.string(),
                        body: z.array(z.object({
                            user: z.string(),
                            content: z.string(),
                            timestamp: z.string(),
                        })),
                    }),
                },
            },
            description: 'Message history fetched successfully',
        },
        400: errorResponse,
        404: notFoundResponse,
        401: authorizationErrorResponse,
        500: errorResponse,
    },
});