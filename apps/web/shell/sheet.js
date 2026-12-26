// Shows a page. The page itself, where everything is and what a person does to it live in
// packages/client/sheet, in WebAssembly. Here is what only a browser can do: paint the picture on a
// canvas, measure characters the page's fonts lack, hold the fields a person types in, and tell a
// screen reader what is there.
import { FACES, PIECES } from './faces.js'

const utf8 = new TextEncoder(), plain = new TextDecoder()
const hex = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, '0'))
const shades = new Map()
const css = c => {
  c >>>= 0
  let s = shades.get(c)
  if (!s) {
    if (shades.size > 4000) shades.clear()
    s = '#' + hex[c >>> 24] + hex[(c >>> 16) & 255] + hex[(c >>> 8) & 255] + ((c & 255) === 255 ? '' : hex[c & 255])
    shades.set(c, s)
  }
  return s
}

// Part of a gradient. CSS weighs a colour by how much of it there is, so "clear white to black" has no white in it; a
// canvas does not, and gets the colours between spelled out.
const fade = (g, a, b, from, to) => {
  g.addColorStop(from, css(a))
  const p = a & 255, q = b & 255
  if (p !== q) for (let k = p && q ? 1 : 0; k <= 8; k++) {
    const t = k / 8, m = p * (1 - t) + q * t, at = n => m ? Math.round(((a >>> n & 255) * p * (1 - t) + (b >>> n & 255) * q * t) / m) : p ? a >>> n & 255 : b >>> n & 255
    // A clear end has the other's colour.
    g.addColorStop(from + (to - from) * t, m ? `rgba(${at(24)},${at(16)},${at(8)},${m / 255})` : `rgba(${p ? a >>> 24 : b >>> 24},${(p ? a : b) >>> 16 & 255},${(p ? a : b) >>> 8 & 255},0)`)
  }
  g.addColorStop(to, css(b))
}
// The same as SVG has it, where a clear colour keeps what it is.
const straight = (g, a, b, from, to) => { g.addColorStop(from, css(a)); g.addColorStop(to, css(b)) }
// The fonts. Each face number is a family of its own, so that a canvas needs no weights.
const SYSTEM = { mono: 'ui-monospace,monospace', serif: 'Georgia,serif', type: 'ui-monospace,monospace', terminal: 'ui-monospace,monospace' }
const faceName = face => { const raw = FACES[face]; if (!raw) return 'sans-400'; const sp = raw.indexOf(' '); return sp < 0 ? raw : raw.slice(0, sp) }
const familyCache = Object.create(null)
const probeCache = Object.create(null)
const computeFamily = face => { const name = faceName(face), dash = name.indexOf('-'), group = dash < 0 ? name : name.slice(0, dash); return `"v-${name}",${SYSTEM[group] ?? 'system-ui,sans-serif'},"Noto Color Emoji"` }
for (const face in FACES) { familyCache[face] = computeFamily(face); probeCache[face] = `16px "v-${faceName(face)}"` }
export const family = face => familyCache[face] ?? (familyCache[face] = computeFamily(face))
const isBasicLatin = text => { for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) > 0x7e) return false; return true }

// `changed()` when a font has come, and `kept(files)` with the files a start without the server needs.
class Fonts {
  constructor(base, changed, kept) {
    this.base = base; this.changed = changed; this.kept = kept; this.faces = new Map(); this.there = new Map()
    this.latinReady = new Set(); this.probes = Object.assign(Object.create(null), probeCache)
    this.waiting = 0; this.got = false; this.lost = new Set(); this.wait = 1000; this.later = 0
    // A field a person types in asks for its font by itself.
    document.fonts.addEventListener('loadingerror', e => { for (const [face, l] of this.faces) if (l.some(f => e.fontfaces.includes(f.font))) this.lose(face) })
  }
  probeOf(face) { return this.probes[face] ?? (this.probes[face] = `16px "v-${faceName(face)}"`) }
  // Adds a face the first time it is drawn. The browser fetches the pieces that the words need.
  use(face) {
    if (this.faces.has(face)) return
    const [name, ...more] = (FACES[face] ?? FACES[20]).split(' ')
    this.faces.set(face, ['', ...more].map(piece => this.add(name, piece)))
  }
  add(name, piece) {
    const file = `${name}${piece && '-' + piece}.woff2`, font = new FontFace('v-' + name, `url("${this.base}${file}") format("woff2")`, { unicodeRange: PIECES[piece], display: 'block' })
    document.fonts.add(font)
    return { name, piece, file, font }
  }
  // A canvas does not wait for a font, so whatever it says is asked for by hand.
  want(face, text) {
    const latin = isBasicLatin(text)
    if (latin && this.latinReady.has(face)) return true
    if (this.lost.has(face)) return false
    // To ask the browser costs more than to write the word, so what is there is remembered.
    let had = this.there.get(face)
    if (had?.has(text)) return true
    this.use(face)
    const baseLoaded = this.faces.get(face)?.[0]?.font?.status === 'loaded'
    if (latin && baseLoaded) { this.latinReady.add(face); return true }
    const font = this.probeOf(face)
    if (document.fonts.check(font, text)) {
      if (latin && text.length > 0 && (baseLoaded || document.fonts.check(font, 'A'))) {
        this.latinReady.add(face)
      } else {
        if (!had) this.there.set(face, had = new Set())
        if (had.size > 4000) had.clear()
        had.add(text)
      }
      return true
    }
    this.waiting++
    document.fonts.load(font, text).then(() => {
      if (this.faces.get(face)?.[0]?.font?.status === 'loaded') this.latinReady.add(face)
      this.got = true; this.wait = 1000
    }, () => this.lose(face)).then(() => { if (--this.waiting === 0 && this.got) { this.got = false; this.changed(); this.kept?.(this.files()) } })
    return false
  }
  // A font that could not be fetched is never asked for again by the browser. So it is made anew, a little later or when there is
  // a network again.
  lose(face) {
    this.latinReady.delete(face)
    this.lost.add(face)
    if (!this.later) { this.later = setTimeout(() => this.again(), this.wait); this.wait = Math.min(this.wait * 2, 8000) }
  }
  again() {
    clearTimeout(this.later); this.later = 0
    if (!this.lost.size) return
    for (const face of this.lost) {
      this.latinReady.delete(face)
      this.there.delete(face)
      this.faces.set(face, this.faces.get(face).map(f => f.font.status === 'error' ? (document.fonts.delete(f.font), this.add(f.name, f.piece)) : f))
    }
    this.lost.clear(); this.changed()
  }
  // What was fetched, and the usual weights of the same families: another page may be the first one next time.
  files() {
    const all = new Set()
    for (const l of this.faces.values()) for (const f of l) if (f.font.status === 'loaded') { all.add(f.file); const of = f.name.split('-')[0]; for (const w of [400, 500, 600, 700]) if (NAMES.has(`${of}-${w}`)) all.add(`${of}-${w}.woff2`) }
    return [...all]
  }
}
const NAMES = new Set(Object.values(FACES).map(l => l.split(' ')[0]))

