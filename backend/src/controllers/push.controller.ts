import { createAuthRouter } from '../utils/router';
import { getPublicKeyRoute, subscribeRoute, unsubscribeRoute } from '../routes/push.route';
import { saveUserSubscription, deleteUserSubscription, getUserSubscriptions } from '../repositories/push.repo';
import webpush from 'web-push';
import { getAllConnections } from '../repositories/connection.repo';

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || '';
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || '';

// Configure web push
webpush.setVapidDetails(
    'mailto:maulvizm@gmail.com',
    VAPID_PUBLIC_KEY,
    VAPID_PRIVATE_KEY
);

export const pushRouter = createAuthRouter();

pushRouter.openapi(getPublicKeyRoute, async (c) => {
    return c.json({
        success: true,
        message: 'Public key retrieved',
        body: {
            key: VAPID_PUBLIC_KEY
        }
    }, 200);
})

pushRouter.openapi(subscribeRoute, async (c) => {
    try {
        const subscription = await c.req.json();
        const userId = BigInt(c.get('user').userId);

        await saveUserSubscription(userId, subscription);

        return c.json({
            success: true,
            message: 'Push subscription saved successfully'
        }, 200);
    } catch (error) {
        console.error('Push subscription error:', error);
        return c.json({
            success: false,
            message: 'Failed to save push subscription'
        }, 500);
    }
});

pushRouter.openapi(unsubscribeRoute, async (c) => {
    try {
        const { endpoint } = await c.req.json();

        await deleteUserSubscription(endpoint);

        return c.json({
            success: true,
            message: 'Push unsubscription successful'
        }, 200);
    } catch (error) {
        console.error('Push unsubscription error:', error);
        return c.json({
            success: false,
            message: 'Failed to unsubscribe'
        }, 500);
    }
});

// Utility function to send push notifications
export async function sendPushNotification(
    userId: bigint,
    notification: {
        title: string,
        body: string,
        data?: any
    }
) {
    try {
        // Get user's push subscriptions
        const subscriptions = await getUserSubscriptions(userId);

        // Send notification to each subscription
        const promises = subscriptions.map(async (subscription) => {
            try {
                await webpush.sendNotification(
                    {
                        endpoint: subscription.endpoint,
                        keys: {
                            p256dh: subscription.keys.p256dh,
                            auth: subscription.keys.auth
                        }
                    },
                    JSON.stringify({
                        title: notification.title,
                        body: notification.body,
                        data: notification.data
                    })
                );
            } catch (error) {
                console.error('Failed to send push notification', error);
                // Optionally remove invalid subscriptions
                if (error instanceof webpush.WebPushError && error.statusCode === 410) {
                    await deleteUserSubscription(subscription.endpoint);
                }
            }
        });

        await Promise.all(promises);
    } catch (error) {
        console.error('Error sending push notifications', error);
    }
}

// Example notification sending functions
export async function sendChatNotification(
    senderId: bigint,
    recipientId: bigint,
    message: string
) {
    await sendPushNotification(recipientId, {
        title: 'New Message',
        body: `New message from ${senderId}`,
        data: {
            type: 'chat',
            senderId: senderId.toString(),
            message
        }
    });
}

export async function sendNewPostNotification(
    userId: bigint,
    postId: bigint
) {
    // Fetch user's connections and send notifications
    const connections = await getAllConnections(userId);

    const notificationPromises = connections.map(connection =>
        sendPushNotification(connection.connection_from[0].from_id, {
            title: 'New Post',
            body: `${userId} has a new post`,
            data: {
                type: 'post',
                userId: userId.toString(),
                postId: postId.toString()
            }
        })
    );

    await Promise.all(notificationPromises);
}

