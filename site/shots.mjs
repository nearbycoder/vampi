#!/usr/bin/env node
// Pictures for the site: every app of the library, wide and on a phone, and one Vampi in every style. The real client draws them in
// Chrome, as somebody finds them when the page is opened. One is taken again only when what it shows has changed.
//   node site/shots.mjs dist/site [--jobs 5] [--only metronome,swiss] [--shapes wide,phone]
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import { chromium } from '../lab/node_modules/playwright-core/index.mjs'
import { serve } from './serve.mjs'
import { readPack } from './split.mjs'

const args = process.argv.slice(2), opt = (n, or) => { const i = args.indexOf(`--${n}`); return i < 0 ? or : args.splice(i, 2)[1] }
const jobs = +opt('jobs', 5), only = opt('only')?.split(','), shapes = opt('shapes')?.split(','), out = args[0] ?? 'dist/site', from = Date.now()
const { modules } = readPack('dist/vampi.pack'), sum = (...t) => createHash('sha256').update(t.join('\n')).digest('hex').slice(0, 16)
// How a picture is made is a part of what it shows; the screens are only in those of the styles.
const kit = sum(...modules.filter(m => m.path.startsWith('kit/') || m.path === 'styles/night').map(m => m.hash)), screens = sum(...modules.filter(m => m.path.startsWith('screens/')).map(m => m.hash), fs.readFileSync(new URL('demo/world.js', import.meta.url)))
// Where one is taken, how large, and how well it is kept.
const SHAPES = {
  wide: { w: 960, h: 640, scale: 0.75, quality: 72 }, phone: { w: 390, h: 520, scale: 1, quality: 55, phone: true },
  style: { w: 1280, h: 800, scale: 1, quality: 78 }, 'style-phone': { w: 390, h: 700, scale: 1.5, quality: 60, phone: true },
}
// What each style is seen with: its home, a board, the board with a chat beside it, and a page of another kind. The chat is a run
// that was recorded, so those come last: the board is another one after it.
const SCENES = ['home', 'board', 'day-in-144', 'chat'], RUN = JSON.parse(fs.readFileSync(new URL('demo/runs.json', import.meta.url))).find(r => r.id === 'filter'), SAMPLE = fs.readFileSync(new URL('demo/sample.jsx', import.meta.url), 'utf8')
const list = []; let taken = 0
for (const m of modules) for (const [shape, s] of Object.entries(SHAPES)) {
  const style = m.path.startsWith('styles/')
  if (style !== shape.startsWith('style') || !style && !m.path.startsWith('apps/')) continue
  for (const scene of style ? SCENES : ['']) list.push({ id: m.id, path: m.path, shape, scene, style, file: style ? `styles/${m.id}-${scene}${s.phone ? '-phone' : ''}.webp` : `apps/${m.id}${s.phone ? '-phone' : ''}.webp`, key: sum(m.hash, kit, style ? screens + (scene === 'chat' ? sum(JSON.stringify(RUN)) : '') : '', JSON.stringify(s)) })
}
const dir = `${out}/shots`, index = `${dir}/index.json`, had = fs.existsSync(index) ? JSON.parse(fs.readFileSync(index)) : {}
for (const d of ['apps', 'styles']) fs.mkdirSync(`${dir}/${d}`, { recursive: true })
const todo = list.filter(p => !shapes || shapes.includes(p.shape)).filter(p => only ? only.includes(p.id) : had[p.file] !== p.key || !fs.existsSync(`${dir}/${p.file}`))
for (const f of Object.keys(had)) if (f !== 'tea' && !list.some(p => p.file === f)) { fs.rmSync(`${dir}/${f}`, { force: true }); delete had[f] }

const s = await serve(out), b = todo.length && await chromium.launch({ channel: 'chrome' }), wrong = []
const groups = Object.keys(SHAPES).map(shape => todo.filter(p => p.shape === shape)).filter(l => l.length)
const parts = groups.flatMap(l => { const n = Math.max(1, Math.round(jobs * l.length / todo.length)); return Array.from({ length: n }, (_, i) => l.filter((_, k) => k % n === i).sort((a, b) => SCENES.indexOf(a.scene) - SCENES.indexOf(b.scene))) })
await Promise.all(Array.from({ length: jobs }, async () => { for (let part; (part = parts.shift());) await take(part) }))

