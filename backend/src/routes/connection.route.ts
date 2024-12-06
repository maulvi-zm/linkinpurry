import { createRoute, z } from "@hono/zod-openapi";
import { authorizationErrorResponse, errorResponse, notFoundResponse } from "../types/response.type";
import { ConnectionActionResponseSchema, GetConnectionRequestsResponseSchema, RequestConnectionResponseSchema, GetAllConnectionsSchema } from "../types/connection.type";

export const getConnectionRequestsRoute = createRoute({
    operationId: 'getConnectionRequests',
    tags: ['connection'],
    method: 'get',
    path: '/connection/request/{user_id}',
    request: {
        params: z.object({
            user_id: z.string(),
        }),
    },
    responses: {
        200: {
            content: {
                'application/json': {
                    schema: GetConnectionRequestsResponseSchema,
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
    },
    responses: {
        200: {
            content: {
                'application/json': {
                    schema: ConnectionActionResponseSchema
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

export const requestConnectionRoute = createRoute({
    operationId: 'requestConnection',
    tags: ['connection'],
    method: 'post',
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
                    schema: RequestConnectionResponseSchema,
                },
            },
            description: 'Connection request sent successfully',
        },
        400: errorResponse,
        401: authorizationErrorResponse,
        500: errorResponse,
    },
});


export const deleteConnectionRoute = createRoute({
    operationId: 'requestConnection',
    tags: ['connection'],
    method: 'delete',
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
                    schema: RequestConnectionResponseSchema,
                },
            },
            description: 'Connection deleted successfully',
        },
        400: errorResponse,
        401: authorizationErrorResponse,
        500: errorResponse,
    },
});

export const getAllConnectionsRoute = createRoute({
    operationId: 'getAllConnections',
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
                    schema: GetAllConnectionsSchema,
                },
            },
            description: 'Connection request sent successfully',
        },
        400: errorResponse,
        401: authorizationErrorResponse,
        500: errorResponse,
    },
});

export const getRecommendationsRoute = createRoute({
    operationId: 'getRecommendations',
    tags: ['connection'],
    method: 'get',
    path: '/connection/recommendations/{user_id}',
    request: {
        params: z.object({
            user_id: z.string(),
        }),
    },
    responses: {
        200: {
            content: {
                'application/json': {
                    schema: GetAllConnectionsSchema,
                },
            },
            description: 'Recommendations fetched successfully',
        },
        400: errorResponse,
        404: notFoundResponse,
        401: authorizationErrorResponse,
        500: errorResponse,
    },
});
