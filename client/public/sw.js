const CACHE = 'guardher-v3'

// Save the basic files when installed
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) =>
      c.addAll(['/', '/manifest.webmanifest', '/calculator.png', '/icon-192.png', '/icon-512.png'])
    )
  )
  self.skipWaiting()
})

// Remove old versions and take control
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

// The page sends us the files it already loaded, so we keep copies
self.addEventListener('message', (event) => {
  if (event.data?.type === 'CACHE_URLS') {
    event.waitUntil(
      caches.open(CACHE).then((c) =>
        Promise.all(event.data.urls.map((u) => c.add(u).catch(() => {})))
      )
    )
  }
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.pathname.startsWith('/api')) return // never cache AI checks

  // Pages: try the internet first, otherwise use the saved app
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put('/', copy))
          return res
        })
        // No internet: use the saved app, or a plain message if nothing is saved yet
        .catch(async () => (await caches.match('/')) || offlineResponse())
    )
    return
  }

  // Files: use the saved copy right away, and refresh it in the background
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res.ok || res.type === 'opaque') {
            const copy = res.clone()
            caches.open(CACHE).then((c) => c.put(req, copy))
          }
          return res
        })
        .catch(() => cached || Response.error())
      return cached || network
    })
  )
})

// Shown only if there is no internet AND the app was never saved
function offlineResponse() {
  return new Response('Offline. Please connect to the internet once.', {
    status: 503,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
