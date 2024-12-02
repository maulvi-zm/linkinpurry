import * as webpush from 'web-push';

export function generateVAPIDKeys() {
    const vapidKeys = webpush.generateVAPIDKeys();
    return {
        publicKey: vapidKeys.publicKey,
        privateKey: vapidKeys.privateKey
    };
}

console.log(generateVAPIDKeys());

// Store these keys securely in environment variables
// VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY
