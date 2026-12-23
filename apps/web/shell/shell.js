// Moves bytes between the client core and the browser: messages, the network, storage, touch and
// the on-screen keyboard. What anything means is decided in packages/client.
import { start } from './host.js'
import { EV } from './abi.js'
import { drawLines } from './paint.js'

const KEY = 'vampi.environments'
const encoder = new TextEncoder(), decoder = new TextDecoder()

const host = await start()
const { e, handle, guard, alloc } = host.window.raw
const surface = document.getElementById('surface')

// Memory. The core's memory can grow during any call, so views are made after it.

let scratch = 0, room = 0
function reserve(size) {
  if (size <= room) return scratch
  if (scratch) e.blood_free(scratch, room)
  room = Math.max(size, 4096)
  return scratch = alloc(room)
}
function put(bytes) {
  const at = reserve(bytes.byteLength || 1)
  new Uint8Array(e.memory.buffer, at, bytes.byteLength).set(new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength))
  return at
}

// Text. The core decides widths and line breaks, from measurements made once here.

const FACES = [400, 500, 600, 700].map(w => px => `${w} ${px}px system-ui,sans-serif`).concat(px => `400 ${px}px ui-monospace,SFMono-Regular,Menlo,monospace`)
function measure() {
  const ink = document.createElement('canvas').getContext('2d')
  ink.textRendering = 'geometricPrecision'
  const wide = (font, px, text) => { ink.font = font(px); return ink.measureText(text).width / px }
  // Apple's font is spaced wider the smaller it is, so there every size is measured by itself.
  const probe = 'The quick brown fox', even = FACES.every(f => Math.abs(wide(f, 14, probe) / wide(f, 100, probe) - 1) < 0.002)
  const sizes = even ? [100] : [100, ...Array.from({ length: 20 }, (_, i) => 9 + i)]
  const widths = new Float32Array(sizes.length * FACES.length * 95)
  let at = 0
  for (const px of sizes) for (const font of FACES) {
    ink.font = font(px)
    for (let i = 0; i < 95; i++) widths[at++] = ink.measureText(String.fromCharCode(32 + i)).width / px
  }
  guard(() => e.measure_client(handle, put(widths), widths.length))
  broken.clear()
}
const broken = new Map()
drawLines.of = (text, face, size, width) => {
  const key = `${face} ${size} ${width} ${text}`
  let lines = broken.get(key)
  if (lines) return lines
  const bytes = encoder.encode(text), most = 256
  const at = reserve(bytes.length + 8 + most * 8)
  new Uint8Array(e.memory.buffer, at, bytes.length).set(bytes)
  const to = (at + bytes.length + 7) & ~7
  const n = guard(() => e.break_text(handle, face, size, width, at, bytes.length, to, most * 2))
  const cuts = new Uint32Array(e.memory.buffer, to, n * 2)
  lines = []
  for (let i = 0; i < n; i++) lines.push(decoder.decode(bytes.subarray(cuts[i * 2], cuts[i * 2 + 1])))
  if (broken.size > 4000) broken.clear()
  broken.set(key, lines)
  return lines
}

// Messages. However many arrive between two pictures, the page is laid out and drawn once for them.

