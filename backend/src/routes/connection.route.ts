import { createRoute, z } from "@hono/zod-openapi";
import { authorizationErrorResponse, errorResponse, notFoundResponse } from "../types/response.type";
import { ConnectionActionRequestSchema, ConnectionActionResponseSchema, GetConnectionRequestsResponseSchema, RequestConnectionSchema, RequestConnectionResponseSchema } from "../types/connection.type";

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
        body: {
            content: {
                'application/json': {
                    schema: ConnectionActionRequestSchema
                },
            },
        },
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
        body: {
            content: {
                'application/json': {
                    schema: RequestConnectionSchema,
                },
            },
        },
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