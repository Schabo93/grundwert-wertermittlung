const CACHE_NAME = 'immo-rechner-v7';
const ASSETS = [
    './',
    './index.html',
    './styles.css',
    './script.js',
    './icon-192.jpg',
    './icon-512.jpg',
    './lib/chart.js',
    './lib/pdf.min.js',
    './lib/pdf.worker.min.js'
];

self.addEventListener('install', (e) => {
    self.skipWaiting(); // Force activate new service worker immediately
    e.waitUntil(
        caches.open(CACHE_NAME)
        .then(cache => cache.addAll(ASSETS))
    );
});

self.addEventListener('activate', (e) => {
    e.waitUntil(clients.claim()); // Take control of all clients immediately
    const cacheWhitelist = [CACHE_NAME];
    e.waitUntil(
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

self.addEventListener('fetch', (e) => {
    e.respondWith(
        caches.match(e.request)
        .then(response => {
            // Fallback to network if not in cache
            return response || fetch(e.request);
        })
    );
});
