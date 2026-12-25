// The web client: what only a browser can do for the core (packages/client/README.md). The network, a place to keep things,
// the address, the clipboard, and the picture on the screen, which is view.js. What anything means is decided in the core.
import { Core } from './core.js'
import { View } from './view.js'
import { AudioEngine } from './audio.js'
import { VoiceInput } from './voice.js'
import { openScanner } from './camera.js'

// Keeping. IndexedDB, or this page alone where a browser forbids it, or where the page around it brought `kept` itself.
const Store = {
  async open() {
    this.memory = self.kept ?? new Map()
    if (self.kept) return
    try {
      this.db = await new Promise((yes, no) => {
        const r = indexedDB.open('vampi', 1)
        r.onupgradeneeded = () => r.result.createObjectStore('kept')
        r.onsuccess = () => yes(r.result); r.onerror = () => no(r.error); r.onblocked = no
      })
    } catch { this.db = null }
  },
  read(names) {
    if (!this.db) return names.filter(n => this.memory.has(n)).map(n => [n, this.memory.get(n)])
    return new Promise(done => {
      const out = [], t = this.db.transaction('kept'), s = t.objectStore('kept')
      for (const n of names) s.get(n).onsuccess = e => { if (typeof e.target.result === 'string') out.push([n, e.target.result]) }
      t.oncomplete = t.onerror = t.onabort = () => done(out)
    })
  },
  // Several in one go: a transaction for each would cost more than what is written.
  write(name, text) { (this.waits ??= new Map()).set(name, text); if (!this.turn) this.turn = setTimeout(() => this.flush(), 50) },
  flush() {
    clearTimeout(this.turn); this.turn = 0
    const all = this.waits; this.waits = null
    if (!all) return
    if (!this.db) { for (const [n, t] of all) if (t) this.memory.set(n, t); else this.memory.delete(n); return }
    try { const s = this.db.transaction('kept', 'readwrite').objectStore('kept'); for (const [n, t] of all) if (t) s.put(t, n); else s.delete(n) } catch {}
  },
}

const BLOB_IMAGE_CACHE_MAX = 128

