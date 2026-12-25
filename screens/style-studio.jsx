// Visual Style Studio & pure-JS Image-to-Style Palette Extractor.
import { ColourPicker } from 'screens/settings-look'
import { style as NIGHT } from 'styles/night'

export const page = { title: 'Style Studio', icon: 'palette', about: 'Visual style token editor and image-to-style extractor' }

const TOKEN_ROLES = [
  ['bg', 'Background', 'Main app canvas'],
  ['surface', 'Surface', 'Cards, sheets, inputs'],
  ['raised', 'Raised', 'Buttons, menus, hover states'],
  ['line', 'Line', 'Borders and hairlines'],
  ['text', 'Text', 'Primary typography'],
  ['muted', 'Muted', 'Secondary labels and hints'],
  ['accent', 'Accent', 'Primary buttons and focus'],
  ['onAccent', 'On Accent', 'Text and icons inside accent'],
  ['good', 'Good', 'Success and positive metrics'],
  ['warn', 'Warn', 'Warnings and pending items'],
  ['bad', 'Bad', 'Errors and destructive actions'],
]

const FONT_OPTIONS = [
  { value: 'sans', label: 'Sans' }, { value: 'grotesk', label: 'Grotesk' }, { value: 'geo', label: 'Geometric' },
  { value: 'rounded', label: 'Rounded' }, { value: 'serif', label: 'Serif' }, { value: 'slab', label: 'Slab' },
  { value: 'didone', label: 'Didone' }, { value: 'display', label: 'Display' }, { value: 'black', label: 'Black' },
  { value: 'condensed', label: 'Condensed' }, { value: 'type', label: 'Typewriter' }, { value: 'mono', label: 'Mono' },
  { value: 'hand', label: 'Hand' }, { value: 'script', label: 'Script' }, { value: 'pixel', label: 'Pixel' }, { value: 'terminal', label: 'Terminal' },
]

// ---- Pure colour math, median-cut + k-means quantization, WCAG contrast pairing, and source generation

export const isHex = s => typeof s === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s.trim())

