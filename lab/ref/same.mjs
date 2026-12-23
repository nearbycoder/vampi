// Draws pages in both engines, stage.js on Node (which draws everything each time) and in psychoscript as the clients
// have it (which draws what changed), brings both through the same presses, and says where they differ.
//   sh packages/stage_lab/build.sh                   the engine, as WebAssembly
//   node lab/ref/same.mjs                            every page, on both screens
//   node lab/ref/same.mjs board --steps 60           pages with that word in their path
//   node lab/ref/same.mjs --seed 2 --jobs 8          other presses, in more processes
// A page that breaks the comparison itself counts as a difference and is named; the others are still compared.
import { fork } from 'node:child_process'; import { files } from './files.mjs'; import { open, kitsOf, known, maths, watch } from './runtime.mjs'; import { load, Lab } from '../../packages/stage_lab/lab.mjs'
process.env.TZ = 'UTC'
const args = process.argv.slice(2), opt = k => { const i = args.indexOf('--' + k); return i < 0 ? null : args.splice(i, 2)[1] }
const steps = +(opt('steps') ?? 24), seed = +(opt('seed') ?? 1), last = +(opt('last') ?? 6), part = opt('part'), jobs = +(opt('jobs') ?? 4), word = args[0] ?? '', NOW = Date.UTC(2026, 11, 23, 9, 41)
const F = files(), pages = [...F.keys()].filter(p => p.includes(word) && !/^(kit|styles)\//.test(p) && /export default/.test(F.get(p)))
if (!part && pages.length > jobs) {
  // Each process asks for the next page when it is done with one. When one dies, another goes on after the page it had.
  let next = 0, bad = 0, done = 0
  const work = () => new Promise(end => {
    let at = null; const p = fork(import.meta.filename, ['--steps', steps, '--seed', seed, '--last', last, '--part', '1'])
    p.on('message', n => { if (at !== null) { bad += n; done++ } at = next < pages.length ? pages[next++] : null; at === null ? p.disconnect() : p.send(at) })
    p.on('exit', (c, sig) => { if (at !== null || c) { bad++; if (at !== null) done++; console.log(`${at ?? 'no page'}: the comparison stopped (${sig ?? c})`) } end(at === null || next >= pages.length ? null : work()) })
  })
  await Promise.all(Array.from({ length: jobs }, work))
  console.log(`${done} of ${pages.length} pages compared, ${bad} differences`); process.exit(bad || done !== pages.length ? 1 : 0)
}
await load()
// The language leaves the last digit of a sine or a power open, and it differs from one build of Node to the next. So
// Node counts with the engine's functions here, `**` included, and every number has to be the same.
{ const lent = new Lab().e.lab_math; for (const [i, n] of 'sin cos tan asin acos atan exp log log1p expm1 log2 log10 sinh cosh tanh asinh acosh atanh cbrt atan2 pow'.split(' ').entries()) maths[n] = (x, y) => lent(i, x, y); known['exponent-operator'] = false }
const each = (l, f) => { for (const n of l ?? []) { f(n); each(n.kids, f); each(n.runs, f) } }
// `on` holds what a node listens to, in a tree. What a page asks for may have a field of that name.
const clean = (v, tree = true) => { if (Array.isArray(v)) return v.map(x => clean(x, tree)); if (!v || typeof v !== 'object') return v; const o = {}; for (const k of Object.keys(v).sort()) o[k] = tree && k === 'on' ? Object.keys(v.on).sort().join(' ') : clean(v[k], tree); return o }
// The clients get typed nodes: a colour is a number there, and what a shadow or a blend leaves out is filled in.
const typed = v => { if (typeof v === 'string') return /^#([0-9a-f]{6}|[0-9a-f]{8})$/i.test(v) ? (v + 'ff').slice(0, 9).toLowerCase() : v; if (Array.isArray(v)) return v.map(x => x === null ? 0 : typed(x)); if (!v || typeof v !== 'object') return v; const o = {}; for (const [k, x] of Object.entries(v)) if (x !== null && x !== undefined && !(k === 'kids' && !x.length) && !(k === 'text' && x === '') && !(v.t === 'run' && v.k === '' && (k === 't' || k === 'k'))) o[k] = k === 'shadow' && typeof x === 'object' ? { spread: 0, ...typed(x) } : x.from && x.to ? { angle: 180, ...typed(x) } : typed(x); return o }
const page0 = t => ({ t: 'page', ...t.style, text: undefined, color: t.style.text, kids: t.kids })
// What `Math.random` gives in the engine, for Node.
const M64 = (1n << 64n) - 1n
const numbers = () => { let x = 1n; return () => { x ^= x << 13n & M64; x ^= x >> 7n; x ^= x << 17n & M64; return Number(x >> 11n) / 2 ** 53 } }
// esbuild renames a part that is called as something it knows.
const near = (a, b) => a === b || a.replace(NAME, '$1') === b.replace(NAME, '$1'), NAME = /(:[A-Z]\w*?)\d+(?=\/|$)/g
const apart = (x = 'nothing', y = 'nothing') => { let i = 0; while (x[i] === y[i] && i < x.length) i++; i = i > 80 ? i - 60 : 0; return `\n    node   ${x.slice(i, i + 180)}\n    engine ${y.slice(i, i + 180)}` }
const first = (a, b, at = '') => { if (a === b || typeof a === 'string' && typeof b === 'string' && near(a, b)) return; if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const d = first(a[k], b[k], a.k && k !== 'k' && k !== 'kids' ? `${a.k} ${k}` : at + '.' + k); if (d) return d } return } return at + apart(JSON.stringify(a), JSON.stringify(b)) }
let world = null, used = 0, bad = 0, time = NOW; watch.now = () => time
const wasm = (page, screen) => {
  if (!world || ++used > 12) { world = new Lab(); used = 0; world.had = new Set() }
  const want = [page, 'screens/shell', 'styles/night', ...[...F.keys()].filter(p => p.startsWith('kit/'))]; while (want.length) { const p = want.pop(); if (world.had.has(p) || !F.has(p)) continue; world.had.add(p); world.do(0, p, F.get(p)); for (const m of F.get(p).matchAll(/['"`]([\w./-]+)['"`]/g)) want.push(m[1], `apps/${m[1]}`) }
  world.do(1, JSON.stringify({ kits: kitsOf(F), page, size: screen, now: NOW, previews: 1e9 }))
  const put = l => { const come = l.filter(p => F.has(p) && !world.had.has(p)); for (const p of come) { world.had.add(p); world.do(0, p, F.get(p)) } return come.length }
  return { call: (n, ...a) => { const s = world.do(5, n, JSON.stringify(a)); return s ? JSON.parse(s) : undefined }, draw() { while (true) { let bad; try { world.do(3) } catch (e) { if (e instanceof WebAssembly.RuntimeError) throw e; bad = e } if (put(this.call('wanted'))) this.call('arrived'); else if (bad) throw bad; else return } }, tree() { return JSON.parse(world.do(7)) }, rest() { world.do(11) }, at(ms) { world.do(12, ms) } }
}
// An engine that broke is no use to the pages after it.
const attempt = f => { try { f() } catch (e) { if (e instanceof WebAssembly.RuntimeError) { world = null; return `the engine itself broke: ${e.message}` } return e.message.replace(/^[^ ]*:\d+: /, '').replace(/^\w*Error: /, '') } }
const compare = page => {
  for (const screen of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    let said = false; time = NOW; const did = [], say = what => { said = true; bad++; console.log(`${page} ${screen.width}: ${what}\n    after ${did.slice(-last).join(', ') || 'opening'}`) }
    let a, b, roll = 7 * seed; const dice = n => (roll = roll * 48271 % 2147483647) % n
    const x0 = attempt(() => { a = open({ files: new Map(F), page, screen, now: NOW, random: numbers() }) }), y0 = attempt(() => { b = wasm(page, screen) })
    if (x0 || y0) { say(`node ${x0}, engine ${y0}`); continue }
    for (let s = 0; s <= steps; s++) {
      const x = attempt(() => a.draw()), y = attempt(() => b.draw())
      if (x || y) { if (!(x && y)) say(`node ${x}, engine ${y}`); else if (!s) say(`opens in neither: ${x}`); break }
      const t = JSON.parse(a.plain()), u = b.tree(), d = first(clean(typed(page0(t))), clean(typed({ ...u, k: undefined }))); if (d) { say(d); break }
      const on = [], keys = []; each(t.kids, n => { for (const k in n.on ?? {}) on.push([k, n]) }); each(u.kids, n => { for (const k in n.on ?? {}) keys.push(n.k) })
      const roll = dice(10); let go
      if (roll === 0 || !on.length) { const ms = [50, 1000, 61000][dice(3)]; did.push(`waiting ${ms}`); const from = time; go = e => { if (e.pass) e.pass(ms); else while (e.call('pass', ms, 4)) e.rest(); time = from + ms; e.at?.(time) } }
      else if (roll === 1) { const k = ['left', 'right', 'up', 'down', 'space', 'enter', 'escape', 'a'][dice(8)]; did.push(`key ${k}`); go = e => { for (const what of ['key', 'released']) e.key ? e[what](k) : e.call(what, k) } }
      else { const i = dice(on.length), [k, n] = on[i], arg = k === 'press' ? { x: 3, y: 4, w: 20, h: 10 } : k === 'hover' ? { x: 5, y: 5, in: true } : k === 'drag' ? { x: 9, y: 9, dx: 4, dy: 0, w: 100, h: 50, phase: ['start', 'move', 'end'][dice(3)] } : k === 'wheel' ? { dx: 0, dy: 40, zoom: [1, 1.2, 0.8][dice(3)], x: 9, y: 9, w: 100, h: 50 } : k === 'size' ? { w: 100, h: 50 } : n.type === 'number' ? '7' : n.type === 'date' ? '2026-03-1' + dice(9) : 'Ana ' + dice(9); did.push(`${k} ${n.label ?? n.k}`); go = e => e.fireAt ? e.fireAt(n.k, k, arg) : e.call('fireAt', keys[i], k, arg) }
      const p = attempt(() => go(a)), q = attempt(() => go(b)); if (!p !== !q) { say(`node ${p}, engine ${q}`); break } if (p) break; b.rest()
    }
    if (!said) { const p = JSON.stringify(clean(a.acts, false)), q = JSON.stringify(clean(b.call('take') ?? [], false)); if (!near(p, q)) say(`asked for other things${apart(p, q)}`) }
  }
}
// What breaks here is a fault of this file, or an answer it did not expect: it counts, and the next page has a new engine.
const tried = page => { const had = bad; try { compare(page) } catch (e) { bad++; world = null; console.log(`${page}: the comparison broke\n    ${e.stack.split('\n').slice(0, 4).join('\n    ')}`) } return bad - had }
if (part) { process.on('message', page => process.send(tried(page))); process.send(0) }
else { for (const page of pages) tried(page); console.log(`${pages.length} of ${pages.length} pages compared, ${bad} differences`); process.exitCode = bad ? 1 : 0 }