class Client extends View {
  begin(address) {
    this.lines = new Map(); this.json = true; this.auth = { origin: location.origin, token: '' }; this.voiceBase = null
    this.blobImages = new Map()
    this.baseImage = this.painter.image.bind(this.painter)
    this.painter.image = src => this.image(src)
    this.audio = new AudioEngine({ getAuth: () => this.auth })
    this.voice = new VoiceInput({
      getAuth: () => this.auth,
      onInterim: text => this.insertVoiceText(text, false),
      onTranscript: text => this.insertVoiceText(text, true),
    })
    this.core.start(address); this.hear(); this.soon()
  }
  close() {
    this.clearBlobImages()
    super.close()
  }
  revokeBlobImage(entry) {
    if (entry?.objectUrl) {
      try { URL.revokeObjectURL(entry.objectUrl) } catch {}
      entry.objectUrl = null
    }
  }
  clearBlobImages() {
    if (!this.blobImages) return
    for (const entry of this.blobImages.values()) this.revokeBlobImage(entry)
    this.blobImages.clear()
  }
  rememberAuth(url, token) {
    if (!url || !token) return
    try { this.auth = { origin: new URL(url, location.href).origin, token } } catch {}
  }
  image(src) {
    if (typeof src !== 'string' || !src.startsWith('/api/blobs/') || !this.auth?.token) {
      return this.baseImage ? this.baseImage(src) : this.painter.image(src)
    }
    const cache = this.blobImages ??= new Map()
    let entry = cache.get(src)
    if (entry) {
      // Refresh LRU recency on hit
      cache.delete(src)
      cache.set(src, entry)
      return entry.img
    }
    while (cache.size >= BLOB_IMAGE_CACHE_MAX) {
      const oldestKey = cache.keys().next().value
      const oldest = cache.get(oldestKey)
      cache.delete(oldestKey)
      this.revokeBlobImage(oldest)
    }
    const img = new Image()
    entry = { img, objectUrl: null }
    cache.set(src, entry)
    img.decoding = 'async'
    img.onload = () => { img.ready = true; this.soon() }
    fetch(`${this.auth.origin}${src}`, { headers: { Authorization: `Bearer ${this.auth.token}` }, cache: 'force-cache' })
      .then(r => r.ok ? r.blob() : null)
      .then(b => {
        if (!b) return
        const url = URL.createObjectURL(b)
        // If evicted or cleared while fetch was in flight, revoke immediately to prevent leaks.
        if (cache.get(src) !== entry) { URL.revokeObjectURL(url); return }
        entry.objectUrl = url
        img.src = url
      })
      .catch(() => {})
    return img
  }
  async uploadBlobFile(file) {
    if (!file) return
    if (!this.auth?.token) { this.core.attached({ error: 'Not connected to a Vampi server.' }); this.after(); return }
    const name = file.name || `paste-${Date.now()}.${(file.type || 'bin').split('/')[1] || 'bin'}`
    const mime = file.type || ''
    const isText = mime.startsWith('text/') || /json|xml|csv|javascript|yaml|svg/.test(mime) || /\.(txt|md|csv|json|js|jsx|ts|tsx|css|html|xml|yml|yaml|sql|py|sh|blood)$/i.test(name)
    let excerpt = ''
    if (isText) { try { excerpt = (await file.slice(0, 6144).text()).slice(0, 4000) } catch {} }
    try {
      const url = `${this.auth.origin}/api/blobs?name=${encodeURIComponent(name)}`
      const r = await fetch(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${this.auth.token}`, 'Content-Type': mime || 'application/octet-stream' },
        body: file,
        cache: 'no-store',
      })
      const data = await r.json().catch(() => ({}))
      if (!r.ok || !data.hash) { this.core.attached({ error: data.error || `Upload failed (${r.status})` }); this.after(); return }
      this.core.attached({ ...data, name: data.name || name, excerpt })
    } catch { this.core.attached({ error: 'Could not upload attachment.' }) }
    this.after()
  }
  composerField() {
    const active = this.of(document.activeElement)
    if (active) return active
    for (const k of this.fields.values()) if (k.el.getAttribute('aria-label') === 'Message') return k
    for (const k of this.fields.values()) return k
    return null
  }
  insertVoiceText(text, isFinal) {
    const k = this.composerField()
    if (!k) return
    if (this.voiceBase === null) this.voiceBase = k.el.value
    const prefix = this.voiceBase.trim()
    k.el.value = prefix ? `${prefix} ${text}` : text
    this.typed(k)
    if (isFinal) this.voiceBase = null
    this.after()
  }
  // A window that nobody sees gets no frames, and still has to answer the server.
  soon() {
    if (this.raf) return
    if (document.hidden) { this.raf = -1; setTimeout(this.tick, 200) } else this.raf = requestAnimationFrame(this.tick)
  }
  frame() { super.frame(); if (this.tree !== this.dressed) { this.dressed = this.tree; this.dress() } }
  // What is around the page takes its colour: the bar of a phone, and the edges when it is pulled.
  dress() {
    const { bg, dark } = JSON.parse(this.core.tell(5))
    if (bg === this.bg) return
    this.bg = bg
    document.querySelector('meta[name="theme-color"]').content = bg
    Object.assign(document.documentElement.style, { background: bg, colorScheme: dark ? 'dark' : 'light' })
  }
  hear() {
    if (!this.lines) return
    for (let i = 0; i < 9 && this.core.waiting(); i++) for (const o of this.core.says()) this.does[o.do]?.call(this, o)
  }
  // Something came from outside: the core may have orders, and the screen may change.
  after() { this.hear(); this.soon() }
  handleNoteFocus(id, askId, page, action = 'open') {
    window.focus()
    if (this.core.notificationAction(id || askId, action)) { this.after(); return }
    if (page) { this.core.visit(page); this.after() }
  }
  handleAskDeepLink(raw) {
    const m = /^(?:vampi:\/?\/?|#|\/)?ask\/([^/?#]+)\/([^/?#]+)/.exec((raw ?? '').trim())
    if (!m) return false
    const askId = decodeURIComponent(m[1]), answer = decodeURIComponent(m[2])
    window.focus()
    this.core.notificationAction(askId, answer)
    this.after()
    return true
  }

  does = {
    keep(o) { Store.write(o.name, o.text) },
    read(o) { Promise.resolve(Store.read(o.names)).then(l => { this.core.came(l); this.after() }) },
    async listen({ line, url, token }) {
      this.rememberAuth(url, token)
      const stop = new AbortController(); this.lines.set(line, stop)
      let status = 0
      try {
        const r = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: 'text/event-stream' }, signal: stop.signal, cache: 'no-store', redirect: 'error' })
        if (!r.ok) { status = r.status; r.body?.cancel(); throw 0 }
        if (this.lines.get(line) !== stop) return
        this.core.opened(line); this.fonts.again()
        for (const from = r.body.getReader(); ;) {
          const { value, done } = await from.read()
          if (done || this.lines.get(line) !== stop) break
          this.core.heard(line, value); this.after()
        }
      } catch {}
      if (this.lines.get(line) === stop) { this.lines.delete(line); this.core.dropped(line, status); this.after() }
    },
    hush({ line }) { const l = this.lines.get(line); this.lines.delete(line); l?.abort() },
    async send({ n, url, token, body }) {
      this.rememberAuth(url, token)
      let status = 0, text = ''
      try {
        const r = await fetch(url, { method: body ? 'POST' : 'GET', headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body || undefined, signal: AbortSignal.timeout(15000), cache: 'no-store', redirect: 'error', keepalive: body.length < 60000 })
        text = await r.text(); status = r.status
      } catch { status = 0; text = '' }
      this.core.answered(n, status, text); this.after()
    },
    // Over plain http there is no clipboard but for what is chosen in a field.
    copy({ text }) { navigator.clipboard ? navigator.clipboard.writeText(text).catch(() => copied(text)) : copied(text) },
    // Follows a press of the person, and some browsers ask them once more. Without leave a field takes it.
    async paste() {
      let text = null
      try { text = await navigator.clipboard.readText() } catch {}
      if (text === null) this.core.unread(); else this.core.pasted(text)
      this.after()
    },
    browse({ url }) { window.open(url, '_blank', 'noopener,noreferrer') },
    notify({ title, text }) { if (self.Notification?.permission === 'granted') { const n = new Notification(title, { body: text, icon: 'icon-192.png', tag: 'vampi' }); n.onclick = () => { window.focus(); n.close() } } },
    notify_action({ id, title, text, kind, ask_id, page, actions = [] }) {
      if (self.Notification?.permission !== 'granted') return
      const swActions = actions.slice(0, 2).map(a => ({ action: a.id, title: a.label }))
      const opts = { body: text, icon: 'icon-192.png', tag: id || 'vampi', data: { id, ask_id, page, kind } }
      if (navigator.serviceWorker?.ready && swActions.length > 0) {
        navigator.serviceWorker.ready.then(reg => reg.showNotification(title, { ...opts, actions: swActions })).catch(() => {
          const n = new Notification(title, opts)
          n.onclick = () => { window.focus(); n.close(); this.handleNoteFocus(id, ask_id, page, 'open') }
        })
        return
      }
      const n = new Notification(title, opts)
      n.onclick = () => { window.focus(); n.close(); this.handleNoteFocus(id, ask_id, page, 'open') }
    },
    popout({ page, params = {}, always_on_top, width = 460, height = 560 }) {
      const qs = Object.entries(params ?? {}).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(typeof v === 'string' ? v : JSON.stringify(v))}`).join('&')
      const hash = `#/${encodeURIComponent(page)}${qs ? '?' + qs : ''}`
      const feats = `popup=yes,width=${Math.max(280, Math.min(2400, width))},height=${Math.max(220, Math.min(1800, height))}`
      window.open(`${location.pathname}${location.search}${hash}`, `vampi-popout-${page}`, feats)
    },
    address({ path, title, way }) {
      document.title = title
      const to = '#' + path, i = history.state?.i ?? 0
      if (location.hash === to) { if (history.state?.i === undefined) history.replaceState({ i }, '', to) }
      else if (way === 'push') history.pushState({ i: i + 1 }, '', to)
      else if (way === 'back' && i > 0) history.back()
      else history.replaceState({ i }, '', to)
    },
    focus({ node }) { this.ring = true; this.readFields(); this.placeFields(); this.focusOn(node); this.ring = false },
    audio({ kind, payload }) {
      if (kind === 'play') this.audio.playSound(payload)
      else if (kind === 'speak') this.audio.speak(payload?.text ?? '', payload ?? {})
      else if (kind === 'stop') this.audio.stop()
      else if (kind === 'voice_start') { const k = this.composerField(); this.voiceBase = k ? k.el.value : ''; this.voice.start(payload ?? {}) }
      else if (kind === 'voice_stop') this.voice.stop()
    },
    scan({ mode }) { openScanner(mode).then(res => { this.core.scanned(res); this.after() }) },
    attach({ accept, multiple }) {
      const input = document.createElement('input')
      input.type = 'file'; input.accept = accept || '*/*'; input.multiple = multiple !== false; input.hidden = true
      document.body.appendChild(input)
      const done = () => input.remove()
      input.onchange = () => { const files = [...(input.files ?? [])]; done(); for (const f of files) this.uploadBlobFile(f) }
      input.oncancel = done
      input.click()
    },
  }
}

