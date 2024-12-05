import { z } from "@hono/zod-openapi";

export const UpdateProfileRequestSchema = z.object({
    name: z.string().optional(),
    profile_photo: z.any().openapi({
        type: 'string' as const,
        format: 'binary' as const,
    }).optional(),
    work_history: z.string().optional(),
    skills: z.string().optional(),
});

export const GetProfileResponseSchema = z.object({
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
            creatorName: z.string().nullable(),
            creatorPhoto: z.string(),
            creatorId: z.string(),
            createdAt: z.string(),
            updatedAt: z.string(),
        })).optional(),
    }),
})


export const UpdateProfileResponseSchema = z.object({
    success: z.boolean(),
    message: z.string(),
    body: z.object({}),
});
export const UserSchema = z.object({
    id: z.string(),
    username: z.string(),
    name: z.string(),
    email: z.string().email(),
    role: z.enum(['user', 'admin']).default('user'),
    passwordHash: z.string(),
});

export type UpdateProfileRequest = z.infer<typeof UpdateProfileRequestSchema>;
export type UpdateProfileResponse = z.infer<typeof UpdateProfileResponseSchema>;
export type User = z.infer<typeof UserSchema>;
