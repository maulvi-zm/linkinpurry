import * as webpush from 'web-push';

export function generateVAPIDKeys() {
    const vapidKeys = webpush.generateVAPIDKeys();
    return {
        publicKey: vapidKeys.publicKey,
        privateKey: vapidKeys.privateKey
    };
}

