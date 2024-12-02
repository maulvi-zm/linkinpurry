import { api } from '@/lib/axios';

export function isPushNotificationSupported(): boolean {
    return 'serviceWorker' in navigator && 'PushManager' in window;
}

export function base64ToUint8Array(base64: string): Uint8Array {
    const padding = '='.repeat((4 - base64.length % 4) % 4);
    const base64Padded = base64.replace(/-/g, '+').replace(/_/g, '/') + padding;

    const rawData = window.atob(base64Padded);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }

    return outputArray;
}

export const requestNotificationPermission = async (): Promise<boolean> => {
    if (!isPushNotificationSupported()) {
        console.warn('Push notifications not supported');
        return false;
    }

    const permission = await Notification.requestPermission();
    return permission === 'granted';
}

export const subscribeToPushNotifications = async (vapidPublicKey: string) => {
    try {
        // Check if permission is granted
        const isPermissionGranted = await requestNotificationPermission();
        if (!isPermissionGranted) {
            return {
                success: false,
                message: 'Notification permission denied'
            };
        }
        // Register service worker
        const registration = await navigator.serviceWorker.register('/service-worker.js');

        // Subscribe to push notifications
        const subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: base64ToUint8Array(vapidPublicKey)
        });

        // Send subscription to backend
        const response = await api.post('/api/push/subscribe', {
            endpoint: subscription.endpoint,
            keys: {
                p256dh: subscription.toJSON().keys!.p256dh,
                auth: subscription.toJSON().keys!.auth
            }
        });

        return response.data;
    } catch (error) {
        console.error('Push subscription error:', error);
        return {
            success: false,
            message: error instanceof Error ? error.message : 'Unknown error'
        };
    }
}

export const unsubscribeFromPushNotifications = async (endpoint: string) => {
    try {
        const response = await api.delete('/api/push/unsubscribe', {
            data: { endpoint }
        });

        return response.data;
    } catch (error) {
        console.error('Push unsubscription error:', error);
        return {
            success: false,
            message: error instanceof Error ? error.message : 'Unknown error'
        };
    }
}
