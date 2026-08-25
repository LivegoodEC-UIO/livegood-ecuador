// ============================================
// SERVICE WORKER - LIVEGOOD DESDE ECUADOR
// ============================================

const CACHE_NAME = 'livegood-ec-v1';
const STATIC_ASSETS = [
  '/livegood-ecuador/',
  '/livegood-ecuador/index.html',
  '/livegood-ecuador/admin.html',
  '/livegood-ecuador/css/styles.css',
  '/livegood-ecuador/js/config.js',
  '/livegood-ecuador/js/knowledge-base.js',
  '/livegood-ecuador/js/chat-engine.js',
  '/livegood-ecuador/js/leads.js',
  '/livegood-ecuador/js/analytics.js',
  '/livegood-ecuador/js/pwa.js',
  '/livegood-ecuador/js/app.js',
  '/livegood-ecuador/js/admin.js',
  '/livegood-ecuador/data/livegood.json'
];

// Instalación
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    }).catch(() => {
      // Silenciar errores de caché para que no falle la instalación
    })
  );
  self.skipWaiting();
});

// Activación
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

// Fetch
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).catch(() => {
        // Fallback offline para HTML
        if (event.request.destination === 'document') {
          return caches.match('/livegood-ecuador/index.html');
        }
      });
    })
  );
});
