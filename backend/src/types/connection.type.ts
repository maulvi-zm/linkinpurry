import { z } from "@hono/zod-openapi";

export const ConnectionActionResponseSchema = z.object({
    success: z.boolean(),
    message: z.string(),
})

export const GetConnectionRequestsResponseSchema = z.object({
    success: z.boolean(),
    message: z.string(),
    body: z.array(z.object({
        fromId: z.string(),
        createdAt: z.string(),
    })),
})

export const RequestConnectionResponseSchema = z.object({
    success: z.boolean(),
    message: z.string(),
})

export const getAllConnectionsSchema = z.object({
    success: z.boolean(),
    message: z.string(),
    body: z.array(z.object({
        id: z.string(),
        username: z.string(),
        fullName: z.string().nullable(),
        profile_photo: z.any().openapi({
            type: 'string' as const,
            format: 'binary' as const,
        })
    })),
})

export type ConnectionActionResponse = z.infer<typeof ConnectionActionResponseSchema>;
export type GetConnectionRequestsResponse = z.infer<typeof GetConnectionRequestsResponseSchema>;

