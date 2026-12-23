// The half of the client that needs no page: all of it but fields, names, focus and clipboard (page.js). It is the client that Vampi ships,
// unchanged, and it draws on the canvas of the page from here. What it takes for a page is a small stand-in: what is done to an element is
// noted down and sent over once per turn, and what a person does comes in as events.
import { shows, wire } from './wire.js'
self.window = self
const origin = performance.timeOrigin, post = (m, over) => self.postMessage(m, over ?? [])
let size, screen, first, count = 3, list = []

// ---- elements

const note = (...o) => { if (!list.length) queueMicrotask(() => { const l = list; list = []; for (const [w, , m] of l) if (w === 'set') m.of.pend = null; post({ list: l.map(([w, id, m, ...r]) => w === 'set' ? [w, id, { css: m.css, style: m.style, attr: m.attr, prop: m.prop, n: m.n }] : m === undefined ? [w, id] : [w, id, m, ...r]) }) }); list.push(o) }
const kebab = k => k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())
class Node_ {
  constructor(tag, id) {
    this.tagName = tag.toUpperCase(); this.id_ = id ?? ++count; this.kids = []; this.on = new Map(); this.dataset = {}; this.props = {}; this.parentNode = null
    const me = this, had = {}; let css = ''
    this.style = new Proxy(had, {
      get: (_, k) => k === 'cssText' ? css + Object.entries(had).map(([k, v]) => `;${kebab(k)}:${v}`).join('') : had[k] ?? '',
      set(_, k, v) { if (k === 'cssText') { css = v; for (const n in had) delete had[n]; const p = me.pending(); p.css = v; p.style = undefined } else if (had[k] !== (v = String(v))) { had[k] = v; (me.pending().style ??= {})[k] = v } return true },
    })
    if (id === undefined) note('new', this.id_, tag)
  }
  pending() { if (!this.pend) { this.pend = { of: this }; note('set', this.id_, this.pend) } return this.pend }
  setAttribute(k, v) { (this.pending().attr ??= {})[k] = String(v); this['@' + k] = v }
  removeAttribute(k) { if (this['@' + k] === undefined) return; this['@' + k] = undefined; (this.pending().attr ??= {})[k] = null }
  get children() { return this.kids }
  append(e) { if (!(e instanceof Node_)) return; this.kids.push(e); e.parentNode = this; note('put', this.id_, e.id_) }
  appendChild(e) { this.append(e); return e }
  remove() { const l = this.parentNode?.kids; if (l) l.splice(l.indexOf(this), 1); this.parentNode = null; note('drop', this.id_) }
  replaceWith(e) { const l = this.parentNode.kids; l[l.indexOf(this)] = e; e.parentNode = this.parentNode; this.parentNode = null; note('swap', this.id_, e.id_); note('drop', this.id_) }
  replaceChildren() { for (const k of [...this.kids]) k.remove() }
  contains(e) { for (; e; e = e.parentNode) if (e === this) return true; return false }
  addEventListener(n, f, o) { listen(this.on, n, f, o) }
  call(...a) { this.pend = null; note('call', this.id_, ...a) }
  focus(o) { this.call('focus', o) }
  blur() { this.call('blur') }
  select() { this.call('select') }
  setSelectionRange(a, b) { this.from = a; this.to = b; this.call('setSelectionRange', a, b) }
  get selectionEnd() { return this.to ?? this.value.length }
  setPointerCapture() {} // the page has done it
  getBoundingClientRect() { return { x: 0, y: 0, left: 0, top: 0, width: size.w, height: size.h, right: size.w, bottom: size.h } }
  get clientHeight() { return size.h }
  get clientWidth() { return size.w }
  get scrollHeight() { return 0 }
}
for (const [k, none] of Object.entries({ value: '', type: 'text', textContent: '', placeholder: '', inputMode: '', enterKeyHint: '', autocomplete: '', className: '', spellcheck: false, disabled: false, hidden: false, tabIndex: null })) Object.defineProperty(Node_.prototype, k, {
  get() { return this.props[k] ?? none },
  // `n`: how much of what was typed is known here. The page keeps what is newer.
  set(v) { if (this.props[k] === v) return; this.props[k] = v; const p = this.pending(); (p.prop ??= {})[k] = v; if (k === 'value') { p.n = this.n ?? 0; this.from = this.to = undefined } },
})
self.HTMLElement = Node_
self.HTMLInputElement = class { static [Symbol.hasInstance](e) { return e?.tagName === 'INPUT' } }
self.HTMLTextAreaElement = class { static [Symbol.hasInstance](e) { return e?.tagName === 'TEXTAREA' } }

