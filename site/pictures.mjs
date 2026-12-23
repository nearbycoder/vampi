#!/usr/bin/env node
// The pictures that stand outside of the site: the one shown where somebody shares a link, and those of README.md. They are taken
// from the built site and kept in assets/.   node site/pictures.mjs dist/site
import fs from 'node:fs'
import { chromium } from '../lab/node_modules/playwright-core/index.mjs'
import { serve } from './serve.mjs'

const out = process.argv[2] ?? 'dist/site', s = await serve(out), b = await chromium.launch({ channel: 'chrome' }), url = f => new URL(f, s.url).href
const page = async (w, h, scale) => (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, reducedMotion: 'reduce' })).newPage()
fs.mkdirSync('assets/readme', { recursive: true })

// The first view without what can be pressed.
let p = await page(1200, 630, 1)
await p.goto(s.url, { waitUntil: 'networkidle' })
await p.addStyleTag({ content: '.top nav,.depth,.choose,.first .acts{display:none!important}.first h1{margin-top:0!important}.first .frames{margin-top:44px!important}' })
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200)
await p.screenshot({ path: 'assets/og.png' })

// Pictures of the site side by side, as large as they are shown, in a WebP of the browser's own.
async function wall(file, w, cols, gap, files, ratio, ground) {
  const h = Math.round((w - gap * (cols + 1)) / cols / ratio), rows = Math.ceil(files.length / cols), q = await page(w, rows * (h + gap) + gap, 2)
  await q.goto(url('designs/')); await q.setContent(`<style>body{margin:0;padding:${gap}px;background:${ground};display:grid;grid-template-columns:repeat(${cols},1fr);gap:${gap}px}img{width:100%;height:${h}px;object-fit:cover;object-position:top left;border-radius:6px;display:block}</style>${files.map(f => `<img src="${url(`shots/${f}.webp`)}">`).join('')}`, { waitUntil: 'networkidle' })
  const cdp = await q.context().newCDPSession(q), { data } = await cdp.send('Page.captureScreenshot', { format: 'webp', quality: 76, clip: { x: 0, y: 0, width: w, height: rows * (h + gap) + gap, scale: 2 } }); fs.writeFileSync(file, Buffer.from(data, 'base64')); await q.context().close()
}
const { FEATURED } = await import('./chosen.mjs')
await wall('assets/readme/designs.webp', 1200, 4, 10, ['night', 'broadsheet', 'nightgarden', 'comic', 'blueprint', 'bauhaus', 'terminal', 'glassy', 'sumi', 'departures', 'stainedglass', 'desk', 'travelposter', 'neon', 'score', 'topo'].map(id => `styles/${id}-home`), 1.6, '#0b0a0a')
await wall('assets/readme/apps.webp', 1200, 6, 10, FEATURED.map(id => `apps/${id}`), 1.5, '#0b0a0a')
await b.close(); s.close?.()
for (const f of ['assets/og.png', 'assets/readme/designs.webp', 'assets/readme/apps.webp']) console.log(f, `${Math.round(fs.statSync(f).size / 1000)} kB`)
process.exit()
