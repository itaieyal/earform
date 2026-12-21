const version = "0e3bdb05b0840e06"
const assets = ["NOTICES.txt","afterglow.png","assets/index-BakHK_Tr.css","assets/index-DbonHsVL.js","assets/inter-latin-wght-normal-B-_oQOMI.woff2","earform.svg","icon-192.png","icon-512.png","index.html","manifest.webmanifest","register.js","tracks/afterglow.mp3","tracks/flux.mp3","tracks/side-street.mp3"]
// The build supplies version and assets. Limit access and cleanup to this app's scope.
const scope = self.registration.scope
const prefix = 'earform-web:' + scope + ':'
const name = prefix + version
const urls = new Set(assets.map((path) => new URL(path, scope).href))
self.addEventListener('install', (event) => {
  // Let a refresh pick up a complete update even when another tab stays open.
  event.waitUntil(
    caches
      .open(name)
      .then((cache) => cache.addAll([...urls]))
      .then(() => self.skipWaiting()),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== name) await caches.delete(key)
      }
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const target = new URL(request.url)
  if (request.mode === 'navigate') target.search = ''
  const url = target.href === scope ? new URL('index.html', scope).href : target.href
  if (!urls.has(url)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(name)
      return (await cache.match(url)) ?? fetch(request)
    })(),
  )
})