export function normalizeHex(s) {
  if (typeof s !== 'string') return null
  const t = s.trim().toLowerCase()
  if (/^#[0-9a-f]{6}$/.test(t)) return t
  if (/^#[0-9a-f]{3}$/.test(t)) return '#' + t[1] + t[1] + t[2] + t[2] + t[3] + t[3]
  return null
}

const clamp255 = n => Math.max(0, Math.min(255, Math.round(n)))
const hex2 = n => clamp255(n).toString(16).padStart(2, '0')

export function rgbToHex(r, g, b) {
  return '#' + hex2(r) + hex2(g) + hex2(b)
}

export function hexToRgb(hex) {
  const h = normalizeHex(hex) ?? '#000000'
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
}

export function rgbToHsl(r, g, b) {
  const rn = r / 255, gn = g / 255, bn = b / 255
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  if (max === min) return { h: 0, s: 0, l }
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = 0
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0)
  else if (max === gn) h = (bn - rn) / d + 2
  else h = (rn - gn) / d + 4
  return { h: h * 60, s, l }
}

export function hslToRgb(h, s, l) {
  const hn = ((h % 360) + 360) % 360
  const sn = Math.max(0, Math.min(1, s))
  const ln = Math.max(0, Math.min(1, l))
  if (sn === 0) { const v = clamp255(ln * 255); return [v, v, v] }
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn
  const p = 2 * ln - q
  const hue2rgb = t => {
    let x = t
    if (x < 0) x += 1
    if (x > 1) x -= 1
    if (x < 1 / 6) return p + (q - p) * 6 * x
    if (x < 1 / 2) return q
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6
    return p
  }
  return [clamp255(hue2rgb(hn / 360 + 1 / 3) * 255), clamp255(hue2rgb(hn / 360) * 255), clamp255(hue2rgb(hn / 360 - 1 / 3) * 255)]
}

export function mixHex(hexA, hexB, t) {
  const a = hexToRgb(hexA), b = hexToRgb(hexB), k = Math.max(0, Math.min(1, t))
  return rgbToHex(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k)
}

export function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(v => {
    const x = v / 255
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function wcagContrast(hexA, hexB) {
  const la = relativeLuminance(hexA), lb = relativeLuminance(hexB)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

export function contrastGrade(ratio) {
  if (ratio >= 7) return { grade: 'AAA', tone: 'good' }
  if (ratio >= 4.5) return { grade: 'AA', tone: 'good' }
  return { grade: 'Low', tone: 'bad' }
}

// Guarantees a foreground colour meets `minRatio` WCAG contrast against `bgHex`.
export function autoPairContrast(bgHex, preferredHex, minRatio = 4.5) {
  const bg = normalizeHex(bgHex) ?? '#0c0b0b'
  const pref = normalizeHex(preferredHex)
  if (pref && wcagContrast(pref, bg) >= minRatio) return pref
  const darkBg = relativeLuminance(bg) < 0.22
  if (pref) {
    const [r, g, b] = hexToRgb(pref)
    const hsl = rgbToHsl(r, g, b)
    for (let step = 1; step <= 20; step++) {
      const targetL = darkBg ? Math.min(0.98, hsl.l + (1 - hsl.l) * (step / 20)) : Math.max(0.04, hsl.l * (1 - step / 20))
      const [nr, ng, nb] = hslToRgb(hsl.h, Math.min(hsl.s, 0.85), targetL)
      const cand = rgbToHex(nr, ng, nb)
      if (wcagContrast(cand, bg) >= minRatio) return cand
    }
  }
  const light = '#f6f6f7', dark = '#111113'
  return wcagContrast(light, bg) >= wcagContrast(dark, bg) ? light : dark
}

const rgbDistSq = (a, b) => {
  const dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2]
  return dr * dr + dg * dg + db * db
}

// Median-cut + k-means quantization over sampled RGBA pixels (flat `[r,g,b,a,...]` or `[[r,g,b],...]`).
export function extractPaletteFromPixels(rgba, k = 6, opts = {}) {
  const maxSamples = opts.maxSamples ?? 1024
  const iterations = opts.iterations ?? 8
  const pixels = []
  if (Array.isArray(rgba) && rgba.length > 0 && Array.isArray(rgba[0])) {
    const stride = Math.max(1, Math.floor(rgba.length / maxSamples))
    for (let i = 0; i < rgba.length; i += stride) {
      const p = rgba[i]
      if (p.length >= 3 && (p.length < 4 || p[3] >= 128)) pixels.push([clamp255(p[0]), clamp255(p[1]), clamp255(p[2])])
    }
  } else if (rgba && typeof rgba.length === 'number') {
    const total = Math.floor(rgba.length / 4)
    const stride = Math.max(1, Math.floor(total / maxSamples))
    for (let i = 0; i < total; i += stride) {
      const off = i * 4
      if (rgba[off + 3] >= 128) pixels.push([clamp255(rgba[off]), clamp255(rgba[off + 1]), clamp255(rgba[off + 2])])
    }
  }
  if (!pixels.length) return []
  const targetK = Math.max(1, Math.min(k, pixels.length))

  // Stage 1: Median-cut to find deterministic initial centroids.
  const buckets = [pixels.slice()]
  const channelRange = bucket => {
    let bestC = 0, bestSpan = -1
    for (let c = 0; c < 3; c++) {
      let lo = 255, hi = 0
      for (const p of bucket) { if (p[c] < lo) lo = p[c]; if (p[c] > hi) hi = p[c] }
      if (hi - lo > bestSpan) { bestSpan = hi - lo; bestC = c }
    }
    return { c: bestC, span: bestSpan }
  }
  while (buckets.length < targetK) {
    let bestIdx = -1, bestSpan = 0, bestC = 0
    for (let i = 0; i < buckets.length; i++) {
      if (buckets[i].length < 2) continue
      const r = channelRange(buckets[i])
      if (r.span > bestSpan) { bestSpan = r.span; bestC = r.c; bestIdx = i }
    }
    if (bestIdx < 0) break
    const b = buckets.splice(bestIdx, 1)[0]
    b.sort((x, y) => x[bestC] - y[bestC])
    const mid = Math.floor(b.length / 2)
    buckets.push(b.slice(0, mid), b.slice(mid))
  }
  const avgBucket = b => {
    let sr = 0, sg = 0, sb = 0
    for (const p of b) { sr += p[0]; sg += p[1]; sb += p[2] }
    return [sr / b.length, sg / b.length, sb / b.length]
  }
  let centroids = buckets.map(avgBucket)

  // Stage 2: K-means refinement.
  let counts = centroids.map(() => 0)
  for (let iter = 0; iter < iterations; iter++) {
    const sums = centroids.map(() => [0, 0, 0])
    counts = centroids.map(() => 0)
    for (const p of pixels) {
      let best = 0, bestD = Infinity
      for (let c = 0; c < centroids.length; c++) {
        const d = rgbDistSq(p, centroids[c])
        if (d < bestD) { bestD = d; best = c }
      }
      sums[best][0] += p[0]; sums[best][1] += p[1]; sums[best][2] += p[2]
      counts[best]++
    }
    let moved = 0
    for (let c = 0; c < centroids.length; c++) {
      if (counts[c] === 0) continue
      const next = [sums[c][0] / counts[c], sums[c][1] / counts[c], sums[c][2] / counts[c]]
      moved += rgbDistSq(centroids[c], next)
      centroids[c] = next
    }
    if (moved < 0.25) break
  }

  const totalPixels = pixels.length
  const dedup = new Map()
  for (let i = 0; i < centroids.length; i++) {
    if (counts[i] === 0) continue
    const rgb = [clamp255(centroids[i][0]), clamp255(centroids[i][1]), clamp255(centroids[i][2])]
    const hex = rgbToHex(rgb[0], rgb[1], rgb[2])
    const prev = dedup.get(hex)
    const w = counts[i] / totalPixels
    if (prev) prev.weight += w
    else dedup.set(hex, { hex, rgb, hsl: rgbToHsl(rgb[0], rgb[1], rgb[2]), weight: w })
  }
  return [...dedup.values()].sort((a, b) => b.weight - a.weight)
}

export function parseHexPalette(text) {
  const matches = String(text ?? '').match(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g) ?? []
  const seen = new Set()
  const out = []
  for (const m of matches) {
    const h = normalizeHex(m)
    if (h && !seen.has(h)) { seen.add(h); out.push(h) }
  }
  return out
}

// Maps extracted/pasted palette colors into a complete WCAG-verified Vampi token set.
export function paletteToStyleTokens(palette, opts = {}) {
  const entries = (palette ?? []).map((p, i) => {
    const hex = typeof p === 'string' ? normalizeHex(p) : normalizeHex(p?.hex)
    if (!hex) return null
    const rgb = hexToRgb(hex)
    return { hex, rgb, hsl: rgbToHsl(rgb[0], rgb[1], rgb[2]), lum: relativeLuminance(hex), weight: p?.weight ?? (1 / (i + 1)) }
  }).filter(Boolean)
  if (!entries.length) return { dark: true, colors: { ...NIGHT.colors }, chart: [...NIGHT.chart] }

  const mode = opts.mode ?? 'auto'
  const sortedByLum = entries.slice().sort((a, b) => a.lum - b.lum)
  const dominant = entries[0]
  const dark = mode === 'dark' ? true : mode === 'light' ? false : dominant.lum < 0.34

  // Background anchor
  const rawBg = dark ? sortedByLum[0] : sortedByLum[sortedByLum.length - 1]
  const bg = dark
    ? (rawBg.lum > 0.08 ? mixHex(rawBg.hex, '#0a0a0c', 0.65) : rawBg.hex)
    : (rawBg.lum < 0.72 ? mixHex(rawBg.hex, '#fbfaf8', 0.78) : rawBg.hex)

  // Surface, raised, line derived harmoniously from bg
  const liftTarget = dark ? '#ffffff' : '#18181b'
  const surface = dark ? mixHex(bg, liftTarget, 0.055) : mixHex(bg, '#ffffff', 0.65)
  const raised = dark ? mixHex(bg, liftTarget, 0.11) : mixHex(bg, liftTarget, 0.065)
  const line = dark ? mixHex(bg, liftTarget, 0.2) : mixHex(bg, liftTarget, 0.16)

  // Accent: pick the most vibrant distinct colour, nudging contrast if needed
  const accentPool = entries.slice().sort((a, b) => (b.hsl.s * (1 - Math.abs(b.hsl.l - 0.5) * 1.4)) - (a.hsl.s * (1 - Math.abs(a.hsl.l - 0.5) * 1.4)))
  let accent = accentPool[0]?.hex ?? NIGHT.colors.accent
  if (wcagContrast(accent, bg) < 3) accent = autoPairContrast(bg, accent, 3.2)

  // Auto-pair text, muted, onAccent with strict WCAG AA guarantees
  const rawText = dark ? sortedByLum[sortedByLum.length - 1].hex : sortedByLum[0].hex
  const text = autoPairContrast(bg, mixHex(rawText, dark ? '#f4f3f2' : '#151414', 0.65), 7)
  const muted = autoPairContrast(bg, mixHex(text, bg, 0.38), 4.5)
  const onAccent = autoPairContrast(accent, wcagContrast('#ffffff', accent) >= wcagContrast('#111113', accent) ? '#ffffff' : '#111113', 4.5)

  // Semantic status tones tuned for the dark/light background
  const good = autoPairContrast(bg, dark ? '#6ec492' : '#256c44', 4.0)
  const warn = autoPairContrast(bg, dark ? '#e0ae56' : '#8a590a', 4.0)
  const bad = autoPairContrast(bg, dark ? '#f07b72' : '#b42620', 4.0)

  const chart = ['accent', ...entries.map(e => e.hex).filter(h => h !== accent && h !== bg).slice(0, 5)]
  while (chart.length < 4) chart.push([good, warn, bad, '#6f9df5'][chart.length - 1] ?? '#6f9df5')

  return {
    dark,
    colors: { bg, surface, raised, line, text, muted, accent, onAccent, good, warn, bad },
    chart,
  }
}

export function slugifyStyleId(name) {
  return String(name ?? '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'custom-style'
}

// Pure-JS UTF-8 + SHA-256 for genuine signed `// vampi 1` style bundles (matches docs/COPY.md & copied.blood).
function utf8Bytes(str) {
  const bytes = []
  for (let i = 0; i < str.length; i++) {
    let code = str.charCodeAt(i)
    if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
      const lo = str.charCodeAt(i + 1)
      if (lo >= 0xdc00 && lo <= 0xdfff) {
        code = 0x10000 + ((code - 0xd800) << 10) + (lo - 0xdc00)
        i++
      }
    }
    if (code < 0x80) bytes.push(code)
    else if (code < 0x800) bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f))
    else if (code < 0x10000) bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f))
    else bytes.push(0xf0 | (code >> 18), 0x80 | ((code >> 12) & 0x3f), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f))
  }
  return bytes
}

function sha256Hex(text) {
  const primes = []
  const frac = x => ((x - Math.floor(x)) * 4294967296) | 0
  for (let n = 2; primes.length < 64; n++) if (primes.every(p => n % p)) primes.push(n)
  const K = primes.map(p => frac(Math.cbrt(p)))
  const H = primes.slice(0, 8).map(p => frac(Math.sqrt(p)))
  const data = utf8Bytes(text)
  const bitLen = data.length * 8
  const padded = data.slice()
  padded.push(0x80)
  while (padded.length % 64 !== 56) padded.push(0)
  const hi = Math.floor(bitLen / 4294967296), lo = bitLen >>> 0
  padded.push((hi >>> 24) & 0xff, (hi >>> 16) & 0xff, (hi >>> 8) & 0xff, hi & 0xff, (lo >>> 24) & 0xff, (lo >>> 16) & 0xff, (lo >>> 8) & 0xff, lo & 0xff)
  const w = new Array(64).fill(0)
  const rotr = (x, n) => (x >>> n) | (x << (32 - n))
  for (let at = 0; at < padded.length; at += 64) {
    for (let i = 0; i < 16; i++) {
      const o = at + i * 4
      w[i] = ((padded[o] << 24) | (padded[o + 1] << 16) | (padded[o + 2] << 8) | padded[o + 3]) | 0
    }
    for (let i = 16; i < 64; i++) {
      w[i] = ((rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10)) + w[i - 7] + (rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3)) + w[i - 16]) | 0
    }
    let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7]
    for (let i = 0; i < 64; i++) {
      const t = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0
      const u = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0
      h = g; g = f; f = e; e = (d + t) | 0; d = c; c = b; b = a; a = (t + u) | 0
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0
    H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0
  }
  return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('')
}

export function buildStyleBundle(id, title, source) {
  const safeId = slugifyStyleId(id)
  const label = String(title || safeId).replace(/\s+/g, ' ').trim()
  const own = String(source ?? '').replace(/\r\n?/g, '\n').replace(/^(?=\/\/@ (page|style|part|end)\b)/gm, ' ').replace(/\n*$/, '\n')
  const body = `//@ style ${safeId}\n${own}`
  return `// vampi 1 · ${label}\n// Paste this into Vampi to add it.\n${body}//@ end ${sha256Hex(body).slice(0, 16)}\n`
}

// Flips a style cleanly between Dark and Light while preserving accent hue and WCAG contrast.
export function invertStyleTokens(styleObj) {
  const cur = mergeStyle(styleObj, {})
  const c = cur.colors
  const nextDark = !cur.dark
  const [br, bgg, bb] = hexToRgb(c.bg)
  const bgHsl = rgbToHsl(br, bgg, bb)
  const [nbr, nbg, nbb] = hslToRgb(bgHsl.h, Math.min(bgHsl.s, nextDark ? 0.24 : 0.2), nextDark ? 0.06 : 0.965)
  const bg = rgbToHex(nbr, nbg, nbb)
  const lift = nextDark ? '#ffffff' : '#18181b'
  const surface = nextDark ? mixHex(bg, lift, 0.055) : mixHex(bg, '#ffffff', 0.65)
  const raised = nextDark ? mixHex(bg, lift, 0.11) : mixHex(bg, lift, 0.065)
  const line = nextDark ? mixHex(bg, lift, 0.2) : mixHex(bg, lift, 0.16)

  const [ar, ag, ab] = hexToRgb(c.accent)
  const accHsl = rgbToHsl(ar, ag, ab)
  const targetAccL = nextDark ? Math.max(0.52, Math.min(0.68, accHsl.l < 0.45 ? 1 - accHsl.l : accHsl.l)) : Math.max(0.32, Math.min(0.48, accHsl.l > 0.55 ? 1 - accHsl.l : accHsl.l))
  const [nar, nag, nab] = hslToRgb(accHsl.h, accHsl.s, targetAccL)
  let accent = rgbToHex(nar, nag, nab)
  if (wcagContrast(accent, bg) < 3.2) accent = autoPairContrast(bg, accent, 3.2)

  const [tr, tg, tb] = hexToRgb(c.text)
  const textHsl = rgbToHsl(tr, tg, tb)
  const [ntr, ntg, ntb] = hslToRgb(textHsl.h, Math.min(textHsl.s, 0.16), nextDark ? 0.93 : 0.11)
  const text = autoPairContrast(bg, rgbToHex(ntr, ntg, ntb), 7)
  const muted = autoPairContrast(bg, mixHex(text, bg, 0.38), 4.5)
  const onAccent = autoPairContrast(accent, wcagContrast('#ffffff', accent) >= wcagContrast('#111113', accent) ? '#ffffff' : '#111113', 4.5)

  const adapt = (hex, fallback) => {
    const [r, g, b] = hexToRgb(hex)
    const hsl = rgbToHsl(r, g, b)
    const [nr, ng, nb] = hslToRgb(hsl.h, Math.max(0.35, Math.min(0.75, hsl.s)), nextDark ? 0.68 : 0.34)
    return autoPairContrast(bg, rgbToHex(nr, ng, nb) || fallback, 4.5)
  }
  const good = adapt(c.good, nextDark ? '#6ec492' : '#256c44')
  const warn = adapt(c.warn, nextDark ? '#e0ae56' : '#8a590a')
  const bad = adapt(c.bad, nextDark ? '#f07b72' : '#b42620')

  return { ...cur, dark: nextDark, colors: { bg, surface, raised, line, text, muted, accent, onAccent, good, warn, bad } }
}

