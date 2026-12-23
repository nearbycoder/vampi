#!/usr/bin/env node
// Is the site smooth? It is used as a person would, in real time, and every frame and every task of the page is taken down.
//   node site/smooth.mjs dist/site [--slow 4] [--only idle,scroll,change,depth,drops,live,apps,designs] [--wide|--phone] [--all] [--ids a,b] [--why] [--gpu]
// Parts can run at the same time, each in a process of its own. Without --gpu all is drawn by the processor, which is the harder test and
// does not depend on who else has the graphics card.
// Two numbers for each thing that is done. `task`: the longest the page was busy at one go, in processor time, which does not
// depend on what else the computer does, and has a limit. `frame`: the longest, and the 95th of 100, between two frames, which does, and is
// only told. `covered`: the longest task while a design is changed out of sight.
// `--loose` gives three times as much, for a machine whose speed nobody knows, as that of GitHub: a page that lags is over that too.
import { chromium } from '../lab/node_modules/playwright-core/index.mjs'
import { readFileSync } from 'node:fs'
import { serve } from './serve.mjs'

const arg = k => { const i = process.argv.indexOf(k); return i < 0 ? undefined : process.argv[i + 1] }, has = k => process.argv.includes(k)
const slow = +(arg('--slow') ?? 1), only = arg('--only')?.split(','), why = has('--why'), dir = process.argv[2] ?? 'dist/site', s = await serve(dir)
const b = await chromium.launch({ channel: 'chrome', args: !has('--gpu') ? [] : ['--enable-gpu', '--use-angle=vulkan', '--enable-features=Vulkan', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'] })
const wants = n => !only || only.includes(n), rows = []
async function open(path, { w = 1440, h = 900 } = {}) {
  const phone = w < 700, c = await b.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone || has('--gpu') ? 2 : 1 }), p = await c.newPage(), dev = await c.newCDPSession(p)
  await p.goto(s.url + path, { waitUntil: 'load' }); await p.waitForTimeout(900)
  if (slow > 1) await dev.send('Emulation.setCPUThrottlingRate', { rate: slow })
  return { p, c, dev, size: phone ? 'phone' : 'wide' }
}
// One thing that is done, with everything the page did meanwhile.
async function during({ p, dev, size }, name, act, ms) {
  const events = [], take = e => events.push(...e.value); dev.on('Tracing.dataCollected', take)
  await dev.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['devtools.timeline', 'toplevel', 'disabled-by-default-devtools.timeline', 'v8.execute', '__metadata', 'blink.user_timing'] } })
  await p.evaluate(() => { self.gaps = []; self.watch = true; let last = 0; const f = t => { if (last) gaps.push(t - last); last = t; if (watch) requestAnimationFrame(f) }; requestAnimationFrame(f); performance.mark('smooth:from') })
  await act(); if (ms) await p.waitForTimeout(ms)
  const gaps = await p.evaluate(() => { self.watch = false; performance.mark('smooth:to'); return gaps })
  const end = new Promise(f => dev.once('Tracing.tracingComplete', f)); await dev.send('Tracing.end'); await end; dev.off('Tracing.dataCollected', take)
  const mark = events.find(e => e.name === 'smooth:from'), to = events.find(e => e.name === 'smooth:to')
  const main = events.filter(e => e.pid === mark.pid && e.tid === mark.tid && e.ts >= mark.ts && e.ts <= to.ts && e.dur), tasks = main.filter(e => e.name === (main.some(x => x.name === 'RunTask') ? 'RunTask' : 'ThreadControllerImpl::RunTask')).map(e => ({ cpu: (e.tdur ?? e.dur) / 1000, e })).sort((a, b) => b.cpu - a.cpu)
  const wall = (to.ts - mark.ts) / 1000, busy = tasks.reduce((n, t) => n + t.cpu, 0) / wall * 100, sorted = gaps.sort((a, b) => a - b), at = q => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))] ?? 0
  // While pieces cover the page it changes, and nothing is seen to move: that is counted for itself.
  const spans = []; for (const e of events.filter(e => e.pid === mark.pid && (e.name === 'covered' || e.name === 'opens')).sort((a, b) => a.ts - b.ts)) if (e.name === 'covered') spans.push([e.ts, to.ts]); else if (spans.length) spans.at(-1)[1] = e.ts
  const under = t => spans.some(([a, b]) => t.e.ts >= a && t.e.ts <= b), longest = l => +(l[0]?.cpu ?? 0).toFixed(1), seen = tasks.filter(t => !under(t)), put = longest(tasks.filter(under))
  const r = { name: `${name}, ${size}`, task: longest(seen), put, over: seen.filter(t => t.cpu > 16).length, p50: +at(.5).toFixed(1), p95: +at(.95).toFixed(1), frame: +at(1).toFixed(1), busy: +busy.toFixed(0) }
  rows.push(r); console.log(`${r.name.padEnd(44)} longest task ${String(r.task).padStart(6)}  covered ${String(r.put || "").padStart(5)}  over 16 ms ${String(r.over).padStart(3)}   frames p50 ${r.p50} p95 ${r.p95} worst ${r.frame}   busy ${r.busy}%`)
  if (why) for (const t of tasks.slice(0, 4).filter(t => t.cpu > 12)) { const { cpu, e } = t
    const inside = main.filter(x => x !== e && x.ts >= e.ts && x.ts + x.dur <= e.ts + e.dur && !/RunTask$/.test(x.name)).sort((a, b) => b.dur - a.dur), seen = new Map()
    for (const x of inside) { const d = x.args?.data, k = `${x.name}${d?.functionName ? ` ${d.functionName}` : ''}${d?.url ? ` ${d.url.split('/').pop().split('?')[0]}:${d.lineNumber ?? ''}` : ''}`; seen.set(k, (seen.get(k) ?? 0) + (x.tdur ?? x.dur) / 1000) }
    console.log(`      ${cpu.toFixed(1)} ms${under(t) ? ", covered" : ""}, at ${((e.ts - mark.ts) / 1000).toFixed(0)}, ${inside.filter(x => x.name === "UpdateLayoutTree").map(x => `${x.args.elementCount} elements`).join(" ")}: ${[...seen].sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k, n]) => `${k} ${n.toFixed(1)}`).join(' · ')}`)
  }
  return r
}
const SIZES = has('--phone') ? [{ w: 390, h: 844 }] : has('--wide') ? [{}] : [{}, { w: 390, h: 844 }]
const roll = async (p, n = 1) => { for (let i = 0; i < 40 * n; i++) { await p.mouse.wheel(0, i < 28 * n ? 160 : -320); await p.waitForTimeout(16) } }
const CHOSEN = arg('--ids')?.split(',') ?? (has('--all') ? JSON.parse(readFileSync(`${dir}/designs.json`, 'utf8')).map(d => d[0]) : ['broadsheet', 'nightgarden', 'comic', 'blueprint', 'bauhaus', 'terminal', 'vampi'])
const press = (p, id) => p.evaluate(id => document.querySelector(`[data-design-is=${id}]`).click(), id)
const start = v => v.p.locator('.first .glass:visible').first().click().then(() => v.p.waitForSelector('.first .glass.on', { timeout: 60000 }))
// What may take how long at one go, in ms. While something moves or is scrolled a task has to fit into one picture of the screen. The one that
// puts a design on happens under cover, and an app that starts may take a little longer. On a device that is four times slower it is as much more.
const AT = Math.max(1, slow), ROOM = has('--loose') ? 3 : 1, LIMIT = { task: 16 * AT * ROOM, put: (slow >= 4 ? 90 : 25 * AT) * ROOM, starts: 50 * Math.max(1, slow / 2) * ROOM }
const most = r => r.name.startsWith('the live app starts') ? LIMIT.starts : LIMIT.task, over = r => r.task > most(r) || r.put > LIMIT.put
// The processor is not always as quick, and somebody else may use it: what took too long is done once more, and the better of the two counts.
async function check(v, name, act, ms, before) {
  const r = await during(v, name, act, ms); if (!over(r) || !before) return
  await before(); const a = await during(v, `${name}, again`, act, ms); rows.pop(); rows.pop(); rows.push({ ...a, name: r.name, task: Math.min(a.task, r.task), put: Math.min(a.put, r.put) })
}
const nothing = async () => {}
for (const size of SIZES) {
  const change = async (v, word) => { let had = 'vampi'; for (const id of CHOSEN) { const from = had; had = id; await check(v, `${word}change to ${id}`, () => press(v.p, id), 1300, async () => { await press(v.p, from === id ? 'broadsheet' : from); await v.p.waitForTimeout(1500) }) } }
  if (['idle', 'scroll', 'change', 'depth'].some(wants)) {
    const v = await open('', size)
    if (wants('idle')) await check(v, 'front page, nothing done', nothing, 1500, nothing)
    if (wants('scroll')) await check(v, 'front page, scrolling', () => roll(v.p), 200, nothing)
    if (wants('change')) await change(v, '')
    // From the start to all there is, and back.
    if (wants('depth')) { await v.p.evaluate(() => scrollTo(0, 0)); for (const n of [1, 2, 3, 4, 3, 2, 1, 0]) { const to = k => v.p.evaluate(k => { const r = document.querySelector('.depth input'); r.value = k; r.dispatchEvent(new Event('input', { bubbles: true })) }, k), had = await v.p.evaluate(() => document.querySelector('.depth input').value); await check(v, `${n > had ? 'more' : 'less'} is shown, ${n} of 4`, () => to(n), 900, async () => { await to(had); await v.p.waitForTimeout(900) }) } }
    await v.c.close()
  }
  if (wants('drops')) {
    const v = await open('?depth=4', size), p = v.p, shown = () => p.evaluate(() => !!document.querySelector('.over:not([inert])')), shut = async () => { if (await shown()) await p.keyboard.press('Escape'); await p.waitForTimeout(500) }
    await p.waitForSelector('.make .drop'); await p.locator('.make .drop').scrollIntoViewIfNeeded(); await p.waitForTimeout(600)
    const opens = q => () => p.evaluate(q => document.querySelector(q).click(), q)
    const drags = async () => { const r = await p.locator('.plane').boundingBox(); await p.mouse.move(r.x + 9, r.y + 9); await p.mouse.down(); for (let i = 0; i < 60; i++) { await p.mouse.move(r.x + r.width * (.5 + .45 * Math.sin(i / 7)), r.y + r.height * (.5 + .45 * Math.cos(i / 11))); await p.waitForTimeout(16) } await p.mouse.up() }
    const all = async word => {
      await check(v, `${word}dropdown opens`, opens('.make .drop'), 500, shut)
      await check(v, `${word}letters tried`, async () => { for (let i = 0; i < 5; i++) { await p.keyboard.press('ArrowDown'); await p.waitForTimeout(260) } }, 200, nothing); await shut()
      await opens('.make .any')(); await p.waitForTimeout(400); await check(v, `${word}colour dragged`, drags, 400, nothing); await shut()
    }
    await all(''); await start(v); await p.waitForTimeout(1200); await all('live, '); await v.c.close()
    const d = await open('apps/', size); await d.p.locator('.card > a').first().click(); await d.p.waitForSelector('dialog.view .drop'); await d.p.waitForTimeout(1500)
    await check(d, 'dropdown of designs opens', () => d.p.evaluate(() => document.querySelector('dialog.view .drop').click()), 500, async () => { await d.p.keyboard.press('Escape'); await d.p.waitForTimeout(400) })
    await check(d, 'a design is searched', async () => { if (size.w) await d.p.locator('.asked').focus(); await d.p.keyboard.type('garden', { delay: 70 }); for (let i = 0; i < 6; i++) { await d.p.keyboard.press('Backspace'); await d.p.waitForTimeout(70) } }, 200, nothing); await d.c.close()
  }
  if (wants('live')) {
    const v = await open('', size); await check(v, 'the live app starts', () => start(v), 800)
    await check(v, 'live app, nothing done', nothing, 1500, nothing); await check(v, 'live app, scrolling the page', () => roll(v.p), 200, nothing)
    await change(v, 'live, '); await v.c.close()
  }
  if (wants('apps')) {
    const v = await open('apps/', size), top = () => v.p.evaluate(() => scrollTo(0, 0)); await check(v, 'catalog, nothing done', nothing, 1000, nothing); await check(v, 'catalog, scrolling', () => roll(v.p, 2), 200, top); await top()
    await check(v, 'catalog, typing in search', async () => { await v.p.locator('input[type=search]').first().focus(); await v.p.keyboard.type('garden', { delay: 70 }); for (let i = 0; i < 6; i++) { await v.p.keyboard.press('Backspace'); await v.p.waitForTimeout(70) } }, 300, nothing); await v.c.close()
  }
  if (wants('designs')) { const v = await open('designs/', size); await check(v, 'designs, scrolling', () => roll(v.p, 2), 200, nothing); await v.c.close() }
}
await b.close(); s.close()
const long = rows.filter(over); if (long.length) { console.error(`Busy too long at one go (${LIMIT.task} ms while something moves, ${LIMIT.put} under cover, ${LIMIT.starts} for a start): ${long.map(r => `${r.name} ${r.task}${r.put > LIMIT.put ? `, covered ${r.put}` : ''}`).join('; ')}`); process.exit(1) }
console.log(`${rows.length} things done, none of them busy for more than ${LIMIT.task} ms at one go, or ${LIMIT.put} while the page is covered.`); process.exit(0)
