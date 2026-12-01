const CACHE_NAME = 'owl-dee-way-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(['/'])));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok && event.request.url.startsWith(self.location.origin)) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('/')))
  );
});

self.addEventListener('push', (event) => {
  let payload = {};
  if (event.data) {
    try {
      payload = event.data.json();
    } catch (error) {
      payload = { body: event.data.text() };
    }
  }

  if (payload.data?.source === 'firebase') return;

  event.waitUntil(
    self.registration.showNotification(payload.title || 'OWL DEE WAY update', {
      body: payload.body || 'You have a new marketplace notification.',
      data: payload.data || {},
      tag: payload.data?.orderId ? `order-${payload.data.orderId}` : undefined,
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const requestedUrl = event.notification.data?.url;
  const candidateUrl = typeof requestedUrl === 'string'
    ? new URL(requestedUrl, self.location.origin)
    : new URL('/', self.location.origin);
  const targetUrl = candidateUrl.origin === self.location.origin
    ? candidateUrl
    : new URL('/', self.location.origin);

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      const appClient = windowClients.find((client) => new URL(client.url).origin === self.location.origin);
      if (appClient) {
        return appClient.navigate(targetUrl.href).then((navigatedClient) => (navigatedClient || appClient).focus());
      }
      return clients.openWindow(targetUrl.href);
    })
  );
});

const firebaseConfigJson = new URL(self.location.href).searchParams.get('firebaseConfig');
if (firebaseConfigJson) {
  try {
    importScripts(
      'https://www.gstatic.com/firebasejs/13.4.0/firebase-app-compat.js',
      'https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging-compat.js'
    );
    firebase.initializeApp(JSON.parse(firebaseConfigJson));
    firebase.messaging().onBackgroundMessage((payload) => {
      const data = payload.data || {};
      const title = data.title || payload.notification?.title || 'OWL DEE WAY update';
      return self.registration.showNotification(title, {
        body: data.body || payload.notification?.body || 'You have a new order update.',
        icon: '/favicon.ico',
        tag: data.tag || (data.orderId ? `order-${data.orderId}` : undefined),
        data: { url: data.url || '/admin', orderId: data.orderId || '' },
      });
    });
  } catch (error) {
    console.error('Could not initialize Firebase messaging in the service worker:', error.message);
  }
}
