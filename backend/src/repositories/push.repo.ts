import { PrismaClient } from '@prisma/client';
import { WebPushSubscription } from '../types/push.type';

const prisma = new PrismaClient();

export async function saveUserSubscription(
    userId: bigint,
    subscription: WebPushSubscription
): Promise<void> {
    await prisma.push_subscriptions.create({
        data: {
            endpoint: subscription.endpoint,
            user_id: userId,
            keys: subscription.keys
        }
    });
}

export async function getUserSubscriptions(
    userId: bigint
): Promise<WebPushSubscription[]> {
    const subscriptions = await prisma.push_subscriptions.findMany({
        where: { user_id: userId }
    });

    return subscriptions.map(sub => ({
        endpoint: sub.endpoint,
        keys: (sub.keys) as Record<string, string>
    }));
}

export async function deleteUserSubscription(
    endpoint: string
): Promise<void> {
    await prisma.push_subscriptions.delete({
        where: { endpoint }
    });
}
