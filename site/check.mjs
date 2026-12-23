#!/usr/bin/env node
// Looks through the site that was just built, and fails when something on it is not so: a link that leads nowhere, a page without a
// title of its own, a recorded run that no longer fits what Vampi starts with, an app or a design that does not open.
//   node site/check.mjs dist/site            what the build does: all pages, all recorded runs
//   node site/check.mjs dist/site --tour 20  opens 20 apps by chance and 10 designs as well, wide and on a phone
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '../lab/node_modules/playwright-core/index.mjs'
import { legible } from './legible.mjs'
import { serve } from './serve.mjs'

const args = process.argv.slice(2), t = args.indexOf('--tour'), tour = t < 0 ? 0 : +args.splice(t, 2)[1], out = args[0] ?? 'dist/site', bad = [], from = Date.now()
const fail = (where, why) => { bad.push(`${where}: ${why}`) }
const catalog = JSON.parse(fs.readFileSync(`${out}/catalog.json`)), designs = JSON.parse(fs.readFileSync(`${out}/designs.json`)), runs = JSON.parse(fs.readFileSync(new URL('demo/runs.json', import.meta.url)))

// ---- every page, as it is written

const pages = fs.readdirSync(out, { recursive: true }).filter(f => f.endsWith('.html') && !f.startsWith('live/')), titles = new Map(), abouts = new Map(), exists = new Map()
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
// What drops down is drawn by the site, never by the browser: site/page/pick.js. The app of Vampi itself has a file of its own for that.
for (const f of fs.readdirSync(out, { recursive: true }).filter(f => /\.(html|js)$/.test(f) && !f.startsWith('live/'))) {
  const text = fs.readFileSync(path.join(out, f), 'utf8').replace(/<(pre|textarea)\b[^>]*>[^]*?<\/\1>/g, ''), own = /<(?:select|datalist)\b|createElement\(['"`](?:select|datalist)|type(?:=|: ?|', ?)["'`]?(?:color|date|time|datetime-local|month|week)\b/.exec(text)
  if (own) fail(f, `has a control that the browser draws: ${own[0]}`)
}
console.log(`${pages.length} pages, ${titles.size} of them listed. ${bad.length} wrong`)

// ---- what is live, in Chrome

const s = await serve(out), b = await chromium.launch({ channel: 'chrome' })
async function stage(shape) {
  const [w, h] = shape === 'phone' ? [390, 700] : [1280, 800], c = await b.newContext({ viewport: { width: w, height: h }, isMobile: shape === 'phone', hasTouch: shape === 'phone', reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(60_000)
  p.on('pageerror', e => fail(shape, e.message)); p.on('console', m => m.type() === 'error' && fail(shape, m.text()))
  await p.goto(`${s.url}robots.txt`); await p.setContent(`<meta name="viewport" content="width=device-width"><style>body{margin:0}#g{position:relative;width:${w}px;height:${h}px}iframe{border:0;display:block}</style><div id="g"></div>`)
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
    const picture = (await p.screenshot({ fullPage: true })).toString('base64'), l = await p.evaluate(legible, [w, picture])
    if (l.length) fail(`the design ${id} at ${w}`, l.slice(0, 5).join(', ')); else n++
  }
  console.log(`${n} of ${some.length} designs can be read (${w} wide)`); await c.close()
}
// The front page, asked as somebody asks it: every sentence there, one of them twice in a row and one while another is played, in designs
// that lay the page out in other ways. The answer has to come soon, and the app has to be in the window. Then what goes wrong for people:
// no network, the site built anew under a page that is open, and a part that is not there.
const said = p => p.evaluate(() => document.querySelector('.asks .state').textContent.replace(/“.*”/, '').trim())
async function asked(design, w, h, ids) {
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700 }), p = await c.newPage(), where = `asking in ${design} at ${w}`; p.on('pageerror', e => fail(where, e.message))
  await p.goto(`${s.url}?depth=3&design=${design}`, { waitUntil: 'load' }); await p.waitForTimeout(500)
  for (const id of ids) {
    const [first, then] = id.split('>'), at = Date.now(), press = id => p.evaluate(id => document.querySelector(`.asks [data-run=${id}]`).click(), id)
    await press(first); if (then) { await p.waitForFunction(() => /thinks|answers|writes|changes/.test(document.querySelector('.asks .does')?.textContent), null, { timeout: 20_000 }).catch(() => fail(where, `${first} did not begin`)); await press(then) }
    await p.waitForTimeout(400); if (!await said(p)) fail(where, `nothing is said when ${id} is pressed`)
    if (!await p.waitForFunction(id => !document.querySelector('[data-busy]') && document.querySelector('.asks [aria-current]')?.dataset.run === id && document.querySelector('.asks .state').textContent, then ?? first, { timeout: 30_000 }).then(() => true, () => false)) { fail(where, `${id} did not end: ${await said(p)}`); continue }
    if (!/^Done/.test(await said(p))) fail(where, `${id}: ${await said(p)}`)
    const seen = await p.evaluate(() => { const r = [...document.querySelectorAll('.first .frames .glass')].find(e => e.offsetWidth).getBoundingClientRect(); return (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / Math.min(r.height, innerHeight) })
    if (seen < .85) fail(where, `after ${id} only ${(seen * 100).toFixed(0)} of 100 parts of the app are in the window`)
    console.log(`${id} is answered in ${((Date.now() - at) / 1000).toFixed(1)} s (${design}, ${w})`)
  }
  await c.close()
}
async function spoiled(name, how, words, after) {
  const c = await b.newContext({ viewport: { width: 1280, height: 800 } }), p = await c.newPage(); let away = false
  await c.route('**/vampi/**', r => how.gone?.test(r.request().url()) && away ? r.fulfill({ status: 404, body: '' }) : r.continue())
  await p.goto(`${s.url}?depth=3`, { waitUntil: 'load' }); await p.waitForTimeout(300); away = true; if (how.offline) await c.setOffline(true)
  if (how.once) p.on('framenavigated', f => { if (f === p.mainFrame()) away = false })
  const press = () => p.evaluate(() => document.querySelector('.asks [data-run=filter]').click()), told = re => p.waitForFunction(re => new RegExp(re).test(document.querySelector('.asks .state')?.textContent + (document.querySelector('.toast')?.textContent ?? '')), re, { timeout: 30_000 }).then(() => true, () => false)
  await press(); if (!await told(words)) fail(name, `it does not say so: ${await said(p)}`); else console.log(`${name}: ${words}`)
  if (after) { await c.setOffline(false); away = false; await press(); if (!await told('^Done')) fail(name, `it does not work afterwards: ${await said(p)}`) }
  await c.close()
}
const any = (list, n) => list.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]), half = (l, i) => l.filter((_, k) => k % 2 === i)
const ids = any(catalog.apps.map(a => a[0]), tour), worn = tour ? any(designs.map(d => d[0]), 10) : []
if (tour) console.log(`By chance: ${ids.join(' ')} · ${worn.join(' ')}`)
await Promise.all([played('wide', half(runs, 0)), played('wide', half(runs, 1)), ...(tour ? [played('phone', half(runs, 0)), played('phone', half(runs, 1)), opened('wide', ids, worn), opened('phone', ids, worn)] : [])])
await Promise.all([asked('vampi', 1440, 900, ['filter', 'filter', 'bars>timetable']), asked('broadsheet', 1440, 900, ['choir', 'right']), asked('vampi', 390, 844, ['friday', 'pulls', 'right']), asked('terminal', 820, 1180, ['pulls', 'filter>choir'])])
await Promise.all([spoiled('no network', { offline: true }, 'There is no connection', true), spoiled('a site that was built anew', { gone: /\/live\//, once: true }, '^Done'), spoiled('a part that is not there', { gone: /demo\/worker/ }, 'could not start')])
if (tour) await Promise.all([1440, 390].flatMap(w => [0, 1].map(i => dressed(w, half(designs.map(d => d[0]), i)))))
await b.close(); s.close()
if (bad.length) { console.error(bad.slice(0, 40).join('\n')); process.exit(1) }
console.log(`The site is as it should be. ${((Date.now() - from) / 1000).toFixed(0)} s`)
process.exit(0)