const BOX = 1, CLIP = 2, END = 3, GROUP = 4, TEXT = 5, IMAGE = 6, ICON = 7, DRAW = 8, SHAPE = 9, POLY = 10, FROST = 11, MOVE = 12, FIELD = 13, STILL = 15, BLEND = 16, TURN = 17, CUT = 18, INNER = 19
const LONG = [0, 28, 9, 1, 6, 18, 11, 12, 4, 23, 0, 11, 6, 11, 0, 6, 18, 4, 2, 14]
const PATH_CACHE_MAX = 1024
const IMAGE_CACHE_MAX = 256

export class Painter {
  constructor(canvas, { fonts, icons, repaint }) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { alpha: false })
    this.fonts = fonts; this.icons = icons; this.repaint = repaint
    this.paths = new Map(); this.images = new Map(); this.pinnedImages = new Set(); this.spare = []
    // Finished pictures as they came out, by number and size: they are laid down again without painting. `raw` when one lacks something yet.
    this.stills = new Map(); this.kept = 0; this.raw = false
    this.fields = []; this.blends = [0, 0] // where the last two BLEND steps are
  }
  size(w, h, scale) {
    this.w = w; this.h = h; this.scale = scale
    const [pw, ph] = [Math.round(w * scale), Math.round(h * scale)]
    if (this.canvas.width !== pw || this.canvas.height !== ph) { this.canvas.width = pw; this.canvas.height = ph }
    this.spare.length = 0; this.stills.clear(); this.kept = 0
  }
  // A canvas of at least so many pixels to paint apart on. They come in steps of 128, so that one serves again.
  layer(w, h) {
    w = Math.max(1, Math.ceil(w / 128)) * 128; h = Math.max(1, Math.ceil(h / 128)) * 128
    const at = this.spare.findLastIndex(c => c.width === w && c.height === h)
    if (at >= 0) return this.spare.splice(at, 1)[0]
    const c = document.createElement('canvas')
    c.width = w; c.height = h
    return c
  }
  // As many pixels as eight screens at most, the ones used last.
  keep(name, c) {
    this.stills.set(name, c); this.kept += c.width * c.height
    const most = Math.max(8 * this.canvas.width * this.canvas.height, 8e6)
    for (const [n, old] of this.stills) { if (this.kept <= most) break; this.stills.delete(n); this.kept -= old.width * old.height; this.free(old) }
  }
  free(c) { this.spare.push(c); if (this.spare.length > 24) this.spare.shift() }
  path(d) {
    let p = this.paths.get(d)
    if (p !== undefined) {
      this.paths.delete(d)
      this.paths.set(d, p)
      return p
    }
    p = new Path2D(d)
    if (this.paths.size >= PATH_CACHE_MAX) {
      this.paths.delete(this.paths.keys().next().value)
    }
    this.paths.set(d, p)
    return p
  }
  evictImage() {
    for (const [key, entry] of this.images) {
      if (this.pinnedImages.has(key) || entry.pinned) continue
      this.images.delete(key)
      return true
    }
    return false
  }
  pinImage(src) {
    this.pinnedImages.add(src)
    const entry = this.images.get(src)
    if (entry) entry.pinned = true
  }
  unpinImage(src) {
    this.pinnedImages.delete(src)
    const entry = this.images.get(src)
    if (entry) entry.pinned = false
    while (this.images.size > IMAGE_CACHE_MAX && this.evictImage()) {}
  }
  image(src) {
    let i = this.images.get(src)
    if (i !== undefined) {
      this.images.delete(src)
      this.images.set(src, i)
      return i
    }
    while (this.images.size >= IMAGE_CACHE_MAX && this.evictImage()) {}
    this.images.set(src, i = new Image())
    if (this.pinnedImages.has(src)) i.pinned = true
    i.decoding = 'async'
    i.onload = () => { i.ready = true; this.repaint() }
    i.src = src
    return i
  }
  // A paint that begins at word `at`: a colour, or a gradient over a box as CSS has it.
  ink(c, at, x, y, w, h) {
    const U = this.U, n = U[at]
    if (n < 2) return css(U[at + 1])
    if (n > 3 && this.F[this.blends[n - 4] + 3] > 0) return this.round_ink(c, this.blends[n - 4], x, y, w, h, fade)
    const a = (this.F[at + 4] - 90) * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a)
    const long = Math.abs(w * dx) + Math.abs(h * dy), mx = x + w / 2, my = y + h / 2
    const g = c.createLinearGradient(mx - dx * long / 2, my - dy * long / 2, mx + dx * long / 2, my + dy * long / 2)
    if (n > 3) this.stops(g, this.blends[n - 4], fade); else if (n > 2) { fade(g, U[at + 1], U[at + 2], 0, .5); fade(g, U[at + 2], U[at + 3], .5, 1) } else fade(g, U[at + 1], U[at + 3], 0, 1)
    return g
  }
  // The colours of a BLEND step at their places.
  stops(g, i, between) {
    const U = this.U, F = this.F, n = U[i + 2]
    g.addColorStop(F[i + 12], css(U[i + 6]))
    for (let q = 1; q < n; q++) between(g, U[i + 5 + q], U[i + 6 + q], F[i + 11 + q], F[i + 12 + q])
  }
  // One from a point out. Its circle is as wide and as high as the box, so it is a pattern of a canvas that is stretched.
  round_ink(c, i, x, y, w, h, between) {
    const F = this.F, reach = F[i + 3], m = new DOMMatrix([w || 1e-3, 0, 0, h || 1e-3, x, y])
    const g = c.createRadialGradient(F[i + 4], F[i + 5], 0, F[i + 4], F[i + 5], reach)
    this.stops(g, i, between)
    return { g, m }
  }
  // Fills what `put` draws, or strokes it, with a colour or with a gradient that is stretched.
  lay(c, ink, path, line, rule) {
    if (!ink.g) { c[line ? 'strokeStyle' : 'fillStyle'] = ink; line ? c.stroke(path) : c.fill(path, rule); return }
    const { g, m } = ink, back = new Path2D()
    c.save()
    if (line) {
      // A line has to stay as wide as it is, so it is painted apart in one colour and the gradient over it.
      const t = c.getTransform(), to = c.canvas, layer = this.layer(to.width, to.height), q = layer.getContext('2d')
      q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, layer.width, layer.height)
      q.setTransform(t); q.lineWidth = c.lineWidth; q.lineCap = c.lineCap; q.lineJoin = c.lineJoin; q.setLineDash(c.getLineDash()); q.strokeStyle = '#000'; q.stroke(path)
      q.globalCompositeOperation = 'source-in'; q.transform(m.a, 0, 0, m.d, m.e, m.f); q.fillStyle = g; q.fillRect(-1e4, -1e4, 2e4, 2e4); q.globalCompositeOperation = 'source-over'; q.setLineDash([])
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(layer, 0, 0); this.free(layer)
    } else { back.addPath(path, m.inverse()); c.transform(m.a, 0, 0, m.d, m.e, m.f); c.fillStyle = g; c.fill(back, rule) }
    c.restore()
  }
  // SVG spreads a gradient over the box of a shape as if that were a square, so its stripes lean with the box.
  span(c, at, b) {
    const n = this.U[at]
    if (n < 2) return css(this.U[at + 1])
    if (n > 3 && this.F[this.blends[n - 4] + 3] > 0) return this.round_ink(c, this.blends[n - 4], ...b, straight)
    const a = (this.F[at + 4] - 90) * Math.PI / 180, gx = b[2] > 1e-4 ? Math.cos(a) / b[2] : 0, gy = b[3] > 1e-4 ? Math.sin(a) / b[3] : 0, by = 2 * (gx * gx + gy * gy) || 1
    const dx = gx / by, dy = gy / by, mx = b[0] + b[2] / 2, my = b[1] + b[3] / 2
    const g = c.createLinearGradient(mx - dx, my - dy, mx + dx, my + dy)
    if (n > 3) { this.stops(g, this.blends[n - 4], straight); return g }
    g.addColorStop(0, css(this.U[at + 1])); if (n > 2) g.addColorStop(.5, css(this.U[at + 2])); g.addColorStop(1, css(this.U[at + 3]))
    return g
  }
  round(p, x, y, w, h, a, b, c, d) { if (a || b || c || d) p.roundRect(x, y, w, h, a === b && b === c && c === d ? a : [a, b, c, d]); else p.rect(x, y, w, h) }

  // Paints a picture: `U` and `F` are the same words as whole numbers and as fractions.
  paint(U, F, n, said) {
    this.U = U; this.F = F; this.said = said
    this.fields.length = 0; this.inStill = false
    let c = this.ctx
    const s = this.scale, open = []
    c.setTransform(s, 0, 0, s, 0, 0)
    c.globalAlpha = 1
    c.lineJoin = 'round'
    if (this.end < this.h) c.clearRect(0, this.end, this.w, this.h - this.end) // behind the keyboard
    let i = 0, font = '', track = 0
    while (i < n) {
      const op = U[i]
      if (op === BOX) { this.box(c, i + 1); i += 28 }
      else if (op === TEXT) {
        const text = said[U[i + 1]], face = U[i + 2], size = F[i + 3]
        const f = size + 'px ' + family(face)
        if (f !== font || c !== this.at) { this.fonts.use(face); font = c.font = f; c.fontKerning = 'normal'; c.textRendering = this.scale < 1.5 && size % 1 === 0 ? 'auto' : 'geometricPrecision'; this.at = c; track = NaN }
        if (F[i + 4] !== track) { track = F[i + 4]; c.letterSpacing = track + 'px' }
        const x = F[i + 5], y = F[i + 6]
        const ink = this.ink(c, i + 7, F[i + 12], F[i + 13], F[i + 14], F[i + 15])
        if (ink.g) {
          // Words have no path to stretch, so the point they are at is.
          const k = F[i + 14] / F[i + 15] || 1, b = this.blends[U[i + 7] - 4], g = c.createRadialGradient(F[b + 4] * F[i + 14] / k, F[b + 5] * F[i + 15], 0, F[b + 4] * F[i + 14] / k, F[b + 5] * F[i + 15], F[b + 3] * F[i + 15])
          this.stops(g, b, fade); c.fillStyle = this.spread(c, g, k, F[i + 12], F[i + 13], F[i + 14], F[i + 15])
        } else c.fillStyle = ink
        c.fillText(text, x, y)
        if (!this.fonts.want(face, text)) this.raw = true
        const marks = U[i + 17]
        if (marks) {
          const thick = Math.max(1, Math.floor(size / 10 * s) / s), w = F[i + 16]
          if (marks & 1) c.fillRect(x, Math.round((y + Math.max(1, Math.ceil(thick / 2))) * s) / s, w, thick)
          if (marks & 2) c.fillRect(x, Math.round((y - c.measureText('x').fontBoundingBoxAscent / 3 - thick / 2) * s) / s, w, thick)
        }
        i += 18
      }
      else if (op === ICON) { this.icon(c, i, said); i += 12 }
      else if (op === CLIP) {
        c.save(); c.beginPath(); this.round(c, F[i + 1], F[i + 2], F[i + 3], F[i + 4], F[i + 5], F[i + 6], F[i + 7], F[i + 8]); c.clip()
        open.push(null); i += 9
      }
      else if (op === END) { const was = open.pop(); c.restore(); if (was) { was(); c = this.under } font = ''; i += 1 }
      else if (op === GROUP) {
        // A single mark needs no layer to fade: nothing in it overlaps.
        if (this.lone(i + 6)) { c.save(); c.globalAlpha = F[i + 1]; open.push(null); i += 6; continue }
        // What is in it is painted apart and laid down once, so that what overlaps in it does not show through.
        const up = c, alpha = F[i + 1], t = up.getTransform(), k = Math.hypot(t.a, t.b)
        const x = Math.max(0, Math.floor(F[i + 2] * k + t.e)), y = Math.max(0, Math.floor(F[i + 3] * k + t.f)), w = Math.min(up.canvas.width, Math.ceil((F[i + 2] + F[i + 4]) * k + t.e)) - x, h = Math.min(up.canvas.height, Math.ceil((F[i + 3] + F[i + 5]) * k + t.f)) - y
        if (w <= 0 || h <= 0) { i = this.past(i + 6); continue }
        const layer = this.layer(w, h), g = layer.getContext('2d')
        g.setTransform(1, 0, 0, 1, 0, 0)
        g.save()
        g.clearRect(0, 0, w, h)
        g.beginPath(); g.rect(0, 0, w, h); g.clip()
        g.setTransform(t.a, t.b, t.c, t.d, t.e - x, t.f - y)
        g.lineJoin = 'round'
        open.push(() => {
          up.save(); up.setTransform(1, 0, 0, 1, 0, 0); up.globalAlpha = alpha
          up.drawImage(layer, 0, 0, w, h, x, y, w, h)
          up.restore(); this.free(layer); this.under = up
        })
        c = g; font = ''; i += 6
      }
      else if (op === STILL) {
        const t = c.getTransform(), w = Math.round(F[i + 4] * s), h = Math.round(F[i + 5] * s)
        if (t.a !== s || w <= 0 || h <= 0 || w * h > 4e6 || this.inStill) { c.save(); open.push(null); i += 6; continue }
        const name = `${U[i + 1]} ${w} ${h}`, x = Math.round(F[i + 2] * s + t.e), y = Math.round(F[i + 3] * s + t.f), had = this.stills.get(name)
        if (had) {
          this.stills.delete(name); this.stills.set(name, had)
          c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(had, 0, 0, w, h, x, y, w, h); c.setTransform(t)
          i = this.past(i + 6); continue
        }
        const up = c, layer = this.layer(w, h), g = layer.getContext('2d'), raw = this.raw
        g.setTransform(1, 0, 0, 1, 0, 0); g.save()
        g.clearRect(0, 0, layer.width, layer.height)
        g.setTransform(s, 0, 0, s, t.e - x, t.f - y); g.lineJoin = 'round'
        this.raw = false; this.inStill = true
        open.push(() => {
          up.save(); up.setTransform(1, 0, 0, 1, 0, 0); up.drawImage(layer, 0, 0, w, h, x, y, w, h); up.restore()
          if (this.raw) this.free(layer); else this.keep(name, layer)
          this.raw = raw; this.inStill = false; this.under = up
        })
        c = g; font = ''; i += 6
      }
      else if (op === MOVE) {
        c.save(); c.translate(F[i + 1] + F[i + 4], F[i + 2] + F[i + 5]); c.scale(F[i + 3], F[i + 3]); c.translate(-F[i + 4], -F[i + 5])
        open.push(null); i += 6
      }
      else if (op === DRAW) { c.save(); c.translate(F[i + 1], F[i + 2]); c.scale(F[i + 3], F[i + 3]); open.push(null); i += 4 }
      else if (op === BLEND) { this.blends[U[i + 1]] = i; i += 18 }
      else if (op === TURN) { c.save(); c.translate(F[i + 2], F[i + 3]); c.rotate(F[i + 1] * Math.PI / 180); c.translate(-F[i + 2], -F[i + 3]); open.push(null); i += 4 }
      else if (op === CUT) { c.save(); c.clip(this.path(said[U[i + 1]])); open.push(null); i += 2 }
      else if (op === INNER) { this.inner(c, i + 1); i += 14 }
      else if (op === SHAPE) { this.shape(c, i, said); i += 23 }
      else if (op === POLY) { this.poly(c, i); i += 18 + U[i + 1] }
      else if (op === IMAGE) { this.picture(c, i, said); i += 11 }
      else if (op === FROST) { this.frost(c, i); i += 11 }
      else if (op === FIELD) { if (!this.inStill) this.fields.push({ i: U[i + 1], at: [F[i + 2], F[i + 3], F[i + 4], F[i + 5]], shown: [F[i + 6], F[i + 7], F[i + 8], F[i + 9]], covered: U[i + 10] === 1 }); i += 11 }
      else throw Error(`the picture has no step ${op} at ${i}`)
    }
    this.at = null
  }

  // How long a step is, and the step after the END that ends what is open at `i`.
  long(i) { const op = this.U[i]; return op === POLY ? 18 + this.U[i + 1] : LONG[op] }
  past(i) { for (let deep = 1; deep; ) { const op = this.U[i]; if (op === END) deep--; else if (op === CLIP || op === GROUP || op === MOVE || op === DRAW || op === STILL || op === TURN || op === CUT) deep++; i += this.long(i) } return i }
  // A line of text without marks, or a box of one surface.
  lone(i) {
    const U = this.U, op = U[i]
    if (op === TEXT ? U[i + 17] : op === BOX ? (U[i + 27] & 255) || (U[i + 9] && U[i + 14]) : true) return false
    return U[i + LONG[op]] === END
  }

  box(c, i) {
    const F = this.F, U = this.U, x = F[i], y = F[i + 1], w = F[i + 2], h = F[i + 3], a = F[i + 4], b = F[i + 5], d = F[i + 6], e = F[i + 7]
    if (U[i + 26] & 255) this.shade(c, i, x, y, w, h, a, b, d, e)
    if (U[i + 8]) {
      const ink = this.ink(c, i + 8, x, y, w, h)
      if (ink.g) { const p = new Path2D(); this.round(p, x, y, w, h, a, b, d, e); this.lay(c, ink, p) }
      else if (c.fillStyle = ink, a || b || d || e) { c.beginPath(); this.round(c, x, y, w, h, a, b, d, e); c.fill() } else c.fillRect(x, y, w, h)
    }
    if (U[i + 13]) {
      const t = F[i + 18], r = F[i + 19], o = F[i + 20], l = F[i + 21]
      const ink = this.ink(c, i + 13, x, y, w, h)
      c.fillStyle = ink.g ? '#000' : ink
      if (!ink.g && !a && !b && !d && !e) {
        if (t) c.fillRect(x, y, w, t)
        if (o) c.fillRect(x, y + h - o, w, o)
        if (l) c.fillRect(x, y + t, l, h - t - o)
        if (r) c.fillRect(x + w - r, y + t, r, h - t - o)
        return
      }
      // The space between two boxes, of which the inner one has the corners that are left.
      const q = (p, s, v) => ({ x: Math.max(p - s, 0), y: Math.max(p - v, 0) })
      const p = new Path2D(); this.round(p, x, y, w, h, a, b, d, e)
      const iw = w - l - r, ih = h - t - o
      if (iw > 0 && ih > 0) p.roundRect(x + l, y + t, iw, ih, [q(a, l, t), q(b, r, t), q(d, r, o), q(e, l, o)])
      this.lay(c, ink, p, false, 'evenodd')
    }
  }
  shade(c, i, x, y, w, h, a, b, d, e) {
    const F = this.F, dx = F[i + 22], dy = F[i + 23], blur = F[i + 24], more = F[i + 25], s = this.scale, ink = css(this.U[i + 26])
    c.save()
    // A shadow is only around its box, never under it.
    const far = blur * 2 + Math.abs(more) + Math.abs(dx) + Math.abs(dy) + 4
    c.beginPath(); c.rect(x - far, y - far, w + far * 2, h + far * 2); this.round(c, x, y, w, h, a, b, d, e); c.clip('evenodd')
    const grow = r => r > 0 ? Math.max(r + (more < 0 ? more : more * (r < more ? 1 + (r / more - 1) ** 3 : 1)), 0) : 0
    const put = by => { c.beginPath(); this.round(c, x - more + by, y - more, Math.max(w + more * 2, 0), Math.max(h + more * 2, 0), grow(a), grow(b), grow(d), grow(e)); c.fill() }
    if (blur > 0) {
      // Painted off the canvas, so that only its shadow is on it. Shadows go by pixels, whatever the scale.
      const off = this.w + w + far * 4, t = c.getTransform(), k = Math.hypot(t.a, t.b)
      c.shadowColor = ink; c.shadowBlur = blur * k; c.shadowOffsetX = (off + dx) * k; c.shadowOffsetY = dy * k
      c.fillStyle = '#000'
      put(-off)
    } else { c.translate(dx, dy); c.fillStyle = ink; put(0) }
    c.restore()
  }
  // A shadow inside of a box: that of all there is around a hole in it.
  inner(c, i) {
    const F = this.F, x = F[i], y = F[i + 1], w = F[i + 2], h = F[i + 3], dx = F[i + 8], dy = F[i + 9], blur = F[i + 10], more = F[i + 11]
    const far = blur * 2 + Math.abs(more) + Math.abs(dx) + Math.abs(dy) + 4, less = q => Math.max(q - more, 0), t = c.getTransform(), k = Math.hypot(t.a, t.b), off = this.w + w + far * 4
    c.save()
    c.beginPath(); this.round(c, x, y, w, h, F[i + 4], F[i + 5], F[i + 6], F[i + 7]); c.clip()
    const put = by => { c.beginPath(); c.rect(x - far + by, y - far, w + far * 2, h + far * 2); if (w > more * 2 && h > more * 2) c.roundRect(x + more + by, y + more, w - more * 2, h - more * 2, [less(F[i + 4]), less(F[i + 5]), less(F[i + 6]), less(F[i + 7])]); c.fill('evenodd') }
    if (blur > 0) { c.shadowColor = css(this.U[i + 12]); c.shadowBlur = blur * k; c.shadowOffsetX = (off + dx) * k; c.shadowOffsetY = dy * k; c.fillStyle = '#000'; put(-off) }
    else { c.translate(dx, dy); c.fillStyle = css(this.U[i + 12]); put(0) }
    c.restore()
  }
  // A gradient that is wider than it is high, for words: a pattern of what it looks like over their box.
  spread(c, g, k, x, y, w, h) {
    const s = this.scale, pw = Math.max(1, Math.ceil(w * s)), ph = Math.max(1, Math.ceil(h * s)), a = document.createElement('canvas')
    a.width = pw; a.height = ph
    const q = a.getContext('2d'); q.scale(pw / w * k, ph / h); q.fillStyle = g; q.fillRect(0, 0, w / k, h)
    const p = c.createPattern(a, 'no-repeat'); p.setTransform(new DOMMatrix([w / pw, 0, 0, h / ph, x, y]))
    return p
  }
  pen(c, at, b) {
    const U = this.U, F = this.F
    if (U[at]) this.lay(c, this.span(c, at, b), this.now, false, U[at + 11] & 4 ? 'evenodd' : 'nonzero')
    const w = F[at + 10]
    if (U[at + 5] && w > 0) {
      c.lineWidth = w; c.lineCap = ['round', 'butt', 'square'][U[at + 11] & 3]
      const on = U[at + 13]
      if (on) c.setLineDash(this.said[U[at + 12]].split(',').map(Number))
      this.lay(c, this.span(c, at + 5, b), this.now, true)
      if (on) c.setLineDash([])
    }
  }
  // A gradient goes over the box of a path, which a browser does not tell. An SVG path knows it.
  extent(d) {
    this.probe ??= document.body.appendChild(Object.assign(document.createElementNS('http://www.w3.org/2000/svg', 'svg'), {})).appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path'))
    this.probe.parentNode.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden'
    this.probe.setAttribute('d', d)
    const b = this.probe.getBBox()
    return [b.x, b.y, b.width, b.height]
  }
  shape(c, i, said) {
    const U = this.U, F = this.F, code = U[i + 1], a = F[i + 2], b = F[i + 3], d = F[i + 4], e = F[i + 5], f = F[i + 6]
    c.globalAlpha = F[i + 22]
    let box
    if (code === 0) { const text = said[U[i + 7]]; this.now = this.path(text); box = U[i + 8] > 1 || U[i + 13] > 1 ? this.extent(text) : null }
    else {
      const p = this.now = new Path2D()
      if (code === 1) { const r = Math.max(d, 0); p.arc(a, b, r, 0, 7); p.closePath(); box = [a - r, b - r, r * 2, r * 2] }
      else if (code === 2) { const w = Math.max(d, 0), h = Math.max(e, 0), r = Math.min(f, w / 2, h / 2); if (r > 0) p.roundRect(a, b, w, h, r); else p.rect(a, b, w, h); box = [a, b, w, h] }
      else if (code === 3) { p.moveTo(a, b); p.lineTo(d, e); box = [Math.min(a, d), Math.min(b, e), Math.abs(d - a), Math.abs(e - b)] }
      else { const r = Math.max(d, 0), q = Math.PI / 180; p.arc(a, b, r, e * q, f * q, f < e); box = U[i + 8] > 1 || U[i + 13] > 1 ? this.extent(arcPath(a, b, r, e, f)) : null }
    }
    this.pen(c, i + 8, box)
    c.globalAlpha = 1
  }
  poly(c, i) {
    const n = this.U[i + 1], F = this.F, p = this.now = new Path2D()
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
    for (let q = i + 18; q < i + 18 + n; q += 2) {
      const x = F[q], y = F[q + 1]
      if (q === i + 18) p.moveTo(x, y); else p.lineTo(x, y)
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y
    }
    if (this.U[i + 2]) p.closePath()
    c.globalAlpha = F[i + 17]
    this.pen(c, i + 3, [x0, y0, x1 - x0, y1 - y0])
    c.globalAlpha = 1
  }
  picture(c, i, said) {
    const F = this.F, img = this.image(said[this.U[i + 1]]), x = F[i + 2], y = F[i + 3], w = F[i + 4], h = F[i + 5], fit = this.U[i + 10]
    if (!img.ready) this.raw = true
    if (!img.ready || !w || !h) return
    c.save()
    c.beginPath(); this.round(c, x, y, w, h, F[i + 6], F[i + 7], F[i + 8], F[i + 9]); c.clip()
    c.imageSmoothingQuality = 'high'
    const nw = img.naturalWidth || w, nh = img.naturalHeight || h
    if (fit === 2) c.drawImage(img, x, y, w, h)
    else { const by = fit === 1 ? Math.min(w / nw, h / nh) : Math.max(w / nw, h / nh); c.drawImage(img, x + (w - nw * by) / 2, y + (h - nh * by) / 2, nw * by, nh * by) }
    c.restore()
  }
  // Blurs what was painted so far behind a box.
  frost(c, i) {
    const F = this.F, t = c.getTransform(), k = Math.hypot(t.a, t.b), x = F[i + 1] * k + t.e, y = F[i + 2] * k + t.f, w = F[i + 3] * k, h = F[i + 4] * k, blur = F[i + 9] * k
    const from = c.canvas, x0 = Math.max(0, Math.floor(x)), y0 = Math.max(0, Math.floor(y)), x1 = Math.min(from.width, Math.ceil(x + w)), y1 = Math.min(from.height, Math.ceil(y + h))
    if (x1 <= x0 || y1 <= y0) return
    // A smaller copy blurs as well and costs little. What is beyond the edge is the edge again.
    const less = Math.max(1, Math.min(8, blur / 4)), far = Math.ceil(blur * 2), sw = x1 - x0, sh = y1 - y0, dw = Math.ceil(sw / less), dh = Math.ceil(sh / less), pad = Math.ceil(far / less)
    const a = this.layer(dw + pad * 2, dh + pad * 2), g = a.getContext('2d')
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingQuality = 'high'
    g.save(); g.beginPath(); g.rect(0, 0, dw + pad * 2, dh + pad * 2); g.clip()
    g.clearRect(0, 0, dw + pad * 2, dh + pad * 2)
    for (const [mx, my] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1], [-1, 0], [1, 0], [0, 0]]) {
      g.save(); g.translate(pad + (mx > 0 ? dw * 2 : 0), pad + (my > 0 ? dh * 2 : 0)); g.scale(mx ? -1 : 1, my ? -1 : 1); g.drawImage(from, x0, y0, sw, sh, 0, 0, dw, dh); g.restore()
    }
    g.restore()
    c.save()
    c.beginPath(); this.round(c, F[i + 1], F[i + 2], F[i + 3], F[i + 4], F[i + 5], F[i + 6], F[i + 7], F[i + 8]); c.clip()
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.globalAlpha = F[i + 10]; c.imageSmoothingQuality = 'high'
    if ('filter' in c) { c.filter = `blur(${blur}px)`; c.drawImage(a, 0, 0, dw + pad * 2, dh + pad * 2, x0 - pad * less, y0 - pad * less, (dw + pad * 2) * less, (dh + pad * 2) * less); c.filter = 'none' }
    else {
      // Safari has no filters on a canvas: halve it a few times and stretch it again.
      const b = this.layer(dw + pad * 2, dh + pad * 2), q = b.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.imageSmoothingQuality = 'high'
      let [fw, fh] = [dw + pad * 2, dh + pad * 2]
      for (let r = 0; r < 2; r++) { const [nw, nh] = [Math.max(1, fw >> 1), Math.max(1, fh >> 1)]; q.clearRect(0, 0, nw, nh); q.drawImage(a, 0, 0, fw, fh, 0, 0, nw, nh); g.clearRect(0, 0, nw, nh); g.drawImage(b, 0, 0, nw, nh, 0, 0, nw, nh); [fw, fh] = [nw, nh] }
      c.drawImage(a, 0, 0, fw, fh, x0 - pad * less, y0 - pad * less, (dw + pad * 2) * less, (dh + pad * 2) * less)
      this.free(b)
    }
    c.restore()
    this.free(a)
  }

  icon(c, i, said) {
    const F = this.F, name = said[this.U[i + 1]], x = F[i + 2], y = F[i + 3], size = F[i + 4], by = size / 24
    const d = this.icons.get(name) ?? 'M4 4h16v16h-16Z'
    c.save()
    c.translate(x, y); c.scale(by, by)
    if (F[i + 11]) { c.translate(12, 12); c.rotate(F[i + 11] * Math.PI / 180); c.translate(-12, -12) }
    c.lineWidth = F[i + 5]; c.lineCap = 'round'
    this.lay(c, this.ink(c, i + 6, 0, 0, 24, 24), this.path(d), true)
    c.restore()
  }
}
const arcPath = (cx, cy, r, a, b) => {
  const at = d => `${cx + r * Math.cos(d * Math.PI / 180)} ${cy + r * Math.sin(d * Math.PI / 180)}`, n = Math.max(1, Math.ceil(Math.abs(b - a) / 90))
  let out = 'M' + at(a)
  for (let i = 1; i <= n; i++) out += `A${r} ${r} 0 0 ${b > a ? 1 : 0} ${at(a + (b - a) * i / n)}`
  return out
}

