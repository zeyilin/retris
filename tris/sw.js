/* TRIS service worker — offline app shell.
 *
 * Bump CACHE_VERSION whenever any shell asset changes so clients pick up the
 * new files (old caches are removed on activate).
 */
const CACHE_VERSION = 'tris-v2';

// Resolve everything relative to the SW scope so this works at a domain root
// (zeyilin.com/) or under a sub-path alike.
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/main.css',
  './css/layout.css',
  './css/components.css',
  './css/game.css',
  './css/animations.css',
  './js/utils.js',
  './js/storage.js',
  './js/tetromino.js',
  './js/board.js',
  './js/renderer.js',
  './js/controls.js',
  './js/game.js',
  './js/main.js',
  './js/pwa.js',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
].map(p => new URL(p, self.registration.scope).toString());

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      // Best-effort precache: never let one 404 abort the whole install.
      .then(cache => Promise.all(
        ASSETS.map(url => cache.add(url).catch(() => null))
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navigations: network-first so a fresh index.html arrives when online,
  // falling back to the cached shell when offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then(c => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req).then(r => r || caches.match(new URL('./index.html', self.registration.scope).toString())))
    );
    return;
  }

  // Everything else: stale-while-revalidate. Serve the cached copy instantly
  // (works offline) while refreshing it in the background, so a redeploy of the
  // CSS/JS lands on the next load without needing a CACHE_VERSION bump.
  event.respondWith(
    caches.match(req).then(cached => {
      const network = fetch(req).then(res => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
