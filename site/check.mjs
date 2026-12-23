#!/usr/bin/env node
// Looks through the site that was just built, and fails when something on it is not so: a link that leads nowhere, a page without a
// title of its own, a recorded run that no longer fits what Vampi starts with, an app or a design that does not open.
//   node site/check.mjs dist/site            what the build does: all pages, all recorded runs
//   node site/check.mjs dist/site --tour 20  opens 20 apps by chance and 10 designs as well, wide and on a phone
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '../lab/node_modules/playwright-core/index.mjs'
import { serve } from './serve.mjs'

const args = process.argv.slice(2), t = args.indexOf('--tour'), tour = t < 0 ? 0 : +args.splice(t, 2)[1], out = args[0] ?? 'dist/site', bad = [], from = Date.now()
const fail = (where, why) => { bad.push(`${where}: ${why}`) }
const catalog = JSON.parse(fs.readFileSync(`${out}/catalog.json`)), designs = JSON.parse(fs.readFileSync(`${out}/designs.json`)), runs = JSON.parse(fs.readFileSync(`${out}/demo/runs.json`))

// ---- every page, as it is written

const pages = fs.readdirSync(out, { recursive: true }).filter(f => f.endsWith('.html') && !/^(app|demo)\//.test(f)), titles = new Map(), abouts = new Map(), exists = new Map()
const there = f => { if (!exists.has(f)) exists.set(f, fs.existsSync(f) && (!fs.statSync(f).isDirectory() || fs.existsSync(path.join(f, 'index.html')))); return exists.get(f) }
const HOME = 'https://nearbycoder.github.io/vampi/', one = (map, key, page, what) => { if (map.has(key)) fail(page, `has the ${what} of ${map.get(key)}`); else map.set(key, page) }
for (const page of pages) {
  const html = fs.readFileSync(path.join(out, page), 'utf8'), get = re => re.exec(html)?.[1], hidden = /<meta name="robots" content="noindex/.test(html)
  for (const [, attr, to] of html.replace(/<(script|textarea|pre)\b[^>]*>[^]*?<\/\1>/g, '').matchAll(/\s(href|src|srcset|data-src|data-tall)="([^"]*)"/g)) {
    if (/^(https?:|data:|#|mailto:)/.test(to)) { if (attr !== 'href' && /^https?:/.test(to)) fail(page, `fetches ${to}`); continue }
    const file = path.join(out, to.startsWith('/vampi/') ? to.slice(7) : path.join(path.dirname(page), to)).split(/[?#]/)[0]
    if (!there(file)) fail(page, `${attr} ${to} leads nowhere`)
  }
  if (hidden) continue
  const title = get(/<title>([^<]*)<\/title>/), about = get(/<meta name="description" content="([^"]*)"/), at = page.replace(/index\.html$/, '')
  if (!title) fail(page, 'has no title'); else one(titles, title, page, 'title')
  if (!about || about.length < 50) fail(page, `its description says too little: ${about}`); else one(abouts, about, page, 'description')
  if (get(/<link rel="canonical" href="([^"]*)"/) !== HOME + at) fail(page, `names ${get(/<link rel="canonical" href="([^"]*)"/)} as its address`)
  if ((html.match(/<h1\b/g) ?? []).length !== 1) fail(page, 'should have one h1')
  for (const k of ['og:title', 'og:description', 'og:image', 'og:url']) if (!html.includes(`property="${k}"`)) fail(page, `has no ${k}`)
  const picture = get(/property="og:image" content="([^"]*)"/); if (picture && !there(path.join(out, picture.replace(HOME, '')))) fail(page, `its picture ${picture} is not there`)
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([^]*?)<\/script>/g)) try { JSON.parse(json) } catch (e) { fail(page, `its data cannot be read: ${e.message}`) }
}
const listed = [...fs.readFileSync(`${out}/sitemap.xml`, 'utf8').matchAll(/<loc>([^<]*)<\/loc>/g)].map(m => m[1].replace(HOME, ''))
for (const u of listed) if (!there(path.join(out, u))) fail('sitemap.xml', `${u} is not there`)
if (listed.length !== titles.size) fail('sitemap.xml', `lists ${listed.length} of ${titles.size} pages`)
if (!fs.existsSync(`${out}/shots/styles`)) console.warn('The pictures are not there yet, so links to them were not looked at.')
for (const [id] of catalog.apps) if (!fs.existsSync(`${out}/code/page/${id}.txt`)) fail(id, 'has nothing to copy')
console.log(`${pages.length} pages, ${titles.size} of them listed. ${bad.length} wrong`)

// ---- what is live, in Chrome

const s = await serve(out), b = await chromium.launch({ channel: 'chrome' })
async function stage(shape) {
  const [w, h] = shape === 'phone' ? [390, 700] : [1280, 800], c = await b.newContext({ viewport: { width: w, height: h }, isMobile: shape === 'phone', hasTouch: shape === 'phone', reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(60_000)
  p.on('pageerror', e => fail(shape, e.message)); p.on('console', m => m.type() === 'error' && fail(shape, m.text()))
  await p.goto(`${s.url}demo/world.js`); await p.setContent(`<meta name="viewport" content="width=device-width"><style>body{margin:0}#g{position:relative;width:${w}px;height:${h}px}iframe{border:0;display:block}</style><div id="g"></div>`)
  await p.evaluate(async base => { self.live = await import(`${base}live.js`) }, s.url)
  return p
}
const make = (p, options) => p.evaluate(o => { self.one?.close(); self.one = new live.Glass(document.getElementById('g'), { title: 'Vampi', ...o }); return one.show(null) }, options)

async function played(shape, some) {
  const p = await stage(shape)
  for (const r of some) {
    await make(p, { world: `run-${r.id}`, prepare: true, start: [{ open: 'home' }] })
    const m = await p.evaluate(async r => {
      const over = new Promise(done => live.hear(m => { if (m.world === `run-${r.id}` && m.played !== undefined) done(m); if (m.broken) done({ broke: m.broken }) }))
      await one.act(r.app ? [{ do: 'keep', app: r.app }] : [{ open: r.page ?? 'home' }]); await one.act([{ ask: r.prompt, page: r.app ?? r.page ?? 'home', quiet: true }])
      const m = await Promise.race([over, new Promise(f => setTimeout(() => f({ broke: 'it did not end in 40 s' }), 40_000))]); if (r.shows) { await one.act([{ open: r.shows }]); if (!await one.show(null)) return { broke: 'what it made does not show' } } return m
    }, r)
    if (m.broke) fail(`the run ${r.id}`, m.broke === true ? 'it no longer fits' : m.broke); else console.log(`${r.id} plays (${shape})`)
  }
  await p.context().close()
}
async function opened(shape, apps, styles) {
  const p = await stage(shape); let n = 0
  if (apps.length) await make(p, { world: 'alone', make: { alone: true }, start: [{ open: `apps/${apps[0]}` }] })
  for (const id of apps) if (await p.evaluate(async id => { await one.act([{ open: `apps/${id}` }]); return one.show(`apps/${id}`) }, id)) n++; else { fail(`the app ${id}`, `it did not open (${shape})`); await make(p, { world: `alone-${id}`, make: { alone: true }, start: [{ open: 'apps/metronome' }] }) }
  if (styles.length) await make(p, { world: 'worn', prepare: true, start: [{ open: 'home' }] })
  for (const id of styles) if (await p.evaluate(async id => { await one.act([{ style: id }]); return one.show('screens/home', id) }, id)) n++; else fail(`the design ${id}`, `it did not show (${shape})`)
  console.log(`${n} of ${apps.length + styles.length} open (${shape})`); await p.context().close()
}
// The front page in every design, with all but its last part open: no letter fainter than 4.5 to 1 on what it stands on (3 to 1 when
// it is large), and nothing wider than the window. What it stands on is taken from a picture: the colour there is most of around it.
async function dressed(w, some) {
  const phone = w < 700, c = await b.newContext({ viewport: { width: w, height: 900 }, isMobile: phone, hasTouch: phone, deviceScaleFactor: 1, reducedMotion: 'reduce' }), p = await c.newPage(); let n = 0
  for (const id of some) {
    await p.goto(`${s.url}?design=${id}&depth=3`, { waitUntil: 'load' }); await p.evaluate(() => Promise.race([document.fonts.ready, new Promise(f => setTimeout(f, 3000))]))
    const picture = (await p.screenshot({ fullPage: true })).toString('base64'), l = await p.evaluate(async ([width, picture]) => {
      const map = await createImageBitmap(await (await fetch(`data:image/png;base64,${picture}`)).blob()), g = new OffscreenCanvas(map.width, map.height).getContext('2d', { willReadFrequently: true }); g.drawImage(map, 0, 0)
      const probe = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true }), read = (color, under) => { probe.fillStyle = `rgb(${under})`; probe.fillRect(0, 0, 1, 1); probe.fillStyle = color; probe.fillRect(0, 0, 1, 1); return [...probe.getImageData(0, 0, 1, 1).data].slice(0, 3) }
      const bright = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b }, ratio = (a, b) => { const [x, y] = [bright(a), bright(b)].sort((p, q) => q - p); return (x + .05) / (y + .05) }
      const bad = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), range = document.createRange(); let t
      while ((t = walk.nextNode())) {
        const e = t.parentElement; if (!t.textContent.trim() || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest('.unseen, .skip, .dock, :disabled, .open .strip, script, style')) continue
        range.selectNodeContents(t); const r = [...range.getClientRects()].find(r => r.width > 3 && r.height > 3); if (!r) continue
        const x = Math.max(0, r.left + scrollX - 4), y = Math.max(0, r.top + scrollY - 1), w = Math.min(r.width + 8, map.width - x), h = r.height + 2; if (w < 4 || y + h > map.height) continue
        // Cut off by something it can be scrolled in.
        let cut = false; for (let q = e; q && q !== document.body; q = q.parentElement) if (getComputedStyle(q).overflowX !== 'visible') { const o = q.getBoundingClientRect(); if (r.right > o.right + 2 || r.left < o.left - 2 || r.bottom > o.bottom + 2) cut = true } if (cut) continue
        const d = g.getImageData(x, y, w, h).data, many = new Map(); for (let i = 0; i < d.length; i += 4) { const k = (d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | d[i + 2] >> 3, m = many.get(k); if (m) m[0]++; else many.set(k, [1, d[i], d[i + 1], d[i + 2]]) }
        const s = getComputedStyle(e), size = parseFloat(s.fontSize), large = size >= 24 || size >= 18.6 && +s.fontWeight >= 700, own = read(s.color, [128, 128, 128]), all = [...many.values()].sort((a, b) => b[0] - a[0]), alike = m => Math.hypot(m[1] - own[0], m[2] - own[1], m[3] - own[2]) < 14, ground = (alike(all[0]) && all[0][0] < d.length / 4 * .6 && all.find(m => !alike(m)) || all[0]).slice(1), is = ratio(read(s.color, ground), ground)
        if (is < (large ? 3 : 4.5) - .06) bad.push(`${is.toFixed(1)}:1 for "${t.textContent.trim().slice(0, 24)}" (${(e.className || e.tagName)}, ${ground})`)
      }
      if (document.documentElement.scrollWidth > width) bad.push(`is ${document.documentElement.scrollWidth} wide`)
      return [...new Set(bad)]
    }, [w, picture])
    if (l.length) fail(`the design ${id} at ${w}`, l.slice(0, 5).join(', ')); else n++
  }
  console.log(`${n} of ${some.length} designs can be read (${w} wide)`); await c.close()
}
const any = (list, n) => list.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]), half = (l, i) => l.filter((_, k) => k % 2 === i)
const ids = any(catalog.apps.map(a => a[0]), tour), worn = tour ? any(designs.map(d => d[0]), 10) : []
if (tour) console.log(`By chance: ${ids.join(' ')} · ${worn.join(' ')}`)
await Promise.all([played('wide', half(runs, 0)), played('wide', half(runs, 1)), ...(tour ? [played('phone', half(runs, 0)), played('phone', half(runs, 1)), opened('wide', ids, worn), opened('phone', ids, worn)] : [])])
if (tour) await Promise.all([1440, 390].flatMap(w => [0, 1].map(i => dressed(w, half(designs.map(d => d[0]), i)))))
await b.close(); s.close()
if (bad.length) { console.error(bad.slice(0, 40).join('\n')); process.exit(1) }
console.log(`The site is as it should be. ${((Date.now() - from) / 1000).toFixed(0)} s`)
process.exit(0)
