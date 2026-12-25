// Keeps the client on the device, so that it opens at once and without its server. A browser runs this beside the page, and only
// over https or from the same machine. Everything but these files goes to the network as it always did.
const BUILD = 'BUILD' // scripts/build-web.sh puts a sum of all files here: a new build is another cache.
const near = /^(localhost|127\.|\[::1\])/.test(location.hostname)
const FILES = ['./', 'manifest.json', 'shell.css', 'client.js', 'core.js', 'camera.js', 'view.js', 'sheet.js', 'faces.js', 'audio.js', 'voice.js', 'icons.txt', 'icon.svg', near ? 'core.wasm' : 'core.wasm.gz']
const base = new URL('./', location.href).href

const FONT = /^fonts\/[\w-]+\.woff2$/
// Fonts are more than the client itself. Those a person's styles use are kept, and nothing fails without them.
const keepFonts = async names => {
  const kept = await caches.open(BUILD)
  await Promise.all(names.filter(n => FONT.test(n)).map(async n => { try { if (!await kept.match(n)) { const got = await fetch(n); if (got.ok) await kept.put(n, got) } } catch {} }))
}

addEventListener('install', e => {
  skipWaiting()
  e.waitUntil((async () => {
    const had = []
    for (const name of await caches.keys()) if (name !== BUILD) for (const r of await (await caches.open(name)).keys()) if (r.url.startsWith(base)) had.push(r.url.slice(base.length))
    await Promise.all([caches.open(BUILD).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-store' })))), keepFonts(had)])
  })())
})
addEventListener('message', e => { if (Array.isArray(e.data?.fonts)) e.waitUntil(keepFonts(e.data.fonts.map(f => 'fonts/' + f))) })
addEventListener('activate', e => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name !== BUILD) await caches.delete(name)
  await clients.claim()
})()))
addEventListener('notificationclick', e => {
  e.notification.close()
  const data = e.notification.data ?? {}, action = e.action || 'open'
  e.waitUntil((async () => {
    const all = await clients.matchAll({ type: 'window', includeUncontrolled: true })
    const win = all.find(c => c.url.startsWith(base)) ?? all[0]
    if (win) {
      await win.focus().catch(() => {})
      win.postMessage({ type: 'vampi-notification-action', id: data.id ?? '', ask_id: data.ask_id ?? '', page: data.page ?? '', action })
    } else if (clients.openWindow) {
      const hash = data.ask_id && action !== 'open' && action !== 'dismiss' ? `#ask/${encodeURIComponent(data.ask_id)}/${encodeURIComponent(action)}` : data.page ? `#${data.page}` : ''
      await clients.openWindow(base + hash)
    }
  })())
})
addEventListener('fetch', e => {
  const { request } = e, url = request.url.split(/[?#]/)[0]
  if (request.method !== 'GET' || !url.startsWith(base)) return
  const name = url.slice(base.length) || './', font = FONT.test(name)
  if (!font && !FILES.includes(name)) return
  e.respondWith((async () => {
    const kept = await caches.open(BUILD), had = await kept.match(name)
    if (had) return had
    const got = await fetch(request)
    if (got.ok && font) e.waitUntil(kept.put(name, got.clone()))
    return got
  })())
})