const copied = text => {
  const had = document.activeElement, el = document.body.appendChild(document.createElement('textarea'))
  el.value = text; el.style.cssText = 'position:fixed;opacity:0'; el.select()
  try { document.execCommand('copy') } catch {}
  el.remove(); had?.focus?.({ preventScroll: true })
}
const nameOf = () => {
  const s = navigator.userAgent, of = l => l.find(([, r]) => r.test(s))?.[0]
  return `${of([['Edge', /Edg\//], ['Firefox', /Firefox\//], ['Chrome', /Chrome\//], ['Safari', /Safari\//]]) ?? 'Browser'} on ${of([['iPhone', /iPhone/], ['iPad', /iPad/], ['Android', /Android/], ['Windows', /Windows/], ['Mac', /Mac OS/], ['Linux', /Linux/]]) ?? 'this device'}`
}
// When the clocks of this place change, for as long as it is of use. As `stage.zone_steps`.
const zone = () => {
  const ahead = t => -new Date(t).getTimezoneOffset(), out = [[0, ahead(0)]], step = 21 * 864e5
  for (let at = 0; at < 4102444800000; at += step) {
    const had = out.at(-1)[1], now = ahead(at + step)
    if (now === had) continue
    let lo = at, hi = at + step
    while (hi - lo > 60000) { const mid = lo + Math.max(1, Math.floor((hi - lo) / 120000)) * 60000; if (mid >= hi) break; if (ahead(mid) === had) lo = mid; else hi = mid }
    out.push([hi, now])
  }
  return out
}
// Unpacking here is quicker than sending four times as much, but for a server on this machine.
const code = async () => {
  const near = /^(localhost|127\.|\[::1\])/.test(location.hostname)
  if (near || !self.DecompressionStream) return fetch('core.wasm')
  const r = await fetch('core.wasm.gz')
  return r.ok ? new Response(r.body.pipeThrough(new DecompressionStream('gzip')), { headers: { 'Content-Type': 'application/wasm' } }) : fetch('core.wasm')
}