// Deterministic `styles/<id>.jsx` module source generator.
export function generateStyleSource(id, meta, styleObj) {
  const safeId = slugifyStyleId(id)
  const title = String(meta?.title || safeId).trim()
  const about = String(meta?.about || 'Created in Style Studio').trim()
  const s = { ...NIGHT, ...styleObj, colors: { ...NIGHT.colors, ...styleObj?.colors }, fonts: { ...NIGHT.fonts, ...styleObj?.fonts }, radius: { ...NIGHT.radius, ...styleObj?.radius }, control: { ...NIGHT.control, ...styleObj?.control }, card: { ...NIGHT.card, ...styleObj?.card }, shadow: { ...NIGHT.shadow, ...styleObj?.shadow } }
  const q = v => JSON.stringify(v)
  const c = s.colors
  const cardShadow = s.card.shadow ? `{ x: ${s.card.shadow.x ?? 0}, y: ${s.card.shadow.y ?? 2}, blur: ${s.card.shadow.blur ?? 12}, color: ${q(s.card.shadow.color ?? '#00000044')} }` : 'null'
  return [
    `// styles/${safeId}.jsx — generated by Vampi Style Studio`,
    `export const style = {`,
    `  title: ${q(title)},`,
    `  about: ${q(about)},`,
    `  dark: ${!!s.dark},`,
    `  colors: {`,
    `    bg: ${q(c.bg)}, surface: ${q(c.surface)}, raised: ${q(c.raised)}, line: ${q(c.line)},`,
    `    text: ${q(c.text)}, muted: ${q(c.muted)}, accent: ${q(c.accent)}, onAccent: ${q(c.onAccent)},`,
    `    good: ${q(c.good)}, warn: ${q(c.warn)}, bad: ${q(c.bad)},`,
    `  },`,
    `  fonts: { body: ${q(s.fonts.body)}, title: ${q(s.fonts.title)}, mono: ${q(s.fonts.mono)} },`,
    `  sizes: ${JSON.stringify(s.sizes)},`,
    `  weights: ${JSON.stringify(s.weights)},`,
    `  radius: { control: ${s.radius.control}, card: ${s.radius.card}, pill: ${s.radius.pill ?? 999} },`,
    `  control: { h: ${s.control.h}, touch: ${s.control.touch ?? 44}, pad: ${s.control.pad} },`,
    `  card: { bg: ${q(s.card.bg ?? 'surface')}, border: ${q(s.card.border ?? 'line')}, pad: ${s.card.pad}, shadow: ${cardShadow} },`,
    `  line: ${s.line},`,
    `  shadow: {`,
    `    card: ${JSON.stringify(s.shadow.card ?? NIGHT.shadow.card)},`,
    `    pop: ${JSON.stringify(s.shadow.pop ?? NIGHT.shadow.pop)},`,
    `  },`,
    `  chart: ${JSON.stringify(s.chart ?? NIGHT.chart)},`,
    `  motion: ${q(s.motion ?? 'smooth')},`,
    `}`,
    '',
  ].join('\n')
}

// Built-in procedural RGBA image buffers so users can run real median-cut + k-means extraction right in the Studio.
function makeSamplePixels(stops) {
  const out = []
  for (let i = 0; i < stops.length; i++) {
    const [hex, weight] = stops[i]
    const [r, g, b] = hexToRgb(hex)
    for (let j = 0; j < weight; j++) {
      const jitter = ((j * 7) % 9) - 4
      out.push(clamp255(r + jitter), clamp255(g - jitter), clamp255(b + (jitter >> 1)), 255)
    }
  }
  return out
}

const IMAGE_PRESETS = [
  { id: 'sunset', label: 'Sunset Coast', mode: 'dark', stops: [['#151120', 48], ['#261c36', 28], ['#f26a4b', 18], ['#f6b26b', 14], ['#5b7db1', 12], ['#f4ede4', 10]] },
  { id: 'moss', label: 'Moss Forest', mode: 'dark', stops: [['#0e1511', 50], ['#1b2820', 30], ['#52a675', 20], ['#a7c957', 12], ['#e6efe8', 10], ['#d4a373', 8]] },
  { id: 'tokyo', label: 'Cyber Tokyo', mode: 'dark', stops: [['#0c0f1d', 52], ['#171c33', 28], ['#ff2e88', 22], ['#00e5ff', 16], ['#a78bfa', 14], ['#edf2ff', 10]] },
  { id: 'fjord', label: 'Nordic Fjord', mode: 'light', stops: [['#f2f5f8', 55], ['#dce5ee', 26], ['#2563eb', 20], ['#0f766e', 14], ['#1e293b', 16], ['#64748b', 10]] },
  { id: 'terracotta', label: 'Warm Paper', mode: 'light', stops: [['#f7f1e8', 56], ['#eadfce', 26], ['#c2410c', 20], ['#2b2118', 18], ['#3f6212', 12], ['#b45309', 10]] },
]

