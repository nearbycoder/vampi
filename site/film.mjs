// Films the change from one design to another: node site/film.mjs dist/site wide|phone lacquer,broadsheet,terminal out.mp4
// The clock of the movement is stepped by hand, 60 pictures for each of its seconds, so a busy machine makes no film stutter. How
// fast it runs in truth is what site/speed.mjs measures.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import { chromium } from '../lab/node_modules/playwright-core/index.mjs'
import { serve } from './serve.mjs'
const [root, shape, ids, out] = process.argv.slice(2), list = ids.split(','), phone = shape === 'phone', s = await serve(root), dir = fs.mkdtempSync(`${os.tmpdir()}/vampi-film-`)
const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: phone, hasTouch: phone }), dev = await p.context().newCDPSession(p)
let n = 0; const take = async (times = 1) => { const { data } = await dev.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 }); for (let i = 0; i < times; i++) fs.writeFileSync(`${dir}/${String(n++).padStart(5, '0')}.jpg`, Buffer.from(data, 'base64')) }
await p.goto(`${s.url}?design=${list[0]}`, { waitUntil: 'networkidle' })
await p.evaluate(() => { const old = document.startViewTransition; document.startViewTransition = function (f) { return self.change = old.call(document, f) }; self.moves = () => document.getAnimations().filter(a => a.effect.getTiming().iterations !== Infinity) })
for (const id of list.slice(1)) {
  await p.evaluate(async id => { self.change = null; const t = document.querySelector(`[data-design-is=${id}]`); t.scrollIntoView({ block: 'nearest', inline: 'center' }); t.dispatchEvent(new PointerEvent('pointerover', { bubbles: true })); await new Promise(f => setTimeout(f, 900)) }, id)
  await take(36)
  await p.evaluate(id => document.querySelector(`[data-design-is=${id}]`).click(), id); await p.waitForFunction(() => self.change)
  const ms = await p.evaluate(async () => { await change.ready; await 0; const l = moves(); l.forEach(a => a.pause()); return Math.max(...l.map(a => a.effect.getComputedTiming().endTime)) })
  for (let t = 0; t <= ms; t += 1000 / 60) { await p.evaluate(t => moves().forEach(a => { a.currentTime = t }), t); await take() }
  await p.evaluate(async () => { moves().forEach(a => a.finish()); await change.finished; await new Promise(f => setTimeout(f, 300)) })
}
await take(40); await b.close(); s.close()
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '60', '-i', `${dir}/%05d.jpg`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out])
fs.rmSync(dir, { recursive: true }); console.log(`${out}: ${n} pictures, ${(fs.statSync(out).size / 1e6).toFixed(1)} MB`); process.exit(0)
