// Service worker: caches every file of app/ for offline use (cache-first).
// Bump CACHE when a file changes; tests/unit/sw-assets.test.mjs checks that ASSETS lists every file in app/.
const CACHE = 'zehnfinger-v3';
const ASSETS = [
  './',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon.svg',
  'index.html',
  'manifest.webmanifest',
  'src/exercise-text.js',
  'src/keyboard-view.js',
  'src/layout.js',
  'src/main.js',
  'src/theme.js',
  'src/typing-session.js',
  'styles.css',
  'sw.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.match(event.request).then((cached) => cached ?? fetch(event.request)));
});
