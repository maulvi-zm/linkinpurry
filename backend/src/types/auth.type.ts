import { z } from 'zod';

export const LoginRequestSchema = z.object({
    identifier: z.string(),
    password: z.string().min(6),
});

export const RegisterRequestSchema = z.object({
    username: z.string().min(3).regex(/^[^@]+$/, {
        message: "Username cannot be an email",
    }),
    email: z.string().email(),
    name: z.string(),
    password: z.string().min(8),
    password_confirmation: z.string().min(8),
});

export const JWTPayloadSchema = z.object({
    userId: z.string(),
    email: z.string().email(),
    name: z.string().optional(),
    iat: z.number(),
    exp: z.number(),
});

export const AuthResponseSchema = z.object({
    success: z.boolean(),
    message: z.string(),
    body: z.object({
        token: z.string().optional(),
    })
});

export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;
export type JWTPayload = z.infer<typeof JWTPayloadSchema>;
export type AuthResponse = z.infer<typeof AuthResponseSchema>;
