// One contact sheet for each style: the whole of Vampi in it, wide and on a phone, with the words nobody could read listed.
//   node lab/ref/styles.mjs                 every style of styles/       node lab/ref/styles.mjs desk book    only these
//   --text larger    with the size of text a person may choose
//   --only home,chat    only those pictures, each also at full size in lab/out/styles/<id>/    --jobs 2    how many styles at once
import fs from 'node:fs'; import { chromium } from 'playwright-core'
import { files, ROOT } from './files.mjs'; import { open, TEXTS } from './runtime.mjs'; import { paint } from './check.mjs'
const args = process.argv.slice(2), opt = n => { const i = args.indexOf('--' + n); return i < 0 ? null : args.splice(i, 2)[1] }
const only = opt('only')?.split(','), text = TEXTS[opt('text') ?? 'standard'], jobs = +(opt('jobs') ?? 3), F = files(), OUT = ROOT + '/lab/out/styles'
const ids = args.length ? args : fs.readdirSync(ROOT + '/styles').filter(f => f.endsWith('.jsx') && f !== 'night.jsx').map(f => f.slice(0, -4))
const W = [1440, 900], N = [390, 844], at = (id, title) => ({ page: { id, title } }), board = at('board', 'Launch board'), tempo = at('metronome', 'Metronome')
const offline = { session: [{ id: 'this', env: 'studio', env_name: 'Studio', url: 'studio.local:1897', link: 'offline', since: 1798018560000 }] }
// name, page, size, and what is done before the picture is taken: keys, presses, other records.
const SHOTS = [
  ['home', 'screens/home', W], ['board', 'apps/board', W, { app: board }], ['chat', 'screens/chat', W], ['agents', 'screens/settings-agents', W],
  ['library', 'screens/library', W], ['bar', 'apps/board', W, { app: board, keys: ['mod+e'], records: offline }], ['search', 'apps/metronome', W, { app: tempo, keys: ['mod+k'] }], ['dock', 'apps/board', W, { app: board, keys: ['mod+j'] }],
  ['p-home', 'screens/home', N], ['p-board', 'apps/board', N, { app: board }], ['p-chat', 'screens/chat', N], ['p-agents', 'screens/settings-agents', N], ['p-bar', 'apps/board', N, { app: board, keys: ['mod+e'], records: offline }], ['p-search', 'apps/metronome', N, { app: tempo, keys: ['mod+k'] }],
]
// What each calls the list of everything on a phone.
const EVERYTHING = { desk: 'Desk', terminal: 'Show the command pane', broadsheet: 'Contents', tiles: null, brutal: 'Index', tabs: 'open', talk: 'Everything', deck: 'All cards', control: 'Controls', book: 'Contents' }
const more = id => [['settings', 'screens/settings', W], ['styles', 'screens/styles', W], ['menu', 'apps/board', W, { app: board, press: ['page menu'] }], ['environments', id === 'tiles' ? 'screens/home' : 'apps/board', W, { app: id === 'tiles' ? undefined : board, press: ['nvironments'] }],
  ...(EVERYTHING[id] === null ? [] : [['p-everything', 'apps/board', N, { app: board, press: [EVERYTHING[id] ?? 'Pages'] }]]), ['p-menu', 'apps/board', N, { app: board, press: ['page menu'] }], ['p-settings', 'screens/settings', N]]
