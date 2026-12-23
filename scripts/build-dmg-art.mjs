#!/usr/bin/env node
// Makes assets/dmg/background.png and background@2x.png from background.html, with the typefaces of the website. Needs Chrome, and the
// website built once (scripts/build-site.sh). The pictures are in the repository, for the machine that packs the disk image has neither.
//   node scripts/build-dmg-art.mjs [--proof FILE]    a proof shows it with the icons where Finder puts them
import { readFileSync, readdirSync } from 'node:fs'
import { chromium } from '../lab/node_modules/playwright-core/index.mjs'
const root = new URL('../', import.meta.url), read = p => readFileSync(new URL(p, root))
const face = name => { const f = readdirSync(new URL('dist/site/fonts/', root)).find(f => f.startsWith(name) && !f.includes('italic')); if (!f) throw Error(`no ${name} in dist/site/fonts`); return `data:font/woff2;base64,${read('dist/site/fonts/' + f).toString('base64')}` }
const html = String(read('assets/dmg/background.html')).replace('FONT_GLOOCK', face('gloock')).replace('FONT_HANKEN', face('hanken'))
const proof = process.argv.includes('--proof') && process.argv.at(-1)
const b = await chromium.launch({ channel: 'chrome' })
for (const scale of proof ? [2] : [1, 2]) {
  const p = await (await b.newContext({ viewport: { width: 660, height: 420 }, deviceScaleFactor: scale })).newPage()
  await p.setContent(html); await p.evaluate(() => document.fonts.ready.then(() => { for (const f of document.fonts) if (f.status !== 'loaded') throw Error(f.family) }))
  if (proof) await p.evaluate(icon => { for (const [x, src, name] of [[180, icon, 'Vampi'], [480, '', 'Applications']]) document.body.insertAdjacentHTML('beforeend', `<div style="position:absolute;left:${x - 64}px;top:136px;width:128px;text-align:center;font:500 13px Hanken;color:${name === 'Vampi' ? '#000' : '#fff'}">${src ? `<img src="${src}" width=128 height=128 style="display:block">` : '<div style="width:112px;height:92px;margin:18px 8px;background:#58b4e8;border-radius:10px"></div>'}<span>${name}</span></div>`) }, 'data:image/svg+xml;base64,' + read('assets/icon-mac.svg').toString('base64'))
  await p.waitForTimeout(100)
  await p.screenshot({ path: proof || new URL(`assets/dmg/background${scale === 2 ? '@2x' : ''}.png`, root).pathname })
}
await b.close()
