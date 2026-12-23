// Checks pages the way a person would use them: reads the code, runs it wide and narrow, presses, types and drags
// everything, draws it in Chrome, and looks for what goes wrong. Then it writes pictures.
//   node lab/ref/check.mjs apps/board apps/pomodoro      or a folder: node lab/ref/check.mjs library/money
//   --style noir   draws them in another style    --shell   with the whole interface around them    --no-shots
//   A page may export `states`: { 'a name': { records, params, press: ['words'] } }, laid over its samples. Each is pictured too; --state name draws one.
//   --text larger   with the size of text a person may choose: small, standard, large, larger
//   --out DIR   where the pictures go, else lab/out
//   --full   pictures of the whole page, however long    --size wide   only that size, so that two can run side by side
import { spawn } from 'node:child_process'
import fs from 'node:fs'; import path from 'node:path'
import { chromium } from 'playwright-core'
import { files as all, ROOT } from './files.mjs'
import { open, parse, walk, TEXTS } from './runtime.mjs'
import { pageHtml, body, places, ICON, FACES } from './html.mjs'
import { trust } from './trusted.mjs'
import { hardAll } from './hard.mjs'
// --hard, without pictures: types what nobody should (a minus, nothing, a word without end), empties every list and fills it with a thousand.
// --deep opens every dialog and menu, and what unfolds in the page, and looks at those as well.
import { PRIMS, SHAPES, HOOKS, NAMES, METHODS, SYNTAX } from './words.mjs'

