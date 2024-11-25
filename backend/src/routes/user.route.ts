import { createRoute, z } from "@hono/zod-openapi";
import { UpdateProfileRequestSchema, UpdateProfileResponseSchema } from "../types/user.type";
import { authorizationErrorResponse, errorResponse, notFoundResponse } from "../types/response.type";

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

export const getProfileRoute = createRoute({
    operationId: 'getProfile',
    tags: ['profile'],
    method: 'get',
    path: '/profile/{user_id}',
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
                        body: z.object({
                            username: z.string(),
                            name: z.string().nullable(),
                            work_history: z.string().nullable(),
                            skills: z.string().nullable(),
                            connection_count: z.number(),
                            profile_photo: z.string(),
                            relevant_posts: z.array(z.object({
                                id: z.number(),
                                content: z.string(),
                                author: z.string(),
                                avatar: z.string(),
                                timestamp: z.string(),
                            })),
                        }),
                    }),
                },
            },
            description: 'Profile fetched successfully',
        },
        400: errorResponse,
        404: notFoundResponse,
        401: authorizationErrorResponse,
        500: errorResponse,
    },
});

export const getAllProfileRoute = createRoute({
    operationId: 'getAllProfile',
    tags: ['profile'],
    method: 'get',
    path: '/profile',
    responses: {
        200: {
            content: {
                'application/json': {
                    schema: z.object({
                        success: z.boolean(),
                        message: z.string(),
                        body: z.array(z.object({
                            username: z.string(),
                            name: z.string().nullable(),
                            work_history: z.string().nullable(),
                            skills: z.string().nullable(),
                            connection_count: z.number(),
                            profile_photo: z.string(),
                        })),
                    }),
                },
            },
            description: 'Profiles fetched successfully',
        },
        400: errorResponse,
        401: authorizationErrorResponse,
        500: errorResponse,
    },
});

export const getConnectionRequestsRoute = createRoute({
    operationId: 'getConnectionRequests',
    tags: ['connection'],
    method: 'get',
    path: '/connection/{user_id}',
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
                            fromId: z.string(),
                            toId: z.string(),
                            createdAt: z.string(),
                        })),
                    }),
                },
            },
            description: 'Connection requests fetched successfully',
        },
        400: errorResponse,
        404: notFoundResponse,
        401: authorizationErrorResponse,
        500: errorResponse,
    },
});

export const handleConnectionRequestRoute = createRoute({
    operationId: 'handleConnectionRequest',
    tags: ['connection'],
    method: 'post',
    path: '/connection/{user_id}/{action}',
    request: {
        params: z.object({
            user_id: z.string(),
            action: z.enum(['accept', 'reject']),
        }),
        body: {
            content: {
                'application/json': {
                    schema: z.object({
                        fromId: z.string(),
                    }),
                },
            },
        },
    },
    responses: {
        200: {
            content: {
                'application/json': {
                    schema: z.object({
                        success: z.boolean(),
                        message: z.string(),
                    }),
                },
            },
            description: 'Connection request handled successfully',
        },
        400: errorResponse,
        404: notFoundResponse,
        401: authorizationErrorResponse,
        500: errorResponse,
    },
});