const each = (l, f) => { for (const n of l ?? []) { f(n); each(n.kids, f) } }, words = n => n.label ?? n.text ?? (n.kids ?? []).map(words).join(' ')
export const press = (e, name) => { const all = []; each(e.tree.kids, n => n.on?.press !== undefined && all.push(n)); const hit = all.find(n => words(n) === name) ?? all.find(n => words(n).includes(name)); if (!hit) throw Error(`there is no "${name}" to press`); e.fire(hit.on.press, { x: 5, y: 5, w: 40, h: 40 }); e.draw() }
// Words on their real background: 4.5 to 1, or 3 to 1 for large ones. Gradients count at their worst end.
const READ = () => {
  const out = new Map(), nums = s => (s.match(/rgba?\([^)]*\)/g) ?? []).map(c => { const m = c.match(/[\d.]+/g).map(Number); return [m[0], m[1], m[2], m[3] ?? 1] })
  const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }); return .2126 * r + .7152 * g + .0722 * b }, on = (f, b, a = f[3]) => [0, 1, 2].map(i => f[i] * a + b[i] * (1 - a))
  const all = [...document.querySelectorAll('#v div, #v span, #v button, #v input, #v textarea')]
  for (const el of all) {
    if (el.closest('[data-still]')) continue
    const field = /INPUT|TEXTAREA/.test(el.tagName), said = field ? el.value : [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('').trim(); if (!said) continue
    const r = el.getBoundingClientRect(), x = r.left + Math.min(r.width / 2, 12), y = r.top + r.height / 2; if (r.width < 2 || x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue
    const under = document.elementsFromPoint(x, y), i = under.indexOf(el); if (i < 0 || under.slice(0, i).some(u => !el.contains(u) && !u.contains(el) && (nums(getComputedStyle(u).backgroundColor)[0]?.[3] ?? 0) > .5)) continue
    let worlds = [[255, 255, 255]], drawn = false; for (const u of under.slice(i).reverse()) { const s = getComputedStyle(u); if (u.closest('svg') && u !== el) { drawn = true; continue } const g = s.backgroundImage.startsWith('linear') ? nums(s.backgroundImage) : [], b = nums(s.backgroundColor)[0]; if (g.length) worlds = worlds.flatMap(w => g.map(c => on(c, w))).slice(0, 27); else if (b[3]) worlds = worlds.map(w => on(b, w)) }
    const s = getComputedStyle(el); let a = 1; for (let u = el; u; u = u.parentElement) a *= +getComputedStyle(u).opacity; const f = nums(s.color)[0]; if (!f || !f[3] || a < .5) continue
    const k = Math.min(...worlds.map(w => { const m = lum(on(f, w, f[3] * a)), c = lum(w); return (Math.max(m, c) + .05) / (Math.min(m, c) + .05) })), size = parseFloat(s.fontSize), large = size >= 24 || size >= 18.6 && +s.fontWeight >= 700
    if (k < (large ? 3 : 4.5) - .02) { const what = `${k.toFixed(1)}:1 "${said.slice(0, 32)}"${drawn ? ' (over a drawing)' : ''}`; out.set(what, 1) }
  }
  return [...out.keys()].slice(0, 12)
}
const seeds = Object.fromEntries(['board', 'metronome'].map(p => { const e = open({ files: F, page: `apps/${p}` }); e.draw(); return [p, Object.fromEntries(Object.entries(e.db).filter(([k]) => k.startsWith(p + '/')))] })) // so that a page beside another has its records
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome-stable' }), queue = [...ids]
const one = async id => {
  const dir = `${OUT}/${id}`, bad = []; fs.mkdirSync(dir, { recursive: true })
  const todo = [...SHOTS, ...more(id)].filter(([n]) => !only || only.includes(n))
  const left = [...todo], next = async () => { for (let s; s = left.shift();) await shot(...s) }, shot = async (name, page, [width, height], o = {}) => { try {
    const e = open({ files: F, page, style: id, text, screen: { width, height }, app: o.app && { ...o.app, params: o.params ?? {} } }); e.shell = true; e.draw()
    for (const p of ['board', 'metronome']) for (const [k, l] of Object.entries(seeds[p])) { e.db[k] ??= l; if (!e.db[k].length) e.db[k] = l }
    for (const [k, l] of Object.entries(o.records ?? {})) e.db[k] = l; e.draw()
    for (const k of o.keys ?? []) { e.key(k); e.draw() } for (const p of o.press ?? []) press(e, p); o.do?.(e); e.draw()
    const p = await b.newPage({ viewport: { width, height } }); await paint(e, p); bad.push(...(await p.evaluate(READ)).map(t => `${name}: ${t}`)); await p.screenshot({ path: `${dir}/${name}.png` }); await p.close()
  } catch (x) { bad.push(`${name}: ${x.message.split('\n')[0]}`) } }
  await Promise.all(Array.from({ length: 5 }, next)) // most of it is waiting for Chrome
  const p = await b.newPage({ viewport: { width: 1920, height: 100 } }), f = `${dir}/.sheet.html`, st = F.get(`styles/${id}`)?.match(/title: '([^']+)', about: '([^']+)'/) ?? [], pic = (n, h) => `<img src="${n[0]}.png" height="${h}">`, wide = todo.filter(s => s[2][0] > 700), slim = todo.filter(s => s[2][0] < 700)
  fs.writeFileSync(f, `<style>body{margin:16px;background:#8a8a8a;font:16px sans-serif;color:#111}div{display:flex;flex-wrap:wrap;gap:12px;margin-top:12px;align-items:flex-start}img{display:block}</style><b>${id}</b> ${st[1] ?? ''}: ${st[2] ?? ''}<div>${wide.map(s => pic(s, wide.length > 4 ? 290 : 580)).join('')}</div><div>${slim.map(s => pic(s, slim.length > 5 ? 500 : 640)).join('')}</div>`)
  await p.goto('file://' + f); await p.screenshot({ path: `${ROOT}/lab/out/style-${id}.png`, fullPage: true }); await p.close(); fs.unlinkSync(f)
  console.log(`lab/out/style-${id}.png${[...new Set(bad)].map(t => '\n  ' + t).join('')}`)
}
await Promise.all(Array.from({ length: jobs }, async () => { while (queue.length) await one(queue.shift()) })); await b.close()
