import { createRoute } from '@hono/zod-openapi';
import {
    errorResponse,
    authorizationErrorResponse,
    validationErrorResponse,
} from '../types/response.type';
import { FeedRequestSchema, FeedResponseSchema } from '../types/feed.type';

export const loginRoute = createRoute({
    operationId: 'createFeed',
    tags: ['feed'],
    method: 'post',
    path: 'login',
    request: {
        body: {
            content: {
                'application/json': {
                    schema: FeedRequestSchema,
                },
            },
        },
    },
    responses: {
        200: {
            content: {
                'application/json': {
                    schema: FeedResponseSchema,
                    example: {
                        success: true,
                        message: 'Login successful',
                        body: {
                            token: 'jwt.token.here',
                        },
                    },
                },
            },
            description: 'Login successful',
        },
        400: validationErrorResponse,
        401: authorizationErrorResponse,
        500: errorResponse,
    },
});

