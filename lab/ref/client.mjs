// Draws pages twice, as lab/ref/html.mjs shows them and as the client in packages/client does, and says where they
// differ: how many points of the picture, and which boxes stand somewhere else. Build the client first: scripts/build-sheet.sh
//   node lab/ref/client.mjs library/start kit       folders or files; without any, everything in library
//   --style noir   --narrow or --wide only one of them   --scale 2   --out DIR   --worst 12 how many pairs to put on the sheet
//   --part 1/3   only every third, so that several of these can run side by side
//   --near 0.1   how far a box may stand from where the page has it, in points; 0.6 without it
//   --states   each page also as its `states` say: with other records, dialogs and menus open
//   --props   a tree for each property that pages rarely use, or only those that are named
//   --native   as the toolkit draws it on a desktop or a phone, built by lab/ref/native/build.sh. Two pixels a point
//   --tree FILE.json   trees that are there already, `{ "name": TREE }`
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'
import { execFile } from 'node:child_process'; import { promisify } from 'node:util'
import { chromium } from 'playwright-core'
import { files as all, ROOT } from './files.mjs'
import { open } from './runtime.mjs'
import { body, places as opened } from './html.mjs'
import { trust } from './trusted.mjs'
import { FACES, PIECES } from '../../apps/web/shell/faces.js'

const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args.splice(i, 2)[1] }, flag = n => { const i = args.indexOf('--' + n); return i >= 0 && !!args.splice(i, 1) }
const style = opt('style', 'night'), native = flag('native'), scale = native ? 2 : +opt('scale', 1), out = path.resolve(opt('out', ROOT + '/lab/out/client')), worst = +opt('worst', 8), trees = opt('tree'), near = +opt('near', .6), [part, parts] = opt('part', '1/1').split('/').map(Number), more = opt('library')
if (native && !fs.existsSync(ROOT + '/dist/native/vampi_lab')) { console.log('build it first: lab/ref/native/build.sh'); process.exit(1) }
const states = flag('states'), props = flag('props'), only = flag('narrow') ? 'narrow' : flag('wide') ? 'wide' : null, sizes = [['wide', 1200, 800], ['narrow', 390, 844]].filter(s => !only || s[0] === only)
const built = ROOT + '/dist/sheet'
if (!fs.existsSync(built + '/sheet.wasm')) { console.log('build the client first: scripts/build-sheet.sh'); process.exit(1) }
fs.mkdirSync(out, { recursive: true })

