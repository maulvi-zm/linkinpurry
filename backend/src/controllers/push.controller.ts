import { createAuthRouter } from '../utils/router';
import { getPublicKeyRoute, subscribeRoute, unsubscribeRoute } from '../routes/push.route';
import { saveUserSubscription, deleteUserSubscription, getUserSubscriptions } from '../repositories/push.repo';
import webpush from 'web-push';
import { getAllConnections } from '../repositories/connection.repo';

const VAPID_PUBLIC_KEY = "BKQFm4_0bhTEXuV1YX6oHQAX9rrRcyBUHzbvBsE8FfXaHqIzgVoxirqugvHveorjIC1JPx2clvaVn5vAOZOJCYs";
const VAPID_PRIVATE_KEY = "9CHa7F2dUa-0HDnlhvx-gSg_k9ApO-VZw08AjqafPjc";

console.log('VAPID_PUBLIC_KEY', VAPID_PUBLIC_KEY);
console.log('VAPID_PRIVATE_KEY', VAPID_PRIVATE_KEY);

// Configure web push
webpush.setVapidDetails(
    "mailto: <maulvizm@gmail.com>",
    "BKQFm4_0bhTEXuV1YX6oHQAX9rrRcyBUHzbvBsE8FfXaHqIzgVoxirqugvHveorjIC1JPx2clvaVn5vAOZOJCYs",
    "9CHa7F2dUa-0HDnlhvx-gSg_k9ApO-VZw08AjqafPjc"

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

export async function sendPushNotification(
    userId: bigint,
    notification: {
        title: string,
        body: string,
        data?: any
    }
) {
    try {
        // Add more verbose logging
        console.log('Attempting to send notification to userId:', userId);

        const subscriptions = await getUserSubscriptions(userId);
        console.log('Subscriptions found:', subscriptions.length);

        if (subscriptions.length === 0) {
            console.warn('No subscriptions found for user');
            return;
        }

        console.log('Sending push notification to', userId, subscriptions);

        const promises = subscriptions.map(async (subscription) => {
            try {
                console.log('Attempting to send to endpoint:', subscription.endpoint);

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

                console.log('Notification sent successfully to', subscription.endpoint);
            } catch (error) {
                console.error('Failed to send push notification', error);

                if (error instanceof webpush.WebPushError) {
                    console.error('WebPush Error Details:', {
                        statusCode: error.statusCode,
                        body: error.body,
                        headers: error.headers
                    });
                }

                if (error instanceof webpush.WebPushError && error.statusCode === 410) {
                    await deleteUserSubscription(subscription.endpoint);
                }
            }
        });

        await Promise.all(promises);
    } catch (error) {
        console.error('Error sending push notifications', error);

        // Log additional details if it's an error object
        if (error instanceof Error) {
            console.error('Error Name:', error.name);
            console.error('Error Message:', error.message);
            console.error('Error Stack:', error.stack);
        }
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
    const connections = await getAllConnections(userId);

    console.log('Connections found:', connections.length);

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

