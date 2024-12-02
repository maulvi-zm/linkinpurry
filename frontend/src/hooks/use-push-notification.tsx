import { useState, useEffect } from 'react';
import { isPushNotificationSupported, subscribeToPushNotifications, unsubscribeFromPushNotifications } from '../services/push.service';
import { api } from '@/lib/axios';

export function usePushNotifications() {
    const [isSupported, setIsSupported] = useState(false);
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setIsSupported(isPushNotificationSupported());
    }, []);

    const subscribe = async () => {
        try {
            const response = await api.get('/push/vapid');

            const vapidPublicKey = response.data.body.key;
            const result = await subscribeToPushNotifications(vapidPublicKey);

            if (result.success) {
                setIsSubscribed(true);
                setError(null);
            } else {
                setIsSubscribed(false);
                setError(result.message);
            }

            return result;
        } catch (err) {
            setIsSubscribed(false);
            setError('Failed to subscribe to push notifications');
            return {
                success: false,
                message: 'Failed to subscribe to push notifications'
            };
        }
    };

    const unsubscribe = async () => {
        try {
            const registration = await navigator.serviceWorker.ready;
            const subscription = await registration.pushManager.getSubscription();

            if (!subscription) {
                setIsSubscribed(false);
                return {
                    success: true,
                    message: 'No active subscription'
                };
            }

            // Unsubscribe
            const result = await unsubscribeFromPushNotifications(
                subscription.endpoint
            );

            if (result.success) {
                // Unsubscribe from push manager
                await subscription.unsubscribe();
                setIsSubscribed(false);
                setError(null);
            } else {
                setError(result.message);
            }

            return result;
        } catch (err) {
            setError('Failed to unsubscribe from push notifications');
            return {
                success: false,
                message: 'Failed to unsubscribe from push notifications'
            };
        }
    };

    return {
        isSupported,
        isSubscribed,
        error,
        subscribe,
        unsubscribe
    };
}
