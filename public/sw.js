const CACHE_NAME = 'gamezone-cache-v1';
const RUNTIME = 'standalone';

// Cache strategies
const CACHE_STRATEGIES = [
  'cacheFirst',
  'networkFirst',
  'networkOnly',
  'cacheOnly'
];

// Install event listener
self.addEventListener('install', (event) => {
  console.log('[SW] Install event');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Cache opened');
      return cache.addAll([]);
    })
  );
});

// Activate event
self.addEventListener('activate', (event) => {
  console.log('[SW] Activate event');
  event.waitUntil(
    caches.keys().then((keys) => {
      console.log('[SW] Cache keys:', keys);
      // Clean up old caches if needed
      return Promise.all(keys.map((key) => {
        if (key !== CACHE_NAME) {
          return caches.delete(key);
        }
      }));
    })
  );
});

// Fetch event - Main caching logic
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  console.log('[SW] Fetching:', url.pathname);

  // Skip caching for non-GET requests
  if (request.method !== 'GET') {
    event.respondWith(fetch(request));
    return;
  }

  // Skip caching for API routes (they have their own caching)
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(fetch(request));
    return;
  }

  // Cache strategy: Network First for HTML pages
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          // Check if cache is still valid (1 hour max)
          const cachedDate = cachedResponse.headers.get('date');
          const cacheAge = Date.now() - new Date(cachedDate || '').getTime();
          const maxAge = 60 * 60 * 1000; // 1 hour

          if (cacheAge < maxAge) {
            console.log('[SW] Serving from cache:', url.pathname);
            return cachedResponse;
          }
        }

        // Fetch from network
        console.log('[SW] Fetching from network:', url.pathname);
        return fetch(request).then((networkResponse) => {
          // Clone the response to cache it
          const responseToCache = networkResponse.clone();

          // Cache the response
          if (networkResponse.ok && url.pathname.startsWith('/')) {
            cache.put(request, responseToCache).then(() => {
              console.log('[SW] Cached:', url.pathname);
            }).catch((err) => {
              console.error('[SW] Cache error:', err);
            });
          }

          return networkResponse;
        });
      });
    })
  );
});

// Sync offline events
self.addEventListener('sync', (event) => {
  console.log('[SW] Sync event');
  if (event.tag === 'sync-games') {
    event.waitUntil(
      caches.open(CACHE_NAME).then((cache) => {
        return cache.addAll(['/games', '/tournaments', '/dashboard']);
      })
    );
  }
});

// Push notification handler
self.addEventListener('push', (event) => {
  console.log('[SW] Push event received');
  const data = event.data.json();

  // Show notification
  const options = {
    body: data.notification?.body || 'GameZone Notification',
    icon: data.notification?.icon || '/icons/icon-192x192.png',
    badge: data.notification?.badge || '/icons/icon-192x192.png',
    vibrate: [200, 100],
    data: {
      url: data.notification?.url || '/'
    }
  };

  event.waitUntil(
    self.registration.showNotification(data.notification?.title || 'GameZone', options)
  );
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  console.log('[SW] Notification clicked');
  event.notification.close();

  const url = event.notification.data?.url || '/';
  event.waitUntil(
    clients.openWindow(url, '_blank')
  );
});

// Background sync for gaming data
self.addEventListener('message', (event) => {
  console.log('[SW] Message received:', event.data);

  if (event.data.type === 'CACHE_GAMES') {
    // Pre-cache game data
    event.waitUntil(
      caches.open(CACHE_NAME).then((cache) => {
        const requests = event.data.games.map((game: string) => {
          return new Request(`/games/${game}`);
        });
        return Promise.all(requests.map((request) => fetch(request))).then((responses) => {
          responses.forEach((response, index) => {
            if (response.ok) {
              cache.put(request, response);
            }
          });
        });
      })
    );
  }

  if (event.data.type === 'CLEAR_CACHE') {
    // Clear cache
    caches.keys().then((keys) => {
      return Promise.all(keys.map((key) => caches.delete(key)));
    });
  }

  if (event.data.type === 'SKIP_WAITING') {
    // Skip waiting phase (for updates)
    self.skipWaiting();
  }
});

export type {};
