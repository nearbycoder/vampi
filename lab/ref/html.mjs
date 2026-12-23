// Draws a node tree of the reference runtime as a web page, for looking at it before Blood's client can.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'
import { code } from './trusted.mjs'
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../..')
export const FACES = { sans: 'inter', serif: 'source-serif-4', mono: 'jetbrains-mono', grotesk: 'space-grotesk', geo: 'outfit', rounded: 'nunito', didone: 'playfair-display', slab: 'zilla-slab', display: 'anton', black: 'archivo-black', condensed: 'barlow-condensed', type: 'courier-prime', hand: 'caveat', script: 'pacifico', pixel: 'press-start-2p', terminal: 'vt323' }
export const fontCss = (use = Object.keys(FACES), href = f => 'file://' + f) => use.flatMap(n => { const d = path.join(root, 'lab/node_modules/@fontsource', FACES[n], 'files'); return fs.readdirSync(d).map(f => f.match(/-latin-(\d+)-(normal|italic)\.woff2$/) && [f, RegExp.$1, RegExp.$2]).filter(Boolean).map(([f, w, s]) => `@font-face{font-family:"v-${n}";font-weight:${w};font-style:${s};src:url("${href(path.join(d, f))}") format("woff2")}`) }).join('\n')
const ICONS_AT = path.join(root, 'packages/lair/icons.txt')
export const ICON = new Map(fs.existsSync(ICONS_AT) ? fs.readFileSync(ICONS_AT, 'utf8').trim().split('\n').map(l => [l.slice(0, l.indexOf(' ')), l.slice(l.indexOf(' ') + 1)]) : [])
const pt = (cx, cy, r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)].map(x => +x.toFixed(3)).join(' ')
const arc = (cx, cy, r, a, b) => { const o = [pt(cx, cy, r, a)], n = Math.max(1, Math.ceil(Math.abs(b - a) / 90)); for (let i = 1; i <= n; i++) o.push(`A${r} ${r} 0 0 ${b > a ? 1 : 0} ${pt(cx, cy, r, a + (b - a) * i / n)}`); return o }
// The steps of packages/lair/icons.blood as an SVG path.
export const iconPath = steps => {
  const out = []; let fresh = true
  for (const [, c, rest] of steps.matchAll(/([MLZNACR])([^MLZNACR]*)/g)) { const v = (rest.match(/-?[\d.]+/g) ?? []).map(Number)
    if (c === 'M') { out.push(`M${v.join(' ')}`); fresh = false } else if (c === 'L') out.push(`L${v.join(' ')}`); else if (c === 'Z') out.push('Z'); else if (c === 'N') fresh = true
    else if (c === 'A') { const [p, ...q] = arc(...v); out.push((fresh ? 'M' : 'L') + p, ...q); fresh = false }
    else if (c === 'C') { const [p, ...q] = arc(v[0], v[1], v[2], 0, 360); out.push('M' + p, ...q, 'Z'); fresh = true }
    else if (c === 'R') { const [x, y, w, h, r] = v; out.push(`M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`); fresh = true } }
  return out.join('')
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const stops = c => c.stops.map(([k, at]) => `${k} ${+(at * 100).toFixed(3)}%`).join(','), part = v => `${+(v * 100).toFixed(3)}%`
const paint = c => c?.stops ? (c.round ? `radial-gradient(${part(c.round)} ${part(c.round)} at ${c.at.map(part).join(' ')},${stops(c)})` : `linear-gradient(${c.angle}deg,${stops(c)})`) : typeof c === 'object' ? `linear-gradient(${c.angle}deg,${[c.from, c.via, c.to].filter(Boolean).join(',')})` : c
const px = v => typeof v === 'number' ? v + 'px' : v
const four = v => Array.isArray(v) ? (v.length === 2 ? `${v[1]}px ${v[0]}px` : v.map(px).join(' ')) : px(v)
const FLOW = { start: 'flex-start', end: 'flex-end', center: 'center', between: 'space-between', around: 'space-around', stretch: 'stretch', baseline: 'baseline' }
const FILLS = new Set(['col', 'row', 'grid', 'stack', 'scroll', 'list', 'draw', 'entry', 'markdown', 'code', 'outlet']), GREEDY = new Set(['entry', 'scroll', 'list', 'grid', 'space'])
let ids = 0, defs = ''
const css = (n, up) => {
  const s = [], fillW = n.w === 'fill' || n.grow || (n.w === undefined && (up === 'row' ? GREEDY.has(n.t) : up !== 'free' && FILLS.has(n.t))), g = typeof n.grow === 'number' ? n.grow : 1
  if (n.x !== undefined || n.y !== undefined) s.push(`position:absolute;left:${n.x ?? 0}px;top:${n.y ?? 0}px`)
  else if (up === 'stack') s.push('grid-area:1/1;position:relative')
  if (typeof n.w === 'number') s.push(`width:${n.w}px;flex-shrink:0`); else if (typeof n.w === 'string' && n.w.endsWith('%')) s.push(`width:${n.w}`)
  else if (fillW) s.push(up === 'row' ? `flex:${g} 1 0;min-width:0` : up === 'stack' || up === 'grid' ? 'width:100%' : up === 'col' && n.grow ? `flex:${g} 1 0;min-height:0;align-self:stretch` : n.maxW !== undefined ? 'width:100%;min-width:0' : 'align-self:stretch;min-width:0')
  else s.push(up === 'row' ? 'min-width:0' : 'max-width:100%')
  if (typeof n.h === 'number') s.push(`height:${n.h}px;flex-shrink:0`); else if (n.h === 'fill') s.push(up === 'col' ? 'flex:1 1 0;min-height:0' : up === 'row' ? 'align-self:stretch' : 'height:100%')
  for (const [k, c] of [['minW', 'min-width'], ['maxW', 'max-width'], ['minH', 'min-height'], ['maxH', 'max-height']]) if (n[k] !== undefined) s.push(`${c}:${px(n[k])}`)
  if (n.pad !== undefined) s.push(`padding:${four(n.pad)}`)
  if (n.bg) s.push(`background:${paint(n.bg)}`)
  if (n.border) { const b = n.borderW ?? 1; s.push((n.t === 'entry' && n.borders !== undefined ? 'border:0;' : '') + (n.borders === '' ? '' : n.borders ? [...n.borders].map(x => `border-${{ t: 'top', r: 'right', b: 'bottom', l: 'left' }[x]}:${b}px solid ${paint(n.border)}`).join(';') : `border:${b}px solid ${typeof n.border === 'object' ? n.border.from ?? n.border.stops[0][0] : n.border}`)) }
  if (n.radius !== undefined) s.push(`border-radius:${four(n.radius)}`)
  if (n.shadow) s.push(`box-shadow:${n.shadow.inner ? 'inset ' : ''}${n.shadow.x}px ${n.shadow.y}px ${n.shadow.blur}px ${n.shadow.spread ?? 0}px ${n.shadow.color}`)
  if (n.opacity !== undefined) s.push(`opacity:${n.opacity}`)
  if (n.frost) s.push(`backdrop-filter:blur(${n.frost === true ? 20 : n.frost}px)`)
  if (n.clip) s.push('overflow:hidden')
  if (n.turn) s.push(`transform:rotate(${n.turn}deg)`)
  if (n.color) s.push(`color:${paint(n.color)}`)
  if (n.on) s.push('cursor:pointer')
  if (n.cursor) s.push(`cursor:${n.cursor}`)
  return s
}
const type = n => { const s = []; if (n.size) s.push(`font-size:${n.size}px`); if (n.weight) s.push(`font-weight:${n.weight}`); if (n.font || n.mono) s.push(`font-family:"v-${n.mono ? 'mono' : n.font}",sans-serif`); if (n.leading) s.push(`line-height:${n.leading}`); else if (n.size) s.push(`line-height:${n.size >= 20 ? 1.2 : 1.45}`)
  if (n.track) s.push(`letter-spacing:${n.track}px`); if (n.italic) s.push('font-style:italic'); if (n.upper) s.push('text-transform:uppercase'); if (n.underline || n.strike) s.push(`text-decoration:${n.underline ? 'underline' : ''} ${n.strike ? 'line-through' : ''}`)
  if (n.align) s.push(`text-align:${n.align}`); if (n.select) s.push('user-select:text'); if (n.color && typeof n.color === 'object') s.push(`background:${paint(n.color)};-webkit-background-clip:text;color:transparent`); return s }
const ev = n => (n.still ? ' data-still' : '') + (n.on ? ` data-on='${esc(JSON.stringify(n.on))}'` : '') + ` data-k="${esc(n.k ?? '')}"` + (n.label ? ` aria-label="${esc(n.label)}"` : '') + (n.tip ? ` title="${esc(n.tip)}"` : '')
const ink = (c, w) => { if (!c) return 'none'; if (typeof c === 'string') return c; const id = 'g' + ++ids, a = (c.angle - 90) * Math.PI / 180, x = Math.cos(a) / 2, y = Math.sin(a) / 2, l = c.stops?.map(([k, at]) => `<stop offset="${at}" stop-color="${k}"/>`).join('')
  if (c.round) defs += `<radialGradient id="${id}" cx="${c.at[0]}" cy="${c.at[1]}" r="${c.round}">${l}</radialGradient>`; else defs += `<linearGradient id="${id}" x1="${.5 - x}" y1="${.5 - y}" x2="${.5 + x}" y2="${.5 + y}">${l ?? `<stop offset="0" stop-color="${c.from}"/>${c.via ? `<stop offset=".5" stop-color="${c.via}"/>` : ''}<stop offset="1" stop-color="${c.to}"/>`}</linearGradient>`; return `url(#${id})` }
// A shape turns around its own middle, or a point; a label around where it starts from.
const turned = n => !n.turn ? '' : Array.isArray(n.turn) ? ` transform="rotate(${n.turn.join(' ')})"` : n.t === 'label' ? ` transform="rotate(${n.turn} ${n.x ?? 0} ${n.y ?? 0})"` : ` style="transform-box:fill-box;transform-origin:center;transform:rotate(${n.turn}deg)"`
const shape = (n, base) => {
  if (n.t === 'group') { let cut = ''; if (n.clip) { const id = 'g' + ++ids; defs += `<clipPath id="${id}"><path d="${esc(n.clip)}"/></clipPath>`; cut = ` clip-path="url(#${id})"` } return `<g transform="translate(${n.x ?? 0} ${n.y ?? 0})${n.turn ? ` rotate(${n.turn})` : ''}"${cut}>${(n.kids ?? []).map(k => shape(k, base)).join('')}</g>` }
  const a = `fill="${ink(n.fill)}" stroke="${ink(n.stroke)}" stroke-width="${n.strokeW ?? 1.5}" stroke-linecap="${n.cap ?? 'round'}" stroke-linejoin="round"${n.dash ? ` stroke-dasharray="${[n.dash].flat().join(' ')}"` : ''}${n.opacity !== undefined ? ` opacity="${n.opacity}"` : ''}${n.evenodd ? ' fill-rule="evenodd"' : ''}${turned(n)}${ev(n)}`
  switch (n.t) { case 'path': return `<path d="${esc(n.d)}" ${a}/>`; case 'circle': return `<circle cx="${n.cx}" cy="${n.cy}" r="${Math.max(0, n.r)}" ${a}/>`; case 'rect': return `<rect x="${n.x ?? 0}" y="${n.y ?? 0}" width="${Math.max(0, n.w)}" height="${Math.max(0, n.h)}" rx="${n.r ?? 0}" ${a}/>`
    case 'line': return `<line x1="${n.x1}" y1="${n.y1}" x2="${n.x2}" y2="${n.y2}" ${a}/>`; case 'poly': return `<${n.closed || n.fill ? 'polygon' : 'polyline'} points="${n.points.map(p => Array.isArray(p) ? p.join() : p).join(' ')}" ${a}/>`
    case 'arc': { const [p, ...q] = arc(n.cx, n.cy, Math.max(0, n.r), n.from, n.to); return `<path d="M${p}${q.join('')}" ${a}/>` }
    case 'label': return `<text x="${n.x}" y="${n.y}" text-anchor="${{ center: 'middle', end: 'end' }[n.anchor] ?? 'start'}" dominant-baseline="${{ middle: 'central', top: 'hanging' }[n.base] ?? 'alphabetic'}" fill="${ink(n.color) === 'none' ? base : ink(n.color)}" style="${type({ size: 12, ...n, color: undefined }).join(';').replaceAll('"', "'")}"${turned(n)}${ev(n)}>${esc(n.text ?? '')}</text>` } return '' }
const md = t => esc(t).split(/\n{2,}/).map(p => /^#+ /.test(p) ? `<h3>${p.replace(/^#+ /, '')}</h3>` : /^[-*] /.test(p) ? `<ul>${p.split('\n').map(l => `<li>${l.replace(/^[-*] /, '')}</li>`).join('')}</ul>` : `<p>${p}</p>`).join('').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>')
// Where a scroll is to open: `end`, so many points, or at a node.
const opens = n => { if (n.goal !== undefined) { let g = n.goal; if (n.t === 'list') g = Array.isArray(g) ? g[0] * (n.itemH + (n.gap ?? 0)) : g; else if (Array.isArray(g)) { let at = n; for (const i of g) at = at?.kids?.[i]; g = `k${at?.k}` } return ` data-goal="${esc(g)}" ` } return n.stick === 'end' ? 'data-stick' : '' }
// Run in the page once it is drawn: brings every scroll to where it opens.
export const places = () => {
  const across = e => getComputedStyle(e).flexDirection === 'row'
  for (const e of document.querySelectorAll('[data-stick]')) if (across(e)) e.scrollLeft = e.scrollWidth; else e.scrollTop = e.scrollHeight
  for (const e of document.querySelectorAll('[data-goal]')) { const g = e.dataset.goal, side = across(e), air = parseFloat(getComputedStyle(e).paddingTop) + e.clientTop
    if (g[0] !== 'k') { e.scrollTo(side ? +g : 0, side ? 0 : +g); continue }
    const it = [...e.querySelectorAll('[data-k]')].find(x => x.dataset.k === g.slice(1)); if (!it) continue
    const a = e.getBoundingClientRect(), b = it.getBoundingClientRect(); if (side) e.scrollLeft += b.left - a.left - (a.width - b.width) / 2; else e.scrollTop += b.top - a.top - air }
}
const layered = n => n.t === 'layer' || !!n.kids?.some(layered) // a Layer lies over everything, so what holds one keeps no order of its own
export const draw = (n, up = 'col', base = '#fff') => {
  const st = x => `style="${[...css(n, up), ...x].join(';').replaceAll('"', "'")}"${ev(n)}`, kids = (u = n.t) => (n.kids ?? []).map(k => draw(k, u, n.color ?? base)).join('')
  const flow = [`gap:${Array.isArray(n.gap) ? `${n.gap[1]}px ${n.gap[0]}px` : px(n.gap ?? 0)}`, `align-items:${FLOW[n.align] ?? (n.t === 'row' ? 'center' : 'flex-start')}`, `justify-content:${FLOW[n.justify] ?? 'flex-start'}`]
  switch (n.t) {
    case 'col': return `<div ${st(['display:flex;flex-direction:column', ...flow])}>${kids()}</div>`
    case 'row': return `<div ${st(['display:flex', n.wrap ? 'flex-wrap:wrap' : '', ...flow])}>${kids()}</div>`
    case 'grid': return `<div ${st(['display:grid', `grid-template-columns:${n.minCol ? `repeat(auto-fill,minmax(min(100%,${n.minCol}px),1fr))` : Array.isArray(n.cols) ? n.cols.map(c => c === 'fill' ? 'minmax(0,1fr)' : c === 'hug' ? 'auto' : px(c)).join(' ') : `repeat(${n.cols ?? 2},minmax(0,1fr))`}`, `gap:${Array.isArray(n.gap) ? `${n.gap[1]}px ${n.gap[0]}px` : px(n.gap ?? 0)}`, n.align ? `align-items:${FLOW[n.align]}` : ''])}>${kids()}</div>`
    case 'stack': return `<div ${st([n.x === undefined && n.y === undefined ? `position:relative;${layered(n) ? '' : 'isolation:isolate'}` : layered(n) ? '' : 'isolation:isolate', 'display:grid', 'grid-template-columns:minmax(0,1fr)', 'grid-template-rows:minmax(0,1fr)', `align-items:${FLOW[n.justify] ?? 'start'}`, `justify-items:${FLOW[n.align] ?? 'start'}`])}>${kids()}</div>`
    case 'scroll': return `<div ${opens(n)} ${st([n.dir === 'x' ? 'overflow-x:auto;display:flex' : 'overflow-y:auto;display:flex;flex-direction:column', n.h === undefined && n.dir !== 'x' && n.maxH === undefined ? (up === 'col' ? 'flex:1 1 auto;min-height:0' : '') : '', 'scrollbar-width:none', ...flow])}>${(n.kids ?? []).map(k => draw(k, n.dir === 'x' ? 'row' : 'col', n.color ?? base).replace(/^<div style="/, '<div style="flex-shrink:0;')).join('')}</div>`
    case 'list': return `<div ${opens(n)} ${st(['overflow-y:auto;display:flex;flex-direction:column;scrollbar-width:none', `gap:${px(n.gap ?? 0)}`])}>${kids('col')}</div>`
    case 'layer': { const p = n.place ?? 'center'; return `<div ${p === 'under' ? 'data-under' : ''} data-on='${esc(JSON.stringify(n.on ?? {}))}' style="position:${p === 'under' ? 'absolute' : 'fixed'};z-index:9;inset:${p === 'under' ? '100% auto auto 0' : '0'};display:flex;${n.dim ? 'background:#00000088;' : p === 'under' ? '' : 'pointer-events:none;'}align-items:${{ bottom: 'flex-end', top: 'flex-start', right: 'stretch', left: 'stretch' }[p] ?? 'center'};justify-content:${{ right: 'flex-end', left: 'flex-start' }[p] ?? 'center'}"><div style="pointer-events:auto;${css({ ...n, on: undefined }, 'free').join(';')};display:flex;flex-direction:column;${flow.join(';')};max-width:100%;max-height:100%">${kids('col')}</div></div>` }
    case 'text': { const clamp = n.lines ? (n.lines === 1 ? ['white-space:nowrap;overflow:hidden;text-overflow:ellipsis'] : [`display:-webkit-box;-webkit-line-clamp:${n.lines};-webkit-box-orient:vertical;overflow:hidden;white-space:pre-wrap`]) : ['white-space:pre-wrap']
      const body = n.runs ? n.runs.map(r => `<span style="${[...type(r), r.color && typeof r.color === 'string' ? `color:${r.color}` : '', r.bg ? `background:${paint(r.bg)}` : ''].join(';').replaceAll('"', "'")}"${ev(r)}>${esc(r.text ?? '')}</span>`).join('') : esc(n.text ?? '')
      return `<div ${st([...type(n), ...clamp, 'overflow-wrap:anywhere'])}>${body}</div>` }
    case 'entry': { const t = n.lines ? 'textarea' : 'input'; return `<${t} ${n.lines ? `rows="${n.lines}"` : `type="${n.type ?? 'text'}"`} ${n.off ? 'disabled' : ''} placeholder="${esc(n.placeholder ?? '')}" ${t === 'input' ? `value="${esc(n.value ?? '')}"` : ''} ${st(['outline:none;font:inherit;resize:none', n.border ? '' : 'border:0', n.bg ? '' : 'background:transparent', n.color ? '' : 'color:inherit', ...type(n)])}>${t === 'textarea' ? esc(n.value ?? '') + '</textarea>' : ''}` }
    case 'icon': { const s = n.size ?? 18, d = ICON.get(n.name); return `<svg viewBox="0 0 24 24" ${st([`width:${s}px;height:${s}px;flex:none`, n.spin ? 'animation:spin 1s linear infinite' : ''])}><path d="${d ?? 'M4 4h16v16h-16Z'}" fill="none" stroke="${typeof n.color === 'string' ? n.color : 'currentColor'}" stroke-width="${n.stroke ?? 1.6}" stroke-linecap="round" stroke-linejoin="round"/></svg>` }
    case 'image': return `<div ${st([`background:#8883 url('${esc(n.src ?? '')}') center/${n.fit ?? 'cover'} no-repeat`])}></div>`
    case 'draw': { const was = defs; defs = ''; const body = (n.kids ?? []).map(k => shape(k, base)).join(''), d = defs; defs = was; const w = typeof n.w === 'number' ? n.w : null, h = typeof n.h === 'number' ? n.h : 160
      return `<svg ${n.sized ? 'data-sized' : ''} ${n.view ? `viewBox="0 0 ${n.view.join(' ')}"` : ''} ${st([w ? '' : 'width:100%', `height:${n.h === 'fill' ? '100%' : h + 'px'}`, 'display:block;overflow:' + (n.clip === false ? 'visible' : 'hidden')])}><defs>${d}</defs>${body}</svg>` }
    case 'markdown': return `<div class="md" ${st(type(n))}>${md(n.text ?? '')}</div>`
    case 'code': return `<pre ${st(['margin:0;font:13px/1.5 "v-mono",monospace;overflow:auto', n.pad === undefined ? 'padding:12px' : '', n.lines ? `max-height:${n.lines * 20 + 24}px` : ''])}>${esc(n.text ?? '')}</pre>`
    case 'space': return n.w !== undefined || n.h !== undefined ? `<div ${st(['flex:none'])}></div>` : '<div style="flex:1 1 0"></div>'
    case 'trusted': { if (n.do?.show === 'pairing') return `<div ${st([])}>${code(typeof n.w === 'number' ? n.w : 200)}<div style="font:600 20px/1.4 v-mono;letter-spacing:2px;margin-top:12px">K7QM-2VXP</div><div style="font:12px/1.5 v-mono;opacity:.65;overflow-wrap:anywhere">http://192.168.1.20:1897</div></div>`
      const k = n.skin ?? { bg: 'none', color: 'inherit', border: 'currentColor', h: 34, pad: 14, radius: 8, size: 13, line: 1 }
      return `<button ${st([`font-family:inherit;font-size:${k.size}px;font-weight:${k.weight ?? 500};line-height:1.3;min-height:${k.h}px;padding:5px ${k.pad}px;border-radius:${k.radius}px;border:${Math.max(1, k.line)}px solid ${k.border};background:${k.bg};color:${k.color};text-align:center;overflow-wrap:anywhere`, n.w ? '' : 'max-width:100%'])}>${esc(n.words ?? n.label ?? 'Allow')}</button>` }
    case 'outlet': return '<div></div>'
  }
  return ''
}
export const pageHtml = (tree, fonts = fontCss()) => `<!doctype html><meta charset="utf-8"><style>${fonts}
::placeholder{color:inherit;opacity:.6}
*{box-sizing:border-box}html,body{height:100%;margin:0}@keyframes spin{to{transform:rotate(360deg)}}.md p,.md h3,.md ul{margin:0 0 .6em}#v{height:100%;display:flex;flex-direction:column;overflow-y:auto;scrollbar-width:none;position:relative}#v>*{flex-shrink:0}</style>
<body><div id="v" style="background:${paint(tree.style.bg)};color:${paint(tree.style.text)};font:${tree.style.size}px/1.45 'v-${tree.style.font}',sans-serif">${body(tree)}</div>`
export const body = tree => tree.kids.map(k => draw(k, 'col', tree.style.text)).join('')
