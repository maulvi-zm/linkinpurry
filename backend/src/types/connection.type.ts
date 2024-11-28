import { z } from "@hono/zod-openapi";

export const ConnectionActionResponseSchema = z.object({
    success: z.boolean(),
    message: z.string(),
})

export const GetConnectionRequestsResponseSchema = z.object({
    success: z.boolean(),
    message: z.string(),
    body: z.array(z.object({
        id: z.string().nullable(),
        name: z.string().nullable(),
        username: z.string().nullable(),
        email: z.string().nullable(),
        createdAt: z.string(),
    })),
})

export const RequestConnectionResponseSchema = z.object({
    success: z.boolean(),
    message: z.string(),
})

export const GetAllConnectionsSchema = z.object({
    success: z.boolean(),
    message: z.string(),
    body: z.array(z.object({
        username: z.string(),
        name: z.string().nullable(),
        work_history: z.string().nullable(),
        skills: z.string().nullable(),
        connection_count: z.number(),
        profile_photo: z.string(),
        relevant_posts: z.array(z.object({
            id: z.number(),
            content: z.string(),
            author: z.string(),
            avatar: z.string(),
            timestamp: z.string(),
        })),
        is_connected: z.boolean()
    })),
})

export type ConnectionActionResponse = z.infer<typeof ConnectionActionResponseSchema>;
export type GetConnectionRequestsResponse = z.infer<typeof GetConnectionRequestsResponseSchema>;

