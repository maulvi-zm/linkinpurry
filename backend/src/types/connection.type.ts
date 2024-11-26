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

export const ConnectionActionRequestSchema = z.object({
    fromId: z.string(),
})

export const RequestConnectionSchema = z.object({
    success: z.boolean(),
    message: z.string(),
    body: z.array(z.object({
        createdAt: z.string(),
    })),
})

export const RequestConnectionResponseSchema = z.object({
    success: z.boolean(),
    message: z.string(),
})

export type ConnectionActionResponse = z.infer<typeof ConnectionActionResponseSchema>;
export type GetConnectionRequestsResponse = z.infer<typeof GetConnectionRequestsResponseSchema>;
export type ConnectionActionRequest = z.infer<typeof ConnectionActionRequestSchema>;
