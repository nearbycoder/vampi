// Puts pictures of lab/out side by side, to look at several with one read: node lab/ref/join.mjs phones home-narrow library-narrow
import fs from 'node:fs'; import { chromium } from 'playwright-core'; import { ROOT } from './files.mjs'
const [out, ...names] = process.argv.slice(2), dir = ROOT + '/lab/out/', f = `${dir}.j${process.pid}.html`, b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome-stable' })
const p = await b.newPage({ viewport: { width: 100, height: 100 } })
fs.writeFileSync(f, `<body style="margin:0;background:#777;display:flex;gap:10px;align-items:flex-start;width:max-content">${names.map(n => `<img src="${n}.png">`).join('')}`); await p.goto('file://' + f)
const r = await p.evaluate(() => { const all = [...document.images]; return { width: all.reduce((n, i) => n + i.naturalWidth + 10, 0), height: Math.max(...all.map(i => i.naturalHeight)) } })
await p.setViewportSize(r); await p.screenshot({ path: `${dir}${out}.png` }); fs.unlinkSync(f); await b.close(); console.log(`lab/out/${out}.png`)
