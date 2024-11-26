import { createRoute } from '@hono/zod-openapi';
import {
    LoginRequestSchema,
    RegisterRequestSchema,
    AuthResponseSchema,
} from '../types/auth.type';
import {
    errorResponse,
    authorizationErrorResponse,
    validationErrorResponse,
} from '../types/response.type';

export const loginRoute = createRoute({
    operationId: 'login',
    tags: ['auth'],
    method: 'post',
    path: 'login',
    request: {
        body: {
            content: {
                'application/json': {
                    schema: LoginRequestSchema,
                },
            },
        },
    },
    responses: {
        200: {
            content: {
                'application/json': {
                    schema: AuthResponseSchema,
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

export const registerRoute = createRoute({
    operationId: 'register',
    tags: ['auth'],
    method: 'post',
    path: 'register',
    request: {
        body: {
            content: {
                'application/json': {
                    schema: RegisterRequestSchema,
                },
            },
        },
    },
    responses: {
        200: {
            content: {
                'application/json': {
                    schema: AuthResponseSchema,
                    example: {
                        success: true,
                        message: 'Registration successful',
                        body: {
                            token: 'jwt.token.here',
                        },
                    },
                },
            },
            description: 'Registration successful',
        },
        400: validationErrorResponse,
        500: errorResponse,
    },
});

export const logoutRoute = createRoute({
    operationId: 'logout',
    tags: ['auth'],
    method: 'post',
    path: '/logout',
    responses: {
        200: {
            description: 'Logout successful',
        },
        401: authorizationErrorResponse,
        500: errorResponse,
    },
});

export const selfRoute = createRoute({
    operationId: 'me', tags: ['auth'],
    method: 'get',
    path: '/me',
    responses: {
        200: {
            description: 'Request successful',
        },
        401: authorizationErrorResponse,
        500: errorResponse,
    },
});
