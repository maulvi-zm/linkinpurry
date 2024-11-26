import { createRoute, z } from '@hono/zod-openapi';
import {
    FeedRequestSchema,
    EditFeedSchema,
    FeedResponseSchema,
    CreateFeedResponseSchema
} from '../types/feed.type';
import { authorizationErrorResponse, errorResponse, notFoundResponse, validationErrorResponse } from '../types/response.type';

export const createFeedRoute = createRoute({
    method: 'post',
    path: '/feed',
    tags: ['feed'],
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
                    schema: CreateFeedResponseSchema,
                    example: {
                        success: true,
                        message: 'Feed created successfully',
                        body: {
                            content: 'Hello world!',
                            updatedAt: '2024-01-01T00:00:00.000Z',
                            creatorId: '123',
                            creatorName: 'John Doe',
                            creatorPhoto: 'http://example.com/photo.jpg'
                        }
                    },
                },
            },
            description: 'Feed created successfully',
        },
        400: validationErrorResponse,
        401: authorizationErrorResponse,
        500: errorResponse,
    },
});

export const updateFeedRoute = createRoute({
    method: 'put',
    path: '/feed/{id}',
    tags: ['feed'],
    request: {
        params: z.object({
            id: z.string(),
        }),
        body: {
            content: {
                'application/json': {
                    schema: EditFeedSchema,
                },
            },
        },
    },
    responses: {
        200: {
            content: {
                'application/json': {
                    schema: CreateFeedResponseSchema,
                    example: {
                        success: true,
                        message: 'Feed updated successfully',
                    },
                },
            },
            description: 'Feed updated successfully',
        },
        500: errorResponse,
        404: notFoundResponse,
    },
});

export const deleteFeedRoute = createRoute({
    method: 'delete',
    path: '/feed/{id}',
    tags: ['feed'],
    request: {
        params: z.object({
            id: z.string(),
        }),

    },
    responses: {
        200: {
            content: {
                'application/json': {
                    schema: CreateFeedResponseSchema,
                    example: {
                        success: true,
                        message: 'Feed deleted successfully',
                    },
                },
            },
            description: 'Feed deleted successfully',
        },
        500: errorResponse,
        404: notFoundResponse,
    },
});