const OUT = (i => i > 0 ? path.resolve(process.argv[i + 1]) : ROOT + '/lab/out')(process.argv.indexOf('--out'))
// How many letters apart two words are, two that changed places counting once.
const far = (a, b) => { const d = [[...Array(b.length + 1).keys()]]; for (let i = 1; i <= a.length; i++) { d[i] = [i]; for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? d[i - 2][j - 2] + 1 : 99) } return d[a.length][b.length] }
export const read = (src, id, kit) => {
  const bad = [], at = n => `line ${n.loc.start.line}`, own = new Set(), given = new Set(), used = [], tree = parse(src, id)
  const take = p => { if (!p) return; if (p.type === 'Identifier') own.add(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach(q => take(q.value ?? q.argument)); else if (p.type === 'ArrayPattern') p.elements.forEach(take); else if (p.type === 'AssignmentPattern') take(p.left); else if (p.type === 'RestElement') take(p.argument) }
  walk(tree, (n, up) => {
    if (!SYNTAX.has(n.type)) bad.push(`${at(n)}: ${n.type} is not part of the page language`)
    if (n.async) bad.push(`${at(n)}: there is no async code in a page`)
    if (n.type === 'VariableDeclarator') take(n.id)
    if (/Function/.test(n.type)) { take(n.id); const had = [...own]; own.clear(); n.params.forEach(take); for (const x of own) given.add(x); for (const x of had) own.add(x) }
    if (n.type === 'CatchClause') take(n.param)
    if (n.type === 'ImportDeclaration') n.specifiers.forEach(s => own.add(s.local.name))
    if (n.type === 'Identifier' && !(up?.type === 'ImportSpecifier') && !(up?.type === 'MemberExpression' && up.property === n && !up.computed) && !(up?.type === 'Property' && up.key === n && !up.computed && !up.shorthand)) used.push(n)
    if (n.type === 'MemberExpression' && !n.computed && up?.type === 'CallExpression' && up.callee === n && !METHODS.has(n.property.name) && !['app', 'props'].includes(n.object.name) && !/^on[A-Z]/.test(n.property.name)) used.push({ loc: n.loc, call: n.property.name, of: n.object.type === 'Identifier' ? n.object.name : '' })
    if (n.type === 'JSXOpeningElement') { const t = n.name.name; if (t) used.push({ loc: n.loc, tag: t })
      const known = PRIMS.get(t); if (known && !own.has(t)) for (const a of n.attributes) if (a.name && !known.has(a.name.name) && a.name.name !== 'key') bad.push(`${at(n)}: <${t}> has no property "${a.name.name}"`)
      if (t === 'Icon' || true) for (const a of n.attributes) if ((a.name?.name === 'icon' || (t === 'Icon' && a.name?.name === 'name')) && a.value?.type === 'Literal' && !ICON.has(a.value.value)) bad.push(`${at(n)}: there is no icon "${a.value.value}"`) }
  })
  const props = new Set(); walk(tree, n => { if (n.type === 'Property' && !n.computed) props.add(n.key.name ?? n.key.value) })
  for (const u of used) if (u.tag) { if (!own.has(u.tag) && !kit.has(u.tag) && !PRIMS.has(u.tag) && !SHAPES.has(u.tag) && !NAMES.has(u.tag)) bad.push(`${at(u)}: there is no <${u.tag}>`) }
    // `frame.setOver()`: the running page tells whether it is there. Only a slip of the pen is told here: `list.fliter()`.
    else if (u.call) { if (!props.has(u.call) && !own.has(u.call) && (!given.has(u.of) || u.call.length >= 5 && [...METHODS].some(m => far(u.call.toLowerCase(), m.toLowerCase()) <= 1))) bad.push(`${at(u)}: .${u.call}() is not available`) }
    else if (!own.has(u.name) && !NAMES.has(u.name) && !HOOKS.has(u.name) && !kit.has(u.name) && !PRIMS.has(u.name) && !SHAPES.has(u.name)) bad.push(`${at(u)}: "${u.name}" is not defined`)
  return [...new Set(bad)]
}
const each = (l, f) => { for (const n of l ?? []) { f(n); each(n.kids, f) } }
// Presses, types and drags everything there is, a few rounds, and says what broke.
export const use = (e, id) => {
  const bad = new Set(), go = (what, f) => { try { f(); e.draw() } catch (x) { bad.add(`${what}: ${x.message}`); try { e.draw() } catch {} } }
  for (let round = 0; round < 3; round++) {
    const seen = new Map() // an Add button that makes a row above itself would be pressed without end
    for (let i = 0; i < 400; i++) { const l = []; each(e.tree.kids, n => n.on && l.push(n)); const n = l[i]; if (!n) break; const say = n.label ?? n.name ?? n.t, w = typeof n.w === 'number' ? n.w : 300, h = typeof n.h === 'number' ? n.h : 40
      const times = seen.get(say) ?? 0; seen.set(say, times + 1); if (times >= 25) continue
      if (n.on.change !== undefined) go(`typing in ${say}`, () => e.fire(n.on.change, n.type === 'number' ? ['7', '', '12.5'][round] : ['Ana', '', 'Ünal & co'][round]))
      if (n.on.enter !== undefined) go(`Enter in ${say}`, () => e.fire(n.on.enter, n.value ?? ''))
      if (n.on.drag !== undefined) for (const s of ['start', 'move', 'end']) go(`dragging ${say}`, () => { const m = []; each(e.tree.kids, x => x.k === n.k && m.push(x)); if (m[0]?.on?.drag !== undefined) e.fire(m[0].on.drag, { x: s === 'start' ? 10 : w * .6, y: h / 2, dx: s === 'start' ? 0 : w * .6 - 10, dy: 0, w, h, phase: s }) })
      if (n.on.press !== undefined && !(round < 2 && /delete|remove|clear|reset/i.test(n.label ?? JSON.stringify(n.kids ?? '')))) go(`pressing ${say}`, () => { const m = []; each(e.tree.kids, x => x.k === n.k && m.push(x)); if (m[0]?.on?.press !== undefined) e.fire(m[0].on.press, { x: w / 2, y: h / 2, w, h }) }) }
    go('waiting', () => e.pass(3000)); for (const k of ['left', 'right', 'up', 'down', 'space', 'enter', 'a', '1', 'escape']) go(`the key ${k}`, () => e.key(k))
  }
  return [...bad].slice(0, 6)
}
// What Chrome measures: things that stick out, words cut to nothing, words nobody can read.
const whole = async (p, width) => { const height = await p.evaluate(() => document.querySelector('#v').scrollHeight); if (height > p.viewportSize().height) await p.setViewportSize({ width, height: Math.min(height, 6000) }) }
// Puts a page in one of its `states`: other records, another place, and some presses.
const inState = (e, s) => {
  for (const [k, l] of Object.entries(s.records ?? {})) e.db[k] = l.map((r, i) => ({ id: String(r.id ?? `s${i + 1}`), ...r })); e.draw()
  for (const q of s.press ?? []) { const l = []; each(e.tree.kids, n => n.on?.press !== undefined && (n.label === q || n.label === undefined && JSON.stringify(n.kids ?? n.text ?? '').includes(`"${q}"`)) && l.push(n)); if (!l[0]) throw Error(`there is no "${q}" to press`); e.fire(l[0].on.press, { x: 5, y: 5, w: 40, h: 40 }); e.draw() }
  return e
}
export const LOOK = () => {
  const out = [], W = innerWidth, seen = new Set(), say = (k, el) => { const t = `${k}: "${(el.textContent || el.placeholder || el.tagName).trim().slice(0, 40)}"`; if (!seen.has(t)) { seen.add(t); out.push(t) } }
  const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }); return .2126 * r + .7152 * g + .0722 * b }
  const rgba = s => { const m = s.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0]; return [m[0], m[1], m[2], m[3] ?? 1] }
  const behind = el => { let c = [0, 0, 0, 0]; for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== 'none' || s.position === 'absolute' || e.previousElementSibling?.tagName === 'svg' || s.display === 'grid' && s.position === 'relative') return null; const b = rgba(s.backgroundColor); if (b[3]) { const a = c[3] + b[3] * (1 - c[3]); c = [0, 1, 2].map(i => (c[i] * c[3] + b[i] * b[3] * (1 - c[3])) / a).concat(a) } if (c[3] > .99) return c } return c[3] ? c : null }
  const slides = el => { for (let e = el.parentElement; e && e.id !== 'v'; e = e.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(e).overflowX)) return true; return false }
  for (const el of document.querySelectorAll('#v div, #v input, #v textarea, #v svg')) {
    if (el.closest('[data-still]')) continue; const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue
    if ((r.right > W + 1 || r.left < -1) && !slides(el)) say('sticks out of the page', el)
    const words = [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim())
    if (!words) continue
    if (el.clientWidth < 14 && el.textContent.trim().length > 3) say('has no room', el)
    if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth < 40 && el.textContent.length > 5) say('is cut to almost nothing', el)
    const s = getComputedStyle(el), b = behind(el); if (b && +s.opacity > .6 && s.color !== 'rgba(0, 0, 0, 0)') { const f = rgba(s.color), m = [0, 1, 2].map(i => f[i] * f[3] + b[i] * (1 - f[3])), a = lum(m), c = lum(b), k = (Math.max(a, c) + .05) / (Math.min(a, c) + .05); if (k < 2.6) say(`is hard to read (${k.toFixed(1)}:1)`, el) }
  }
  // Words in a drawing against what is painted under them: hard to read when that is so at most of their length. Very large
  // ones are decoration, and so is what has an opacity.
  for (const el of document.querySelectorAll('#v svg text')) { if (el.closest('[data-still]') || !el.textContent.trim()) continue
    let o = 1; for (let e = el; e; e = e.parentElement) o *= +getComputedStyle(e).opacity; const f = rgba(getComputedStyle(el).fill), r = el.getBoundingClientRect(); if (r.height > 56 || o <= .6 || !/^rgb/.test(getComputedStyle(el).fill) || f[3] < .1) continue
    const ks = [.15, .5, .85].map(t => { const x = r.left + r.width * t, y = r.top + r.height / 2, at = document.elementsFromPoint(x, y), from = at.indexOf(el); let c = [0, 0, 0, 0]
      if (from < 0) return null // out of sight, or cut away there
      for (const e of at.slice(from + 1)) { if (e.tagName === 'text' || e.tagName === 'tspan') continue; const s = getComputedStyle(e); let b
        if (e instanceof SVGGeometryElement) { const p = new DOMPoint(x, y).matrixTransform(e.getScreenCTM().inverse()), line = parseFloat(s.strokeWidth) >= 4 && e.isPointInStroke(p) && s.stroke !== 'none', paint = line ? s.stroke : s.fill; if (!line && !e.isPointInFill(p) || paint === 'none') continue; if (!/^rgb/.test(paint)) return null; b = rgba(paint); b[3] *= +s.opacity * +(line ? s.strokeOpacity : s.fillOpacity) }
        else { if (s.backgroundImage !== 'none' || e.tagName === 'IMG') return null; b = rgba(s.backgroundColor); b[3] *= +s.opacity }
        if (b[3]) { const a = c[3] + b[3] * (1 - c[3]); c = [0, 1, 2].map(i => (c[i] * c[3] + b[i] * b[3] * (1 - c[3])) / a).concat(a) } if (c[3] > .98) break }
      if (c[3] < .9) return null
      const m = [0, 1, 2].map(i => f[i] * f[3] * o + c[i] * (1 - f[3] * o)), a = lum(m), k = lum(c); return (Math.max(a, k) + .05) / (Math.min(a, k) + .05) }).filter(k => k !== null).sort((a, b) => a - b)
    if (ks.length > 1 && ks[1] < 2.6) say(`is hard to read in a drawing (${ks[1].toFixed(1)}:1)`, el) }
  // What stands in a field, or what it shows while it is empty: cut at its end, or too tall for it.
  const pen = document.createElement('canvas').getContext('2d')
  for (const el of document.querySelectorAll('#v input, #v textarea')) { if (el.closest('[data-still]') || /date|time|month|week|color|file|range|number/.test(el.type)) continue
    const s = getComputedStyle(el), words = el.value || el.placeholder, high = el.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom); if (!words || !el.clientWidth) continue
    if (high < parseFloat(s.fontSize) * .95) say(`a field is too low for its words (${Math.round(high)} points for ${s.fontSize})`, el)
    if (el.tagName === 'TEXTAREA') continue
    pen.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const wide = pen.measureText(words).width + (parseFloat(s.letterSpacing) || 0) * words.length, room = el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)
    // Something long that a person wrote may run on; a name, a number or a hint has to be there whole.
    if (wide > room + 3 && (!el.value || words.length <= 16)) say(`${el.value ? 'what is in a field' : 'the hint of a field'} is cut (${Math.round(wide)} points in ${Math.round(room)})`, { textContent: words }) }
  // Words broken in the middle for want of room, and words that lie over other words.
  const lines = [], tree = document.createTreeWalker(document.querySelector('#v'), 4), range = document.createRange()
  for (let t; t = tree.nextNode();) { const el = t.parentElement; if (!t.data.trim() || el.closest('[data-still], .md, pre, textarea, option')) continue; let o = 1; for (let e = el; e; e = e.parentElement) o *= +getComputedStyle(e).opacity; if (o < .4) continue
    for (const m of t.data.matchAll(/[\p{L}\p{N}]{2,16}/gu)) { range.setStart(t, m.index); range.setEnd(t, m.index + m[0].length); if (/\S{24}/.test(t.data.slice(Math.max(0, m.index - 24), m.index + 24))) continue; const r = [...range.getClientRects()].filter(r => r.width > 1); if (r.length > 1 && Math.abs(r[0].top - r[r.length - 1].top) > 4 && r[0].bottom > 0 && r[0].top < innerHeight) { say(`breaks the word "${m[0]}"`, el); break } }
    // Words cut by the edge of a drawing or by a box that clips; what scrolls or ends in dots is meant to be, and so are the digits of a counter that rolls.
    range.selectNodeContents(t); if (t.data.trim().length > 1 && getComputedStyle(el).textOverflow !== 'ellipsis' && !getComputedStyle(el).webkitLineClamp.match(/\d/)) for (const r of range.getClientRects()) { if (r.width < 4 || r.height < 6) continue
      if (el.closest('[clip-path]')) break
      for (let e = el.parentElement, was = el; e && e.id !== 'v'; was = e, e = e.parentElement) { const s = getComputedStyle(e); if (/auto|scroll/.test(s.overflowY + s.overflowX)) break; if (s.overflowX !== 'hidden' && s.overflowX !== 'clip') continue
        const b = e.getBoundingClientRect(); if (r.bottom <= b.top || r.top >= b.bottom || r.right <= b.left || r.left >= b.right) break; if (r.bottom - b.bottom > r.height * .4 || b.top - r.top > r.height * .4 || r.right - b.right > 5 || b.left - r.left > 5) say('is cut by the edge of its box', el); break } }
    range.selectNodeContents(t); for (const r of range.getClientRects()) if (r.width > 4 && r.height > 6 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= W) lines.push({ el, x: r.left + 1, X: r.right - 1, y: r.top + r.height * .3, Y: r.bottom - r.height * .3 }) }
  for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) { const a = lines[i], b = lines[j]; if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue
    const w = Math.min(a.X, b.X) - Math.max(a.x, b.x), h = Math.min(a.Y, b.Y) - Math.max(a.y, b.y); if (w < 3 || h < 1 || w * h < .15 * Math.min((a.X - a.x) * (a.Y - a.y), (b.X - b.x) * (b.Y - b.y))) continue
    const at = document.elementsFromPoint(Math.max(a.x, b.x) + w / 2, Math.max(a.y, b.y) + h / 2), p = at.indexOf(a.el), q = at.indexOf(b.el); if (p < 0 || q < 0) continue
    if (at.slice(Math.min(p, q), Math.max(p, q)).some(e => rgba(getComputedStyle(e).backgroundColor)[3] > .8)) continue
    say(`lies over "${(at.indexOf(a.el) < at.indexOf(b.el) ? b : a).el.textContent.trim().slice(0, 24)}"`, (p < q ? a : b).el) }
  const v = document.querySelector('#v'); if (v && !v.innerText.trim() && !v.querySelector('svg')) out.push('draws nothing')
  return out.slice(0, 8)
}
export const sizeOf = page => page.evaluate(() => [...document.querySelectorAll('svg[data-sized]')].map(e => [e.dataset.k, e.clientWidth, e.clientHeight]))
export const paint = async (e, p, html = pageHtml) => { // draws, measures what asked for its size, draws again
  e.draw(); trust(e); const f = `${OUT}/.p${process.pid}-${Math.random().toString(36).slice(2)}.html`; fs.writeFileSync(f, html(e.tree)); await p.goto('file://' + f).catch(() => p.goto('file://' + f, { timeout: 60000 })); fs.unlinkSync(f) // a busy machine gets a second try
  const z = await sizeOf(p); if (z.length) { for (const [k, w, h] of z) e.sizes.set(k, { w, h }); e.draw(); trust(e); await p.evaluate(h => { document.querySelector('#v').innerHTML = h }, body(e.tree)) }
  await p.evaluate(() => document.fonts.ready); await p.evaluate(places)
  await p.evaluate(async () => {
    // As the client does: what hangs under something opens above it when there is no room, and stays on the screen.
    for (const e of document.querySelectorAll('[data-under]')) { let r = e.getBoundingClientRect(); const over = e.parentElement.getBoundingClientRect(); if (r.bottom > innerHeight && over.top > innerHeight - over.bottom) e.style.inset = 'auto auto calc(100% + 4px) 0'; r = e.getBoundingClientRect(); const by = r.right > innerWidth - 8 ? innerWidth - 8 - r.right : r.left < 8 ? 8 - r.left : 0; if (by) e.style.left = by + 'px' }
    await new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f))) })
}
if (process.argv[1] === import.meta.filename) {
  const args = process.argv.slice(2).filter((x, i, l) => x !== '--out' && l[i - 1] !== '--out'), opt = n => { const i = args.indexOf('--' + n); return i < 0 ? null : args.splice(i, 2)[1] }, flag = n => { const i = args.indexOf('--' + n); return i >= 0 && !!args.splice(i, 1) }
  const asked = process.argv.slice(2)
  const style = opt('style') ?? 'night', only = opt('state'), size = opt('size'), said = opt('text') ?? 'standard', text = TEXTS[said], full = flag('full'), shell = flag('shell'), quick = flag('no-shots'), deep = flag('deep'), rough = flag('hard'), F = all()
  const ids = args.flatMap(a => fs.existsSync(path.join(ROOT, a)) && fs.statSync(path.join(ROOT, a)).isDirectory() ? fs.readdirSync(path.join(ROOT, a), { recursive: true }).filter(f => f.endsWith('.jsx') && /export default/.test(fs.readFileSync(path.join(ROOT, a, f), 'utf8'))).map(f => a.startsWith('library') ? 'apps/' + path.basename(f, '.jsx') : a.replace(/\/$/, '') + '/' + f.slice(0, -4)) : [a.replace(/^library\/.*\//, 'apps/').replace(/\.jsx$/, '')])
  if (rough) { let odd = 0; for (const [id, l] of await hardAll(ids)) if (l.length) { odd++; console.log(`\n${id}\n  ${l.join('\n  ')}`) } console.log(`\n${ids.length - odd} of ${ids.length} are fine`); process.exit(odd ? 1 : 0) }
  // Many pages are shared out between four processes; each makes its own contact sheets.
  if (ids.length > 12 && !process.env.CHECK_PART) {
    const opts = asked.filter((x, i) => x.startsWith('--') || ['--style', '--state', '--size', '--text', '--out'].includes(asked[i - 1])), parts = [0, 1, 2, 3].map(k => ids.filter((_, i) => i % 4 === k))
    const outs = await Promise.all(parts.map((l, k) => new Promise(done => { let out = ''; const c = spawn(process.execPath, [import.meta.filename, ...l, ...opts], { env: { ...process.env, CHECK_PART: '1', SHEET: `${process.env.SHEET ?? ''}${'abcd'[k]}` } }); c.stdout.on('data', d => { out += d }); c.stderr.on('data', d => { out += d }); c.on('close', code => done({ out, code })) })))
    let fine = 0, all = 0; for (const { out } of outs) { const m = out.match(/(\d+) of (\d+) are fine\s*$/); if (m) { fine += +m[1]; all += +m[2] } console.log(out.replace(/\n*\d+ of \d+ are fine\s*$/, '')) }
    if (all !== ids.length) console.log(`${ids.length - all} pages were not checked: a process stopped early`)
    console.log(`${fine} of ${ids.length} are fine`); process.exit(outs.some(o => o.code !== 0) || all !== ids.length ? 1 : 0)
  }
  const kit = new Set([...F].filter(([p]) => p.startsWith('kit/')).flatMap(([, s]) => [...s.matchAll(/^export (?:function|const) ([A-Z]\w*)/gm)].map(m => m[1])))
  fs.mkdirSync(OUT, { recursive: true })
  const b = quick ? null : await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome-stable' }), queue = [...ids], results = new Map()
  const one = async id => {
    const bad = []; results.set(id, bad)
    try {
      if (!F.has(id)) { bad.push('no such page'); return }
      bad.push(...read(F.get(id), id, kit))
      await Promise.all([['wide', 1200, 800], ['narrow', 390, 844]].filter(([n]) => !size || n === size).map(async ([name, width, height]) => {
        const make = params => { const e = open({ files: F, page: id, style, text, screen: { width, height }, app: params && { params } }); e.shell = shell; e.draw(); return e }
        const e = make(), page = e.meta; if (name === 'wide') for (const k of ['title', 'icon', 'about']) if (!page[k]) bad.push(`page.${k} is missing`)
        if (name === 'wide' && page.icon && !ICON.has(page.icon)) bad.push(`there is no icon "${page.icon}"`)
        let n = 0; each(e.tree.kids, () => n++); if (n > 1500) bad.push(`${name}: draws ${n} parts; keep it under 1500`)
        bad.push(...use(e, id).map(t => `${name}: ${t}`))
        if (b) { const p = await b.newPage({ viewport: { width, height } }); await paint(make(), p); bad.push(...(await p.evaluate(LOOK)).map(t => `${name}: ${t}`)); if (full) await whole(p, width); await p.screenshot({ path: `${OUT}/${id.replaceAll('/', '-')}-${name}.png` }); await p.close() }
        bad.push(...trust(e))
        // --deep: what opens over the page is looked at too, each from a fresh start.
        if (b && deep) { const l = [], has = e => { let y = false; each(e.tree.kids, n => { if (n.t === 'layer') y = true }); return y }, first = make(); if (!has(first)) each(first.tree.kids, n => n.on?.press !== undefined && l.length < 60 && l.push(n))
          for (const { k, label, t } of l) { const e = make(), count = () => { let c = 0; each(e.tree.kids, () => c++); return c }, before = count(); let m; each(e.tree.kids, x => { if (x.k === k) m ??= x }); try { e.fire(m.on.press, { x: 5, y: 5, w: 40, h: 40 }); e.draw() } catch { continue } if (!has(e) && count() < before + 4) continue // nothing opened or unfolded
            const p = await b.newPage({ viewport: { width, height } }); await paint(e, p); const found = await p.evaluate(LOOK); bad.push(...found.map(f => `${name}, after pressing ${label ?? t}: ${f}`)); if (found.length) await p.screenshot({ path: `${OUT}/${id.replaceAll('/', '-')}--deep-${name}.png` }); await p.close() } }
        const S = e.exportsOf(id)?.states ?? {}
        // A few at a time: most of it is waiting for Chrome.
        const todo = Object.entries(S).filter(([k]) => !only || k.includes(only)), next = async () => { for (let j; j = todo.shift();) { const [k, s] = j
          try { inState(make(s.params), s); bad.push(...use(inState(make(s.params), s), id).map(t => `${k}, ${name}: ${t}`))
            if (b) { const p = await b.newPage({ viewport: { width, height } }), e = inState(make(s.params), s); await paint(e, p); bad.push(...(await p.evaluate(LOOK)).map(t => `${k}, ${name}: ${t}`)); await whole(p, width); await p.screenshot({ path: `${OUT}/${id.replaceAll('/', '-')}--${k.replaceAll(' ', '-')}-${name}.png` }); await p.close() } }
          catch (x) { bad.push(`${k}, ${name}: ${x.message}`) } } }
        await Promise.all([next(), next(), next()])
      }))
    } catch (x) { bad.push(String(x.message).split('\n')[0]) }
  }
  await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await one(queue.shift()) }))
  // Contact sheets: twelve pages to a picture, so that many can be looked at with one read.
  if (b) { const good = ids.filter(i => fs.existsSync(`${OUT}/${i.replaceAll('/', '-')}-wide.png`)); let k = 0
    for (let i = 0; i < good.length; i += 12) { const p = await b.newPage({ viewport: { width: 1640, height: 100 } }), f = `${OUT}/.s${process.pid}.html`
      fs.writeFileSync(f, `<style>body{margin:8px;background:#777;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;font:12px sans-serif;color:#fff}div{display:flex;gap:4px;align-items:flex-start}img{height:270px}</style>` + good.slice(i, i + 12).map(g => `<section>${g}<div><img src="${g.replaceAll('/', '-')}-wide.png"><img src="${g.replaceAll('/', '-')}-narrow.png"></div></section>`).join('')); await p.goto('file://' + f); await p.screenshot({ path: `${OUT}/sheet-${process.env.SHEET ?? ''}${++k}.png`, fullPage: true }); fs.unlinkSync(f); await p.close(); console.log(`sheet lab/out/sheet-${process.env.SHEET ?? ''}${k}.png`) }
    await b.close() }
  let wrong = 0; for (const [id, bad] of results) if (bad.length) { wrong++; console.log(`\n${id}`); for (const t of new Set(bad)) console.log('  ' + t) }
  console.log(`\n${results.size - wrong} of ${results.size} are fine`); process.exit(wrong ? 1 : 0)
}
