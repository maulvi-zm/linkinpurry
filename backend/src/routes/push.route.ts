import { createRoute, z } from '@hono/zod-openapi';
import { WebPushSubscriptionSchema, PushResponseSchema, GetPublicKeySchema } from '../types/push.type';
import { errorResponse } from '../types/response.type';


export const getPublicKeyRoute = createRoute({
    operationId: 'getPublicKey',
    tags: ['push'],
    method: 'get',
    path: 'push/vapid',
    request: {},
    responses: {
        200: {
            content: {
                "application/json": {
                    schema: GetPublicKeySchema,
                },
            },
            description: 'Public key retrieved',
        }
    }
})

export const subscribeRoute = createRoute({
    operationId: 'subscribePush',
    tags: ['push'],
    method: 'post',
    path: 'push/subscribe',
    request: {
        body: {
            content: {
                'application/json': {
                    schema: WebPushSubscriptionSchema,
                },
            },
        },
    },
    responses: {
        200: {
            content: {
                'application/json': {
                    schema: PushResponseSchema,
                },
            },
            description: 'Subscription successful',
        },
        500: errorResponse,
    },
});

export const unsubscribeRoute = createRoute({
    operationId: 'unsubscribePush',
    tags: ['push'],
    method: 'delete',
    path: 'push/unsubscribe',
    request: {
        body: {
            content: {
                'application/json': {
                    schema: z.object({
                        endpoint: z.string()
                    }),
                },
            },
        },
    },
    responses: {
        200: {
            content: {
                'application/json': {
                    schema: PushResponseSchema,
                },
            },
            description: 'Unsubscription successful',
        },
        500: errorResponse,
    },
});
