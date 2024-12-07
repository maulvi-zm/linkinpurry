import { z } from 'zod';

export const notFoundResponse = {
    description: 'Not found',
    content: {
        'application/json': {
            schema: z.object({
                success: z.boolean(),
                message: z.string(),
                body: z.object({}).optional(),
            }),
        },
    },
}
export const errorResponse = {
    description: 'Internal server error',
    content: {
        'application/json': {
            schema: z.object({
                success: z.boolean(),
                message: z.string(),
                body: z.object({}).optional(),
            }),
        },
    },
};

export const authorizationErrorResponse = {
    description: 'Authorization error',
    content: {
        'application/json': {
            schema: z.object({
                success: z.boolean(),
                message: z.string(),
                body: z.object({}).optional(),
            }),
        },
    },
};

export const validationErrorResponse = {
    description: 'Validation error',
    content: {
        'application/json': {
            schema: z.object({
                success: z.boolean(),
                message: z.string(),
                errors: z.array(z.string()),
            }),
        },
    },
};
