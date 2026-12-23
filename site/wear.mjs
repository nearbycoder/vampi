// What a page of the web needs to wear a style of Vampi. The tokens of `export const style` become variables, faces and shades of
// CSS, so a style that is new in styles/ is on the site at the next build. The most different ones also have a composition of
// their own in site/page/designs/ID.css. Its first line may say how the headline is set: /* {"case":"upper","face":"condensed","weight":300,"track":0.04} */
import fs from 'node:fs'
import { drawn } from './art.mjs'
const TAGS = JSON.parse(fs.readFileSync('styles/tags.json', 'utf8')).styles
const FACES = 'assets/fonts/web', TTF = 'assets/fonts/native'
export const HEADLINE = ['Software you', 'change by asking']

// Colours: '#rgb', '#rrggbb', '#rrggbbaa', 'token', 'token/0.4' and gradients { from, via, to, angle }.
const rgb = h => { h = h.slice(1); if (h.length < 5) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).concat(h.length > 6 ? parseInt(h.slice(6, 8), 16) / 255 : 1) }
const hex = c => '#' + c.slice(0, 3).map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('') + (c[3] < 1 ? Math.round(c[3] * 255).toString(16).padStart(2, '0') : '')
const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), mix = (a, b, k) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k).concat(1)
const bright = c => { const [r, g, b] = c.slice(0, 3).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b }
export const contrast = (a, b) => { const [x, y] = [bright(a), bright(b)].sort((p, q) => q - p); return (x + .05) / (y + .05) }
// A colour moved toward another until it can be read on every ground it stands on.
const legible = (c, to, grounds, want = 4.6) => { for (let k = 0; k <= 1; k += .04) { const x = mix(c, to, k); if (grounds.every(g => contrast(x, g) >= want)) return x } return to }

