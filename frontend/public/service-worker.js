self.addEventListener('push', function (event) {
    const data = event.data.json();

    const options = {
        body: data.body,
        icon: '/icons/notification-icon.png',
        badge: '/icons/notification-badge.png',
        data: data.data
    };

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
            return `/post/${data.postId}`;
        default:
            return '/';
    }
}
