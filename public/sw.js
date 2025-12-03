// Define a cache name
const CACHE_NAME = 'vimore-cache-v1';

// List of files to cache
const urlsToCache = [
  '/',
  '/offline.html',
  '/styles/globals.css', // Adjust this path if needed
  // Add other critical assets like your logo, main JS bundles, etc.
  // Note: Next.js generates hashed filenames, so a more robust strategy
  // would be needed for a production build, often using a build-time script.
  // For this prototype, we'll keep it simple.
];

// Install a service worker
self.addEventListener('install', event => {
  // Perform install steps
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function(cache) {
        console.log('Opened cache');
        // Create a fallback page for offline viewing
        return fetch('offline.html').then(response => {
          cache.put('offline.html', response);
          return cache.addAll(urlsToCache.filter(url => url !== 'offline.html'));
        });
      })
  );
});

// Cache and return requests
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(function(response) {
        // Cache hit - return response
        if (response) {
          return response;
        }
        return fetch(event.request).catch(function() {
          // If fetch fails (e.g., user is offline), return the offline page.
          return caches.match('offline.html');
        });
      })
  );
});

// Update a service worker
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});
