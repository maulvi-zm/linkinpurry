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

        const ready = await navigator.serviceWorker.ready;
        // Subscribe to push notifications
        const subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: vapidPublicKey
        });

        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.ready.then((registration) => {
                console.log('Service Worker registered with scope:', registration.scope);
            }).catch((error) => {
                console.error('Service Worker registration failed:', error);
            });
        }
        // Send subscription to backend
        const response = await api.post('/push/subscribe', JSON.stringify(subscription));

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
        const response = await api.delete('/push/unsubscribe', {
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
