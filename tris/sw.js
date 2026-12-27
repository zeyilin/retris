/* TRIS service worker — cache-first app shell.
 *
 * build.mjs inlines the CSS and JS into index.html and replaces __BUILD__ with
 * a hash of the site. A deploy therefore changes this file, the browser
 * installs the new worker in the background, and the next launch is up to date.
 * Launches themselves never wait on the network.
 */
const BUILD = '__BUILD__';
const CACHE = `tris-${BUILD}`;

const SHELL = self.registration.scope;
const EXTRAS = ['manifest.webmanifest', 'icons/icon.svg'].map(p => new URL(p, SHELL).href);

async function install() {
  const cache = await caches.open(CACHE);

  // The shell stays cached until the next deploy, so skip the HTTP cache and
  // refuse a stale CDN copy. A failed install keeps the old worker running and
  // is retried on a later visit.
  const shell = await fetch(SHELL, { cache: 'reload' });
  if (!shell.ok || !(await shell.clone().text()).includes(BUILD)) {
    throw new Error('Shell does not match this build');
  }
  await cache.put(SHELL, shell);

  await Promise.all(EXTRAS.map(url => cache.add(new Request(url, { cache: 'reload' })).catch(() => null)));
  await self.skipWaiting();
}

async function activate() {
  // The origin hosts other projects too: only ever delete our own caches.
  const keys = await caches.keys();
  await Promise.all(keys.filter(k => k.startsWith('tris-') && k !== CACHE).map(k => caches.delete(k)));
  await self.clients.claim();
}

self.addEventListener('install', event => event.waitUntil(install()));
self.addEventListener('activate', event => event.waitUntil(activate()));

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  const url = event.request.url.split(/[?#]/)[0];
  const key = url === `${SHELL}index.html` ? SHELL : url;
  if (key !== SHELL && !EXTRAS.includes(key)) return;

  event.respondWith(
    caches.open(CACHE)
      .then(cache => cache.match(key))
      .then(cached => cached || fetch(event.request))
  );
});
