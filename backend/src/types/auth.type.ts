import { z } from 'zod';

export const LoginRequestSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
});

export const UpdateProfileRequestSchema = z.object({
    name: z.string(),
    profile_photo: z.string().optional(),
    work_history: z.string(),
    skills: z.string(),
});

export const RegisterRequestSchema = z.object({
    username: z.string().min(3),
    email: z.string().email(),
    name: z.string(),
    password: z.string().min(6),
});

export const JWTPayloadSchema = z.object({
    id: z.string(),
    email: z.string().email(),
    name: z.string(),
    role: z.enum(['user', 'admin']),
    iat: z.number(),
    exp: z.number(),
});

export const AuthResponseSchema = z.object({
    success: z.boolean(),
    message: z.string(),
    body: z.object({
        token: z.string(),
    }),
});

export const UserSchema = z.object({
    id: z.string(),
    username: z.string(),
    name: z.string(),
    email: z.string().email(),
    role: z.enum(['user', 'admin']).default('user'),
    passwordHash: z.string(),
});

export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;
export type JWTPayload = z.infer<typeof JWTPayloadSchema>;
export type AuthResponse = z.infer<typeof AuthResponseSchema>;
export type User = z.infer<typeof UserSchema>;
