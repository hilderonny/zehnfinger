// Service worker: caches every file of app/ for offline use (cache-first).
// Bump CACHE when a file changes; tests/unit/sw-assets.test.mjs checks that ASSETS lists every file in app/.
const CACHE = 'zehnfinger-v31';
const ASSETS = [
  './',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon.svg',
  'index.html',
  'manifest.webmanifest',
  'src/audio.js',
  'src/badges-view.js',
  'src/break-timer.js',
  'src/certificate-view.js',
  'src/combo.js',
  'src/diagnosis-view.js',
  'src/ghost-fingers.js',
  'src/ghost-view.js',
  'src/key-diagnosis.js',
  'src/key-stats.js',
  'src/keyboard-view.js',
  'src/knowledge-texts.js',
  'src/knowledge-view.js',
  'src/layout.js',
  'src/lesson-overview-view.js',
  'src/lessons.js',
  'src/main.js',
  'src/meteor-game.js',
  'src/meteor-view.js',
  'src/progress.js',
  'src/race-game.js',
  'src/race-view.js',
  'src/result-view.js',
  'src/rewards.js',
  'src/save-state-view.js',
  'src/save-state.js',
  'src/scoring.js',
  'src/sound.js',
  'src/star-map-view.js',
  'src/star-map.js',
  'src/storage.js',
  'src/text-generator.js',
  'src/theme.js',
  'src/typing-session.js',
  'src/word-list.js',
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
