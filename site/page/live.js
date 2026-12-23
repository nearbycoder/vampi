// Vampi, live in a page. The server's core lives in one worker, and each screen is Vampi's own web client in a frame, joined to
// it by a port. Nothing of it is fetched before the first screen is wanted.
//
//   const g = new Glass(element, { world: 'hero', prepare: true, start: [{ open: 'home' }], title: 'Vampi on a computer' })
//   await g.show('screens/home'); g.act([{ open: 'board' }]); g.close()
// The app, the core and the worker are of one build, and lie together in a folder of that name: a browser that still has files of
// the build before cannot mix the two. site/pages.mjs puts the name here.
const BASE = new URL('.', import.meta.url); export const LIVE = new URL('live/BUILD/', BASE)
let worker, count = 0
const all = new Map(), hears = new Set(), waits = new Map()

// `f` is told all that the worker says: `{ came, whole }` while it is fetched, `{ world, … }` from then on.
export const hear = f => { hears.add(f); return () => hears.delete(f) }
export function tell(message) {
  if (!worker) {
    worker = new Worker(new URL('demo/worker.js', LIVE), { type: 'module' })
    worker.onmessage = ({ data }) => { heard = performance.now(); const d = waits.get(data.did ?? data.wrote ?? data.read); if (d) { waits.delete(data.did ?? data.wrote ?? data.read); d(data) } for (const f of hears) f(data) }
    worker.onerror = e => { e.preventDefault(); for (const f of hears) f({ broken: e.message || 'the worker did not start' }) }
  }
  heard = performance.now(); worker.postMessage(message, message.port ? [message.port] : [])
}
export const answer = (message, key) => new Promise(done => { const id = `n${++count}`; waits.set(id, done); tell({ ...message, [key]: id }) })
export const running = () => !!worker
// What `p` gives, or a failure when the live app says that it broke, or nothing at all was heard of it for `ms`. A page that is not looked at has slow clocks.
let heard = 0
export const within = (p, ms) => new Promise((done, fail) => { heard = performance.now(); const t = setInterval(() => { if (document.hidden) heard = performance.now(); else if (performance.now() - heard > ms) no(Error('no answer')) }, 500); const off = hear(m => m.broken && no(Error(m.broken))), end = () => { clearInterval(t); off() }, no = e => { end(); fail(e) }; p.then(v => { end(); done(v) }, no) })

addEventListener('message', ev => {
  if (ev.origin !== location.origin || typeof ev.data !== 'string') return
  for (const g of all.values()) if (g.frame?.contentWindow === ev.source) { if (ev.data === 'vampi') g.join(); if (ev.data === 'vampi shows') g.there() }
})

// A slow line, or a wish to save it: then nothing large is fetched before somebody asks.
export const spare = () => { const c = navigator.connection; return !!c && (c.saveData || /2g|3g/.test(c.effectiveType ?? '')) }

export class Glass {
  constructor(host, { world, make, prepare = false, start, title, least = 0, scale, here }) {
    Object.assign(this, { host, world, make, prepare, start, title, least, scale, name: `s${++count}x` })
    all.set(this.name, this)
    this.loaded = new Promise(done => { this.there = done })
    this.frame = Object.assign(document.createElement('iframe'), { title, tabIndex: 0 })
    this.sees = new ResizeObserver(() => this.fit()); this.sees.observe(host)
    this.looks = new IntersectionObserver(([e]) => { if (this.in !== e.isIntersecting) { this.in = e.isIntersecting; if (this.joined) tell({ t: 'seen', world, name: this.name, seen: this.in }) } }, { rootMargin: '200px' }); this.looks.observe(host)
    this.fit()
    host.append(this.frame)
    // `here`: it draws in the frame itself, for a test that looks into it.
    this.frame.src = new URL(`app/index.html${here ? '?here' : ''}`, LIVE)
  }
  // A screen keeps the size its layout needs, and is drawn smaller where there is less room.
  fit() {
    const w = this.host.clientWidth, h = this.host.clientHeight
    if (!w || !h) return
    const least = typeof this.least === 'function' ? this.least(w) : this.least, wide = Math.max(least, w), k = w / wide
    Object.assign(this.frame.style, { width: `${wide}px`, height: `${Math.ceil(h / k)}px`, transform: k === 1 ? '' : `scale(${k})` })
  }
  join() {
    const { port1, port2 } = new MessageChannel(), off = hear(({ world, seated, env }) => {
      if (world !== this.world || seated !== this.name) return
      off(); this.frame.contentWindow.postMessage(env, location.origin, [port1]); this.joined = true
      if (this.in === false) tell({ t: 'seen', world, name: this.name, seen: false })
    })
    tell({ t: 'seat', world: this.world, make: this.make, name: this.name, start: this.prepare ? undefined : this.start, port: port2 })
  }
  // Does what a person would, and says when `path` is on the screen, in `style` if that is given.
  async act(list) { await this.loaded; await answer({ t: 'act', world: this.world, name: this.name, list }, 'done') }
  async show(path, style) {
    await this.loaded
    if (this.prepare) { this.prepare = false; await answer({ t: 'act', world: this.world, name: this.name, list: this.start, prepare: true }, 'done') }
    if (this.closed) return false
    const ok = await this.frame.contentWindow.shows(path, style && `styles/${style}`)
    // Some browsers do not take a picture from a worker while the frame is not to be seen, so it is drawn again when it is.
    for (const ms of [50, 400]) setTimeout(() => this.draw(), ms)
    return ok
  }
  key(key) { this.frame.contentWindow.key(key) }
  // Nothing changes in the page of it while the page around moves; with `all` it draws nothing either.
  hold(on, all) { this.frame.contentWindow?.hold?.(on, all) }
  draw() { this.frame.contentWindow?.draw?.() }
  // What is on it, to be laid over it.
  picture() { return this.frame.contentWindow?.picture?.() ?? null }
  use() { this.frame.contentWindow.use?.(); this.frame.focus({ preventScroll: true }) }
  close() { this.closed = true; this.sees.disconnect(); this.looks.disconnect(); all.delete(this.name); if (this.joined) tell({ t: 'left', world: this.world, name: this.name }); this.frame.remove() }
}
