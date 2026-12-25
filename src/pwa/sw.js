/**
 * Service worker: lets the app open without a connection.
 * The build fills in VERSION and FILES (see offlineSupport in vite.config.js).
 */
/* global VERSION, FILES */

// sabo.sh hosts other apps, so only ever touch caches that start with this
const PREFIX = 'cat-app-'
const CACHE = PREFIX + VERSION

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)))
    )
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return

  // Pages: the newest version when online, the saved one when not
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match(self.registration.scope, { cacheName: CACHE })))
    return
  }
  // Files have a new name whenever they change, so a saved copy is always right
  event.respondWith(caches.match(request, { cacheName: CACHE }).then((hit) => hit ?? fetch(request)))
})
