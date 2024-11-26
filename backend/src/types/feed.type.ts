import { z } from '@hono/zod-openapi';

export const FeedRequestSchema = z.object({
    content: z.string(),
});

export const CreateFeedResponseSchema = z.object({
    success: z.boolean(),
    message: z.string(),
});
export const EditFeedSchema = z.object({
    content: z.string(),
})

export const FeedResponseSchema = z.object({
    success: z.boolean(),
    message: z.string(),
    body: z.object({
        content: z.string(),
        updatedAt: z.string(),
        creatorId: z.string(),
        creatorName: z.string().nullable(),
        creatorPhoto: z.string(),
    }),
});

export type FeedResponse = z.infer<typeof FeedResponseSchema>;
export type FeedRequest = z.infer<typeof FeedRequestSchema>;
export type EditFeed = z.infer<typeof EditFeedSchema>;