let due = 0
const draw = () => { cancelAnimationFrame(due); clearTimeout(late); due = 0; host.send() }
let late = 0
function tell(message) { pass(JSON.stringify(message)) }
function pass(text) {
  const bytes = encoder.encode(text)
  guard(() => e.tell_client(handle, put(bytes), bytes.length))
  if (due) return
  due = requestAnimationFrame(draw)
  // A hidden page gets no pictures, and still has to answer.
  late = setTimeout(draw, 200)
}
const jobs = { connect, disconnect, pair, act, save, open, copy }
let draining = false
host.after = () => {
  if (draining) return
  draining = true
  try {
    for (let size; (size = guard(() => e.poll_client(handle)) >>> 0) > 0;) {
      const at = reserve(size)
      const got = guard(() => e.read_client(handle, at, room)) >>> 0
      const text = decoder.decode(new Uint8Array(e.memory.buffer, at, got))
      for (const line of text.split('\n')) if (line) { const m = JSON.parse(line); jobs[m.t]?.(m) }
    }
  } finally { draining = false }
  dress()
}
// A field of several lines does not scroll to a caret that the core moved.
let followed = ''
function follow(row, line) {
  const field = document.activeElement
  if (row < 0 || field?.tagName !== 'TEXTAREA') { followed = ''; return }
  const now = `${row} ${field.selectionEnd} ${field.value.length}`
  if (now === followed) return
  followed = now
  field.scrollTop = Math.min(row * line, Math.max(field.scrollTop, (row + 1) * line - field.clientHeight))
}
let dressed = ''
function dress() {
  const at = reserve(40)
  if (!guard(() => e.dress_client(handle, at, 10))) return
  const got = [...new Float32Array(e.memory.buffer, at, 10)], row = got.pop(), all = got.join()
  const [bg, ink, caret, size, pad, muted, tall, line, pointer] = got
  follow(row, line)
  if (all === dressed) return
  dressed = all
  const hex = n => '#' + n.toString(16).padStart(6, '0'), style = document.documentElement.style
  style.setProperty('--bg', hex(bg)); style.setProperty('--ink', hex(ink)); style.setProperty('--caret', hex(caret))
  style.setProperty('--muted', hex(muted)); style.setProperty('--size', `${size}px`); style.setProperty('--pad', `${pad}px`)
  style.setProperty('--line', `${line}px`); style.setProperty('--above', `${Math.max(0, tall - line) / 2}px`)
  document.querySelector('meta[name=theme-color]').content = hex(bg)
  surface.style.cursor = ['', 'pointer', 'text'][pointer]
}

function save({ environments }) { try { localStorage.setItem(KEY, JSON.stringify(environments)) } catch {} }
function open({ url }) { if (/^(https?|mailto):/i.test(url)) window.open(url, '_blank', 'noopener,noreferrer') }
// Without `navigator.clipboard`, which plain http does not have, a field nobody sees is copied from.
function copy({ text }) {
  const by = () => {
    const was = document.activeElement, box = document.createElement('textarea')
    box.value = text
    box.style.cssText = 'position:fixed;top:0;opacity:0'
    document.body.append(box)
    box.select()
    try { document.execCommand('copy') } finally { box.remove(); was?.focus?.() }
  }
  navigator.clipboard ? navigator.clipboard.writeText(text).catch(by) : by()
}

// Network

// These names mean something to the core, so a server may not send them as events.
const OURS = new Set(['boot', 'size', 'link', 'paired', 'pair_failed', 'pasted', 'acted', 't', 'env'])
const lines = new Map() // environment id -> its connection
const WAITS = [500, 1000, 2000, 4000, 8000, 15000]
const SILENCE = 40000 // the server speaks at least every 15 seconds

