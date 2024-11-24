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
import { z } from 'zod';
import { UpdateProfileRequestSchema } from '../types/user.type';

export const loginRoute = createRoute({
    operationId: 'login',
    tags: ['auth'],
    method: 'post',
    path: '/auth/login',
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
    path: '/auth/register',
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
                    schema: AuthResponseSchema,
                    example: {
                        success: true,
                        message: 'Profile updated successfully',
                        body: {},
                    },
                },
            },
            description: 'Profile updated successfully',
        },
        400: validationErrorResponse,
        401: authorizationErrorResponse,
        500: errorResponse,
    },
});