// How wide words are, read from the face itself, so that a headline fits its line in any of them.
const widths = new Map()
function advance(face, weight) {
  const file = [`${face}-${weight}`, `${face}-700`, `${face}-400`].find(f => fs.existsSync(`${TTF}/${f}.ttf`)), b = fs.readFileSync(`${TTF}/${file}.ttf`)
  if (widths.has(file)) return widths.get(file)
  const table = Object.fromEntries(Array.from({ length: b.readUInt16BE(4) }, (_, i) => [b.toString('latin1', 12 + i * 16, 16 + i * 16), b.readUInt32BE(20 + i * 16)]))
  const unit = b.readUInt16BE(table.head + 18), count = b.readUInt16BE(table.hhea + 34), subs = b.readUInt16BE(table.cmap + 2)
  const four = Array.from({ length: subs }, (_, i) => table.cmap + b.readUInt32BE(table.cmap + 8 + i * 8)).find(at => b.readUInt16BE(at) === 4), n = b.readUInt16BE(four + 6)
  const glyph = c => { for (let i = 0; i < n; i += 2) if (c <= b.readUInt16BE(four + 14 + i)) { const start = b.readUInt16BE(four + 16 + n + i); if (c < start) return 0; const delta = b.readUInt16BE(four + 16 + 2 * n + i), at = four + 16 + 3 * n + i, off = b.readUInt16BE(at); if (!off) return c + delta & 65535; const g = b.readUInt16BE(at + off + (c - start) * 2); return g && g + delta & 65535 } return 0 }
  const f = text => [...text].reduce((w, c) => w + b.readUInt16BE(table.hmtx + Math.min(glyph(c.codePointAt(0)), count - 1) * 4) / unit, 0)
  widths.set(file, f); drawings.set(`${face}-${weight}`, { b, table, unit, glyph, wide: g => b.readUInt16BE(table.hmtx + Math.min(g, count - 1) * 4) }); return f
}
// Words as a drawing in the letters of a face: [viewBox, path], all about as large to the eye. For a list where each name stands in its own.
const drawings = new Map()
export function outline(face, weight, words) {
  advance(face, weight); const { b, table, unit, glyph, wide } = drawings.get(`${face}-${weight}`), long = b.readInt16BE(table.head + 50), at = g => table.glyf + (long ? b.readUInt32BE(table.loca + g * 4) : b.readUInt16BE(table.loca + g * 2) * 2)
  // Contours of points [x, y, on the line]. A letter may be put together from others.
  const shape = g => {
    let p = at(g); if (p === at(g + 1)) return []
    const n = b.readInt16BE(p); p += 10
    if (n < 0) { const all = []; for (let flags = 32; flags & 32;) {
      flags = b.readUInt16BE(p); const part = b.readUInt16BE(p + 2); p += 4; const two = flags & 1, x = two ? b.readInt16BE(p) : b.readInt8(p), y = two ? b.readInt16BE(p + 2) : b.readInt8(p + 1); p += two ? 4 : 2
      const f = () => { p += 2; return b.readInt16BE(p - 2) / 16384 }; let m = [1, 0, 0, 1]; if (flags & 8) { const k = f(); m = [k, 0, 0, k] } else if (flags & 64) m = [f(), 0, 0, f()]; else if (flags & 128) m = [f(), f(), f(), f()]
      all.push(...shape(part).map(c => c.map(([u, v, on]) => [u * m[0] + v * m[2] + x, u * m[1] + v * m[3] + y, on])))
    } return all }
    const ends = Array.from({ length: n }, (_, i) => b.readUInt16BE(p + i * 2)), many = ends.at(-1) + 1, flags = []; p += n * 2; p += 2 + b.readUInt16BE(p)
    while (flags.length < many) { const f = b[p++]; flags.push(f); if (f & 8) for (let k = b[p++]; k; k--) flags.push(f) }
    const line = (short, same) => { let v = 0; return flags.map(f => { if (f & short) v += f & same ? b[p++] : -b[p++]; else if (!(f & same)) { v += b.readInt16BE(p); p += 2 } return v }) }, x = line(2, 16), y = line(4, 32)
    return ends.map((e, i) => flags.slice(i ? ends[i - 1] + 1 : 0, e + 1).map((f, k) => { const j = k + (i ? ends[i - 1] + 1 : 0); return [x[j], y[j], f & 1] }))
  }
  const high = Math.max(...shape(glyph(120)).flat().map(q => q[1])) / unit, size = 100 * Math.max(.85, Math.min(1.4, .5 / high)) / unit; let pen = 0, d = ''
  for (const c of words) {
    const g = glyph(c.codePointAt(0)), r = ([x, y]) => `${Math.round((pen + x) * size * 2) / 2} ${Math.round(-y * size * 2) / 2}`, half = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1]
    for (const line of shape(g)) {
      const l = line.flatMap((q, i) => { const next = line[(i + 1) % line.length]; return q[2] || next[2] ? [q] : [q, half(q, next)] }), i = l.findIndex(q => q[2]), all = [...l.slice(i), ...l.slice(0, i + 1)]; d += `M${r(all[0])}`
      for (let k = 1; k < all.length; k++) d += all[k][2] ? `L${r(all[k])}` : `Q${r(all[k])} ${r(all[++k])}`
      d += 'Z'
    }
    pen += wide(g)
  }
  return [`0 -100 ${Math.ceil(pen * size)} 140`, d]
}
// The two faces the site itself has. One file of Hanken holds all of its weights.
const OURS = { gloock: 'gloock', hanken: 'hanken' }, OWN = new URL('page/fonts/', import.meta.url)
export const fileOf = f => OURS[f.split('-')[0]] ? new URL(`${OURS[f.split('-')[0]]}.woff2`, OWN) : `${FACES}/${f}.woff2`
const has = fs.readdirSync(FACES).filter(f => /^[a-z]+-\d+i?\.woff2$/.test(f)).map(f => f.slice(0, -6))
const nearest = (face, weight) => OURS[face] ? weight : has.filter(f => f.startsWith(`${face}-`) && !f.endsWith('i')).map(f => +f.split('-')[1]).sort((a, b) => Math.abs(a - weight) - Math.abs(b - weight) || b - a)[0]
const KIND = { gloock: 'Georgia, serif', serif: 'Georgia, serif', didone: '"Times New Roman", serif', slab: 'Georgia, serif', mono: 'monospace', type: '"Courier New", monospace', terminal: 'monospace', pixel: 'monospace', hand: 'cursive', script: 'cursive', condensed: '"Arial Narrow", sans-serif' }