// The core in WebAssembly.
export class Core {
  static async open(bytes) {
    const { instance: { exports: e } } = await (bytes instanceof Response ? WebAssembly.instantiateStreaming(bytes, {}) : WebAssembly.instantiate(bytes, {}))
    e.__wasm_call_ctors?.()
    return new Core(e)
  }
  constructor(e, about) { this.e = e; this.about = about; this.room = 0; this.take(1 << 16); this.said = []; this.epoch = 0; this.shown = 0; this.head = e.blood_alloc(32, 16) >>> 0; new Uint8Array(e.memory.buffer, this.head, 32).fill(0); this.h = this.begin(); if (!this.h) throw Error('Vampi cannot start here.') }
  begin() { return this.e.open_sheet() }
  // Room for what goes in and out. It only grows.
  take(n) { if (n <= this.room) return; if (this.room) this.e.blood_free(this.ptr, this.room); this.room = Math.max(n, this.room * 2); this.ptr = this.e.blood_alloc(this.room, 16) >>> 0; if (!this.ptr) throw Error('no memory') }
  put(text) { this.take(text.length * 3 + 1); const { written } = utf8.encodeInto(text, new Uint8Array(this.e.memory.buffer, this.ptr, this.room)); return written }
  get(n, read) { if (!n) return ''; this.take(n); read(this.ptr, this.room); return plain.decode(new Uint8Array(this.e.memory.buffer, this.ptr, n)) }
  show(json) { const n = this.put(json); this.e.show_sheet(this.h, this.ptr, n); this.shown++ }
  size(w, h, scale, safe = [0, 0, 0, 0], still = false) { this.e.size_sheet(this.h, w, h, scale, ...safe, still ? 1 : 0) }
  // Two texts go in behind each other.
  two(a, b, call) { const x = utf8.encode(a), y = utf8.encode(b); this.take(x.length + y.length + 1); const m = new Uint8Array(this.e.memory.buffer, this.ptr, this.room); m.set(x); m.set(y, x.length); return call(this.ptr, x.length, this.ptr + x.length, y.length) }
  // The server's words for what a `Trusted` does, whose `do` is `act` as it stands in the tree.
  trust(act, words) { this.two(act, words, (p, n, q, m) => this.e.trust_sheet(this.h, p, n, q, m)) }
  // Questions of the server, drawn in front of everything.
  ask(questions) { const n = this.put(JSON.stringify(questions)); this.e.ask_sheet(this.h, this.ptr, n) }
  // Lays out, and lets `measure(face, word)` say how wide a word is that no font of the page has.
  prepare(measure) {
    for (let i = 0; i < 4; i++) {
      const n = this.e.prepare_sheet(this.h) >>> 0
      if (!n) return
      this.learn(n, measure)
    }
  }
  // Every word is measured again.
  forget() { this.e.forget_sheet(this.h) }
  learn(n, measure) {
    const words = this.get(n, (p, room) => this.e.read_sheet_out(this.h, p, room)).split('\n').slice(0, -1)
    const wide = Float32Array.from(words, w => { const at = w.indexOf(' '); return measure(+w.slice(0, at), w.slice(at + 1)) })
    this.take(wide.byteLength)
    new Float32Array(this.e.memory.buffer, this.ptr, wide.length).set(wide)
    this.e.learn_sheet(this.h, this.ptr, wide.length)
  }
  // Lays out and paints.
  frame(now, measure) { this.prepare(measure); return this.paint(now) }
  // Makes the picture and leaves it in `U`, `F`, `n` and `said`. When to come back.
  paint(now) {
    const wake = this.e.paint_sheet(this.h, now)
    this.count()
    this.fetch()
    return wake
  }
  fetch() {
    this.take(this.n * 4)
    this.e.read_sheet_ops(this.h, this.ptr, this.n)
    const m = this.e.memory.buffer
    if (this.U?.buffer !== m || this.U.byteOffset !== this.ptr || this.U.length < this.n) { this.U = new Uint32Array(m, this.ptr, this.room >> 2); this.F = new Float32Array(m, this.ptr, this.room >> 2) }
  }
  count() {
    this.e.count_sheet(this.h, this.head, 8)
    let [n, said, epoch, says, shown, long] = new Uint32Array(this.e.memory.buffer, this.head, 6)
    this.n = n; this.waits = says; this.long = long; if (shown) this.shown = shown
    if (epoch !== this.epoch) { this.said.length = 0; this.epoch = epoch }
    for (let i = this.said.length; i < said; i++) {
      let long = this.e.read_sheet_said(this.h, i, this.ptr, this.room) >>> 0
      if (long > this.room) { this.take(long); long = this.e.read_sheet_said(this.h, i, this.ptr, this.room) >>> 0 }
      this.said.push(plain.decode(new Uint8Array(this.e.memory.buffer, this.ptr, long)))
    }
  }
  waiting() { this.e.count_sheet(this.h, this.head, 8); return new Uint32Array(this.e.memory.buffer, this.head, 4)[3] > 0 }
  hasFields() { return this.e.fields_sheet(this.h) > 0 }
  // What a person did. Each says whether the page has to be painted again.
  point(what, x, y, touch, real, now) { return !!this.e.point_sheet(this.h, what, x, y, touch ? 1 : 0, real ? 1 : 0, now) }
  wheel(x, y, dx, dy, eased, now) { return !!this.e.wheel_sheet(this.h, x, y, dx, dy, eased ? 1 : 0, now) }
  // Two fingers on a pad. False when the page has no use for it.
  zoom(x, y, by, now) { return !!this.e.zoom_sheet(this.h, x, y, by, now) }
  key(name, shift, mod, real) { const n = this.put(name); return !!this.e.key_sheet(this.h, shift ? 1 : 0, mod ? 1 : 0, real ? 1 : 0, this.ptr, n) }
  edit(i) { this.e.edit_sheet(this.h, i) }
  reveal(i) { this.e.reveal_sheet(this.h, i) }
  type(i, enter, value) { const n = this.put(value); this.e.type_sheet(this.h, i, enter ? 1 : 0, this.ptr, n) }
  tell(what) { return this.get(this.e.tell_sheet(this.h, what) >>> 0, (p, room) => this.e.read_sheet_out(this.h, p, room)) }
  says() {
    this.e.count_sheet(this.h, this.head, 8)
    const n = new Uint32Array(this.e.memory.buffer, this.head, 4)[3]
    this.waits = 0
    return n ? this.get(n, (p, room) => this.e.read_sheet_says(this.h, p, room)).trim().split('\n').map(l => JSON.parse(l)) : []
  }
}

export { Fonts }