const nodes = new Map(), html = new Node_('html', 1), body = new Node_('body', -1), wrong = new Node_('p', 2); screen = new Node_('main', 0)
body.parentNode = html; screen.parentNode = body; wrong.parentNode = body
const find = id => { if (!id) return screen; const down = e => { if (e.id_ === id) return e; for (const k of e.kids) { const f = down(k); if (f) return f } }; return down(screen) ?? screen }

// ---- the document and the window

const onDocument = new Map(), onWindow = new Map()
const listen = (on, n, f, o) => { const l = on.get(n) ?? on.set(n, []).get(n); l.push({ f, capture: o === true || !!o?.capture, once: !!o?.once }) }
self.addEventListener = (n, f, o) => listen(onWindow, n, f, o)
self.removeEventListener = (n, f) => { const l = onWindow.get(n), i = l?.findIndex(x => x.f === f) ?? -1; if (i >= 0) l.splice(i, 1) }
function fire(name, target, more, bubbles = true) {
  const e = { type: name, target, defaultPrevented: false, isTrusted: true, timeStamp: performance.now(), preventDefault() { e.defaultPrevented = true }, stopPropagation() { stop = true }, stopImmediatePropagation() { stop = true }, ...more }; let stop = false
  const up = []; for (let n = target; n instanceof Node_; n = n.parentNode) up.push(n.on)
  if (target !== self) up.push(onDocument); up.push(onWindow)
  const at = (on, capture) => { for (const l of [...on.get(name) ?? []]) if (capture === null || l.capture === capture) { if (l.once) on.get(name).splice(on.get(name).indexOf(l), 1); l.f(e); if (stop) return } }
  for (let i = up.length - 1; i > 0 && !stop; i--) at(up[i], true)
  if (!stop) at(up[0], null)
  for (let i = 1; bubbles && i < up.length && !stop; i++) at(up[i], false)
  return e
}
self.document = {
  hidden: false, activeElement: body, body, documentElement: html, title: '', fonts: self.fonts,
  // The first canvas is the one of the page. All others are only painted on.
  createElement(tag) { if (tag !== 'canvas') return new Node_(tag); const c = first ?? new OffscreenCanvas(1, 1); first = null; c.style = {}; c.setAttribute = () => {}; return c },
  createElementNS: (_, tag) => ({ style: {}, appendChild(e) { e.parentNode = this; return e }, setAttribute(k, v) { this[k] = v }, getBBox() { return extent(this.d) } }),
  getElementById: id => id === 'screen' ? screen : id === 'error' ? wrong : null, querySelector: q => q.startsWith('meta') ? {} : null,
  addEventListener: (n, f, o) => listen(onDocument, n, f, o), execCommand: () => false,
}
body.append = body.appendChild = e => e
self.history = { state: null, pushState(s) { this.state = s }, replaceState(s) { this.state = s }, back() {} }
self.matchMedia = q => ({ get matches() { return q.includes('reduced-motion') ? size.still : q.includes('coarse') ? size.coarse : false }, addEventListener() {} })
self.getComputedStyle = () => { const [paddingTop, paddingRight, paddingBottom, paddingLeft] = size.safe; return { paddingTop, paddingRight, paddingBottom, paddingLeft } }
const sized = []; self.ResizeObserver = class { constructor(f) { this.f = f } observe() { sized.push(this.f) } disconnect() {} }
Object.defineProperty(self, 'devicePixelRatio', { get: () => size.dpr }); Object.defineProperty(self, 'visualViewport', { get: () => size.view && { ...size.view, addEventListener() {} } })
self.open = url => post({ type: 'open', url })
const clips = new Map(); let clip = 0
const ask = m => new Promise((yes, no) => { clips.set(++clip, d => d.ok ? yes(d.text) : no(Error('not allowed'))); post({ ...m, n: clip }) })
Object.defineProperty(navigator, 'clipboard', { value: { writeText: text => ask({ type: 'write', text }), readText: () => ask({ type: 'read' }) } })

// A picture is decoded by the page, which knows every kind.
const pictures = new Map()
self.Image = class { set src(v) { (pictures.get(v) ?? pictures.set(v, []).get(v)).push(this); post({ type: 'image', src: v }) } get naturalWidth() { return this.bitmap?.width } get naturalHeight() { return this.bitmap?.height } }
const lay = OffscreenCanvasRenderingContext2D.prototype.drawImage
OffscreenCanvasRenderingContext2D.prototype.drawImage = function (i, ...a) { return lay.call(this, i.bitmap ?? i, ...a) }

