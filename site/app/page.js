// The half of the client that has to be in a page: fields to type in, names for a screen reader, the focus, the clipboard. All else is in
// work.js. What happens here is sent there, and what is to be here comes back in small lists.
import { FACES, PIECES } from './faces.js'

const scr = document.getElementById('screen'), nodes = new Map([[0, scr], [1, document.documentElement], [2, document.getElementById('error')]]), ids = new Map([...nodes].map(([k, v]) => [v, k]))
const field = e => e instanceof HTMLInputElement || e instanceof HTMLTextAreaElement
let work, used = false, held = false; const typed = new WeakMap()

// A field is written in the letters of the picture under it.
const names = new Map(Object.values(FACES).map(l => { const [n, ...more] = l.split(' '); return [n, ['', ...more]] })), had = new Set()
const letters = font => { for (const [, n] of font.matchAll(/"v-([^"]+)"/g)) if (!had.has(n)) { had.add(n); for (const p of names.get(n) ?? []) document.fonts.add(new FontFace(`v-${n}`, `url("${new URL(`fonts/${n}${p && `-${p}`}.woff2`, import.meta.url)}") format("woff2")`, { unicodeRange: PIECES[p], display: 'block' })) } }

const does = {
  new: (id, tag) => { const e = document.createElement(tag); nodes.set(id, e); ids.set(e, id) },
  put: (up, id) => nodes.get(up)?.append(nodes.get(id)),
  swap: (id, by) => nodes.get(id)?.replaceWith(nodes.get(by)),
  drop: id => { const e = nodes.get(id); if (e) { e.remove(); nodes.delete(id); ids.delete(e) } },
  set: (id, { css, style, attr, prop, n }) => {
    const e = nodes.get(id); if (!e) return
    if (css !== undefined) e.style.cssText = css
    if (style) { if (style.font) letters(style.font); Object.assign(e.style, style) }
    for (const k in attr) if (attr[k] === null) e.removeAttribute(k); else e.setAttribute(k, attr[k])
    // What was typed since is newer.
    for (const k in prop) if (e[k] !== prop[k] && !(k === 'value' && n < (typed.get(e) ?? 0))) e[k] = prop[k]
  },
  call: (id, name, ...args) => { const e = nodes.get(id); if (e && (name !== 'focus' || used)) try { e[name](...args) } catch {} },
}
// A long list is done in parts, so that the page around can draw in between; and none of it while the page moves.
let list = [], turn = 0
const line = new MessageChannel(); line.port1.onmessage = () => { turn = 0; go() }
function go() {
  if (held) return
  const end = performance.now() + 4
  // The focus makes the browser lay out what was written before it, so it has a turn of its own.
  for (let n = 0; list.length; n++) { if (n && list[0][0] === 'call') break; const [what, ...args] = list.shift(); does[what](...args); if (what === 'call' || performance.now() > end) break }
  if (list.length && !turn) { turn = 1; line.port2.postMessage(0) }
}

const now = e => (e.timeStamp || performance.now()) + performance.timeOrigin
const send = (type, e, more) => work.postMessage({ type, id: ids.get(e.target) ?? 0, real: e.isTrusted, at: now(e), ...more })
const place = e => ({ pointerId: e.pointerId, button: e.button, clientX: e.clientX, clientY: e.clientY, pointerType: e.pointerType })
const MODS = 'bdehijkmouyz/.;'
function size() {
  const r = scr.getBoundingClientRect(), p = getComputedStyle(edge), view = self.visualViewport
  return { w: r.width, h: r.height, dpr: devicePixelRatio || 1, safe: [p.paddingTop, p.paddingRight, p.paddingBottom, p.paddingLeft], still: matchMedia('(prefers-reduced-motion: reduce)').matches, coarse: matchMedia('(pointer: coarse)').matches, view: view && { height: view.height, offsetTop: view.offsetTop } }
}
const edge = Object.assign(document.createElement('div'), { style: 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)' })

export async function begin(port, env) {
  const canvas = document.createElement('canvas'); canvas.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block'; canvas.setAttribute('aria-hidden', 'true')
  document.body.append(edge); scr.append(canvas)
  work = new Worker(new URL('work.js', import.meta.url), { type: 'module' })
  const waits = new Map(); let last = 0; const ask = (m, over) => new Promise(done => { waits.set(++last, done); work.postMessage({ ...m, ask: last }, over ?? []) })
  // Whether this browser can do it is known before the port is given away.
  const can = await new Promise(done => { work.onmessage = ({ data }) => done(data.can); work.onerror = e => { e.preventDefault(); done(false) } })
  if (!can) { work.terminate(); canvas.remove(); edge.remove(); return false }
  work.onmessage = ({ data: m }) => {
    if (m.list) { list.push(...m.list); go() } else if (m.ask) { waits.get(m.ask)?.(m.is); waits.delete(m.ask) } else also[m.type]?.(m)
  }
  const also = {
    // What the client has no use for is done as a browser would have done it.
    unused({ key, shift, dx, dy }) {
      const around = parent, by = { arrowdown: 40, arrowup: -40, ' ': innerHeight * .8, pagedown: innerHeight * .8, pageup: -innerHeight * .8 }[key]
      if (dx || dy) around.scrollBy({ left: dx, top: dy, behavior: 'instant' })
      else if (key === 'tab') { const me = self.frameElement, all = [...around.document.querySelectorAll('a[href], button, input, select, textarea, iframe, [tabindex]')].filter(e => e === me || e.tabIndex >= 0 && !e.disabled && e.checkVisibility({ visibilityProperty: true })); all[all.indexOf(me) + (shift ? -1 : 1)]?.focus() }
      else if (key === 'enter' && field(document.activeElement)) document.execCommand('insertText', false, '\n')
      else if (by) around.scrollBy({ top: by, behavior: 'smooth' })
    },
    async image({ src }) { const i = new Image(); i.src = src; try { await i.decode(); const b = await createImageBitmap(i, i.naturalWidth ? {} : { resizeWidth: 300, resizeHeight: 150 }); work.postMessage({ type: 'image', src, b }, [b]) } catch {} },
    open: ({ url }) => window.open(url, '_blank', 'noopener,noreferrer'),
    async write({ text, n }) {
      try { await navigator.clipboard.writeText(text) } catch { const had = document.activeElement, t = Object.assign(document.createElement('textarea'), { value: text, style: 'position:fixed;opacity:0' }); document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); had?.focus({ preventScroll: true }) }
      work.postMessage({ type: 'clip', n, ok: true })
    },
    async read({ n }) { const text = await navigator.clipboard?.readText().catch(() => null); work.postMessage({ type: 'clip', n, ok: typeof text === 'string', text }) },
  }
  const on = (t, n, f, o) => t.addEventListener(n, f, o), fit = () => work.postMessage({ type: 'resize', size: size() })
  on(self, 'pointerdown', () => { if (!used) { used = true; work.postMessage({ type: 'used', on: true }) } }, true)
  on(scr, 'pointerdown', e => {
    if (e.button > 0) return
    if (!field(e.target)) { scr.setPointerCapture?.(e.pointerId); if (field(document.activeElement)) document.activeElement.blur(); scr.focus({ preventScroll: true }) }
    send('pointerdown', e, place(e))
  })
  on(scr, 'pointermove', e => { const all = e.pressure && e.pointerType !== 'touch' && e.getCoalescedEvents?.() || []; send('pointermove', e, { ...place(e), all: all.length > 1 ? all.map(p => ({ ...place(p), at: now(p) })) : null }) })
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) on(scr, n, e => send(n, e, place(e)))
  on(scr, 'contextmenu', e => { if (!field(e.target)) e.preventDefault() })
  on(scr, 'touchmove', e => { if (!field(e.target) || e.target !== document.activeElement) e.preventDefault() }, { passive: false })
  // A screen in a page must not stop its wheel until it is used.
  on(scr, 'wheel', e => {
    if (!used) return
    const t = e.target; if (field(t) && t === document.activeElement && t.scrollHeight > t.clientHeight + 1 && (e.deltaY < 0 ? t.scrollTop > 0 : t.scrollTop < t.scrollHeight - t.clientHeight - 1)) return
    e.preventDefault(); send('wheel', e, { deltaX: e.deltaX, deltaY: e.deltaY, deltaMode: e.deltaMode, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey, clientX: e.clientX, clientY: e.clientY })
  }, { passive: false })
  on(self, 'keydown', e => {
    const typing = field(e.target), mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase()
    if (e.isComposing || e.keyCode === 229) return
    if (mod ? MODS.includes(k) && !(typing && 'yz'.includes(k)) || k === 'enter' : k === 'tab' && !e.altKey || k === 'escape' || k === 'enter' || !typing && !e.altKey && (k.length === 1 || /^(arrow|page|home|end|back)/.test(k))) e.preventDefault()
    send('keydown', e, { key: e.key, ctrlKey: e.ctrlKey, metaKey: e.metaKey, altKey: e.altKey, shiftKey: e.shiftKey, repeat: e.repeat, graph: e.getModifierState('AltGraph'), stopped: e.defaultPrevented })
  })
  on(self, 'keyup', e => send('keyup', e, { key: e.key }))
  on(self, 'blur', e => { used = false; send('blur', { target: scr, isTrusted: e.isTrusted }) })
  for (const n of ['focusin', 'focusout']) on(scr, n, e => send(n, e))
  for (const n of ['input', 'compositionend']) on(scr, n, e => { if (field(e.target)) { typed.set(e.target, (typed.get(e.target) ?? 0) + 1); send(n, e, { n: typed.get(e.target), composing: !!e.isComposing, value: e.target.value, from: e.target.selectionStart, to: e.target.selectionEnd }) } })
  on(scr, 'click', e => { if (e.target.tagName === 'BUTTON') send('click', e, { detail: e.detail }) })
  on(self, 'paste', e => { const text = e.clipboardData?.getData('text/plain') ?? ''; if (!text || field(e.target) && !text.startsWith('// vampi ')) return; e.preventDefault(); send('paste', e, { text }) }, true)
  on(document, 'visibilitychange', () => work.postMessage({ type: 'visibilitychange', hidden: document.hidden }))
  on(self, 'online', () => work.postMessage({ type: 'online' }))
  new ResizeObserver(fit).observe(scr); if (self.visualViewport) on(self.visualViewport, 'resize', fit)

  const off = canvas.transferControlToOffscreen()
  // Until the first drawing has come, what lies under the frame is seen: the picture of the same page.
  document.head.append(Object.assign(document.createElement('style'), { textContent: ':root { background: none !important; color-scheme: light !important }' }))
  self.shows = (path, style) => ask({ type: 'shows', path, style })
  self.key = key => work.postMessage({ type: 'keydown', id: 0, real: false, at: performance.now() + performance.timeOrigin, key, ctrlKey: true, stopped: true })
  self.use = () => { used = true; work.postMessage({ type: 'used', on: true }) }
  self.picture = () => ask({ type: 'picture' })
  self.draw = () => work.postMessage({ type: 'draw' })
  // `all`: the app draws nothing either.
  self.hold = (on, all) => { held = on; work.postMessage({ type: 'hold', on: on && !!all }); if (!on && !turn) { turn = 1; line.port2.postMessage(0) } }
  new IntersectionObserver(([e]) => work.postMessage({ type: 'seen', on: e.isIntersecting })).observe(scr)
  const is = await ask({ type: 'start', canvas: off, port, env, size: size(), hidden: document.hidden }, [off, port])
  if (is.broken) throw Error(is.broken)
  return true
}