// A server knows each client by a name, and two tabs with the same one would take each other's answers. The first tab goes on as
// the client that was here before; another is one of its own, and stays it when it is loaded again. With locks a tab that is
// gone is known to be gone; a browser has them only over https or on the same machine, and elsewhere the tabs ask each other.
const holds = async (name, wait) => {
  if (navigator.locks) return new Promise(done => {
    const stop = new AbortController(); setTimeout(() => stop.abort(), wait)
    navigator.locks.request('vampi ' + name, { signal: stop.signal }, () => { done(true); return new Promise(() => {}) }).catch(() => done(false))
  })
  const line = new BroadcastChannel('vampi ' + name), by = Math.random(); let mine = false, taken = false
  line.onmessage = ({ data }) => { if (data.held === by) taken = true; else if (data.ask && (mine || by < data.ask)) line.postMessage({ held: data.ask }) }
  line.postMessage({ ask: by })
  await new Promise(done => setTimeout(done, Math.min(wait, 80)))
  if (taken) line.close(); else mine = true
  return !taken
}
const seatOf = async () => {
  if (self.kept) return ''
  let had = null
  try { had = sessionStorage.getItem('seat') } catch {}
  let seat = had
  // The page before this one in the same tab may take a moment to go.
  if (had === null || !await holds(had, 400)) {
    seat = had !== '' && await holds('', 60) ? '' : [...crypto.getRandomValues(new Uint8Array(8))].map(b => (b % 36).toString(36)).join('')
    if (seat) await holds(seat, 60)
  }
  try { sessionStorage.setItem('seat', seat) } catch {}
  return seat
}

