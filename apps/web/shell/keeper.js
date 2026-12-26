// Keeps the client on the device, so that it opens at once and without its server. A browser runs this beside the page, and only
// over https or from the same machine. Everything but these files goes to the network as it always did.
const BUILD = 'BUILD' // scripts/build-web.sh puts a sum of all files here: a new build is another cache.
const near = /^(localhost|127\.|\[::1\])/.test(location.hostname)
const FILES = ['./', 'manifest.json', 'shell.css', 'client.js', 'core.js', 'camera.js', 'view.js', 'sheet.js', 'faces.js', 'audio.js', 'voice.js', 'icons.txt', 'icon.svg', near ? 'core.wasm' : 'core.wasm.gz']
const base = new URL('./', location.href).href

const FONT = /^fonts\/[\w-]+\.woff2$/
const MAX_FONTS = 64

const fontNameOf = url => {
  const clean = String(url || '').split(/[?#]/)[0]
  if (!clean.startsWith(base)) return null
  const name = clean.slice(base.length)
  return FONT.test(name) ? name : null
}

const pruneFonts = async (cache, max = MAX_FONTS) => {
  const keys = await cache.keys()
  const fonts = keys.filter(req => fontNameOf(req.url) !== null)
  if (fonts.length <= max) return 0
  const excess = fonts.slice(0, fonts.length - max)
  await Promise.all(excess.map(req => cache.delete(req)))
  return excess.length
}

const offlineResponse = () => new Response('Offline', {
  status: 503,
  statusText: 'Service Unavailable',
  headers: { 'Content-Type': 'text/plain; charset=utf-8' },
})

// Fonts are more than the client itself. Those a person's styles use are kept, and nothing fails without them.
const keepFonts = async names => {
  const kept = await caches.open(BUILD)
  const seen = new Set()
  const allowed = []
  for (const raw of names) {
    if (typeof raw !== 'string') continue
    const n = raw.split(/[?#]/)[0]
    if (!FONT.test(n) || seen.has(n)) continue
    seen.add(n)
    allowed.push(n)
  }
  const batch = allowed.slice(-MAX_FONTS)
  const fetched = await Promise.all(batch.map(async n => {
    try {
      if (await kept.match(n)) return null
      const got = await fetch(n)
      return got && got.ok ? [n, got] : null
    } catch { return null }
  }))
  for (const item of fetched) {
    if (item) await kept.put(item[0], item[1])
  }
  await pruneFonts(kept, MAX_FONTS)
}

addEventListener('install', e => {
  skipWaiting()
  e.waitUntil((async () => {
    const had = []
    for (const name of await caches.keys()) {
      if (name !== BUILD) {
        for (const r of await (await caches.open(name)).keys()) {
          const fn = fontNameOf(r.url)
          if (fn) had.push(fn)
        }
      }
    }
    await Promise.all([
      caches.open(BUILD).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-store' })))),
      keepFonts(had),
    ])
  })())
})

addEventListener('message', e => {
  if (Array.isArray(e.data?.fonts)) {
    e.waitUntil(keepFonts(e.data.fonts
      .filter(f => typeof f === 'string')
      .map(f => (f.startsWith('fonts/') ? f : 'fonts/' + f))))
  }
})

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
  const name = url.slice(base.length) || './'
  const font = FONT.test(name)
  const isNav = request.mode === 'navigate'
  if (!isNav && !font && !FILES.includes(name)) return

  e.respondWith((async () => {
    const kept = await caches.open(BUILD)
    if (isNav) {
      if (name === './' || name === 'index.html') {
        const had = await kept.match('./')
        if (had) return had
        try {
          const got = await fetch(request)
          if (got && got.ok) e.waitUntil(kept.put('./', got.clone()))
          return got
        } catch {
          return offlineResponse()
        }
      }
      try {
        return await fetch(request)
      } catch {
        const fallback = await kept.match('./')
        return fallback || offlineResponse()
      }
    }

    const had = await kept.match(name)
    if (had) return had
    try {
      const got = await fetch(request)
      if (got && got.ok) {
        if (font) {
          e.waitUntil((async () => {
            await kept.put(name, got.clone())
            await pruneFonts(kept, MAX_FONTS)
          })())
        } else if (FILES.includes(name)) {
          e.waitUntil(kept.put(name, got.clone()))
        }
      }
      return got
    } catch {
      return offlineResponse()
    }
  })())
})
