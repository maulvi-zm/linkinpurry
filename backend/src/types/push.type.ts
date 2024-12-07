import { z } from 'zod';

export const GetPublicKeySchema = z.object({
    success: z.boolean(),
    message: z.string(),
    body: z.object({
        key: z.string()
    })
});

export const WebPushSubscriptionSchema = z.object({
    endpoint: z.string(),
    keys: z.record(z.string(), z.string())
});

export const PushResponseSchema = z.object({
    success: z.boolean(),
    message: z.string(),
});

export const PushNotificationSchema = z.object({
    type: z.enum(['chat', 'post', 'connection']),
    content: z.string(),
    sender_id: z.bigint(),
    reference_id: z.bigint().optional()
});

export type PushNotification = z.infer<typeof PushNotificationSchema>;
export type PushResponse = z.infer<typeof PushResponseSchema>;
export type WebPushSubscription = z.infer<typeof WebPushSubscriptionSchema>;
export type GetPublicKeyResponse = z.infer<typeof GetPublicKeySchema>;