// What there is to draw: pages by their path, or trees.
const F = all()
if (more) for (const f of fs.readdirSync(more, { recursive: true })) if (f.endsWith('.jsx')) F.set('apps/' + path.basename(f, '.jsx'), fs.readFileSync(path.join(more, f), 'utf8'))
const jobs = []
if (props) { for (const [name, tree] of Object.entries(rare())) for (const s of sizes) if (!args.length || args.includes(name)) jobs.push({ name, size: s, tree }) }
else if (trees) for (const [name, tree] of Object.entries(JSON.parse(fs.readFileSync(trees, 'utf8')))) for (const s of sizes) jobs.push({ name, size: s, tree })
else {
  const ids = args.length ? args.flatMap(a => { const d = path.join(ROOT, a); return fs.existsSync(d) && fs.statSync(d).isDirectory() ? fs.readdirSync(d, { recursive: true }).filter(f => f.endsWith('.jsx')).map(f => a.startsWith('library') ? 'apps/' + path.basename(f, '.jsx') : `${a.replace(/\/$/, '')}/${f.slice(0, -4)}`) : [a.replace(/^library\/.*\//, 'apps/').replace(/\.jsx$/, '')] }) : [...F.keys()].filter(k => k.startsWith('apps/'))
  for (const name of ids) for (const s of sizes) {
    jobs.push({ name, size: s })
    if (states) try { const e = open({ files: F, page: name, style, screen: { width: s[1], height: s[2] } }); e.shell = false; e.draw(); for (const [k, state] of Object.entries(e.exportsOf(name)?.states ?? {})) jobs.push({ name, size: s, state, called: `${name}--${k.replaceAll(' ', '-')}` }) } catch {}
  }
}

if (parts > 1) jobs.splice(0, jobs.length, ...jobs.filter((_, i) => (i >> 1) % parts === part - 1))

// The reference uses the files the client uses, or every width would differ a little.
const faces = Object.values(FACES).flatMap(f => { const [name, ...more] = f.split(' '), [, font, weight, slant] = name.match(/^(\w+)-(\d+)(i?)$/); return ['', ...more].map(p => `@font-face{font-family:"v-${font}";font-weight:${weight};font-style:${slant ? 'italic' : 'normal'};src:url("/fonts/${name}${p && '-' + p}.woff2") format("woff2");unicode-range:${PIECES[p]}}`) }).join('\n')
const REF = `<!doctype html><meta charset="utf-8"><style>${faces}
*{box-sizing:border-box;font-synthesis:none}::placeholder{color:inherit;opacity:.6}html,body{height:100%;margin:0}.md p,.md h3,.md ul{margin:0 0 .6em}#v{height:100%;display:flex;flex-direction:column;overflow-y:auto;scrollbar-width:none;position:relative}#v>*{flex-shrink:0}</style><body><div id="v"></div>`
const CLIENT = `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;height:100%;overflow:hidden}canvas{display:block;width:100vw;height:100vh}</style><canvas></canvas><script type="module">
import { Core, Painter, Fonts } from '/sheet.js'
const icons = new Map((await (await fetch('/icons.txt')).text()).trim().split('\\n').map(l => [l.slice(0, l.indexOf(' ')), l.slice(l.indexOf(' ') + 1)]))
const core = await Core.open(await fetch('/sheet.wasm')), fonts = new Fonts('/fonts/', () => {}), painter = new Painter(document.querySelector('canvas'), { fonts, icons, repaint() {} })
const probe = document.createElement('canvas').getContext('2d')
const measure = (face, word) => { probe.font = '100px "Noto Color Emoji",system-ui,sans-serif'; return probe.measureText(word).width / 100 }
window.lay = (json, trusted = []) => { painter.size(innerWidth, innerHeight, devicePixelRatio); core.size(innerWidth, innerHeight, devicePixelRatio, [0, 0, 0, 0], true); for (const [act, words] of trusted) core.trust(act, words); core.show(json); core.prepare(measure); core.paint(1000); return core.says() }
window.paint = async () => { for (let i = 0; i < 6; i++) { core.paint(1000 + i); painter.paint(core.U, core.F, core.n, core.said); if (!fonts.waiting && [...painter.images.values()].every(i => i.complete)) break; await document.fonts.ready; await new Promise(f => setTimeout(f, 30)) } return core.tell(3) }
window.time = json => { const t = []; for (let i = 0; i < 9; i++) { const a = performance.now(); core.show(json); core.prepare(measure); const b = performance.now(); core.paint(1000 + i); const c = performance.now(); painter.paint(core.U, core.F, core.n, core.said); t.push([b - a, c - b, performance.now() - c]) } return [0, 1, 2].map(q => t.map(x => x[q]).sort((a, b) => a - b)[4]) }
window.ready = true
</script>`
const TYPES = { js: 'text/javascript', wasm: 'application/wasm', woff2: 'font/woff2', txt: 'text/plain', html: 'text/html' }
const server = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0])
  if (p === '/ref' || p === '/client' || p === '/two') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(p === '/ref' ? REF : p === '/client' ? CLIENT : '<!doctype html><body>') }
  const f = path.join(p.startsWith('/out/') ? out : built, p.replace(/^\/out\//, '/'))
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[f.split('.').pop()] ?? 'image/png', 'cache-control': 'max-age=60' }); r.end(e ? '' : d) })
})
await new Promise(f => server.listen(0, '127.0.0.1', f))
const at = `http://127.0.0.1:${server.address().port}`
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome-stable' })

const settle = async () => {
  await document.fonts.ready
  for (const e of document.querySelectorAll('[data-under]')) { let r = e.getBoundingClientRect(); const over = e.parentElement.getBoundingClientRect(); if (r.bottom > innerHeight && over.top > innerHeight - over.bottom) e.style.inset = 'auto auto calc(100% + 4px) 0'; r = e.getBoundingClientRect(); const by = r.right > innerWidth - 8 ? innerWidth - 8 - r.right : r.left < 8 ? 8 - r.left : 0; if (by) e.style.left = by + 'px' }
  await new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f)))
  const seen = {}
  for (const e of document.querySelectorAll('#v [data-k]')) { if (e.namespaceURI.endsWith('svg') && e.tagName !== 'svg' || e.tagName === 'SPAN') continue; const r = e.getBoundingClientRect(); (seen[e.dataset.k] ??= []).push([r.x, r.y, r.width, r.height]) }
  return seen
}
const compare = async ([a, b]) => {
  const load = async u => { const i = new Image(); i.src = u; await i.decode(); const c = new OffscreenCanvas(i.width, i.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height) }
  const [x, y] = [await load(a), await load(b)]
  let off = 0, sum = 0
  for (let i = 0; i < x.data.length; i += 4) { const d = Math.max(Math.abs(x.data[i] - y.data[i]), Math.abs(x.data[i + 1] - y.data[i + 1]), Math.abs(x.data[i + 2] - y.data[i + 2])); sum += d; if (d > 40) off++ }
  return [off / (x.data.length / 4) * 100, sum / (x.data.length / 4)]
}

