// Films the change from one design to another: node site/film.mjs dist/site wide|phone lacquer,broadsheet,terminal out.mp4
// or the way from the start to all there is and back again: node site/film.mjs dist/site wide|phone way out.mp4
// The clock of the movement is stepped by hand, 60 pictures for each of its seconds, so a busy machine makes no film stutter.
// Between two movements it is filmed as it comes.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import { chromium } from '../lab/node_modules/playwright-core/index.mjs'
import { serve } from './serve.mjs'
const [root, shape, ids, out] = process.argv.slice(2), list = ids.split(','), phone = shape === 'phone', s = await serve(root), dir = fs.mkdtempSync(`${os.tmpdir()}/vampi-film-`)
const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: phone, hasTouch: phone }), dev = await p.context().newCDPSession(p)
let n = 0; const take = async (times = 1) => { const { data } = await dev.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 }); for (let i = 0; i < times; i++) fs.writeFileSync(`${dir}/${String(n++).padStart(5, '0')}.jpg`, Buffer.from(data, 'base64')) }
await p.goto(`${s.url}${list[0] === 'way' || list[0] === 'vampi' ? '' : `?design=${list[0]}`}`, { waitUntil: 'networkidle' })
// Every movement is held as it is made. The clock of the pictures goes evenly too: the site looks at it to see whether a device keeps up.
await p.evaluate(() => {
  const old = Element.prototype.animate, raf = self.requestAnimationFrame.bind(self); let t = 0; self.fresh = []; self.film = false
  Element.prototype.animate = function (...a) { const m = old.apply(this, a); if (self.film && m.effect.getTiming().iterations !== Infinity) { m.pause(); fresh.push(m) } return m }
  self.requestAnimationFrame = f => raf(() => f(t += 1000 / 60))
})
// One press and the movement it starts, if it starts one: first all closes, then it opens, and each part is stepped through by itself.
async function press(what, ...with_) {
  await p.evaluate(() => { self.fresh = []; self.film = true }); await p.evaluate(what, ...with_)
  for (let first = true; ; first = false) {
    if (!await p.waitForFunction(() => fresh.length, null, { timeout: first ? 2500 : 1200 }).catch(() => null)) break
    const ms = await p.evaluate(async () => { await new Promise(f => setTimeout(f, 30)); self.now = fresh.splice(0); return Math.max(...now.map(a => a.effect.getComputedTiming().endTime)) })
    for (let t = 0; t <= ms; t += 1000 / 60) { await p.evaluate(t => now.forEach(a => { a.currentTime = t }), t); await take() }
    await p.evaluate(() => now.forEach(a => a.finish()))
  }
  await p.evaluate(async () => { self.film = false; await new Promise(f => setTimeout(f, 200)) })
}
const near = async id => { await p.evaluate(async id => { const t = document.querySelector(`[data-design-is=${id}]`); t.scrollIntoView({ block: 'nearest', inline: 'center' }); t.dispatchEvent(new PointerEvent('pointerover', { bubbles: true })); await new Promise(f => setTimeout(f, 900)) }, id); await take(36) }
const wear = async id => { await near(id); await press(id => document.querySelector(`[data-design-is=${id}]`).click(), id) }, level = async v => { await press(v => { const r = document.querySelector('.depth input'); r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })) }, v); await take(50) }
// As it comes, `every` a picture that stands for six.
const roll = async (until, most = 14000) => { const end = Date.now() + most; while (Date.now() < end && !await p.evaluate(until)) { await take(6); await p.waitForTimeout(60) } }
if (list[0] !== 'way') for (const id of list.slice(1)) await wear(id)
else {
  const glass = phone ? '.first .near' : '.first .far'
  await take(60); await wear('nightgarden'); await take(50); await wear('broadsheet'); await take(50)
  await press(g => document.querySelector(`${g} .touch`).click(), glass); await p.waitForSelector(`${glass} .glass.on, ${glass}.on`, { timeout: 40000 }).catch(() => {}); await p.waitForTimeout(700); await take(50)
  await press(() => (document.querySelector('.asks [data-run=filter]')).click()); await roll(() => /Done|No longer/.test(document.querySelector('.asks .state')?.textContent)); await take(70)
  await level(4); await take(30); await wear('comic'); await take(60)
  for (const v of [3, 2, 1]) await level(v)
  await press(() => document.querySelector('.top .name').click()); await take(60)
}
await take(40); await b.close(); s.close()
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '60', '-i', `${dir}/%05d.jpg`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out])
fs.rmSync(dir, { recursive: true }); console.log(`${out}: ${n} pictures, ${(fs.statSync(out).size / 1e6).toFixed(1)} MB`); process.exit(0)
