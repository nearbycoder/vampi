#!/usr/bin/env node
// What the front page may cost, and what it does cost: a phone on a slow line with a slow processor, as Lighthouse has them.
//   node site/budget.mjs dist/site [--loose]    `--loose` reports the times and fails only on weight and shifts: for a machine that is busy
import { chromium } from '../lab/node_modules/playwright-core/index.mjs'
import { serve } from './serve.mjs'

const loose = process.argv.includes('--loose'), s = await serve(process.argv[2] ?? 'dist/site'), b = await chromium.launch({ channel: 'chrome' }), wrong = [], median = l => l.sort((a, b) => a - b)[l.length >> 1]
const LIMIT = { kB: 150, paint: 1500, shift: 0.02, press: 50 }, may = (what, is, most, timed) => { const over = is > most; console.log(`${over ? 'over' : 'ok  '} ${what}: ${is} (at most ${most})`); if (over && !(timed && loose)) wrong.push(what) }
const WATCH = () => { self.seen = { shift: 0, paint: 0, press: [] }; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) seen.shift += e.value }).observe({ type: 'layout-shift', buffered: true }); new PerformanceObserver(l => { seen.paint = l.getEntries().at(-1).startTime }).observe({ type: 'largest-contentful-paint', buffered: true }); new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.name === 'click') seen.press.push([Math.round(e.processingEnd - e.startTime), e.duration]) }).observe({ type: 'event', durationThreshold: 16 }) }

async function visit(path, { w, h, slow }) {
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700, deviceScaleFactor: w < 700 ? 1.75 : 1 }), p = await c.newPage(), dev = await c.newCDPSession(p); let bytes = 0; const files = new Map(), names = new Map()
  await dev.send('Network.enable'); dev.on('Network.responseReceived', e => names.set(e.requestId, e.response.url)); dev.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; files.set(names.get(e.requestId)?.replace(s.url, '/'), Math.round(e.encodedDataLength / 100) / 10) })
  if (slow) { await dev.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1638.4 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 }); await dev.send('Emulation.setCPUThrottlingRate', { rate: 4 }) }
  await p.addInitScript(WATCH); await p.goto(s.url + path, { waitUntil: 'load' }); await p.waitForTimeout(700); await p.waitForFunction(() => seen.paint > 0, null, { timeout: 8000 })
  return { p, c, bytes, files, seen: await p.evaluate(() => seen) }
}
for (const [name, w, h] of [['on a phone', 390, 844], ['on a computer', 1440, 900]]) {
  const v = await visit('', { w, h }); may(`the front page ${name}, kB before anybody does anything`, Math.round(v.bytes / 100) / 10, LIMIT.kB); console.log(`     ${[...v.files].map(([k, n]) => `${k.split('?')[0]} ${n}`).join(', ')}`); await v.c.close()
}
for (const path of ['', '?design=terminal', 'apps/', 'apps/orrery-today/', 'designs/blueprint/']) {
  const l = []; let shift = 0; for (let i = 0; i < 3; i++) { const v = await visit(path, { w: 390, h: 844, slow: true }); l.push(v.seen.paint); shift = Math.max(shift, v.seen.shift); await v.c.close() }
  may(`/${path} largest paint, slow line and phone, ms`, Math.round(median(l)), LIMIT.paint, true); may(`/${path} layout shift`, Math.round(shift * 1e4) / 1e4, LIMIT.shift)
}
// From the finger to the moment the page has answered: what was pressed shows it, whatever else goes on after that.
{
  const { p, c } = await visit('', { w: 390, h: 844, slow: true }), press = async (q, wait = 1500) => { await p.locator(q).first().click(); await p.waitForTimeout(wait) }
  for (const id of ['broadsheet', 'terminal', 'blueprint', 'bauhaus']) await press(`[data-design-is=${id}]`, 2500)
  await press('.scenes [data-scene=board]'); const { press: l, shift } = await p.evaluate(() => seen)
  may('a press on another design, processor 4 times slower, ms until it is dealt with (worst)', Math.max(0, ...l.map(x => x[0])), LIMIT.press, true); console.log(`     until the next frame: ${l.map(x => x[1]).join(', ')} ms`); may('layout shift while designs change', Math.round(shift * 1e4) / 1e4, LIMIT.shift); await c.close()
}
await b.close(); s.close()
if (wrong.length) { console.error(`Over the budget: ${wrong.join('; ')}`); process.exit(1) }
process.exit(0)