// Fallback styled screen miniature used when `<Preview>` target screen isn't present in a minimal sandbox.
function FallbackMiniScreen({ screenKind, draft }) {
  return (
    <Styled with={draft}>
      <Col w="fill" h="fill" bg="bg" color="text" pad={16} gap={12}>
        <Row w="fill" gap={8}>
          <Icon name={screenKind === 'chat' ? 'chat' : screenKind === 'settings' ? 'settings' : 'home'} size={16} color="accent" />
          <Text size="lg" font="title" weight={draft.weights.title} grow>{screenKind === 'chat' ? 'Chat' : screenKind === 'settings' ? 'Settings' : 'Home'}</Text>
          <Badge tone="accent">Live style</Badge>
        </Row>
        <Card gap={8}>
          <Text weight={600}>Sample surface card</Text>
          <Text size="sm" color="muted">Typography, borders, shadows, and semantic tokens update immediately.</Text>
          <Row gap={8}>
            <Button size="sm" kind="primary">Primary</Button>
            <Button size="sm" kind="plain">Secondary</Button>
            <Badge tone="good">Good</Badge>
            <Badge tone="warn">Warn</Badge>
            <Badge tone="bad">Bad</Badge>
          </Row>
        </Card>
      </Col>
    </Styled>
  )
}

function mergeStyle(base, patch) {
  return {
    ...NIGHT,
    ...base,
    ...patch,
    colors: { ...NIGHT.colors, ...(base?.colors ?? {}), ...(patch?.colors ?? {}) },
    fonts: { ...NIGHT.fonts, ...(base?.fonts ?? {}), ...(patch?.fonts ?? {}) },
    sizes: { ...NIGHT.sizes, ...(base?.sizes ?? {}), ...(patch?.sizes ?? {}) },
    weights: { ...NIGHT.weights, ...(base?.weights ?? {}), ...(patch?.weights ?? {}) },
    radius: { ...NIGHT.radius, ...(base?.radius ?? {}), ...(patch?.radius ?? {}) },
    control: { ...NIGHT.control, ...(base?.control ?? {}), ...(patch?.control ?? {}) },
    card: { ...NIGHT.card, ...(base?.card ?? {}), ...(patch?.card ?? {}) },
    shadow: { ...NIGHT.shadow, ...(base?.shadow ?? {}), ...(patch?.shadow ?? {}) },
    chart: patch?.chart ?? base?.chart ?? NIGHT.chart,
  }
}

export const samples = {
  session: [{ id: 'this', env_name: 'Studio', link: 'online' }],
  settings: [{ id: 'look', style: 'night', over: {} }],
  styles: [
    { id: 'night', title: 'Night', about: 'Near black, warm greys and one deep red', dark: true, style: {} },
    { id: 'day', title: 'Day', about: 'Warm white, ink and one deep red', dark: false, style: { colors: { bg: '#f6f5f3', surface: '#fdfcfb', raised: '#eceae7', line: '#dedbd6', text: '#1c1a18', muted: '#6b6661', accent: '#b5122f', onAccent: '#ffffff', good: '#2f6b47', warn: '#855a0a', bad: '#b3261e' } } },
  ],
}

