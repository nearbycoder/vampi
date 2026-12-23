#!/usr/bin/env node
// How fast the web client is, with the real server, 300 pages, 50,000 records in one list and an agent that writes meanwhile. About a minute.
// The budgets are those of docs/REWRITE.md. Build first: scripts/build-web.sh, blood build vampi.main --release -o dist/bin/vampi
//   node lab/web-speed.mjs [--pages 300] [--records 50000] [--json FILE] [--profile FILE.cpuprofile] [--only click,open]
import fs from 'node:fs'
import os from 'node:os'
import { serve } from './server.mjs'
import { browser, Hands, sleep } from './hands.mjs'

const option = (name, or) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : or }
const at = (l, p) => l.length ? [...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * p))] : NaN, r1 = n => Math.round(n * 10) / 10
const only = option('only')?.split(','), wants = n => !only || only.includes(n)
const out = [], put = (what, value, budget, more = '') => { out.push({ what, value: r1(value), budget, more }); console.log(`${budget === undefined ? '     ' : value <= budget ? 'ok   ' : 'OVER '} ${what.padEnd(58)} ${String(r1(value)).padStart(8)}${budget === undefined ? '' : `  of ${budget}`}   ${more}`) }

const s = await serve({ pages: +option('pages', 300), records: +option('records', 50000) }), b = await browser(), from = Date.now()
// Every frame: when it began, how long it took here, how much of that was the core, and the press it answers.
const WATCH = () => {
  const v = self.view, core = v.core, f0 = v.frame, c0 = core.frame
  self.log = []; self.press = 0
  addEventListener('pointerup', e => { self.press = e.timeStamp }, { capture: true })
  core.frame = function (...a) { const t = performance.now(), r = c0.apply(this, a); self.inCore += performance.now() - t; return r }
  const p0 = v.painter.paint; v.painter.paint = function (...a) { const t = performance.now(); p0.apply(this, a); self.inPaint = performance.now() - t }
  v.frame = function (...a) { const t = performance.now(), press = self.press, tree = this.tree; self.inCore = self.inPaint = 0; f0.apply(this, a); const e = performance.now(); self.log.push([t, e - t, self.inCore, press ? e - press : 0, this.tree - tree, self.inPaint, core.n]); self.press = 0 }
  self.gaps = []; let last = 0; const beat = t => { if (last) self.gaps.push(t - last); last = t; requestAnimationFrame(beat) }; requestAnimationFrame(beat)
}
const profile = option('profile'), client = profile && { on: null }
// The slowest frames: all of it, in the core, painting, new trees, words of the picture.
const worst = l => process.argv.includes('--worst') && console.log([...l].sort((a, b) => b[1] - a[1]).slice(0, 10).map(l => `        ${r1(l[1])} core ${r1(l[2])} paint ${r1(l[5])} trees ${l[4]} words ${l[6]}`).join('\n'))
const clear = p => p.evaluate(() => { self.log = []; self.gaps = [] }), logs = p => p.evaluate(() => ({ log: self.log, gaps: self.gaps }))
try {
  const context = await b.newContext({ viewport: { width: 1280, height: 800 } }), p = await context.newPage(), h = new Hands(p)
  await h.open(`${s.url}/#pair=${s.code}`); await h.says('What do you want to make')
  await p.evaluate(WATCH)
  if (profile) { client.on = await context.newCDPSession(p); await client.on.send('Profiler.enable'); await client.on.send('Profiler.setSamplingInterval', { interval: 200 }); await client.on.send('Profiler.start') }
  if (wants('load')) {
    const loads = []
    for (let i = 0; i < 4; i++) { const q = await context.newPage(); await q.goto(s.url); loads.push(await q.evaluate(async () => { const v = await self.vampi; for (;;) { const t = v.core.told(); if (t.path === 'screens/home' && !t.waits && v.frames) return performance.now(); await new Promise(requestAnimationFrame) } })); await q.close() }
    put('First picture after loading again, ms', at(loads, .5), undefined, `each ${loads.map(r1).join(', ')}`)
    const f = await b.newContext({ viewport: { width: 1280, height: 800 } }), q = await f.newPage(); await s.stop(); await s.start('--pair')
    await q.goto(`${s.url}/#pair=${s.code}`); put('First load of all, paired and with its page, ms', await q.evaluate(async () => { const v = await self.vampi; for (;;) { const t = v.core.told(); if (t.path === 'screens/home' && !t.waits) return performance.now(); await new Promise(requestAnimationFrame) } })); await f.close()
    await h.until(async () => (await h.told()).link === 'online', 'the line')
  }
  const chat = async words => { await h.press('New chat'); await h.write('Message', words); await p.keyboard.press('Enter') }
  {
    const source = `export const page = { title: 'Hundred', icon: 'list', about: 'A hundred rows' }\nexport default function P() { const [n, setN] = useState(0); return <Col pad={20} gap={4}><Button onPress={() => setN(n + 1)}>Next</Button>{Array.from({ length: 24 }, (_, i) => <Row key={i} gap={8}><Text>{'Row ' + (i + n)}</Text><Text color="muted">{'value ' + i * n}</Text><Row w={20 + (i + n) % 60} h={8} bg="accent" /></Row>)}</Col> }`
    await chat(`RUN:call write ${JSON.stringify({ path: 'pages/hundred', source })}ENDRUN`); await h.says('Saved and live')
    await h.go('/hundred'); await h.says('Row 23'); await sleep(300); await clear(p)
  }
  if (wants('page')) {
    for (let i = 0; i < 30; i++) { await h.press('Next'); await sleep(40) }
    const { log } = await logs(p), l = log.filter(l => l[3])
    put('Redraw of 100 nodes, all of them new words: in the core, ms', at(l.map(l => l[2]), .5), 4, `95th percentile ${r1(at(l.map(l => l[2]), .95))}, with painting ${r1(at(l.map(l => l[1]), .5))}, nodes ${(await h.told()).nodes}`)
  }
  if (wants('click')) {
    // With `--worst` each press by its name: until it was painted, and of that the core and painting.
    const each = [], round = async () => { for (const n of ['Home', 'Open Hundred', 'Search', 'New chat', 'Settings', 'Styles']) { await p.evaluate(() => { self.at = self.log.length }); await h.press(n); await sleep(120); if (process.argv.includes('--worst')) each.push(await p.evaluate(n => { const l = self.log.slice(self.at).find(l => l[3]); return l && `${n} ${l[3].toFixed(1)} core ${l[2].toFixed(1)} paint ${l[5].toFixed(1)}` }, n)); if (n === 'Search') { await p.keyboard.press('Escape'); await sleep(60) } } }
    await round(); await clear(p); for (let i = 0; i < 4; i++) await round()
    let l = (await logs(p)).log.filter(l => l[3])
    put('Click to paint, 95th percentile, ms', at(l.map(l => l[3]), .95), 16, `half ${r1(at(l.map(l => l[3]), .5))}, of that work ${r1(at(l.map(l => l[1]), .5))}, 95th ${r1(at(l.map(l => l[1]), .95))}, presses ${l.length}`)
    if (each.length) console.log('        ' + each.splice(0).slice(6).join('; '))
    await chat('RUN:slow'); await sleep(300); await clear(p); for (let i = 0; i < 4; i++) await round()
    if (each.length) console.log('        ' + each.splice(0).join('; '))
    l = (await logs(p)).log.filter(l => l[3])
    put('The same while an agent writes in another chat', at(l.map(l => l[3]), .95), 16, `half ${r1(at(l.map(l => l[3]), .5))}, of that work ${r1(at(l.map(l => l[1]), .5))}, 95th ${r1(at(l.map(l => l[1]), .95))}, presses ${l.length}`)
  }
  if (wants('open')) {
    const apps = Array.from({ length: 6 }, (_, i) => s.pages[Math.floor((i + .5) * s.pages.length / 6)])
    const open = () => p.evaluate(async apps => { const out = []; for (const a of apps) { const t = performance.now(); location.hash = `/${a}`; for (;;) { await new Promise(requestAnimationFrame); const o = self.view.core.told(); if (o.path === `pages/${a}` && !o.waits) break; if (performance.now() - t > 3000) throw Error(`${a} did not open`) } out.push(performance.now() - t); await new Promise(d => setTimeout(d, 150)) } return out }, apps)
    const cold = await open(), warm = await open(), warm2 = await open()
    put('Open an app that was open before, 95th percentile, ms', at([...warm, ...warm2], .95), 50, `half ${r1(at([...warm, ...warm2], .5))}; the first time half ${r1(at(cold, .5))}, longest ${r1(Math.max(...cold))}`)
  }
  if (wants('scroll')) {
    { const source = `export const page = { title: 'Notes', icon: 'list', about: 'All of them' }\nexport default function P() { const l = useRecords('notes', { sort: '-at' }); return <Col w="fill" h="fill" pad={20} gap={12}><Text>{l.length + ' notes'}</Text><List w="fill" grow items={l.length} itemH={64} item={i => <Row h={64} w="fill" gap={12} border="line" borders="b"><Icon name="file" size={16} color="muted" /><Col grow gap={2}><Text weight={600} lines={1}>{l[i] ? l[i].text : ''}</Text><Text size="sm" color="muted" lines={1}>{l[i] ? l[i].tag : ''}</Text></Col></Row>} /></Col> }`; await chat(`RUN:call write ${JSON.stringify({ path: 'pages/notes', source })}ENDRUN`); await h.says('Saved and live') }
    await h.go('/notes'); await h.says('50000 notes'); await sleep(800); await p.mouse.move(800, 500); await clear(p)
    const roll = (n, by) => p.evaluate(async ([n, by]) => { const el = document.getElementById('screen'); for (let i = 0; i < n; i++) { el.dispatchEvent(new WheelEvent('wheel', { deltaY: by, clientX: 800, clientY: 500, bubbles: true, cancelable: true })); await new Promise(requestAnimationFrame) } }, [n, by])
    for (const [what, by] of [['Scroll 50,000 records, 6,000 points a second', 100], ['Thrown through them, 150,000 points a second', 2500]]) {
      await clear(p); await roll(150, by)
      const { log, gaps } = await logs(p), l = log.map(l => l[1])
      put(`${what}: a frame, 95th, ms`, at(l, .95), 16, `half ${r1(at(l, .5))}, longest ${r1(Math.max(...l))}, in the core half ${r1(at(log.map(l => l[2]), .5))} 95th ${r1(at(log.map(l => l[2]), .95))}; late ${r1(gaps.filter(g => g > 25).length / gaps.length * 100)}% of ${gaps.length} frames`); worst(log)
    }
  }
  if (wants('stream')) {
    await chat('RUN:long'); await clear(p); await h.until(async () => (await h.words()).includes('Part 18') || (await h.told()).link === 'gone', 'a long answer', 12000).catch(() => {}); await sleep(300)
    const { log, gaps } = await logs(p), l = log.map(l => l[1])
    put('20 kB of an answer: longest frame, ms', Math.max(...l), 16, `half ${r1(at(l, .5))}, 95th ${r1(at(l, .95))}, in the core longest ${r1(Math.max(...log.map(l => l[2])))}, frames ${l.length}, late ${gaps.filter(g => g > 25).length}`); worst(log)
  }
  if (profile) fs.writeFileSync(profile, JSON.stringify((await client.on.send('Profiler.stop')).profile))
  if (h.wrong.length) console.log(h.wrong.slice(0, 5).join('\n'))
} catch (e) { console.log(e.stack.slice(0, 2500)); process.exitCode = 1 } finally { await b.close(); await s.end() }
// The same bit of work each time: how fast this machine is while others use it too.
const pace = () => { const t = performance.now(); let x = 1; for (let i = 0; i < 2e7; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5 } return x && performance.now() - t }
const paces = Array.from({ length: 9 }, pace)
const sizes = ['core.wasm', 'core.wasm.gz'].map(f => `${f} ${(fs.statSync(`dist/web/${f}`).size / 1e6).toFixed(2)} MB`).join(', ')
console.log(`${sizes}. ${((Date.now() - from) / 1000).toFixed(0)} s, with a load of ${os.loadavg()[0].toFixed(0)} on ${os.cpus().length} processors; a fixed piece of work took ${r1(at(paces, .5))} ms, at best ${r1(Math.min(...paces))}`)
if (option('json')) fs.writeFileSync(option('json'), JSON.stringify(out, null, 1))
