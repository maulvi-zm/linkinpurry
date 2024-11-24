import { z } from "@hono/zod-openapi";

export const UpdateProfileRequestSchema = z.object({
    name: z.string(),
    profile_photo: z.string().optional(),
    work_history: z.string(),
    skills: z.string(),
});

export const UserSchema = z.object({
    id: z.string(),
    username: z.string(),
    name: z.string(),
    email: z.string().email(),
    role: z.enum(['user', 'admin']).default('user'),
    passwordHash: z.string(),
});