const each = (l, f) => { for (const n of l ?? []) { f(n); each(n.kids, f) } }
const worded = (tree, words) => { const by = new Map(words); each(tree.kids, n => { if (n.t === 'trusted') n.words = by.get(JSON.stringify(n.do)) }); return tree }
// Puts a page in one of its `states`, as lab/ref/check.mjs does.
function inState(e, s) {
  for (const [k, l] of Object.entries(s.records ?? {})) e.db[k] = l.map((r, i) => ({ id: String(r.id ?? `s${i + 1}`), ...r })); e.draw()
  for (const q of s.press ?? []) { const l = []; each(e.tree.kids, n => n.on?.press !== undefined && (n.label === q || n.label === undefined && JSON.stringify(n.kids ?? n.text ?? '').includes(`"${q}"`)) && l.push(n)); if (!l[0]) throw Error(`there is no "${q}" to press`); e.fire(l[0].on.press, { x: 5, y: 5, w: 40, h: 40 }); e.draw() }
}
const run = promisify(execFile)
async function drawn(file, width, height, trusted, json) {
  const pages = `${out}/${file}-page.json`
  fs.writeFileSync(pages, JSON.stringify({ name: file + '-client', width, height, trusted, tree: 0 }).replace(/0}$/, json + '}') + '\n')
  const { stdout, stderr } = await run(ROOT + '/dist/native/vampi_lab', [pages, ROOT + '/assets/fonts/native', out])
  if (stderr) console.log(file, stderr.trim())
  const t = JSON.parse(stdout.split('\n').find(l => l.startsWith('{')))
  return [fs.readFileSync(`${out}/${file}-client.png`), [t.read + t.lay, t.paint, t.draw].map(v => v / 1e6)]
}
const results = [], queue = [...jobs]
await Promise.all(Array.from({ length: Math.min(4, jobs.length) }, async () => {
  const ctx = await browser.newContext({ deviceScaleFactor: scale }), [ref, mine, two] = [await ctx.newPage(), await ctx.newPage(), await ctx.newPage()]
  mine.on('pageerror', e => console.log('client:', e.message))
  await two.goto(at + '/two')
  for (let job; (job = queue.shift());) {
    const { name, size: [kind, width, height] } = job, file = `${(job.called ?? name).replaceAll('/', '-')}-${kind}`, words = []
    try {
      if (!mine.url().endsWith('/client')) { await mine.goto(at + '/client'); await mine.waitForFunction('window.ready') }
      await mine.setViewportSize({ width, height })
      let tree = job.tree
      if (!tree) {
        const e = open({ files: F, page: name, style, screen: { width, height }, app: job.state?.params && { params: job.state.params } }); e.shell = false; e.draw()
        if (job.state) inState(e, job.state)
        for (let i = 0; i < 3; i++) { const says = await mine.evaluate(j => window.lay(j), JSON.stringify(e.tree)), z = says.filter(s => s.size); if (!z.length) break; for (const s of z) e.sizes.set(s.size, { w: s.w, h: s.h }); e.draw() }
        trust(e); tree = e.tree
      }
      // The server's words.
      each(tree.kids, n => { if (n.t === 'trusted') { words.push([JSON.stringify(n.do), n.do?.show === 'pairing' ? 'http://192.168.1.20:1897/#K7QM-2VXP\nK7QM-2VXP\nhttp://192.168.1.20:1897' : n.words]); delete n.words } })
      const json = JSON.stringify(tree)
      await mine.evaluate(([j, w]) => window.lay(j, w), [json, words])
      const places = JSON.parse(await mine.evaluate(() => window.paint()))
      const [b, times] = native ? await drawn(file, width, height, words, json) : [await mine.screenshot({ path: `${out}/${file}-client.png` }), await mine.evaluate(j => window.time(j), json)]
      await ref.setViewportSize({ width, height }); await ref.goto(at + '/ref')
      await ref.evaluate(([h, s]) => { const v = document.querySelector('#v'); v.style.cssText = s; v.innerHTML = h }, [body(worded(tree, words)), `background:${typeof tree.style.bg === 'object' ? `linear-gradient(${tree.style.bg.angle}deg,${[tree.style.bg.from, tree.style.bg.via, tree.style.bg.to].filter(Boolean)})` : tree.style.bg};color:${tree.style.text};font:${tree.style.size}px/1.45 'v-${tree.style.font}',sans-serif`])
      await ref.evaluate(() => document.fonts.ready); await ref.evaluate(opened)
      const boxes = await ref.evaluate(settle)
      const a = await ref.screenshot({ path: `${out}/${file}-html.png` })
      const [off, sum] = await two.evaluate(compare, [a, b].map(x => 'data:image/png;base64,' + x.toString('base64')))
      const moved = []
      for (const p of places) { const r = boxes[p.k]?.shift(); if (!r) continue; const d = Math.max(...r.map((v, i) => Math.abs(v - p.at[i]))); if (d > near) moved.push({ k: p.k, d, html: r.map(v => +v.toFixed(near < .5 ? 3 : 1)), client: p.at.map(v => +v.toFixed(near < .5 ? 3 : 1)) }) }
      results.push({ file, off, sum, moved, times, nodes: places.length, kb: json.length / 1024 })
      fs.writeFileSync(`${out}/${file}.json`, JSON.stringify({ tree, moved }))
    } catch (x) { results.push({ file, off: 100, sum: 0, moved: [], times: [0, 0, 0], error: String(x.message).split('\n')[0] }) }
  }
  await ctx.close()
}))
results.sort((a, b) => b.off - a.off)
for (const r of results) if (r.error || r.off > .3 || r.moved.length) { console.log(`${r.file}  ${r.error ?? `${r.off.toFixed(2)}% differ, ${r.moved.length} of ${r.nodes} boxes elsewhere`}`); for (const m of r.moved.slice(0, 3)) console.log(`    ${m.k}  html ${m.html}  client ${m.client}`) }
const ok = results.filter(r => !r.error), mid = q => ok.map(r => r.times[q]).sort((a, b) => a - b)[ok.length >> 1]?.toFixed(2)
console.log(`\n${results.length} pictures: ${results.filter(r => !r.error && r.off <= .3).length} within 0.3%, ${results.filter(r => !r.error && !r.moved.length).length} with every box in its place; on average ${(ok.reduce((a, r) => a + r.off, 0) / ok.length).toFixed(2)}% of the points differ`)
console.log(`half of them take less than: read and lay out ${mid(0)} ms, make the picture ${mid(1)} ms, paint ${mid(2)} ms`)
if (worst) {
  const p = await browser.newPage({ viewport: { width: 1640, height: 100 } }), top = results.filter(r => !r.error).slice(0, worst)
  await p.goto(at + '/two')
  await p.setContent(`<style>body{margin:8px;background:#777;font:12px sans-serif;color:#fff;display:flex;flex-wrap:wrap;gap:8px}img{height:400px}</style>` + top.map(r => `<div>${r.file} ${r.off.toFixed(2)}%<br><img src="${at}/out/${r.file}-html.png"> <img src="${at}/out/${r.file}-client.png"></div>`).join(''), { waitUntil: 'load' })
  await p.screenshot({ path: `${out}/worst${parts > 1 ? part : ''}.png`, fullPage: true })
  console.log(`the worst are in ${path.relative(process.cwd(), out)}/worst${parts > 1 ? part : ''}.png, the page as html left and as the client right`)
}
await browser.close(); server.close()

