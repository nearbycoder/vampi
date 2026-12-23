// Keeps the client on the device, so that it opens at once and without its server. A browser runs this beside the page, and only
// over https or from the same machine. Everything but these files goes to the network as it always did.
const BUILD = 'BUILD' // scripts/build-web.sh puts a sum of all files here: a new build is another cache.
const near = /^(localhost|127\.|\[::1\])/.test(location.hostname)
const FILES = ['./', 'manifest.json', 'shell.css', 'client.js', 'core.js', 'view.js', 'sheet.js', 'faces.js', 'icons.txt', 'icon.svg', near ? 'core.wasm' : 'core.wasm.gz']
const base = new URL('./', location.href).href

addEventListener('install', e => {
  skipWaiting()
  e.waitUntil(caches.open(BUILD).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-store' })))))
})
addEventListener('activate', e => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name !== BUILD) await caches.delete(name)
  await clients.claim()
})()))
addEventListener('fetch', e => {
  const { request } = e, url = request.url.split(/[?#]/)[0]
  if (request.method !== 'GET' || !url.startsWith(base)) return
  const name = url.slice(base.length) || './', font = /^fonts\/[\w-]+\.woff2$/.test(name)
  if (!font && !FILES.includes(name)) return
  e.respondWith((async () => {
    const kept = await caches.open(BUILD), had = await kept.match(name)
    if (had) return had
    const got = await fetch(request)
    if (got.ok && font) e.waitUntil(kept.put(name, got.clone()))
    return got
  })())
})