async function take(part, again) {
  let failed = []
  const { w, h, scale, quality, phone } = SHAPES[part[0].shape], styles = part[0].style
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, reducedMotion: 'reduce', hasTouch: !!phone, isMobile: !!phone }), p = await c.newPage(), dev = await c.newCDPSession(p)
  p.on('pageerror', e => wrong.push(e.message)); await p.goto(`${s.url}demo/world.js`)
  await p.setContent(`<meta name="viewport" content="width=device-width"><style>body{margin:0;background:#000}#g{position:relative;width:${w}px;height:${h}px;overflow:hidden}iframe{border:0;display:block;transform-origin:0 0}</style><div id="g"></div>`)
  await p.evaluate(async ([base, styles]) => {
    self.base = base; const { Glass } = await import(`${base}live.js`), start = [{ open: styles ? 'home' : 'apps/metronome' }]
    self.g = new Glass(document.getElementById('g'), { world: 'shots', make: { alone: !styles }, prepare: styles, start, title: 'Vampi', here: true }); if (!await g.show(styles ? 'screens/home' : 'apps/metronome')) throw Error('Vampi did not start')
  }, [s.url, styles])
  for (const one of part) {
    const ok = await p.evaluate(async ([{ id, path, style, scene, shape }, run]) => {
      if (scene === 'chat') {
        if (!self.asked) {
          const { hear } = await import(`${self.base}live.js`), over = new Promise(done => hear(m => { if (m.played !== undefined) done(m) })); self.asked = true
          await g.act([{ open: run.page }]); await g.act([{ ask: run.prompt, page: run.page, quiet: true }]); if (shape === 'style') g.key('j'); if ((await over).broke) return false
        }
        await g.act([{ style: id }, { open: run.page }]); if (!await g.show(`pages/${run.page}`, id)) return false
      } else if (style) { await g.act([{ style: id }, { open: scene }]); if (!await g.show(scene === 'home' ? 'screens/home' : `pages/${scene}`, id)) return false } else { await g.act([{ open: path }]); if (!await g.show(path)) return false }
      const doc = g.frame.contentDocument, view = await g.frame.contentWindow.vampi
      // Until nothing has been drawn for a moment, or it is something that never rests.
      for (let had = -1, still = 0, i = 0; still < (style ? 6 : 3) && i < 24; i++) { await doc.fonts.ready; await new Promise(d => setTimeout(d, 40)); still = view.frames === had ? still + 1 : 0; had = view.frames }
      return true
    }, [one, RUN])
    // What failed may leave its trouble on the screen, so all after it are taken by a client that starts afresh.
    if (!ok) { if (again) wrong.push(`${one.file}: it did not open`); else failed = part.slice(part.indexOf(one)); break }
    const { data } = await dev.send('Page.captureScreenshot', { format: 'webp', quality })
    fs.writeFileSync(`${dir}/${one.file}`, Buffer.from(data, 'base64')); had[one.file] = one.key; if (!(++taken % 40)) fs.writeFileSync(index, JSON.stringify(had))
  }
  await c.close()
  // The one that failed gets one more chance, alone.
  if (failed.length) { await take([failed[0]], true); if (failed.length > 1) await take(failed.slice(1)) }
}
// The page beside its own file, further down the front page.
const teaKey = sum(SAMPLE, kit); let tea = false
if (!shapes && !only && (had.tea !== teaKey || !fs.existsSync(`${dir}/tea.webp`))) {
  tea = b ?? await chromium.launch({ channel: 'chrome' }); const p = await tea.newPage({ viewport: { width: 720, height: 600 } }), dev = await p.context().newCDPSession(p)
  await p.goto(`${s.url}demo/world.js`); await p.setContent('<style>body{margin:0}#g{position:relative;width:720px;height:600px}iframe{border:0;display:block}</style><div id="g"></div>')
  const ok = await p.evaluate(async ([base, source]) => {
    const { Glass, answer } = await import(`${base}live.js`), g = new Glass(document.getElementById('g'), { world: 'tea', make: { alone: true }, start: [{ open: 'apps/metronome' }], title: 'Tea' }); await g.show(null)
    const { why } = await answer({ t: 'write', world: 'tea', path: 'pages/tea', source }, 'id'); if (why) return why
    await g.act([{ open: 'tea' }]); await g.show('pages/tea'); await new Promise(d => setTimeout(d, 500)); return ''
  }, [s.url, SAMPLE])
  if (ok) wrong.push(`tea: ${ok}`); else { const { data } = await dev.send('Page.captureScreenshot', { format: 'webp', quality: 80 }); fs.writeFileSync(`${dir}/tea.webp`, Buffer.from(data, 'base64')); had.tea = teaKey }
}
if (b || tea) await (b || tea).close()
s.close()
fs.writeFileSync(index, JSON.stringify(had))
const size = l => (l.reduce((n, p) => n + (fs.statSync(`${dir}/${p.file}`, { throwIfNoEntry: false })?.size ?? 0), 0) / 1e6).toFixed(1)
console.log(`${todo.length} pictures taken in ${((Date.now() - from) / 1000).toFixed(0)} s. ${Object.keys(SHAPES).map(n => { const l = list.filter(p => p.shape === n); return `${n}: ${l.length}, ${size(l)} MB` }).join('; ')}. ${size(list)} MB in all`)
if (wrong.length) { console.error([...new Set(wrong)].slice(0, 20).join('\n')); process.exit(1) }
process.exit(0)