const start = async () => {
  const seed = [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join('')
  const about = { seed, name: nameOf(), mac: /Mac|iPhone|iPad/.test(navigator.platform ?? ''), from: location.origin }
  const [core, icons] = await Promise.all([Core.open(code(), seatOf().then(seat => ({ ...about, seat }))), fetch('icons.txt').then(r => r.text()), Store.open()])
  const el = document.getElementById('screen')
  const view = new Client(el, core, new Map(icons.trim().split('\n').map(l => [l.slice(0, l.indexOf(' ')), l.slice(l.indexOf(' ') + 1)])), { base: './', whole: true, fonts })
  core.place(zone(), navigator.language ?? 'en')
  const first = location.hash.slice(1)
  // A pairing code or notification ask action is used once, and does not stay in the history.
  if (first.startsWith('pair=') || first.startsWith('ask/') || first.startsWith('/ask/')) history.replaceState(null, '', location.pathname)
  view.begin(first)

  // Deep-link focus handling for actionable OS/Web notifications (`#ask/<id>/<answer>` or SW postMessage).
  navigator.serviceWorker?.addEventListener('message', e => {
    const d = e.data
    if (!d || d.type !== 'vampi-notification-action') return
    view.handleNoteFocus(d.id || d.ask_id || '', d.ask_id || '', d.page || '', d.action || 'open')
  })
  addEventListener('hashchange', () => {
    const h = location.hash.slice(1)
    if (view.handleAskDeepLink(h)) history.replaceState(null, '', location.pathname)
  })

  // Pasted with the keys, with the menu of the browser or of a phone: images/files upload as attachments; text goes to core when used.
  addEventListener('paste', e => {
    if (!e.isTrusted) return
    const files = [...(e.clipboardData?.items ?? [])].filter(it => it.kind === 'file').map(it => it.getAsFile()).filter(Boolean)
    if (files.length > 0 && files.some(f => f.type.startsWith('image/'))) {
      e.preventDefault(); for (const f of files) view.uploadBlobFile(f); return
    }
    const text = e.clipboardData?.getData('text/plain') ?? ''
    if (text && core.pasted(text)) { e.preventDefault(); view.after() }
  }, { capture: true })
  addEventListener('dragover', e => { if (e.dataTransfer?.types?.includes('Files')) e.preventDefault() })
  addEventListener('drop', e => {
    const files = [...(e.dataTransfer?.files ?? [])]
    if (!files.length) return
    e.preventDefault(); for (const f of files) view.uploadBlobFile(f)
  })
  addEventListener('popstate', () => { core.visit(location.hash.slice(1)); view.after() })
  addEventListener('online', () => { core.online(); view.fonts.again(); view.after() })
  document.addEventListener('visibilitychange', () => { core.clock(); core.asleep(document.hidden); view.hear(); if (document.hidden) Store.flush(); view.stop(); view.soon() })
  addEventListener('pagehide', () => { view.clearBlobImages(); core.asleep(true); view.hear(); Store.flush() })
  addEventListener('unload', () => { view.clearBlobImages() })
  setInterval(() => core.clock(), 60000)
  // Two fingers held still open safe mode, whatever is on the screen.
  const fingers = new Map(); let hold = 0
  const still = e => { clearTimeout(hold); if (fingers.size === 2) hold = setTimeout(() => { core.help(); view.after() }, 1200) }
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && e.isTrusted) { fingers.set(e.pointerId, [e.clientX, e.clientY]); still() } }, { capture: true })
  addEventListener('pointermove', e => { const f = fingers.get(e.pointerId); if (f && Math.hypot(e.clientX - f[0], e.clientY - f[1]) > 14) clearTimeout(hold) }, { capture: true, passive: true })
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { fingers.delete(e.pointerId); clearTimeout(hold) }, { capture: true })
  // An app of its own may tell the person that something waits. It is asked for with a press, and once.
  if (matchMedia('(display-mode: standalone)').matches && self.Notification?.permission === 'default') addEventListener('pointerup', () => Notification.requestPermission().catch(() => {}), { once: true })
  keep()
  return view
}

// The fonts in use are kept with the client, also those that came before there was anything to keep them.
let told = ''
const fonts = files => {
  const words = files.join()
  if (words !== told) { told = words; navigator.serviceWorker?.ready.then(r => r.active?.postMessage({ fonts: files })) }
}

// The next start needs no server (keeper.js). After a new build the page is still the old one: it starts again when nobody has
// done anything yet, and otherwise the next time.
const keep = () => {
  const kept = navigator.serviceWorker
  if (!kept || !document.querySelector('link[rel=manifest]')) return
  let used = false
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => { used = true }, { once: true, capture: true })
  if (kept.controller) kept.addEventListener('controllerchange', () => { if (!used) location.reload() }, { once: true })
  setTimeout(() => kept.register('keeper.js').catch(() => {}), 1500)
}

self.vampi = start().catch(e => { const p = document.getElementById('error'); p.textContent = `Vampi cannot start in this browser. ${e?.message ?? e}`; p.hidden = false; throw e })
