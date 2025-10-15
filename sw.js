// Service Worker for Spell-It Kids PWA
const CACHE_NAME = 'spell-it-kids-v1.2.0';
const urlsToCache = [
  '/',
  '/index.html',
  '/pages/level_selection.html',
  '/pages/main_game_screen.html',
  '/pages/test_report.html',
  '/css/main.css',
  '/css/tailwind.css',
  '/public/manifest.json',
  '/public/favicon.ico',
  // Add font cache
  'https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap',
  // Add external scripts
  'https://static.rocket.new/rocket-web.js',
  'https://static.rocket.new/rocket-shot.js'
];

// Install event - cache resources
self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function(cache) {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
      .catch(function(error) {
        console.log('Cache failed:', error);
      })
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', function(event) {
  event.respondWith(
    caches.match(event.request)
      .then(function(response) {
        // Cache hit - return response
        if (response) {
          return response;
        }

        // Clone the request
        const fetchRequest = event.request.clone();

        return fetch(fetchRequest).then(
          function(response) {
            // Check if we received a valid response
            if(!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // Clone the response
            const responseToCache = response.clone();

            caches.open(CACHE_NAME)
              .then(function(cache) {
                cache.put(event.request, responseToCache);
              });

            return response;
          }
        );
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', function(event) {
  const cacheWhitelist = [CACHE_NAME];
  
  event.waitUntil(
    caches.keys().then(function(cacheNames) {
      return Promise.all(
        cacheNames.map(function(cacheName) {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Handle background sync for offline functionality
self.addEventListener('sync', function(event) {
  if (event.tag === 'background-sync') {
    event.waitUntil(
      // Handle any background sync operations
      console.log('Background sync triggered')
    );
  }
});

// Handle push notifications (future feature)
self.addEventListener('push', function(event) {
  const options = {
    body: event.data ? event.data.text() : 'New content available!',
    icon: '/public/favicon.ico',
    badge: '/public/favicon.ico',
    vibrate: [200, 100, 200],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'Play Now!',
        icon: '/public/favicon.ico'
      },
      {
        action: 'close',
        title: 'Close',
        icon: '/public/favicon.ico'
      }
    ]
  };

  event.waitUntil(
    self.registration.showNotification('Spell-It Kids', options)
  );
});

// Handle notification click
self.addEventListener('notificationclick', function(event) {
  event.notification.close();

  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});