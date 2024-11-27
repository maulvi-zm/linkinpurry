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
    content: z.string(),
    updatedAt: z.string(),
    creatorId: z.string(),
    creatorName: z.string().nullable(),
    creatorPhoto: z.string(),
});

export const GetFeedsResponseSchema = z.object({
    success: z.boolean(),
    message: z.string(),
    data: z.object({
        feeds: z.array(FeedResponseSchema),
        nextCursor: z.string().optional().nullable()
    })
});

export const PaginationResponseSchema = z.object({
    feeds: z.array(FeedResponseSchema),
    nextCursor: z.string().optional().nullable()
});

export type FeedResponse = z.infer<typeof FeedResponseSchema>;
export type FeedRequest = z.infer<typeof FeedRequestSchema>;
export type EditFeed = z.infer<typeof EditFeedSchema>;
export type GetFeedsResponse = z.infer<typeof GetFeedsResponseSchema>;
export type CreateFeedResponse = z.infer<typeof CreateFeedResponseSchema>;
export type PaginationResponse = z.infer<typeof PaginationResponseSchema>;