// Trees by hand: every property at least once, and the ones that meet in odd ways.
function rare() {
  let n = 0
  const N = (t, p = {}, ...kids) => ({ t, k: 'n' + ++n, ...p, ...(kids.length ? { kids } : {}) }), T = (text, p = {}) => N('text', { text, ...p }), W = (...kids) => ({ style: { bg: '#f3efe6', text: '#1c1a17', accent: '#c61b36', font: 'sans', size: 14 }, kids: [N('col', { pad: 24, gap: 20, w: 'fill' }, ...kids)] })
  const box = p => N('col', { w: 90, h: 60, bg: '#ffffff', ...p }), LONG = 'The quick brown fox jumps over the lazy dog, and then it does so again because nobody was looking the first time.'
  const fade = { from: '#ff8a00', to: '#e52e71', angle: 135 }, three = { from: '#2b5cff', via: '#ffffff', to: '#e52e71', angle: 90 }
  const six = { stops: [['#ff8a00', 0], ['#e52e71', .2], ['#ffffff', .45], ['#2b5cff', .6], ['#1c1a17', .8], ['#ffcc00', 1]], angle: 90 }, hard = { stops: [['#c61b36', .3], ['#ffffff', .3], ['#ffffff', .7], ['#2b5cff', .7]], angle: 90 }, round = { stops: [['#ffffff', 0], ['#ff8a00', .5], ['#e52e71', 1]], angle: 180, round: .5, at: [.5, .5] }
  return {
    boxes: W(
      N('row', { gap: 24, wrap: true }, box({ shadow: { x: 4, y: 4, blur: 0, color: '#1c1a17' } }), box({ shadow: { x: 0, y: 8, blur: 24, color: '#00000055' }, radius: 12 }), box({ shadow: { x: 0, y: 2, blur: 6, spread: 4, color: '#2b5cff88' }, radius: 6 }), box({ shadow: { x: -6, y: -6, blur: 0, spread: -2, color: '#e52e71' } }), box({ bg: '#ffffff40', shadow: { x: 0, y: 6, blur: 12, color: '#000000aa' }, radius: 20 })),
      N('row', { gap: 24, wrap: true }, box({ border: '#1c1a17', borderW: 3 }), box({ border: '#1c1a17', borderW: 3, borders: 'b' }), box({ border: '#c61b36', borderW: 4, borders: 'tl', radius: 14 }), box({ border: '#c61b36', borderW: 6, radius: [20, 0, 20, 0] }), box({ border: '#1c1a1780', borderW: 1.5, radius: 30 }), box({ border: '#1c1a17', borders: 'lr', borderW: 2, radius: 100 })),
      N('row', { gap: 24, wrap: true }, box({ bg: fade }), box({ bg: three, radius: 16 }), box({ bg: { ...fade, angle: 0 }, w: 200, h: 30 }), box({ bg: { ...fade, angle: 45 }, w: 200, h: 30 }), box({ bg: { from: '#ffffff00', to: '#1c1a17', angle: 180 } })),
      N('row', { gap: 24, wrap: true }, N('col', { opacity: .5, bg: '#1c1a17', pad: 10 }, N('col', { bg: '#e52e71', w: 60, h: 40, radius: 8 })), box({ opacity: .3, border: '#1c1a17', borderW: 5 }), N('col', { clip: true, w: 90, h: 60, radius: 20, bg: '#2b5cff' }, N('col', { bg: '#ffcc00', w: 200, h: 30 })), N('col', { clip: true, w: 90, h: 60, border: '#1c1a17', borderW: 4, radius: 20 }, N('col', { bg: fade, w: 'fill', h: 100 }))),
      N('stack', { w: 320, h: 90, bg: three, radius: 10 }, T('Behind the frost', { x: 20, y: 34, size: 20, weight: 700, color: '#1c1a17' }), N('col', { x: 60, y: 14, w: 120, h: 62, bg: '#ffffff44', frost: 6, radius: 12, border: '#ffffff88' }))),
    text: W(
      N('row', { gap: 24, align: 'start', wrap: true }, N('col', { w: 220, gap: 10, bg: '#fff', pad: 10 }, T(LONG), T(LONG, { lines: 1 }), T(LONG, { lines: 2, weight: 600 }), T('one\ntwo\n\nfour'), T('Averyveryverylongwordthatdoesnotfitanywhereinhere yes')), N('col', { w: 260, gap: 10 }, T(LONG, { align: 'center', size: 13 }), T(LONG, { align: 'end', leading: 1.1 }), T('Tracked out', { track: 4, upper: true, size: 12 }), T('Closer', { track: -1, size: 30, weight: 800 }), T('straße, Ünal & œuvre', { upper: true }))),
      N('row', { gap: 20, align: 'baseline', wrap: true }, T('Under', { underline: true }), T('Struck', { strike: true, size: 22 }), T('Slanted', { italic: true, font: 'serif', size: 26 }), T('Gradient', { size: 40, weight: 800, color: fade }), T('mono', { mono: true }), T('px', { font: 'pixel', size: 12 })),
      N('text', { size: 18, runs: [N('run', { text: 'Parts of ' }), N('run', { text: 'one', weight: 700, color: '#c61b36' }), N('run', { text: ' text with a ' }), N('run', { text: 'marked bit', bg: '#ffcc00' }), N('run', { text: ', a small one', size: 11 }), N('run', { text: ' and ', italic: true }), N('run', { text: 'a link that goes over the end of the line because there is more to say here than fits', underline: true, color: '#2b5cff' }), N('run', { text: '.' })] }),
      N('row', { gap: 12, wrap: true }, ...['sans', 'serif', 'mono', 'grotesk', 'geo', 'rounded', 'didone', 'slab', 'display', 'black', 'condensed', 'type', 'hand', 'script', 'pixel', 'terminal'].map(font => N('col', { bg: '#fff' }, T('Hamburg 16', { font, size: 20 }))))),
    sizes: W(
      N('row', { gap: 10, w: 'fill', bg: '#fff' }, N('col', { w: '25%', h: 20, bg: '#c61b36' }), N('col', { w: '50%', h: 20, bg: '#2b5cff' }), N('col', { grow: true, h: 20, bg: '#ffcc00' })),
      N('row', { gap: 10, w: 'fill', bg: '#fff' }, N('col', { grow: 1, minW: 80, maxW: 120, h: 20, bg: '#c61b36' }), N('col', { grow: 3, h: 20, bg: '#2b5cff', pad: [30, 0] }), N('space', { w: 10 }), N('col', { grow: 1, h: 20, bg: '#ffcc00' })),
      N('row', { gap: 6, w: 'fill', bg: '#fff', justify: 'between' }, T('left'), N('space'), T('right after space'), T('end')),
      N('row', { gap: 6, w: 'fill', bg: '#fff', justify: 'around', h: 50, align: 'end' }, T('a'), T('b', { size: 24 }), T('c')),
      N('row', { gap: 8, h: 90, w: 'fill', align: 'stretch' }, N('col', { bg: '#fff', w: 60, h: 'fill' }), N('col', { bg: '#fff', w: 60, justify: 'end' }, T('low')), N('col', { bg: '#fff', w: 60, justify: 'between' }, T('top'), T('foot')), N('col', { grow: true, bg: '#fff', align: 'end', justify: 'center' }, T('right'))),
      N('grid', { cols: [80, 'fill', 'hug'], gap: 8 }, ...['#c61b36', '#2b5cff', '#ffcc00', '#ffffff', '#1c1a17', '#888888'].map((bg, i) => N('col', { bg, minH: 20 + i * 4 }, T(i % 3 === 2 ? 'hugged' : 'x')))),
      N('grid', { minCol: 120, gap: [6, 14] }, ...Array.from({ length: 7 }, (_, i) => N('col', { bg: '#fff', pad: 8 }, T('Cell ' + i)))),
      N('col', { h: 160, w: 200, bg: '#fff', gap: 4 }, T('Head'), N('scroll', { w: 'fill', gap: 4 }, ...Array.from({ length: 12 }, (_, i) => T('Row ' + i))), T('Foot')),
      N('stack', { w: 220, h: 70, bg: '#fff', align: 'end', justify: 'center' }, N('col', { w: '50%', h: '100%', bg: '#ffcc00' }), T('over'), N('col', { x: 4, y: 4, w: 20, h: 20, bg: '#c61b36' }))),
    fields: W(
      N('entry', { value: 'What was written', w: 260 }), N('entry', { placeholder: 'What to write', w: 260, pad: [12, 0], h: 36, bg: '#fff', border: '#1c1a1744', radius: 8 }), N('entry', { value: 'Several lines\nof words, which go on long enough to break somewhere', lines: 4, w: 260, pad: 10, bg: '#fff' }),
      N('entry', { value: '42', w: 120, h: 50, align: 'end', size: 28, weight: 700 }), N('entry', { value: LONG, w: 160, bg: '#fff' }), N('row', { gap: 8, w: 'fill', bg: '#fff', pad: 8 }, N('icon', { name: 'search', size: 16 }), N('entry', { grow: true, placeholder: 'Find' }))),
    shapes: W(
      N('draw', { w: 300, h: 120, bg: '#fff' }, N('path', { d: 'M10 60C60 -20 120 140 170 60', stroke: '#c61b36', strokeW: 4 }), N('circle', { cx: 220, cy: 60, r: 30, fill: fade, stroke: '#1c1a17' }), N('arc', { cx: 270, cy: 60, r: 20, from: -90, to: 150, stroke: '#2b5cff', strokeW: 6, cap: 'butt' }), N('line', { x1: 10, y1: 110, x2: 290, y2: 110, stroke: '#1c1a17', dash: [8, 4, 1, 4], strokeW: 2 }), N('poly', { points: [[20, 20], [60, 10], [50, 40]], closed: true, fill: '#ffcc00' }), N('rect', { x: 90, y: 10, w: 40, h: 30, r: 8, fill: three, opacity: .6 }), N('label', { x: 150, y: 90, text: 'centre', anchor: 'center', base: 'middle', size: 16 })),
      N('draw', { w: 'fill', h: 120, view: [100, 50], bg: '#fff' }, N('circle', { cx: 50, cy: 25, r: 20, fill: '#2b5cff33', stroke: '#2b5cff', strokeW: 1 }), N('label', { x: 50, y: 25, text: 'View', anchor: 'center', base: 'middle', size: 8 })),
      N('row', { gap: 12 }, ...['search', 'plus', 'check', 'heart', 'star'].map(name => N('icon', { name, size: 24, color: '#c61b36' })), N('icon', { name: 'calendar', size: 48, stroke: 1 })), N('image', { w: 80, h: 50, radius: 10, src: "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%2240%22%3E%3Crect width=%2250%22 height=%2240%22 fill=%22red%22/%3E%3Crect x=%2250%22 width=%2250%22 height=%2240%22 fill=%22blue%22/%3E%3C/svg%3E" })),
    layers: W(T(LONG), N('row', { gap: 20 }, N('stack', { bg: '#fff', pad: 8, w: 'hug' }, T('Opens'), N('layer', { place: 'under', bg: '#1c1a17', color: '#fff', pad: 10, radius: 8, gap: 6, w: 160, shadow: { x: 0, y: 8, blur: 24, color: '#00000066' } }, T('First'), T('Second')))), N('layer', { place: 'bottom', dim: true, bg: '#fff', w: 320, maxW: '90%', pad: 20, radius: [16, 16, 0, 0], gap: 8 }, T('A sheet', { size: 20 }), T('over the page, which is dim'))),
    ramps: W(
      N('row', { gap: 24, wrap: true }, box({ bg: six }), box({ bg: { ...six, angle: 45 }, radius: 16 }), box({ bg: hard, w: 160 }), box({ bg: round, radius: 14, w: 140, h: 90 }), box({ bg: { ...round, round: .9, at: [.2, .3] }, w: 140, h: 90, border: '#1c1a17' }), box({ bg: '#fff', border: six, borderW: 6, radius: 12 })),
      N('row', { gap: 24, wrap: true }, T('Many colours', { size: 36, weight: 800, color: six }), T('From the middle', { size: 36, weight: 800, color: round }), box({ opacity: .5, bg: six })),
      N('draw', { w: 320, h: 110, bg: '#fff' }, N('rect', { x: 10, y: 10, w: 90, h: 60, r: 8, fill: six }), N('circle', { cx: 150, cy: 50, r: 36, fill: round }), N('rect', { x: 200, y: 20, w: 100, h: 60, fill: { ...round, round: .9, at: [.3, .3] } }), N('path', { d: 'M10 100H300', stroke: '#1c1a17' }), N('arc', { cx: 150, cy: 50, r: 44, from: 0, to: 270, stroke: { ...six, angle: 90 }, strokeW: 5 }))),
    turns: W(
      N('row', { gap: 24 }, N('stack', { w: 40, h: 120, bg: '#fff' }, T('Along the side', { x: -40, y: 50, w: 120, turn: -90, align: 'center' })), T('A little askew', { turn: 8, bg: '#ffcc00', size: 20, pad: 8 }), T('Room', { bg: '#fff', pad: [4, 14], minH: 50 })),
      N('draw', { w: 320, h: 200, bg: '#fff' }, N('rect', { x: 20, y: 20, w: 60, h: 30, r: 6, fill: '#2b5cff', turn: 30 }), N('rect', { x: 100, y: 20, w: 60, h: 30, fill: fade, turn: 30 }), N('line', { x1: 180, y1: 40, x2: 240, y2: 40, stroke: '#c61b36', strokeW: 4, turn: 45 }), N('line', { x1: 260, y1: 40, x2: 300, y2: 40, stroke: '#1c1a17', strokeW: 3, turn: [90, 260, 40] }), N('arc', { cx: 50, cy: 110, r: 24, from: 0, to: 120, stroke: '#2b5cff', strokeW: 6, turn: 60 }), N('poly', { points: [[100, 90], [150, 90], [125, 130]], closed: true, fill: '#ffcc00', turn: 180 }), N('path', { d: 'M180 90h50v30h-20z', fill: '#c61b36', turn: 20 }), N('label', { x: 280, y: 120, text: 'Upward', turn: -90, size: 16 }), N('label', { x: 160, y: 180, text: 'Middle', turn: 15, size: 16, anchor: 'center', base: 'middle' }))),
    groups: W(
      N('draw', { w: 320, h: 200, bg: '#fff' }, N('group', { x: 20, y: 20, clip: 'M0 0H120V70H0Z' }, N('rect', { x: -10, y: 10, w: 60, h: 30, fill: '#2b5cff' }), N('circle', { cx: 100, cy: 60, r: 30, fill: fade }), N('line', { x1: -20, y1: 60, x2: 200, y2: 0, stroke: '#1c1a17', strokeW: 3 }), N('label', { x: 90, y: 20, text: 'Cut off here', size: 16 }), N('rect', { x: 60, y: 10, w: 20, h: 20, r: 6, fill: '#ffcc00' })),
        N('group', { x: 230, y: 60, turn: 20, clip: 'M0 -45A45 45 0 1 1 0 45A45 45 0 1 1 0 -45Z' }, N('rect', { x: -60, y: -60, w: 120, h: 60, fill: six }), N('rect', { x: -60, y: 0, w: 120, h: 60, fill: '#1c1a17' }), N('group', { x: 10, turn: 45, clip: 'M-20 -20H20V20H-20Z' }, N('circle', { cx: 0, cy: 0, r: 26, fill: '#ffffff' }))),
        N('group', { x: 60, y: 150, turn: -10 }, N('rect', { x: -30, y: -20, w: 60, h: 40, r: 8, fill: '#c61b36' }), N('label', { x: 0, y: 0, text: 'Group', color: '#ffffff', anchor: 'center', base: 'middle', size: 14 })),
        N('path', { d: 'M130 120h60v60h-60zM145 135h30v30h-30z', evenodd: true, fill: '#2b5cff' }), N('poly', { points: [[240, 120], [262, 184], [206, 144], [274, 144], [218, 184]], evenodd: true, fill: '#c61b36' }))),
    inner: W(
      N('row', { gap: 24, wrap: true }, box({ shadow: { inner: true, x: 0, y: 3, blur: 8, color: '#00000088' } }), box({ radius: 16, border: '#1c1a17', borderW: 3, shadow: { inner: true, x: 0, y: 2, blur: 10, spread: 2, color: '#2b5cff' } }), box({ radius: 12, shadow: { inner: true, x: 4, y: 4, blur: 0, color: '#c61b36' } }), box({ bg: '#1c1a17', radius: 30, shadow: { inner: true, x: 0, y: -4, blur: 12, spread: 4, color: '#ffffff88' } })),
      N('row', { gap: 20, wrap: true }, N('entry', { value: '12.50', mono: true, w: 120 }), N('entry', { value: 'Slanted words', italic: true, w: 160, border: '#1c1a17', borders: 'b' }), N('entry', { value: 'Apart', track: 3, w: 160, bg: '#fff' }), N('entry', { value: 'Two lines\nwith room', lines: 3, leading: 2, w: 160, bg: '#fff' }))),
    goals: W(
      N('scroll', { dir: 'x', w: 200, gap: 8, bg: '#fff', to: 'c', goal: [6], pad: 6 }, ...Array.from({ length: 12 }, (_, i) => N('col', { w: 50, h: 30, bg: i === 6 ? '#c61b36' : '#ddd' }))),
      N('scroll', { h: 120, w: 200, gap: 4, bg: '#fff', to: 'x', goal: [1, 9], pad: 6 }, T('Head'), N('col', { gap: 4 }, ...Array.from({ length: 24 }, (_, i) => T('Row ' + i)))),
      N('scroll', { h: 80, w: 200, gap: 4, bg: '#fff', to: '90', goal: 90 }, ...Array.from({ length: 24 }, (_, i) => T('Row ' + i))),
      N('scroll', { dir: 'x', w: 200, gap: 8, bg: '#fff', stick: 'end' }, ...Array.from({ length: 12 }, (_, i) => N('col', { w: 50, h: 30, bg: i === 11 ? '#c61b36' : '#ddd' })))),
    side: W(T(LONG), N('layer', { place: 'right', bg: '#1c1a17', color: '#fff', w: 220, pad: 20 }, T('At the side'))),
    words: W(N('markdown', { text: '# Heading\n\nA paragraph with **bold**, *slanted*, `code` and [a link](https://example.com).\n\n- one\n- two\n  - deeper\n\n1. first\n2. second\n\n> A quote\n> of two lines\n\n```js\nconst x = 1 // here\n```\n\n| Name | Count |\n|---|---:|\n| Apples | 12 |\n| Pears | 7 |\n\n- [x] done\n- [ ] not yet' }), N('code', { text: 'fn main() {\n    print("a line that is rather long and will not fit on a phone at all")\n}\n', lang: 'blood', bg: '#fff' })),
  }
}