// A canvas in a worker remembers what a font was before its file came. With another name at the end of the list it looks again.
const { get: fontOf, set: setFont } = Object.getOwnPropertyDescriptor(OffscreenCanvasRenderingContext2D.prototype, 'font')
let loads = 0; const load = self.fonts?.load.bind(self.fonts); if (load) self.fonts.load = (...a) => load(...a).then(l => { loads++; return l })
Object.defineProperty(OffscreenCanvasRenderingContext2D.prototype, 'font', { get() { return fontOf.call(this) }, set(v) { setFont.call(this, `${v},x${loads}`) } })

// The box around a path, as SVG has it.
const LONG = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 }
function extent(d) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, was = ''
  const at = (a, b) => { if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b }
  const curve = (f, ends) => { for (let i = 0; i <= 32; i++) at(...f(i / 32)); at(...ends); [x, y] = ends }
  for (const [, c, rest] of d.matchAll(/([a-z])([^a-z]*(?:e[-+]?\d[^a-z]*)*)/gi)) {
    let k = c.toLowerCase(), own = c === k; const n = LONG[k], v = []; if (n === undefined) break
    // The two flags of an arc may stand without a gap.
    const num = /[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi; for (let m, i = 0; i < rest.length;) { if (k === 'a' && (v.length % 7 === 3 || v.length % 7 === 4)) { while (i < rest.length && !/[01]/.test(rest[i])) i++; if (i >= rest.length) break; v.push(+rest[i++]); continue } num.lastIndex = i; m = num.exec(rest); if (!m) break; v.push(+m[0]); i = num.lastIndex }
    if (k === 'z') { x = sx; y = sy; was = k; continue }
    for (let i = 0; i + n <= v.length; i += n) {
      const p = v.slice(i, i + n), X = own ? x : 0, Y = own ? y : 0, [a, b] = [x, y]
      if (k === 'm') { x = sx = X + p[0]; y = sy = Y + p[1]; at(x, y); was = k; k = 'l'; continue }
      if (k === 'l') { x = X + p[0]; y = Y + p[1]; at(x, y) } else if (k === 'h') at(x = X + p[0], y); else if (k === 'v') at(x, y = Y + p[0])
      else if (k === 'c' || k === 's') {
        const q = k === 'c' ? p : ['c', 's'].includes(was) ? [2 * x - px - X, 2 * y - py - Y, ...p] : [x - X, y - Y, ...p], [e, f, g, h, l, m] = q.map((n, i) => n + (i % 2 ? Y : X))
        curve(t => { const u = 1 - t; return [u * u * u * a + 3 * u * u * t * e + 3 * u * t * t * g + t * t * t * l, u * u * u * b + 3 * u * u * t * f + 3 * u * t * t * h + t * t * t * m] }, [l, m]); px = g; py = h
      } else if (k === 'q' || k === 't') {
        const q = k === 'q' ? p : ['q', 't'].includes(was) ? [2 * x - px - X, 2 * y - py - Y, ...p] : [x - X, y - Y, ...p], [e, f, g, h] = q.map((n, i) => n + (i % 2 ? Y : X))
        curve(t => { const u = 1 - t; return [u * u * a + 2 * u * t * e + t * t * g, u * u * b + 2 * u * t * f + t * t * h] }, [g, h]); px = e; py = f
      } else {
        let [rx, ry, turn, large, sweep, ex, ey] = p; ex += X; ey += Y; rx = Math.abs(rx); ry = Math.abs(ry)
        if (!rx || !ry) { x = ex; y = ey; at(x, y); was = k; continue }
        const w = turn * Math.PI / 180, co = Math.cos(w), si = Math.sin(w), hx = (a - ex) / 2, hy = (b - ey) / 2, mx = co * hx + si * hy, my = co * hy - si * hx, over = Math.sqrt((mx / rx) ** 2 + (my / ry) ** 2)
        if (over > 1) { rx *= over; ry *= over }
        const low = (rx * my) ** 2 + (ry * mx) ** 2, s = low ? Math.sqrt(Math.max(0, ((rx * ry) ** 2 - low) / low)) * (large === sweep ? -1 : 1) : 0, cx = s * rx * my / ry, cy = -s * ry * mx / rx, from = Math.atan2((my - cy) / ry, (mx - cx) / rx); let by = Math.atan2((-my - cy) / ry, (-mx - cx) / rx) - from
        if (sweep && by < 0) by += 2 * Math.PI; if (!sweep && by > 0) by -= 2 * Math.PI
        curve(t => { const o = from + by * t, u = cx + rx * Math.cos(o), v = cy + ry * Math.sin(o); return [co * u - si * v + (a + ex) / 2, si * u + co * v + (b + ey) / 2] }, [ex, ey])
      }
      was = k
    }
  }
  return x0 > x1 ? { x: 0, y: 0, width: 0, height: 0 } : { x: x0, y: y0, width: x1 - x0, height: y1 - y0 }
}