const SMALL = { hand: .43, terminal: .47, condensed: .54 }
export function wear(id, style, night) {
  const file = new URL(`page/designs/${id}.css`, import.meta.url), own = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '', set = JSON.parse(/^\/\* (\{.*?\}) \*\//.exec(own)?.[1] ?? '{}')
  const s = k => ({ ...night[k], ...style[k] }), colors = s('colors'), fonts = s('fonts'), weights = s('weights'), radius = s('radius'), control = s('control'), card = s('card'), shadow = s('shadow')
  const plain = (v, or = '#888888') => { if (!v) return rgb(or); if (typeof v === 'object') return plain(v.from); const [name, k] = v.split('/'), c = name[0] === '#' ? rgb(name) : plain(colors[name], or); return k === undefined ? c : [...c.slice(0, 3), +k] }
  const css = v => typeof v === 'object' && v ? `linear-gradient(${v.angle ?? 180}deg, ${[v.from, v.via, v.to].filter(Boolean).map(c => hex(plain(c))).join(', ')})` : hex(plain(v))
  const ground = over(plain(colors.bg), style.dark ? [0, 0, 0, 1] : [255, 255, 255, 1]), surface = over(plain(colors.surface), ground), raised = over(plain(colors.raised), ground), text = legible(over(plain(colors.text), ground), style.dark ? [255, 255, 255, 1] : [0, 0, 0, 1], [ground, surface, raised], 7)
  const accent = over(plain(colors.accent), ground), on = legible(over(plain(colors.onAccent), accent), bright(accent) > .3 ? [0, 0, 0, 1] : [255, 255, 255, 1], [accent])
  const face = set.face ?? fonts.title, weight = nearest(face, set.weight ?? weights.title), track = set.track ?? (KIND[face] ? 0 : -.014), body = set.body ?? fonts.body, w = [nearest(body, 400), nearest(body, Math.max(600, weights.label))]
  const word = t => set.case === 'upper' ? t.toUpperCase() : set.case === 'lower' ? t.toLowerCase() : t, wide = t => OURS[face] ? 0 : advance(face, weight)(word(t)) + t.length * track
  const faces = [...new Set([`${face}-${weight}`, ...(OURS[body] ? [`${body}-400`] : w.map(n => `${body}-${n}`)), ...(set.also ?? [])])]
  const drop = v => v ? `${v.x ?? 0}px ${v.y ?? 0}px ${v.blur ?? 0}px ${v.spread ?? 0}px ${hex(plain(v.color))}` : '0 0 0 0 transparent', px = v => `${v ?? 0}px`
  const vars = {
    bg: css(colors.bg), ground: hex(ground), surface: hex(surface), raised: hex(raised), line: hex(over(plain(colors.line), ground)), text: hex(text), muted: hex(legible(over(plain(colors.muted), ground), text, [ground, surface, raised])), accent: hex(accent), on: hex(on), tint: hex(legible(accent, text, [ground, surface, raised])),
    corner: px(radius.control), card: px(radius.card), pill: px(radius.pill), stroke: px(style.line ?? night.line ?? 1), tall: px(Math.max(38, Math.min(48, control.h + 4))), shadow: drop(card.shadow ?? shadow.card), pop: drop(shadow.pop),
    display: `f-${face}, ${KIND[face] ?? 'sans-serif'}`, heavy: weight, body: `f-${body}, ${KIND[body] ?? 'sans-serif'}`, strong: w[1], track: `${track}em`, case: { upper: 'uppercase', lower: 'lowercase' }[set.case] ?? 'none',
    // Letters that are small for their size are set larger, a wide name is set smaller, and script gets the room its loops need.
    ...(SMALL[body] && !own && { size: SMALL[body] }), ...(!OURS[face] && 23 * advance(face, weight)('Vampi') > 74 && { name: `${Math.floor(74 / advance(face, weight)('Vampi'))}px` }), ...(face === 'script' && { high: .4, low: '.12em' }),
    space: `${(set.space ?? wide(' ')).toFixed(3)}em`, fit: set.fit ?? (.995 / wide(HEADLINE.join(' '))).toFixed(4), fit2: set.fit2 ?? (.99 / Math.max(...HEADLINE.map(wide))).toFixed(4), scheme: style.dark ? 'dark' : 'light',
    ...Object.fromEntries([0, 1, 2].map(i => [`ink${i + 1}`, hex(plain((style.chart ?? night.chart)[i] ?? 'accent'))])),
  }
  const at = f => { const [n, k] = f.split('-'); return `@font-face{font-family:f-${n};font-weight:${n === 'hanken' ? '100 900' : parseInt(k)};${k.endsWith('i') ? 'font-style:italic;' : ''}font-display:swap;src:url(../fonts/${f}.woff2) format("woff2")}` }
  const is = groups({ style, ground, accent, radius, face: fonts.title, body })
  return {
    id, faces, vars, set, composed: !!own,
    css: `${faces.map(at).join('')}\n[data-design=${id}]{${Object.entries(vars).map(([k, v]) => `--${k}:${v}`).join(';')}}\n${small(drawn(own.replace(/^\/\* \{.*?\} \*\/\n?/, '')))}`,
    free: !!set.free, look: { ground: vars.ground, text: vars.text, accent: vars.accent, line: vars.line, corner: radius.control, stroke: +(style.line ?? night.line ?? 1), face: fonts.title, weight: nearest(fonts.title, weights.title) },
    groups: is, tags: style.tags ?? TAGS[id] ?? is.filter(g => GROUPS[g]), arrives: style.arrive ?? set.arrive ?? WAYS[id] ?? (is.includes('machine') ? 'lines' : is.includes('sharp') ? 'grid' : is.includes('print') ? 'plates' : is.includes('round') ? 'light' : style.dark ? 'doors' : 'windows'),
  }
}
// How a design comes onto the page: site/page/arrive/. One without a line here gets the way that goes with what it is.
const WAYS = { vampi: 'fangs', lacquer: 'doors', broadsheet: 'columns', terminal: 'lines', blueprint: 'draft', outline: 'draft', tiles: 'turn', columns: 'turn', deck: 'turn', metro: 'route', timeline: 'route', deco: 'fan', bauhaus: 'shapes', riso: 'plates', seventies: 'plates', pixel: 'squares', book: 'leaf', reading: 'leaf', index: 'leaf', glassy: 'light', desk: 'windows', canvas: 'windows', tabs: 'windows', swiss: 'grid', brutal: 'grid', grid: 'grid', chartroom: 'contour', garden: 'contour', ring: 'dial', ink: 'blot', clay: 'blot', aurora: 'light', deepsea: 'contour', basalt: 'contour', topo: 'contour', banknote: 'contour', vector: 'draft', patent: 'draft', graphpaper: 'draft', onebit: 'squares', teletext: 'squares', mosaic: 'turn', azulejo: 'turn', quilt: 'turn', picnic: 'turn', cutout: 'creases', terrazzo: 'blot', thermal: 'blot', flamingo: 'blot', celadon: 'blot', vinyl: 'dial', chronograph: 'dial', penwheel: 'dial', roadsign: 'route', circuit: 'route', regatta: 'plates', travelposter: 'plates', jazz: 'plates', agit: 'plates', marquee: 'tubes', nightcity: 'tubes', staratlas: 'light', safelight: 'light', haze: 'light', spaceage: 'light', airmail: 'leaf', fieldkit: 'leaf', fifties: 'fan', billiards: 'shapes', bevel: 'windows', synth: 'lines', score: 'lines', tartan: 'grid' }
export const small = css => css.replace(/\/\*[^]*?\*\//g, '').replace(/\s*\n\s*/g, ' ').replace(/ ?([{};,>]) ?/g, '$1').replace(/;}/g, '}').trim()

// What a style is, from its tokens: it says how one without a manner of its own arrives.
const tone = ([r, g, b]) => { const hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo; return { strong: d / 255, hue: !d ? 0 : (hi === r ? (g - b) / d + (g < b ? 6 : 0) : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 } }
// The words among those of styles/tags.json that stand as buttons above all designs. The rest can be typed.
export const GROUPS = { light: 'Light', dark: 'Dark', colourful: 'Colourful', calm: 'Calm', bold: 'Bold', print: 'Print', vintage: 'Vintage', craft: 'Craft', geometric: 'Geometric', computer: 'Computer', travel: 'Travel', nature: 'Nature', elegant: 'Elegant', playful: 'Playful' }
function groups({ style, ground, accent, radius, face, body }) {
  const g = tone(ground), a = tone(accent), is = [style.dark ? 'dark' : 'light']
  if (g.strong > .16 || (style.chart ?? []).length > 4 && a.strong > .6) is.push('colour'); else if (a.strong < .55) is.push('quiet')
  if (['serif', 'didone', 'slab', 'type', 'hand', 'script'].includes(face)) is.push('print')
  if (['mono', 'terminal', 'pixel', 'display'].some(f => f === face || f === body) || face === 'condensed' && style.dark) is.push('machine')
  if (radius.control >= 12) is.push('round'); if (radius.control <= 1) is.push('sharp')
  return is
}
const HUES = [[15, 'red'], [45, 'orange'], [68, 'yellow'], [165, 'green'], [200, 'teal'], [255, 'blue'], [300, 'purple'], [340, 'pink'], [361, 'red']]
export const hueOf = c => { const t = tone(rgb(c)); return t.strong < .12 ? '' : HUES.find(([h]) => t.hue < h)[1] }

// An order in which neighbours have as little in common as they can.
export function apart(list, first) {
  const far = (a, b) => { const [p, q, x, y] = [a.ground, b.ground, a.accent, b.accent].map(rgb), d = (m, n) => Math.hypot(m[0] - n[0], m[1] - n[1], m[2] - n[2]) / 441; return d(p, q) * 1.5 + d(x, y) * .7 + (a.face !== b.face) * .45 + Math.min(1, Math.abs(a.corner - b.corner) / 14) * .25 }
  const left = [...list], out = left.splice(left.findIndex(s => s.id === first), 1)
  while (left.length) {
    const near = out.slice(-3), rank = s => Math.min(...near.map((n, i) => far(n.look, s.look) * (i === near.length - 1 ? 1 : i === near.length - 2 ? 1.05 : 1.5))) + (s.composed ? .22 : 0)
    left.sort((a, b) => rank(b) - rank(a) || (a.id < b.id ? -1 : 1)); out.push(left.shift())
  }
  return out
}