function disconnect({ env }) {
  const l = lines.get(env)
  lines.delete(env)
  l?.stop()
}
function connect(m) {
  disconnect(m)
  const l = { env: m.env, up: false, over: false, queue: [], wake: null, abort: null, last: '' }
  l.stop = () => { l.over = true; l.abort?.abort(); l.wake?.() }
  lines.set(m.env, l)
  hold(l, m)
}
async function hold(l, m) {
  let tries = 0
  const link = (state, why) => { if (!l.over) tell({ t: 'link', env: l.env, state, why }) }
  while (!l.over) {
    let why = ''
    try { if (await listen(l, m, link, () => { tries = 0 })) return } catch (err) { why = String(err?.message ?? err) }
    if (l.over) return
    const dropped = l.up
    l.up = false
    if (dropped || tries === 0) link('offline', why)
    if (dropped) link('connecting')
    else if (tries === 1) link('offline', why)
    await new Promise(done => {
      l.wake = done
      setTimeout(done, WAITS[Math.min(tries, WAITS.length - 1)] * (0.8 + Math.random() * 0.4))
    })
    l.wake = null
    tries++
  }
}
// Returns true when there is no point in trying again.
async function listen(l, m, link, reached) {
  l.abort = new AbortController()
  const { signal } = l.abort
  // Another machine may have this address now. It must not see the token.
  const who = await fetch(`${m.url}/api/environment`, { signal, cache: 'no-store' })
  if (!who.ok || (await who.json()).id !== m.env) throw Error('Another machine answers at this address.')
  const q = new URLSearchParams({ client: m.client, width: m.width, height: m.height })
  // After a drop the server needs to send only what came after the last event.
  if (l.last) q.set('last', l.last)
  const r = await fetch(`${m.url}/api/live?${q}${m.query ? `&${m.query}` : ''}`, { signal, cache: 'no-store', headers: { Authorization: `Bearer ${m.token}` } })
  if (r.status === 401) { link('denied'); lines.delete(l.env); l.over = true; return true }
  if (!r.ok || !r.body) throw Error(`The server answered ${r.status}.`)
  reached()
  l.up = true
  link('online')
  // The window may have changed size while the line was down.
  m.width = Math.round(size.width); m.height = Math.round(size.height)
  flush(l)
  const reader = r.body.getReader(), utf8 = new TextDecoder()
  let text = '', quiet
  const listenOn = () => { clearTimeout(quiet); quiet = setTimeout(() => l.abort.abort(), SILENCE) }
  try {
    for (;;) {
      listenOn()
      const { done, value } = await reader.read()
      if (done) return false
      text += utf8.decode(value, { stream: true })
      for (let cut; (cut = text.search(/\r?\n\r?\n/)) >= 0;) {
        const block = text.slice(0, cut)
        text = text.slice(cut).replace(/^\r?\n\r?\n/, '')
        let event = '', data = [], id = ''
        for (const line of block.split(/\r?\n/)) {
          if (line.startsWith('event:')) event = line.slice(6).trim()
          else if (line.startsWith('id:')) id = line.slice(3).trim()
          else if (line.startsWith('data:')) data.push(line.slice(5).replace(/^ /, ''))
        }
        if (!event || !data.length || OURS.has(event) || l.over) continue
        // It goes on as it came, but only when it is one value: more could pose as a message of ours.
        const name = JSON.stringify(event), value = data.join('\n')
        try { JSON.parse(value) } catch { continue }
        pass(`{"t":${name},"env":${JSON.stringify(l.env)},${name}:${value}}`)
        if (id) l.last = id
      }
    }
  } finally { clearTimeout(quiet) }
}
// Actions go one at a time, in order, and wait while the line is down. One that fails on the way is
// not sent again: it may have arrived, and asking an agent twice costs more than asking again.
function act(m) {
  const l = lines.get(m.env)
  if (!l) return
  l.queue.push(m)
  if (l.up) flush(l)
}
async function flush(l) {
  if (l.busy) return
  l.busy = true
  let m
  try {
    while (l.queue.length && l.up && !l.over) {
      m = l.queue.shift()
      const r = await fetch(`${m.url}/api/act`, { method: 'POST', headers: { Authorization: `Bearer ${m.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(m.body) })
      tell({ t: 'acted', env: m.env, turn: m.turn, ok: r.ok })
      if (!r.ok) console.warn('Vampi refused an action:', (await r.json().catch(() => ({}))).error ?? r.status)
    }
  } catch {
    tell({ t: 'acted', env: m.env, turn: m.turn, ok: false })
    l.abort?.abort()
  } finally { l.busy = false }
}
async function pair({ url, code, device }) {
  let why = 'No answer from that address. Check it, and that Vampi is running there.'
  try {
    const r = await fetch(`${url}/api/pair`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, device }) })
    const got = await r.json()
    if (r.ok) return tell({ t: 'paired', url, token: got.token, environment: got.environment })
    why = got.error ?? why
  } catch {}
  tell({ t: 'pair_failed', why })
}
const hurry = () => { for (const l of lines.values()) l.wake?.() }
addEventListener('online', hurry)
document.addEventListener('visibilitychange', () => { if (!document.hidden) hurry() })

// Size. The on-screen keyboard shrinks the visual viewport and not always the page.

const size = { width: 0, height: 0 }
function fit() {
  const v = window.visualViewport
  const covered = v ? innerHeight - v.height * v.scale : 0
  const typing = covered > 80 && v.scale === 1
  surface.classList.toggle('typing', typing)
  surface.style.height = typing ? `${v.height - surface.offsetTop + v.offsetTop}px` : ''
  if (typing) scrollTo(0, 0)
  const width = surface.clientWidth, height = surface.clientHeight
  if (width === size.width && height === size.height) return
  Object.assign(size, { width, height })
  tell({ t: 'size', width, height })
  host.resize()
  setTimeout(reveal, 50)
}
// Scrolls the field being typed in out from under the keyboard.
function reveal() {
  const field = document.activeElement
  if (!field?.matches('input, textarea')) return
  const box = field.getBoundingClientRect(), frame = surface.getBoundingClientRect()
  const under = box.bottom + 12 - frame.bottom
  if (under > 0) scroll(box.left + 8, frame.top + frame.height / 2, 0, -under)
}

// Touch. The engine knows wheels and presses; a finger that moves is a wheel and no longer a press.

const SLOP = 8
let finger = null, glide = 0
const point = (x, y) => { const b = surface.getBoundingClientRect(); return [x - b.left, y - b.top] }
function scroll(x, y, dx, dy) {
  const [px, py] = point(x, y)
  host.send(EV.move, 0, Math.round(px * 16), Math.round(py * 16))
  host.send(EV.scroll, 0, Math.round(dx * 16), Math.round(dy * 16))
}
// A drag is a pointer to the core, and a finger that let go is nowhere.
const gone = () => host.send(EV.move, 0, -16, -16)
window.addEventListener('pointerdown', ev => {
  if (!surface.contains(ev.target)) return
  cancelAnimationFrame(glide)
  const [x, y] = point(ev.clientX, ev.clientY)
  if (guard(() => e.poke_client(handle, x, y, BigInt(Math.round(performance.now() * 1e6))))) {
    // The view this press was meant for is gone.
    ev.stopPropagation()
    host.send()
    return
  }
  if (ev.pointerType !== 'touch' || !ev.isPrimary) return
  const field = ev.target.closest?.('input, textarea')
  finger = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, lx: ev.clientX, ly: ev.clientY, at: ev.timeStamp, vx: 0, vy: 0, axis: '', field }
  // A press on a field opens the keyboard. Wait to see whether it is the start of a drag.
  if (field) ev.stopPropagation()
}, true)
window.addEventListener('pointermove', ev => {
  if (!finger || ev.pointerId !== finger.id) return
  ev.stopPropagation()
  const f = finger
  if (!f.axis) {
    const dx = ev.clientX - f.x, dy = ev.clientY - f.y
    if (Math.hypot(dx, dy) < SLOP) return
    f.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
    f.lx = ev.clientX; f.ly = ev.clientY
    if (!f.field) surface.dispatchEvent(new PointerEvent('pointercancel', { pointerId: f.id, bubbles: true }))
    return
  }
  const dt = Math.max(1, ev.timeStamp - f.at)
  const dx = f.axis === 'x' ? ev.clientX - f.lx : 0, dy = f.axis === 'y' ? ev.clientY - f.ly : 0
  const mix = Math.min(1, dt / 40)
  f.vx += (dx / dt - f.vx) * mix; f.vy += (dy / dt - f.vy) * mix
  f.lx = ev.clientX; f.ly = ev.clientY; f.at = ev.timeStamp
  if (rolls(f.field, -dy)) f.field.scrollTop -= dy
  else if (dx || dy) scroll(f.x, f.y, dx, dy)
}, true)
// A field with more lines than it shows scrolls by itself, until it is at its end.
const rolls = (field, dy) => dy && field?.tagName === 'TEXTAREA' && (dy > 0 ? field.scrollTop + field.clientHeight < field.scrollHeight - 1 : field.scrollTop > 0)
window.addEventListener('wheel', ev => { if (rolls(ev.target, ev.deltaY)) ev.stopPropagation() }, { capture: true, passive: true })
window.addEventListener('pointerup', ev => {
  if (!finger || ev.pointerId !== finger.id) return
  const f = finger
  finger = null
  if (!f.axis) { if (f.field) { ev.stopPropagation(); f.field.focus() } return }
  ev.stopPropagation()
  if (ev.timeStamp - f.at > 80) return gone()
  let last = performance.now()
  const step = now => {
    const dt = Math.min(40, now - last)
    last = now
    const slow = Math.exp(-dt / 325)
    f.vx *= slow; f.vy *= slow
    if (Math.hypot(f.vx, f.vy) < 0.03) return gone()
    scroll(f.x, f.y, f.vx * dt, f.vy * dt)
    glide = requestAnimationFrame(step)
  }
  glide = requestAnimationFrame(step)
}, true)
window.addEventListener('pointercancel', ev => { if (finger && ev.isTrusted && ev.pointerId === finger.id) finger = null }, true)

// Keys. The host leaves shortcuts and the arrow keys to the page, and a text field takes its own
// first. Those that press something now go to the core instead.

const apple = /Mac|iPhone|iPad/.test(navigator.platform)
const CODES = { ArrowUp: 63232, ArrowDown: 63233, ArrowLeft: 63234, ArrowRight: 63235, Tab: 9, Enter: 13, ' ': 32, Backspace: 127, Delete: 63272, Home: 63273, End: 63275, PageUp: 63276, PageDown: 63277 }
// The whole page is ours, and the host gives a text field the focus only when the surface has it. On
// a page nobody clicked yet, a field that a shortcut opens would otherwise hear letters but no Backspace.
const own = () => { if (document.activeElement === document.body) surface.focus({ preventScroll: true }) }
// A shortcut may open a field, which takes a trip to the server. What is typed in the meantime waits
// here and goes into that field.
const AHEAD_MS = 2000
let ahead = '', until = 0
const writes = () => document.activeElement?.matches('input, textarea')
function catch_up() {
  if (!ahead || !writes()) return
  const text = ahead
  ahead = ''; until = 0
  document.execCommand('insertText', false, text)
}
window.addEventListener('focusin', () => { if (ahead) setTimeout(catch_up) })
window.addEventListener('keydown', ev => {
  own()
  catch_up()
  if (ev.isComposing || ev.key === 'Escape') return
  // As every shell does: bit 0 is Command, or Control where there is no Command key.
  const command = apple ? ev.metaKey : ev.ctrlKey, control = apple ? ev.ctrlKey : ev.metaKey
  if (ev.key === 'Enter' && !command && !control && !ev.altKey) return // the host sends this one
  const letter = command || control || ev.altKey ? ev.key.toLowerCase() : ev.key
  const code = CODES[ev.key] ?? (letter.length === 1 ? letter.charCodeAt(0) : 0)
  // Shift is part of a sign such as "?", but not of a chord such as Control and Shift and P.
  const shift = ev.shiftKey && (command || control || ev.altKey || ev.key.length > 1)
  const mods = (command ? 1 : 0) | (shift ? 2 : 0) | (ev.altKey ? 4 : 0) | (control ? 8 : 0)
  if (!code) return
  const wanted = guard(() => e.wants_client(handle, mods, code)), now = performance.now()
  if (wanted) { ahead = ''; until = now + AHEAD_MS }
  else if (now < until && !writes() && !command && !control && ev.key.length === 1) ahead += ev.key
  else return
  ev.preventDefault()
  ev.stopImmediatePropagation()
  if (wanted) host.send(EV.key, mods, code)
}, true)

// Begin

const code = new URLSearchParams(location.hash.slice(1)).get('code') ?? ''
if (code) history.replaceState(null, '', location.pathname + location.search)
let environments = []
try { environments = JSON.parse(localStorage.getItem(KEY)) ?? [] } catch {}
measure()
fit()
window.visualViewport?.addEventListener('resize', fit)
window.visualViewport?.addEventListener('scroll', fit)
new ResizeObserver(fit).observe(surface)
own()
tell({ t: 'boot', platform: 'web', acted: true, touch: matchMedia('(pointer: coarse)').matches, apple, environments, here: location.origin, code: code || undefined })