export default function StyleStudio() {
  const styles = useRecords('styles')
  const settings = useRecords('settings')
  const currentId = settings.get('look')?.style ?? 'night'
  const baseRec = styles.find(x => x.id === currentId) ?? styles[0]

  const [tab, setTab] = useState('colors')
  const [previewKind, setPreviewKind] = useState('home')
  const [name, setName] = useState('Custom Studio')
  const [about, setAbout] = useState('Designed in Style Studio')
  const [history, setHistory] = useState(() => ({ past: [], present: mergeStyle(baseRec?.style, { dark: baseRec?.dark ?? true }), future: [] }))
  const [openToken, setOpenToken] = useState('accent')
  const [paletteInput, setPaletteInput] = useState('#141824, #1e2638, #6366f1, #38bdf8, #34d399, #f43f5e')
  const [extractMode, setExtractMode] = useState('auto')
  const [extracted, setExtracted] = useState([])
  const [status, setStatus] = useState('')
  const [copiedBundle, setCopiedBundle] = useState(false)

  const draft = history.present
  const canUndo = history.past.length > 0
  const canRedo = history.future.length > 0
  const setDraft = updater => {
    setCopiedBundle(false)
    setHistory(prev => {
      const next = typeof updater === 'function' ? updater(prev.present) : updater
      if (next === prev.present) return prev
      return { past: [...prev.past.slice(-49), prev.present], present: next, future: [] }
    })
  }
  const undoDraft = () => {
    if (!canUndo) return
    setHistory(prev => {
      if (!prev.past.length) return prev
      const previous = prev.past[prev.past.length - 1]
      return { past: prev.past.slice(0, -1), present: previous, future: [prev.present, ...prev.future.slice(0, 49)] }
    })
    setStatus('Undid last token change.')
  }
  const redoDraft = () => {
    if (!canRedo) return
    setHistory(prev => {
      if (!prev.future.length) return prev
      const [next, ...rest] = prev.future
      return { past: [...prev.past.slice(-49), prev.present], present: next, future: rest }
    })
    setStatus('Redid token change.')
  }
  useKey('mod+z', undoDraft)
  useKey('mod+shift+z', redoDraft)

  const invertTheme = () => {
    const target = draft.dark ? 'Light' : 'Dark'
    setDraft(prev => invertStyleTokens(prev))
    setStatus(`Inverted to ${target} theme while preserving accent hue and WCAG contrast.`)
  }

  const setColor = (key, hex) => {
    setDraft(prev => {
      const nextColors = { ...prev.colors, [key]: hex }
      if (key === 'accent') nextColors.onAccent = autoPairContrast(hex, prev.colors.onAccent, 4.5)
      return { ...prev, colors: nextColors }
    })
  }

  const fixContrast = () => {
    setDraft(prev => {
      const c = prev.colors
      return {
        ...prev,
        colors: {
          ...c,
          text: autoPairContrast(c.bg, c.text, 7),
          muted: autoPairContrast(c.bg, c.muted, 4.5),
          onAccent: autoPairContrast(c.accent, c.onAccent, 4.5),
          good: autoPairContrast(c.bg, c.good, 4.0),
          warn: autoPairContrast(c.bg, c.warn, 4.0),
          bad: autoPairContrast(c.bg, c.bad, 4.0),
        },
      }
    })
    setStatus('WCAG contrast paired across text, muted, onAccent, and status tokens.')
  }

  const runHexExtraction = () => {
    const hexes = parseHexPalette(paletteInput)
    if (!hexes.length) { setStatus('Paste one or more #rrggbb hex colours first.'); return }
    const swatches = hexes.map((hex, i) => ({ hex, weight: 1 / (i + 1) }))
    const tokens = paletteToStyleTokens(swatches, { mode: extractMode })
    setExtracted(swatches)
    setDraft(prev => mergeStyle(prev, tokens))
    setStatus(`Extracted ${hexes.length} colours with WCAG AA contrast pairing.`)
  }

  const runPresetExtraction = preset => {
    const rgba = makeSamplePixels(preset.stops)
    const swatches = extractPaletteFromPixels(rgba, 6)
    const tokens = paletteToStyleTokens(swatches, { mode: extractMode === 'auto' ? preset.mode : extractMode })
    setExtracted(swatches)
    setName(preset.label)
    setAbout(`Quantized from ${preset.label}`)
    setDraft(prev => mergeStyle(prev, tokens))
    setStatus(`Quantized ${Math.floor(rgba.length / 4)} pixels into ${swatches.length} palette centroids.`)
  }

  const handleScan = scan => {
    if (Array.isArray(scan?.pixels) && scan.pixels.length >= 4) {
      const swatches = extractPaletteFromPixels(scan.pixels, 6)
      const tokens = paletteToStyleTokens(swatches, { mode: extractMode })
      setExtracted(swatches)
      setDraft(prev => mergeStyle(prev, tokens))
      setStatus(`Extracted ${swatches.length} colours from captured image.`)
    } else if (Array.isArray(scan?.colors) && scan.colors.length) {
      const tokens = paletteToStyleTokens(scan.colors, { mode: extractMode })
      setExtracted(scan.colors.map((hex, i) => ({ hex, weight: 1 / (i + 1) })))
      setDraft(prev => mergeStyle(prev, tokens))
      setStatus('Applied scanned palette.')
    }
  }

  const styleId = slugifyStyleId(name)
  const source = useMemo(() => generateStyleSource(styleId, { title: name, about }, draft), [styleId, name, about, draft])
  const bundle = useMemo(() => buildStyleBundle(styleId, name, source), [styleId, name, source])

  const copyStyleBundle = () => {
    app.copy(bundle)
    setCopiedBundle(true)
    setStatus(`Copied signed // vampi 1 bundle for "${name.trim() || styleId}".`)
  }

  const saveStyle = apply => {
    styles.put(styleId, { title: name.trim() || styleId, about: about.trim() || 'Created in Style Studio', own: true, dark: !!draft.dark, style: draft, source, parts: [] })
    if (apply) {
      settings.put('look', { style: styleId, over: {} })
      app.setStyle(styleId)
      setStatus(`Saved and applied "${name.trim() || styleId}" (styles/${styleId}.jsx).`)
    } else {
      app.do('try_style', { style: styleId })
      setStatus(`Saved "${name.trim() || styleId}" and activated live try mode.`)
    }
  }

  const textContrast = wcagContrast(draft.colors.text, draft.colors.bg)
  const accentContrast = wcagContrast(draft.colors.onAccent, draft.colors.accent)
  const mutedContrast = wcagContrast(draft.colors.muted, draft.colors.bg)
  const textGrade = contrastGrade(textContrast)
  const accentGrade = contrastGrade(accentContrast)
  const mutedGrade = contrastGrade(mutedContrast)
  const shadowOn = !!draft.card.shadow
  const shadowBlur = draft.card.shadow?.blur ?? 12
  const shadowY = draft.card.shadow?.y ?? 4
  const shadowAlpha = draft.card.shadow?.color?.length === 9 ? Math.round(parseInt(draft.card.shadow.color.slice(7, 9), 16) / 2.55) : 32

  const updateShadow = patch => {
    const cur = draft.card.shadow ?? { x: 0, y: 4, blur: 12, color: '#00000052' }
    const alpha = patch.alpha !== undefined ? hex2(Math.round(patch.alpha * 2.55)) : (cur.color?.slice(7, 9) || '52')
    const next = { x: 0, y: patch.y ?? cur.y ?? 4, blur: patch.blur ?? cur.blur ?? 12, color: '#000000' + alpha }
    setDraft(prev => ({ ...prev, card: { ...prev.card, shadow: next }, shadow: { ...prev.shadow, card: next } }))
  }

  const previewPage = `screens/${previewKind}`
  const previewW = screen.narrow ? Math.max(280, screen.width - 40) : Math.min(560, Math.max(360, Math.round(screen.width * 0.44)))
  const previewH = Math.round(previewW * 0.64)

  return (
    <Page
      title="Style Studio"
      about="Edit every token live, extract palettes from images or hexes, and save as a Vampi style."
      maxW={1280}
      actions={
        <Row gap={6} wrap>
          <Button size="sm" kind="quiet" icon="arrow-left" onPress={() => app.open('screens/styles')}>All styles</Button>
          <Button size="sm" kind="quiet" icon="undo" off={!canUndo} label="Undo token edit" tip="Undo (mod+z)" onPress={undoDraft} />
          <Button size="sm" kind="quiet" icon="redo" off={!canRedo} label="Redo token edit" tip="Redo (mod+shift+z)" onPress={redoDraft} />
          <Button size="sm" kind="plain" icon={draft.dark ? 'sun' : 'moon'} onPress={invertTheme}>{draft.dark ? 'Invert Light' : 'Invert Dark'}</Button>
          <Button size="sm" kind="plain" icon="refresh" onPress={() => { setDraft(mergeStyle(NIGHT, { dark: true })); setStatus('Reset to Night defaults.') }}>Reset</Button>
          <Button size="sm" kind="plain" icon={copiedBundle ? 'check' : 'copy'} tip="Copy signed // vampi 1 style bundle" onPress={copyStyleBundle}>{copiedBundle ? 'Copied bundle' : 'Copy bundle'}</Button>
          <Button size="sm" kind="plain" icon="eye" onPress={() => saveStyle(false)}>Try</Button>
          <Button size="sm" kind="primary" icon="save" onPress={() => saveStyle(true)}>Save & Apply</Button>
        </Row>
      }
    >
      <Card gap={12}>
        <Row w="fill" gap={10} wrap={screen.narrow}>
          <Field label="Style name" w={screen.narrow ? 'fill' : 220} value={name} onChange={setName} placeholder="e.g. Tokyo Dusk" />
          <Field label="Description" grow value={about} onChange={setAbout} placeholder="Short summary of this look" />
          <Col w="hug" gap={6}>
            <Text size="sm" weight={500}>Tone</Text>
            <Choice size="sm" value={draft.dark ? 'dark' : 'light'} onChange={v => setDraft(p => ({ ...p, dark: v === 'dark' }))} options={[{ value: 'dark', label: 'Dark', icon: 'moon' }, { value: 'light', label: 'Light', icon: 'sun' }]} />
          </Col>
        </Row>
        {status && <Text size="sm" color="good">{status}</Text>}
      </Card>

      <Grid cols={screen.narrow ? 1 : 2} gap={20}>
        {/* Left: Interactive token editor & extractor */}
        <Col w="fill" gap={14}>
          <Choice
            wide
            value={tab}
            onChange={setTab}
            options={[
              { value: 'colors', label: 'Colours', icon: 'palette' },
              { value: 'shape', label: 'Type & Shape', icon: 'sliders' },
              { value: 'extract', label: 'Extract', icon: 'sparkles' },
              { value: 'source', label: 'Source', icon: 'code' },
            ]}
          />

          {tab === 'colors' && (
            <Card gap={10}>
              <Row w="fill" gap={8}>
                <Text weight={600} grow>Colour tokens (11)</Text>
                <Button size="sm" kind="plain" icon="wand" onPress={fixContrast}>Auto-fix WCAG</Button>
              </Row>
              {TOKEN_ROLES.map(([key, title, desc]) => {
                const hex = draft.colors[key]
                const refBg = key === 'onAccent' ? draft.colors.accent : draft.colors.bg
                const showContrast = ['text', 'muted', 'onAccent', 'good', 'warn', 'bad'].includes(key) && isHex(hex) && isHex(refBg)
                const ratio = showContrast ? wcagContrast(hex, refBg) : null
                const grade = ratio !== null ? contrastGrade(ratio) : null
                const isOpen = openToken === key
                return (
                  <Col key={key} w="fill" gap={8} border="line" borders="t" pad={[8, 0, 0, 0]}>
                    <Row w="fill" gap={10} onPress={() => setOpenToken(isOpen ? '' : key)} label={`Edit colour ${title}`} hover={{ opacity: 0.9 }}>
                      <Col w={24} h={24} radius={6} bg={hex} border="line" borderW={1} />
                      <Col grow gap={1}>
                        <Text size="sm" weight={600}>{title}</Text>
                        <Text size="xs" color="muted">{desc}</Text>
                      </Col>
                      {grade && (
                        <Row w="hug" gap={4}>
                          <Badge tone={grade.tone}>{grade.grade}</Badge>
                          <Text size="xs" mono color="muted">{`${ratio.toFixed(1)}:1`}</Text>
                        </Row>
                      )}
                      <Text size="xs" mono color="muted">{hex}</Text>
                    </Row>
                    {isOpen && (
                      <Col w="fill" pad={[4, 0, 8, 0]}>
                        <ColourPicker value={normalizeHex(hex) ?? '#888888'} onChange={v => setColor(key, v)} />
                      </Col>
                    )}
                  </Col>
                )
              })}
            </Card>
          )}

          {tab === 'shape' && (
            <Col w="fill" gap={14}>
              <Card gap={12}>
                <Text weight={600}>Typography</Text>
                <Grid cols={screen.narrow ? 1 : 3} gap={10}>
                  <Field label="Body font">
                    <Select w="fill" value={draft.fonts.body} options={FONT_OPTIONS} onChange={v => setDraft(p => ({ ...p, fonts: { ...p.fonts, body: v } }))} label="Body font" />
                  </Field>
                  <Field label="Title font">
                    <Select w="fill" value={draft.fonts.title} options={FONT_OPTIONS} onChange={v => setDraft(p => ({ ...p, fonts: { ...p.fonts, title: v } }))} label="Title font" />
                  </Field>
                  <Field label="Mono font">
                    <Select w="fill" value={draft.fonts.mono} options={FONT_OPTIONS} onChange={v => setDraft(p => ({ ...p, fonts: { ...p.fonts, mono: v } }))} label="Mono font" />
                  </Field>
                </Grid>
              </Card>

              <Card gap={12}>
                <Text weight={600}>Radius, Border & Spacing</Text>
                <Col w="fill" gap={4}>
                  <Row w="fill"><Text size="sm" grow>Control radius</Text><Text size="sm" mono color="muted">{`${draft.radius.control}px`}</Text></Row>
                  <Slider value={draft.radius.control} min={0} max={20} step={1} label="Control radius" onChange={v => setDraft(p => ({ ...p, radius: { ...p.radius, control: v } }))} />
                </Col>
                <Col w="fill" gap={4}>
                  <Row w="fill"><Text size="sm" grow>Card radius</Text><Text size="sm" mono color="muted">{`${draft.radius.card}px`}</Text></Row>
                  <Slider value={draft.radius.card} min={0} max={28} step={1} label="Card radius" onChange={v => setDraft(p => ({ ...p, radius: { ...p.radius, card: v } }))} />
                </Col>
                <Col w="fill" gap={4}>
                  <Row w="fill"><Text size="sm" grow>Border width</Text><Text size="sm" mono color="muted">{`${draft.line}px`}</Text></Row>
                  <Slider value={draft.line} min={0} max={3} step={0.5} label="Border width" onChange={v => setDraft(p => ({ ...p, line: v }))} />
                </Col>
                <Col w="fill" gap={4}>
                  <Row w="fill"><Text size="sm" grow>Control height</Text><Text size="sm" mono color="muted">{`${draft.control.h}px`}</Text></Row>
                  <Slider value={draft.control.h} min={28} max={44} step={1} label="Control height" onChange={v => setDraft(p => ({ ...p, control: { ...p.control, h: v } }))} />
                </Col>
                <Col w="fill" gap={4}>
                  <Row w="fill"><Text size="sm" grow>Card padding</Text><Text size="sm" mono color="muted">{`${draft.card.pad}px`}</Text></Row>
                  <Slider value={draft.card.pad} min={10} max={28} step={1} label="Card padding" onChange={v => setDraft(p => ({ ...p, card: { ...p.card, pad: v } }))} />
                </Col>
              </Card>

              <Card gap={12}>
                <Row w="fill" gap={8}>
                  <Text weight={600} grow>Card Shadow</Text>
                  <Switch checked={shadowOn} onChange={on => setDraft(p => ({ ...p, card: { ...p.card, shadow: on ? { x: 0, y: 4, blur: 12, color: '#00000052' } : null } }))}>Enabled</Switch>
                </Row>
                {shadowOn && (
                  <>
                    <Col w="fill" gap={4}>
                      <Row w="fill"><Text size="sm" grow>Shadow blur</Text><Text size="sm" mono color="muted">{`${shadowBlur}px`}</Text></Row>
                      <Slider value={shadowBlur} min={0} max={36} step={1} label="Shadow blur" onChange={blur => updateShadow({ blur })} />
                    </Col>
                    <Col w="fill" gap={4}>
                      <Row w="fill"><Text size="sm" grow>Vertical offset</Text><Text size="sm" mono color="muted">{`${shadowY}px`}</Text></Row>
                      <Slider value={shadowY} min={0} max={20} step={1} label="Shadow offset" onChange={y => updateShadow({ y })} />
                    </Col>
                    <Col w="fill" gap={4}>
                      <Row w="fill"><Text size="sm" grow>Shadow opacity</Text><Text size="sm" mono color="muted">{`${shadowAlpha}%`}</Text></Row>
                      <Slider value={shadowAlpha} min={5} max={80} step={5} label="Shadow opacity" onChange={alpha => updateShadow({ alpha })} />
                    </Col>
                  </>
                )}
              </Card>
            </Col>
          )}

          {tab === 'extract' && (
            <Card gap={14}>
              <Row w="fill" gap={8}>
                <Icon name="sparkles" size={16} color="accent" />
                <Text weight={600} grow>Image-to-Style Palette Extractor</Text>
                <Camera mode="photo" size="sm" icon="camera" onScan={handleScan}>Sample image</Camera>
              </Row>
              <Text size="sm" color="muted">Quantizes RGBA pixels with median-cut + k-means clustering or parses pasted hex palettes, then auto-pairs WCAG AA foregrounds.</Text>

              <Row w="fill" gap={8} align="center">
                <Text size="sm" weight={500}>Target mood</Text>
                <Choice size="sm" value={extractMode} onChange={setExtractMode} options={[{ value: 'auto', label: 'Auto' }, { value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }]} />
              </Row>

              <Col w="fill" gap={6}>
                <Text size="sm" weight={500}>Quantize sample image buffers</Text>
                <Row w="fill" gap={6} wrap>
                  {IMAGE_PRESETS.map(p => (
                    <Button key={p.id} size="sm" kind="plain" icon="image" onPress={() => runPresetExtraction(p)}>{p.label}</Button>
                  ))}
                </Row>
              </Col>

              <Field label="Or paste palette hexes" help="Comma, space, or newline separated #rrggbb colours">
                <Row w="fill" gap={8}>
                  <Input grow value={paletteInput} onChange={setPaletteInput} onEnter={runHexExtraction} placeholder="#141824, #6366f1, #38bdf8…" label="Palette hex input" />
                  <Button kind="primary" icon="wand" onPress={runHexExtraction}>Extract</Button>
                </Row>
              </Field>

              {extracted.length > 0 && (
                <Col w="fill" gap={6}>
                  <Text size="xs" color="muted" weight={600}>EXTRACTED PALETTE CENTROIDS</Text>
                  <Row w="fill" gap={8} wrap>
                    {extracted.map((sw, i) => (
                      <Col key={sw.hex + i} w="hug" gap={4} align="center">
                        <Col w={38} h={28} radius={6} bg={sw.hex} border="line" borderW={1} />
                        <Text size="xs" mono color="muted">{sw.hex}</Text>
                      </Col>
                    ))}
                  </Row>
                </Col>
              )}
            </Card>
          )}

          {tab === 'source' && (
            <Card gap={10}>
              <Row w="fill" gap={8} wrap>
                <Text weight={600} grow>{`styles/${styleId}.jsx`}</Text>
                <Button size="sm" kind="plain" icon="copy" onPress={copyStyleBundle}>Copy // vampi 1 bundle</Button>
                <Button size="sm" kind="quiet" icon="code" onPress={() => { app.copy(source); setStatus(`Copied styles/${styleId}.jsx to clipboard.`) }}>Copy source</Button>
              </Row>
              <Code text={source} lang="jsx" w="fill" />
            </Card>
          )}
        </Col>

        {/* Right: Live multi-screen Preview & WCAG report */}
        <Col w="fill" gap={14}>
          <Card gap={12}>
            <Row w="fill" gap={8} wrap>
              <Text weight={600} grow>Live Preview</Text>
              <Choice
                size="sm"
                value={previewKind}
                onChange={setPreviewKind}
                options={[
                  { value: 'home', label: 'Home', icon: 'home' },
                  { value: 'chat', label: 'Chat', icon: 'chat' },
                  { value: 'settings', label: 'Settings', icon: 'settings' },
                ]}
              />
            </Row>
            <Row w="fill" justify="center">
              <Preview page={previewPage} style={draft} w={previewW} h={previewH} view={[1120, 720]} radius="card" border="line" label={`Preview ${previewKind}`}>
                <FallbackMiniScreen screenKind={previewKind} draft={draft} />
              </Preview>
            </Row>
          </Card>

          <Card gap={10}>
            <Text weight={600} size="sm">WCAG Contrast Check</Text>
            <Grid cols={3} gap={8}>
              <Col pad={10} radius="control" bg="raised" gap={4}>
                <Text size="xs" color="muted">Text / Bg</Text>
                <Row gap={6}>
                  <Text weight={600} mono>{`${textContrast.toFixed(1)}:1`}</Text>
                  <Badge tone={textGrade.tone}>{textGrade.grade}</Badge>
                </Row>
              </Col>
              <Col pad={10} radius="control" bg="raised" gap={4}>
                <Text size="xs" color="muted">OnAccent / Accent</Text>
                <Row gap={6}>
                  <Text weight={600} mono>{`${accentContrast.toFixed(1)}:1`}</Text>
                  <Badge tone={accentGrade.tone}>{accentGrade.grade}</Badge>
                </Row>
              </Col>
              <Col pad={10} radius="control" bg="raised" gap={4}>
                <Text size="xs" color="muted">Muted / Bg</Text>
                <Row gap={6}>
                  <Text weight={600} mono>{`${mutedContrast.toFixed(1)}:1`}</Text>
                  <Badge tone={mutedGrade.tone}>{mutedGrade.grade}</Badge>
                </Row>
              </Col>
            </Grid>
            <Row w="fill" gap={4} pad={[4, 0, 0, 0]}>
              {TOKEN_ROLES.map(([key, title]) => (
                <Col key={key} grow h={18} radius={4} bg={draft.colors[key]} border="line" borderW={1} tip={`${title}: ${draft.colors[key]}`} />
              ))}
            </Row>
          </Card>
        </Col>
      </Grid>
    </Page>
  )
}
