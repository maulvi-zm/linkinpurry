import { createRoute, z } from "@hono/zod-openapi";
import { authorizationErrorResponse, errorResponse, notFoundResponse } from "../types/response.type";
import { GetMessageHistorySchema, GetAllChatSchema } from "../types/chat.type";


export const getChatRoute = createRoute({
    operationId: 'all-chat',
    tags: ['chat'],
    method: 'get',
    path: '/chat',
    responses: {
        200: {
            content: {
                'application/json': {
                    schema: GetAllChatSchema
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

export const getMessageHistoryRoute = createRoute({
    operationId: 'message-history',
    tags: ['chat'],
    method: 'get',
    path: '/chat/{user_id}',
    request: {
        params: z.object({
            user_id: z.string(),
        }),
    },
    responses: {
        200: {
            content: {
                'application/json': {
                    schema: GetMessageHistorySchema,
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


