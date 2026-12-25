// A page in a browser: the core lays out and says what to paint, this paints it, hands over what a person does, and
// keeps what only a browser has: text fields, the clipboard, and what a screen reader finds.
//
//   const view = await View.open(element, { base: '/', fire, size, window, trusted, need, key, copy, open })
//   view.show(stage.draw())
//
// `fire(number, ...args)` is the only way into the page. `trusted(act, proof, given)` is an action a person really
// pressed, and `need(act)` asks for its words, which come back through `view.trust(act, JSON.stringify(row))` as
// docs/WIRE.md has them under "Trusted steps". `view.ask(rows)` draws the open questions over everything.
import { Core, Painter, Fonts, family } from './sheet.js'

const KEYS = { ' ': 'space', ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', PageUp: 'pageup', PageDown: 'pagedown' }
const nameOf = e => KEYS[e.key] ?? e.key.toLowerCase()
const MOVED = 0, DOWN = 1, UP = 2, GONE = 3, RESTS = 4, SETTLES = 5
const make = (tag, css, up) => { const e = document.createElement(tag); e.style.cssText = css; up?.append(e); return e }
const OWN = new Set(['date', 'time', 'datetime-local', 'month', 'week', 'color', 'file', 'range'])
const MEASURE_CACHE_MAX = 8192
const nothing = () => {}

export class View {
  static async open(el, on = {}) {
    const base = on.base ?? '/'
    const [core, icons] = await Promise.all([Core.open(await fetch(base + 'sheet.wasm')), fetch(base + 'icons.txt').then(r => r.text())])
    return new View(el, core, new Map(icons.trim().split('\n').map(l => [l.slice(0, l.indexOf(' ')), l.slice(l.indexOf(' ') + 1)])), { ...on, base })
  }

  constructor(el, core, icons, on) {
    this.on = on; this.core = core; this.el = el
    el.style.cssText += ';position:relative;overflow:hidden;touch-action:none;overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;outline:none'
    this.canvas = make('canvas', 'position:absolute;left:0;top:0;width:100%;height:100%;display:block', el)
    this.canvas.setAttribute('aria-hidden', 'true')
    // What a screen reader finds lies over the picture and cannot be seen or pressed with a pointer.
    this.names = make('div', 'position:absolute;inset:0;overflow:hidden;pointer-events:none', el)
    this.over = make('div', 'position:absolute;inset:0;overflow:hidden;pointer-events:none', el)
    this.edge = make('div', 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)', el)
    this.fonts = new Fonts(on.base + 'fonts/', () => {
      // A word was measured with another font than it is written with now.
      if (this.guessed) { this.guessed = false; this.measureCache.clear(); this.core.forget() }
      this.soon()
    }, on.fonts)
    this.painter = new Painter(this.canvas, { fonts: this.fonts, icons, repaint: () => this.soon() })
    this.fields = new Map(); this.marks = new Map()
    this.next = null; this.raf = 0; this.later = 0; this.frames = 0
    this.probe = document.createElement('canvas').getContext('2d')
    this.probeFont = ''
    this.measureCache = new Map()
    this.guessed = false
    this.measure = (face, word) => {
      if (!this.fonts.want(face, word)) this.guessed = true
      const key = `${face}\0${word}`
      const cached = this.measureCache.get(key)
      if (cached !== undefined) {
        // Refresh LRU recency on hit
        this.measureCache.delete(key)
        this.measureCache.set(key, cached)
        return cached
      }
      const font = `100px ${family(face)}`
      if (this.probeFont !== font) { this.probeFont = font; this.probe.font = font }
      const width = this.probe.measureText(word).width / 100
      if (this.measureCache.size >= MEASURE_CACHE_MAX) {
        this.measureCache.delete(this.measureCache.keys().next().value)
      }
      this.measureCache.set(key, width)
      return width
    }
    this.tick = () => { this.raf = 0; this.frame() }
    this.tree = 0; this.began = 0
    this.end = new AbortController()
    this.listen()
    this.resize()
  }

  // A tree of `stage.draw()`, as an object or as its JSON. Of several before the next frame only the last is drawn.
  show(tree) { this.next = typeof tree === 'string' ? tree : JSON.stringify(tree); this.soon() }
  trust(act, words) { this.core.trust(typeof act === 'string' ? act : JSON.stringify(act), words); this.fresh = true; this.soon() }
  ask(questions) { this.core.ask(questions); this.fresh = true; if (this.json && this.next === null) this.next = this.json; this.soon() }
  close() { this.end.abort(); this.seen?.disconnect(); cancelAnimationFrame(this.raf); clearTimeout(this.later); clearTimeout(this.reading); this.measureCache.clear(); this.el.replaceChildren() }

  soon() { if (!this.raf) this.raf = requestAnimationFrame(this.tick) }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0 }
  // A press or a key is answered at once: to wait for the next frame would only show it later. Not twice in one frame.
  atOnce(often) { if (this.raf > 0 && (!often || performance.now() - this.began > 7)) { this.stop(); this.frame() } }

  // One frame. It may also be called at once, by a test.
  frame() {
    clearTimeout(this.later)
    const core = this.core, now = this.began = performance.now()
    if (this.next !== null) { core.show(this.next); this.json = this.next; this.next = null }
    if (!this.json) return
    let wake = core.frame(now, this.measure)
    if (core.shown !== this.tree) { this.tree = core.shown; this.fresh = true }
    // What is under a pointer that rests may be another thing now.
    if ((this.fresh || this.rolled) && core.point(SETTLES, 0, 0, false, true, now)) wake = core.frame(now, this.measure)
    core.fetch() // last, because what it reads into is used by all calls and may move
    this.painter.paint(core.U, core.F, core.n, core.said)
    this.frames++
    if (this.fresh) this.readFields()
    this.placeFields()
    if (this.fresh || this.rolled) { clearTimeout(this.reading); this.reading = setTimeout(() => this.readNames(), 120); this.unread = true }
    if (this.fresh || this.moved) this.pointer()
    this.fresh = this.rolled = this.moved = false
    this.hear()
    if (wake === 0) { this.rolled = true; this.soon() } else if (wake > 0) this.later = setTimeout(() => this.soon(), wake)
  }

  // What the core has to say, line by line.
  hear() {
    if (!this.core.waits && !this.core.waiting()) return
    const on = this.on
    for (const s of this.core.says()) {
      if ('fire' in s) (on.fire ?? nothing)(s.fire, ...s.args)
      else if ('size' in s) (on.size ?? nothing)(s.size, s.w, s.h)
      else if ('window' in s) (on.window ?? nothing)(s.window, s.from)
      else if ('trusted' in s) (on.trusted ?? nothing)(s.trusted, s.proof, s.given)
      else if ('need' in s) (on.need ?? nothing)(s.need)
      else if ('focus' in s) this.focusOn(s.focus)
      else if ('anew' in s) { this.fresh = true; this.soon() }
      else if ('copy' in s) (on.copy ?? (t => navigator.clipboard?.writeText(t)))(s.copy)
      else if ('open' in s) (on.open ?? (u => { if (/^(https?|mailto|tel):/i.test(u)) window.open(u, '_blank', 'noopener') }))(s.open)
    }
  }
  did(changed) { this.moved = true; if (changed) this.soon(); this.hear() }

  // What a person does

  listen() {
    const el = this.el, signal = this.end.signal, on = (t, n, f, o) => t.addEventListener(n, f, { signal, ...o })
    let id = null, held = 0
    const at = e => { const r = this.box ??= el.getBoundingClientRect(); return [e.clientX - r.x, e.clientY - r.y] }
    const field = e => e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement
    const point = (what, e, now = e.timeStamp || performance.now()) => { const [x, y] = at(e); return this.core.point(what, x, y, e.pointerType === 'touch', e.isTrusted || !!this.on.pretend, now) }
    on(el, 'pointerdown', e => {
      if (e.button > 0) return
      // With a second finger it is no press any more.
      if (id !== null && id !== e.pointerId) { clearTimeout(held); this.did(point(GONE, e)); return }
      this.box = null; id = e.pointerId
      if (!field(e)) { el.setPointerCapture?.(id); if (document.activeElement !== document.body && this.el.contains(document.activeElement)) document.activeElement.blur(); el.focus({ preventScroll: true }) }
      this.did(point(DOWN, e))
      if (e.pointerType === 'touch') { clearTimeout(held); held = setTimeout(() => this.did(this.core.point(RESTS, 0, 0, true, true, performance.now())), 390) }
    })
    on(el, 'pointermove', e => {
      if (id !== null && id !== e.pointerId) return
      // The ones in between make a drawn line smooth.
      const all = id !== null && e.pointerType !== 'touch' && e.getCoalescedEvents?.() || []
      let changed = false
      for (const p of all.length > 1 ? all : [e]) changed = point(MOVED, p) || changed
      this.did(changed)
    })
    on(el, 'pointerup', e => { if (id !== e.pointerId) return; id = null; clearTimeout(held); this.did(point(UP, e)); this.atOnce(); this.hear() })
    on(el, 'pointercancel', e => { if (id !== e.pointerId) return; id = null; clearTimeout(held); this.did(point(GONE, e)) })
    on(el, 'pointerleave', e => { if (id === null) this.did(point(GONE, e)) })
    on(el, 'contextmenu', e => { if (!field(e)) e.preventDefault() })
    // A finger on the picture never moves the browser's own page.
    on(el, 'touchmove', e => { if (!field(e) || e.target !== document.activeElement) e.preventDefault() }, { passive: false })
    on(el, 'wheel', e => {
      if (e.ctrlKey) {
        // Two fingers that spread on a pad come as a wheel with Control.
        const by = Math.exp(-Math.max(-50, Math.min(50, e.deltaY * (e.deltaMode ? 16 : 1))) / 100)
        if (this.core.zoom?.(...at(e), by, performance.now())) { e.preventDefault(); this.rolled = true; this.soon() }
        return
      }
      const t = e.target, down = e.deltaY
      if (field(e) && t === document.activeElement && t.scrollHeight > t.clientHeight + 1 && (down < 0 ? t.scrollTop > 0 : t.scrollTop < t.scrollHeight - t.clientHeight - 1)) return
      const by = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? el.clientHeight : 1, [x, y] = at(e)
      let dx = e.deltaX * by, dy = down * by
      if (e.shiftKey && !dx) [dx, dy] = [dy, 0]
      // A wheel with notches turns in large steps, a pad in many small ones.
      const notched = e.deltaMode !== 0 || Math.max(Math.abs(dx), Math.abs(dy)) >= 50 && Number.isInteger(dy) && Number.isInteger(dx)
      if (this.core.wheel(x, y, dx, dy, notched, performance.now())) { e.preventDefault(); this.rolled = true; this.soon() }
    }, { passive: false })
    // The names follow a moment later; whoever walks through them with the keys has them at once.
    on(document, 'keydown', e => { if (e.key === 'Tab' && this.unread) { clearTimeout(this.reading); this.readNames() } }, { capture: true })
    // With `whole` the page is all there is in the window, and hears a key wherever that was pressed.
    on(this.on.whole ? window : el, 'keydown', e => {
      if (e.isComposing || e.keyCode === 229 || ['Control', 'Shift', 'Alt', 'Meta', 'AltGraph', 'Dead'].includes(e.key)) return
      const name = nameOf(e), typing = field(e), mod = (e.ctrlKey || e.metaKey) && !e.getModifierState('AltGraph')
      if (typing && name === 'enter' && !mod) { this.enter(e); return }
      // What writes, and what moves in the words or changes them, is the field's.
      if (typing && !['tab', 'escape', 'up', 'down'].includes(name) && !(mod && !['a', 'c', 'v', 'x', 'y', 'z', 'left', 'right', 'home', 'end', 'backspace', 'delete'].includes(name))) return
      if (!typing && mod && name === 'v') return
      if (name === 'tab' && (e.altKey || mod)) return
      const mine = this.core.key(name, e.shiftKey, mod, e.isTrusted || !!this.on.pretend)
      if (mine) { e.preventDefault(); this.rolled = true }
      this.did(true)
      if (!mine && this.on.key?.(name, { shift: e.shiftKey, mod, alt: e.altKey, repeat: e.repeat }) === true) e.preventDefault()
      this.atOnce(e.repeat)
    })
    // A page may move something for as long as a key is down.
    const up = name => { if (this.core.released?.(name)) this.soon() }
    on(window, 'keyup', e => up(nameOf(e)))
    on(window, 'blur', () => up(''))
    on(el, 'focusin', e => { const i = this.of(e.target); if (i) { this.core.edit(i.i); i.box.style.opacity = 1; this.soon() } })
    on(el, 'focusout', e => { const i = this.of(e.target); if (i) { this.core.edit(-1); this.soon() } })
    el.tabIndex = 0
    this.seen = new ResizeObserver(() => this.resize()); this.seen.observe(el)
    const view = window.visualViewport
    if (view) { on(view, 'resize', () => this.resize()); on(view, 'scroll', () => { this.box = null }) }
    on(window, 'scroll', () => { this.box = null }, { passive: true })
    const still = matchMedia('(prefers-reduced-motion: reduce)'); on(still, 'change', () => this.resize()); this.still = still
    const watch = () => { const m = matchMedia(`(resolution: ${devicePixelRatio}dppx)`); on(m, 'change', () => { this.resize(); watch() }, { once: true }) }
    watch()
  }

  // The keyboard of a phone takes its part of the screen, and the page is as tall as what is left.
  resize() {
    this.box = null
    const r = this.el.getBoundingClientRect(), view = window.visualViewport, typing = this.of(document.activeElement)
    const covered = view && typing ? Math.max(0, r.bottom - view.height - view.offsetTop) : 0, up = covered > 80
    const w = r.width, h = Math.max(r.height - (up ? covered : 0), 0), s = devicePixelRatio || 1, p = getComputedStyle(this.edge)
    const safe = [p.paddingTop, p.paddingRight, up ? 0 : p.paddingBottom, p.paddingLeft].map(v => parseFloat(v) || 0)
    if (!w || !h) return
    this.painter.size(r.width, r.height, s); this.painter.end = h
    this.core.size(w, h, s, safe, this.still.matches)
    if (typing) this.core.reveal(typing.i)
    this.fresh = this.rolled = true
    // The canvas is empty now, so it is filled before the browser shows it.
    if (this.json) { cancelAnimationFrame(this.raf); this.raf = 0; this.frame() }
  }
  pointer() { const c = this.core.tell(0); if (c !== this.cursor) this.canvas.style.cursor = this.el.style.cursor = this.cursor = c }

  // Fields. Each is an element of the browser over its place in the picture. The picture has its words until a person
  // writes in it; then the element has them, with its cursor, its choice and its keyboard.

  of(el) { return el?.dataset?.key ? this.fields.get(el.dataset.key) : undefined }
  readFields() {
    const all = this.core.hasFields() ? JSON.parse(this.core.tell(1)) : [], left = new Set(this.fields.keys())
    for (const f of all) {
      left.delete(f.key)
      let k = this.fields.get(f.key)
      const tag = f.lines ? 'TEXTAREA' : 'INPUT'
      if (k && k.el.tagName !== tag) { k.box.remove(); k = null }
      if (!k) {
        const box = make('div', 'position:absolute;overflow:hidden;pointer-events:none', this.over)
        const el = make(tag, 'position:absolute;box-sizing:border-box;margin:0;border:0;background:none;outline:none;resize:none;pointer-events:auto;touch-action:none;-webkit-user-select:text;user-select:text;border-radius:0;appearance:none;-webkit-appearance:none', box)
        el.dataset.key = f.key; el.spellcheck = true; el.autocomplete = 'off'; el.tabIndex = -1
        k = { box, el, sent: [] }
        el.addEventListener('input', e => { if (!e.isComposing) this.typed(k) })
        el.addEventListener('compositionend', () => this.typed(k))
        this.fields.set(f.key, k)
      }
      k.i = f.i
      const { el } = k, look = JSON.stringify([f.face, f.size, f.line, f.track, f.ink, f.accent, f.align, f.pad, f.type, f.off, f.hint, f.label])
      if (look !== k.look) {
        k.look = look; k.own = OWN.has(f.type)
        const type = f.type === 'number' ? 'text' : f.type ?? 'text'
        if (tag === 'INPUT' && el.type !== type) el.type = type
        el.inputMode = { number: 'decimal', email: 'email', url: 'url', tel: 'tel', search: 'search' }[f.type] ?? ''
        if (tag === 'INPUT') el.enterKeyHint = f.type === 'search' ? 'search' : f.enter ? 'send' : 'done'
        k.number = f.type === 'number'
        el.disabled = !!f.off; el.placeholder = f.hint ?? ''
        el.setAttribute('aria-label', f.label ?? f.hint ?? '')
        this.fonts.use(f.face)
        Object.assign(el.style, { font: `${f.size}px/${f.line}px ${family(f.face)}`, letterSpacing: f.track + 'px', color: f.ink, caretColor: f.accent, accentColor: f.accent, textAlign: f.align, padding: f.pad.map(p => p + 'px').join(' '), appearance: k.own ? 'auto' : 'none', colorScheme: this.dark() ? 'dark' : 'light' })
      }
      k.enters = f.enter; k.mine = f.mine
      this.follow(k, f.value ?? '')
    }
    for (const key of left) { const k = this.fields.get(key); this.fields.delete(key); k.box.remove() }
  }
  dark() { return JSON.parse(this.core.tell(5)).dark }
  // The page has the last word on what a field says. A page that answers late must not take back what was typed since.
  follow(k, value) {
    if (k.sent.length) {
      const n = k.sent.lastIndexOf(value)
      if (n >= 0) { k.sent.splice(0, n + 1); if (k.sent.length) return }
      else if (value === k.value && performance.now() - k.at < 1000) return
      else k.sent.length = 0
    }
    k.value = value
    const { el } = k
    if (el.value === value || k.busy) return
    if (document.activeElement !== el || el.type === 'file') { if (el.type !== 'file') el.value = value; return }
    // The cursor stays as far from the end as it was.
    const tail = el.value.length - (el.selectionEnd ?? el.value.length)
    el.value = value
    try { el.setSelectionRange(value.length - tail, value.length - tail) } catch {}
  }
  typed(k) {
    if (k.number) { const only = k.el.value.replace(/[^\d.,+\-eE ]/g, ''); if (only !== k.el.value) k.el.value = only }
    k.sent.push(k.el.value); if (k.sent.length > 50) k.sent.shift(); k.at = performance.now()
    this.core.type(k.i, false, k.el.value)
    this.hear()
    this.soon()
    if (!k.mine) this.atOnce(true)
    // One of the client's own dialog has said yes already.
    if (k.mine) { this.fresh = true; this.soon(); return }
    // A page that wants something else, or nothing, says so by not changing.
    if (k.sent.length && this.next === null) { clearTimeout(k.late); k.late = setTimeout(() => { if (k.sent.length && this.next === null) { k.sent.length = 0; this.follow(k, k.value ?? '') } }, 1000) }
  }
  // Enter ends a field. In one with several lines it does when the page listens for it, and Shift makes a new line.
  enter(e) {
    const k = this.of(e.target); if (!k) return
    if (k.el.tagName === 'TEXTAREA' && (!k.enters || e.shiftKey || matchMedia('(pointer: coarse)').matches && !e.ctrlKey && !e.metaKey)) return
    e.preventDefault()
    this.core.type(k.i, true, k.el.value)
    this.did(true)
  }
  focusOn(i) {
    // One that has no place yet is out of sight, and a browser does not let what is hidden have the focus.
    for (const k of this.fields.values()) if (k.i === i) { if (!k.where) k.box.style.cssText += ';left:-9999px;visibility:visible'; k.el.focus({ preventScroll: true }); if (k.el.tagName === 'INPUT' && this.ring) k.el.select?.(); return }
    if (this.of(document.activeElement)) { document.activeElement.blur(); this.el.focus({ preventScroll: true }) }
  }
  placeFields() {
    if (!this.fields.size) return
    const there = new Map(this.painter.fields.map(f => [f.i, f]))
    for (const k of this.fields.values()) {
      const f = there.get(k.i), on = document.activeElement === k.el, where = f && !f.covered ? [...f.at, ...f.shown].join() : ''
      if (where !== k.where) {
        k.where = where
        // One that is scrolled away keeps the cursor, so it is moved and not hidden.
        if (!where) k.box.style.cssText += on ? ';left:-9999px' : ';visibility:hidden'
        else {
          const [x, y, w, h] = f.at, [a, b, c, d] = f.shown
          k.box.style.cssText = `position:absolute;overflow:hidden;pointer-events:none;left:${a}px;top:${b}px;width:${c}px;height:${d}px;opacity:${k.own || on ? 1 : 0}`
          Object.assign(k.el.style, { left: x - a + 'px', top: y - b + 'px', width: w + 'px', height: h + 'px' })
        }
      } else if (where) k.box.style.opacity = k.own || on ? 1 : 0
    }
  }

  // Names. Buttons and texts in the order they are read, as elements nobody sees.
  readNames() {
    this.unread = false
    const all = JSON.parse(this.core.tell(2)), list = this.names, kids = list.children
    let n = 0
    for (const m of all) {
      let e = kids[n]
      const tag = m.role === 'button' ? 'BUTTON' : 'SPAN'
      if (!e || e.tagName !== tag) {
        const made = make(tag, 'position:absolute;margin:0;padding:0;border:0;background:none;color:transparent;overflow:hidden;font-size:1px;white-space:nowrap')
        if (tag === 'BUTTON') { made.tabIndex = -1; made.addEventListener('click', e => this.pressName(made, e)) }
        if (e) e.replaceWith(made); else list.append(made)
        e = made
      }
      n++
      e.i = m.i
      if (e.said !== m.name) { e.said = m.name; if (tag === 'BUTTON' || m.role === 'img') e.setAttribute('aria-label', m.name); else e.textContent = m.name }
      if (m.role === 'img') e.setAttribute('role', 'img'); else e.removeAttribute('role')
      const where = m.at.join()
      if (e.where !== where) { e.where = where; const [x, y, w, h] = m.at; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.width = w + 'px'; e.style.height = h + 'px' }
      if (m.focus && this.el.contains(document.activeElement) && !this.of(document.activeElement)) e.focus({ preventScroll: true })
    }
    while (kids.length > n) kids[kids.length - 1].remove()
  }
  // A screen reader pressed it.
  pressName(e, by) {
    if (by.detail) return
    const now = performance.now(), real = by.isTrusted || !!this.on.pretend
    this.core.reveal(e.i); this.frame()
    const m = JSON.parse(this.core.tell(2)).find(m => m.i === e.i); if (!m) return
    const x = m.at[0] + m.at[2] / 2, y = m.at[1] + m.at[3] / 2
    this.core.point(DOWN, x, y, false, real, now); this.did(this.core.point(UP, x, y, false, real, now))
  }
}