// ---- frames: none while the page around moves, or while the app is out of sight, but for what somebody waits for

const raf = self.requestAnimationFrame?.bind(self), caf = self.cancelAnimationFrame?.bind(self), runs = new Map(), parked = new Map()
let still = false, unseen = false, awaited = 0, turn = 0
const rests = () => !awaited && (still || unseen), go = (n, f) => runs.set(n, raf(t => { runs.delete(n); f(t) }))
self.requestAnimationFrame = f => { const n = ++turn; if (rests()) parked.set(n, f); else go(n, f); return n }
self.cancelAnimationFrame = n => { parked.delete(n); if (runs.has(n)) { caf(runs.get(n)); runs.delete(n) } }
const wake = () => { if (!rests()) { for (const [n, f] of parked) go(n, f); parked.clear() } }

// ---- what comes from the page

const event = ({ at, real, id, type, ask, ...more }) => ({ isTrusted: real, timeStamp: at - origin, ...more })
const POINTER = new Set(['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'pointerleave'])
let canvas, view
const does = {
  async start({ canvas: c, port, env, size: s, hidden, ask }) {
    size = s; first = canvas = c; document.hidden = hidden; wire(port, env)
    try { await import('./client.js'); view = await self.vampi; post({ ask, is: true }) } catch (e) { post({ ask, is: { broken: String(e?.message ?? e) } }) }
  },
  resize({ size: s }) { size = s; for (const f of sized) f() },
  used() {}, online() { fire('online', self) },
  visibilitychange({ hidden }) { document.hidden = hidden; fire('visibilitychange', self); for (const l of onDocument.get('visibilitychange') ?? []) l.f({}) },
  seen({ on }) { unseen = !on; wake() }, hold({ on }) { still = on; wake() },
  async shows({ path, style, ask }) { awaited++; wake(); const is = await shows(view, path, style, raf); awaited--; post({ ask, is }) },
  async picture({ ask }) { const is = canvas.width ? await createImageBitmap(canvas) : null; post({ ask, is }, is ? [is] : []) },
  image({ src, b }) { for (const i of pictures.get(src) ?? []) { i.bitmap = b; i.onload?.() } pictures.delete(src) },
  draw() { if (!view) return; awaited++; wake(); view.soon(); raf(() => { awaited-- }) },
  clip(m) { clips.get(m.n)?.(m); clips.delete(m.n) },
  blur() { fire('blur', self) },
  focusin(m) { const t = find(m.id); document.activeElement = t; fire('focusin', t, event(m)) },
  focusout(m) { const t = find(m.id); if (document.activeElement === t) document.activeElement = body; fire('focusout', t, event(m)) },
  input(m) { const t = find(m.id); if (t === screen) return; t.props.value = m.value; t.n = m.n; t.from = m.from; t.to = m.to; fire(m.type, t, { ...event(m), isComposing: m.composing }) },
  compositionend(m) { does.input(m) },
  keydown(m) { const e = fire('keydown', find(m.id), { ...event(m), getModifierState: () => !!m.graph }); if (m.stopped && !e.defaultPrevented) post({ type: 'unused', key: m.key.toLowerCase(), shift: m.shiftKey }) },
  wheel(m) { const e = fire('wheel', find(m.id), event(m)), by = m.deltaMode === 1 ? 32 : m.deltaMode === 2 ? size.h : 1; if (!e.defaultPrevented && !m.ctrlKey) post({ type: 'unused', dx: m.deltaX * by, dy: m.deltaY * by }) },
  paste(m) { fire('paste', find(m.id), { ...event(m), clipboardData: { getData: () => m.text } }) },
}
self.onmessage = ({ data: m }) => {
  if (does[m.type]) return does[m.type](m)
  const e = event(m); if (POINTER.has(m.type)) e.getCoalescedEvents = () => (m.all ?? []).map(p => ({ ...p, isTrusted: m.real, timeStamp: p.at - origin }))
  fire(m.type, find(m.id), e, m.type !== 'pointerleave')
}
let can = false
try { const c = new OffscreenCanvas(8, 8).getContext('2d'); can = !!(raf && c.roundRect && c.measureText('a').width >= 0 && self.fonts?.check && self.FontFace) } catch {}
post({ can }); if (can) { import('./core.js'); import('./view.js') }
