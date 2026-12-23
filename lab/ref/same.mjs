// Draws pages in both engines, stage.js on Node (which draws everything each time) and in psychoscript as the clients
// have it (which draws what changed), brings both through the same presses, and says where they differ.
//   sh packages/stage_lab/build.sh                   the engine, as WebAssembly
//   node lab/ref/same.mjs                            every page, on both screens
//   node lab/ref/same.mjs board --steps 60           pages with that word in their path
import { fork } from 'node:child_process'; import { files } from './files.mjs'; import { open, kitsOf } from './runtime.mjs'; import { load, Lab } from '../../packages/stage_lab/lab.mjs'
process.env.TZ = 'UTC'
const args = process.argv.slice(2), opt = k => { const i = args.indexOf('--' + k); return i < 0 ? null : args.splice(i, 2)[1] }
const steps = +(opt('steps') ?? 24), part = opt('part'), jobs = +(opt('jobs') ?? 4), word = args[0] ?? '', NOW = Date.UTC(2026, 11, 23, 9, 41)
const F = files(), pages = [...F.keys()].filter(p => p.includes(word) && !/^(kit|styles)\//.test(p) && /export default/.test(F.get(p)))
if (!part && pages.length > jobs) {
  const all = await Promise.all(Array.from({ length: jobs }, (_, i) => new Promise(done => { let bad = 0; const p = fork(import.meta.filename, [word, '--steps', steps, '--part', `${i}/${jobs}`]); p.on('message', n => bad = n); p.on('exit', c => done(c && !bad ? 1 : bad)) })))
  const bad = all.reduce((a, b) => a + b, 0); console.log(`${pages.length} pages, ${bad} differences`); process.exit(bad ? 1 : 0)
}
await load()
const [mine, of] = (part ?? '0/1').split('/').map(Number), each = (l, f) => { for (const n of l ?? []) { f(n); each(n.kids, f); each(n.runs, f) } }
const clean = v => { if (Array.isArray(v)) return v.map(clean); if (!v || typeof v !== 'object') return v; const o = {}; for (const k of Object.keys(v).sort()) o[k] = k === 'on' ? Object.keys(v.on).sort().join(' ') : clean(v[k]); return o }
// The clients get typed nodes: a colour is a number there, and what a shadow or a blend leaves out is filled in.
const typed = v => { if (typeof v === 'string') return /^#([0-9a-f]{6}|[0-9a-f]{8})$/i.test(v) ? (v + 'ff').slice(0, 9).toLowerCase() : v; if (Array.isArray(v)) return v.map(x => x === null ? 0 : typed(x)); if (!v || typeof v !== 'object') return v; const o = {}; for (const [k, x] of Object.entries(v)) if (x !== null && x !== undefined && !(k === 'kids' && !x.length) && !(k === 'text' && x === '') && !(v.t === 'run' && v.k === '' && (k === 't' || k === 'k'))) o[k] = k === 'shadow' && typeof x === 'object' ? { spread: 0, ...typed(x) } : x.from && x.to ? { angle: 180, ...typed(x) } : typed(x); return o }
const page0 = t => ({ t: 'page', ...t.style, text: undefined, color: t.style.text, kids: t.kids })
// What `Math.random` gives in the engine, for Node.
const M64 = (1n << 64n) - 1n
const numbers = () => { let x = 1n; return () => { x ^= x << 13n & M64; x ^= x >> 7n; x ^= x << 17n & M64; return Number(x >> 11n) / 2 ** 53 } }
// The last digit of a sine may differ, in a number and in words made of it.
const near = s => s.replace(/-?\d+\.\d{6,}(e-?\d+)?/g, n => String(+(+n).toPrecision(9))).replace(/(:[A-Z]\w*?)\d+(?=\/|$)/g, '$1') // esbuild renames a part that is called as something it knows
const first = (a, b, at = '') => { if (a === b || typeof a === 'string' && typeof b === 'string' && near(a) === near(b) || typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a))) return; if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const d = first(a[k], b[k], a.k && k !== 'k' && k !== 'kids' ? `${a.k} ${k}` : at + '.' + k); if (d) return d } return } return `${at}\n    node   ${JSON.stringify(a)?.slice(0, 160)}\n    engine ${JSON.stringify(b)?.slice(0, 160)}` }
let world = null, used = 0, bad = 0
const wasm = (page, screen) => {
  if (!world || ++used > 12) { world = new Lab(); used = 0; world.had = new Set() }
  const want = [page, 'screens/shell', 'styles/night', ...[...F.keys()].filter(p => p.startsWith('kit/'))]; while (want.length) { const p = want.pop(); if (world.had.has(p) || !F.has(p)) continue; world.had.add(p); world.do(0, p, F.get(p)); for (const m of F.get(p).matchAll(/['"`]([\w./-]+)['"`]/g)) want.push(m[1], `apps/${m[1]}`) }
  world.do(1, JSON.stringify({ kits: kitsOf(F), page, size: screen, now: NOW, previews: 1e9 }))
  const put = l => { const come = l.filter(p => F.has(p) && !world.had.has(p)); for (const p of come) { world.had.add(p); world.do(0, p, F.get(p)) } return come.length }
  return { call: (n, ...a) => { const s = world.do(5, n, JSON.stringify(a)); return s ? JSON.parse(s) : undefined }, draw() { while (true) { let bad; try { world.do(3) } catch (e) { bad = e } if (put(this.call('wanted'))) this.call('arrived'); else if (bad) throw bad; else return } }, tree() { return JSON.parse(world.do(7)) } }
}
const attempt = f => { try { f() } catch (e) { return e.message.replace(/^[^ ]*:\d+: /, '').replace(/^\w*Error: /, '') } }
for (const [i, page] of pages.entries()) {
  if (i % of !== mine) continue
  for (const screen of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const did = [], say = what => { bad++; console.log(`${page} ${screen.width}: ${what}\n    after ${did.slice(-6).join(', ') || 'opening'}`) }
    let a, b, roll = 7; const dice = n => (roll = roll * 48271 % 2147483647) % n
    const x0 = attempt(() => { a = open({ files: new Map(F), page, screen, now: NOW, random: numbers() }) }), y0 = attempt(() => { b = wasm(page, screen) })
    if (x0 || y0) { if (x0 !== y0) say(`node ${x0}, engine ${y0}`); continue }
    for (let s = 0; s <= steps; s++) {
      const x = attempt(() => a.draw()), y = attempt(() => b.draw())
      if (x || y) { if (!(x && y)) say(`node ${x}, engine ${y}`); break }
      const t = JSON.parse(a.plain()), d = first(clean(typed(page0(t))), clean(typed({ ...b.tree(), k: undefined }))); if (d) { say(d); break }
      const on = []; each(t.kids, n => { for (const k in n.on ?? {}) on.push([k, n]) })
      const roll = dice(10); let go
      if (roll === 0 || !on.length) { const ms = [50, 1000, 61000][dice(3)]; did.push(`waiting ${ms}`); go = e => (e.pass ?? ((n) => e.call('pass', n)))(ms) }
      else if (roll === 1) { const k = ['left', 'right', 'up', 'down', 'space', 'enter', 'escape', 'a'][dice(8)]; did.push(`key ${k}`); go = e => e.key ? e.key(k) : e.call('key', k) }
      else { const [k, n] = on[dice(on.length)], arg = k === 'press' ? { x: 3, y: 4, w: 20, h: 10 } : k === 'hover' ? { x: 5, y: 5, in: true } : k === 'drag' ? { x: 9, y: 9, dx: 4, dy: 0, w: 100, h: 50, phase: ['start', 'move', 'end'][dice(3)] } : k === 'size' ? { w: 100, h: 50 } : n.type === 'number' ? '7' : n.type === 'date' ? '2026-03-1' + dice(9) : 'Ana ' + dice(9); did.push(`${k} ${n.label ?? n.k}`); go = e => e.fireAt ? e.fireAt(n.k, k, arg) : e.call('fireAt', n.k, k, arg) }
      const p = attempt(() => go(a)), q = attempt(() => go(b)); if (!p !== !q) { say(`node ${p}, engine ${q}`); break } if (p) break
    }
    if (!x0) { const p = JSON.stringify(a.acts.map(clean)), q = JSON.stringify((b.call('take') ?? []).map(clean)); if (near(p) !== near(q)) say(`asked for other things\n    node   ${p.slice(-200)}\n    engine ${q.slice(-200)}`) }
  }
}
if (part) { process.send?.(bad); process.disconnect?.() } else console.log(`${pages.length} pages, ${bad} differences`)
