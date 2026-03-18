self.addEventListener('push', function(event) {
  const data = event.data?.json() ?? {};
  const title = data.title || '🚨 Emergency – Share Up';
  const options = {
    body: data.body || 'Someone needs urgent help!',
    icon: '/vite.svg',
    badge: '/vite.svg',
    vibrate: [200, 100, 200, 100, 200],
    tag: 'emergency',
    data: { url: data.url || '/emergency' },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data.url || '/emergency')
  );
});