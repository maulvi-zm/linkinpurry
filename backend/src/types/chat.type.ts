import { z } from 'zod';

export const GetAllChatSchema = z.object({
    success: z.boolean(),
    message: z.string(),
    body: z.array(z.object({
        userId: z.string(),
        userName: z.string(),
        lastMessage: z.string(),
        timestamp: z.string(),
    })),
})

export const GetMessageHistorySchema = z.object({
    success: z.boolean(),
    message: z.string(),
    body: z.array(z.object({
        user: z.string().nullable(),
        message: z.string(),
        timestamp: z.string(),
        from_id: z.string(),
        to_id: z.string(),
        id: z.string(),
    })),
})

export type GetMessageHistory = z.infer<typeof GetMessageHistorySchema>;
export type GetALlChat = z.infer<typeof GetAllChatSchema>;
