self.addEventListener('install', function (event) {
    self.skipWaiting(); // Immediately activate new service worker
});

self.addEventListener('activate', function (event) {
    event.waitUntil(self.clients.claim()); // Take control of all pages
});


self.addEventListener('push', function (event) {
    // Check if event.data exists
    if (!event.data) {
        // console.warn('Push event had no data');
        return;
    }

    const data = event.data.json();

    // console.log('Notification data:', data);
    const options = {
        body: data.body,
        icon: '/shell.svg',
        badge: '/shell.svg',
        data: {
            type: data.type,
            senderId: data.senderId,
        }
    };

    // console.log('Notification options:', options);

    event.waitUntil(
        self.registration.showNotification(data.title, options)
    );
});

self.addEventListener('notificationclick', function (event) {
    event.notification.close();

    // Handle different notification types
    const data = event.notification.data;

    event.waitUntil(
        clients.openWindow(getRedirectUrl(data))
    );
});

function getRedirectUrl(data) {
    switch (data.type) {
        case 'chat':
            return `/chat/${data.senderId}`;
        case 'post':
            return `//`;
        default:
            return '/';
    }
}
