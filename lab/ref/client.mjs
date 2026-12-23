// Draws pages twice, as lab/ref/html.mjs shows them and as the client in packages/client does, and says where they
// differ: how many points of the picture, and which boxes stand somewhere else. Build the client first: scripts/build-sheet.sh
//   node lab/ref/client.mjs library/start kit       folders or files; without any, everything in library
//   --style noir   --narrow or --wide only one of them   --scale 2   --out DIR   --worst 12 how many pairs to put on the sheet
//   --part 1/3   only every third, so that several of these can run side by side
//   --tree FILE.json   trees that are there already, `{ "name": TREE }`
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'
import { chromium } from 'playwright-core'
import { files as all, ROOT } from './files.mjs'
import { open } from './runtime.mjs'
import { body } from './html.mjs'
import { FACES, PIECES } from '../../apps/web/shell/faces.js'

const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args.splice(i, 2)[1] }, flag = n => { const i = args.indexOf('--' + n); return i >= 0 && !!args.splice(i, 1) }
const style = opt('style', 'night'), scale = +opt('scale', 1), out = path.resolve(opt('out', ROOT + '/lab/out/client')), worst = +opt('worst', 8), trees = opt('tree'), [part, parts] = opt('part', '1/1').split('/').map(Number), more = opt('library')
const only = flag('narrow') ? 'narrow' : flag('wide') ? 'wide' : null, sizes = [['wide', 1200, 800], ['narrow', 390, 844]].filter(s => !only || s[0] === only)
const built = ROOT + '/dist/sheet'
if (!fs.existsSync(built + '/sheet.wasm')) { console.log('build the client first: scripts/build-sheet.sh'); process.exit(1) }
fs.mkdirSync(out, { recursive: true })

// What there is to draw: pages by their path, or trees.
const F = all()
if (more) for (const f of fs.readdirSync(more, { recursive: true })) if (f.endsWith('.jsx')) F.set('apps/' + path.basename(f, '.jsx'), fs.readFileSync(path.join(more, f), 'utf8'))
const jobs = []
if (trees) for (const [name, tree] of Object.entries(JSON.parse(fs.readFileSync(trees, 'utf8')))) for (const s of sizes) jobs.push({ name, size: s, tree })
else {
  const ids = args.length ? args.flatMap(a => { const d = path.join(ROOT, a); return fs.existsSync(d) && fs.statSync(d).isDirectory() ? fs.readdirSync(d, { recursive: true }).filter(f => f.endsWith('.jsx')).map(f => a.startsWith('library') ? 'apps/' + path.basename(f, '.jsx') : `${a.replace(/\/$/, '')}/${f.slice(0, -4)}`) : [a.replace(/^library\/.*\//, 'apps/').replace(/\.jsx$/, '')] }) : [...F.keys()].filter(k => k.startsWith('apps/'))
  for (const name of ids) for (const s of sizes) jobs.push({ name, size: s })
}

if (parts > 1) jobs.splice(0, jobs.length, ...jobs.filter((_, i) => (i >> 1) % parts === part - 1))

// The reference uses the files the client uses, or every width would differ a little.
const faces = Object.values(FACES).flatMap(f => { const [name, ...more] = f.split(' '), [, font, weight, slant] = name.match(/^(\w+)-(\d+)(i?)$/); return ['', ...more].map(p => `@font-face{font-family:"v-${font}";font-weight:${weight};font-style:${slant ? 'italic' : 'normal'};src:url("/fonts/${name}${p && '-' + p}.woff2") format("woff2");unicode-range:${PIECES[p]}}`) }).join('\n')
const REF = `<!doctype html><meta charset="utf-8"><style>${faces}
*{box-sizing:border-box;font-synthesis:none}html,body{height:100%;margin:0}.md p,.md h3,.md ul{margin:0 0 .6em}#v{height:100%;display:flex;flex-direction:column;overflow-y:auto;scrollbar-width:none;position:relative}#v>*{flex-shrink:0}</style><body><div id="v"></div>`
const CLIENT = `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;height:100%;overflow:hidden}canvas{display:block;width:100vw;height:100vh}</style><canvas></canvas><script type="module">
import { Core, Painter, Fonts } from '/sheet.js'
const icons = new Map((await (await fetch('/icons.txt')).text()).trim().split('\\n').map(l => [l.slice(0, l.indexOf(' ')), l.slice(l.indexOf(' ') + 1)]))
const core = await Core.open(await fetch('/sheet.wasm')), fonts = new Fonts('/fonts/', () => {}), painter = new Painter(document.querySelector('canvas'), { fonts, icons, repaint() {} })
const probe = document.createElement('canvas').getContext('2d')
const measure = (face, word) => { probe.font = '100px "Noto Color Emoji",system-ui,sans-serif'; return probe.measureText(word).width / 100 }
window.lay = json => { painter.size(innerWidth, innerHeight, devicePixelRatio); core.size(innerWidth, innerHeight, devicePixelRatio, [0, 0, 0, 0], true); core.show(json); core.prepare(measure); core.paint(1000); return core.says() }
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
  for (const e of document.querySelectorAll('[data-stick]')) e.scrollTop = e.scrollHeight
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

const results = [], queue = [...jobs]
await Promise.all(Array.from({ length: Math.min(4, jobs.length) }, async () => {
  const ctx = await browser.newContext({ deviceScaleFactor: scale }), [ref, mine, two] = [await ctx.newPage(), await ctx.newPage(), await ctx.newPage()]
  mine.on('pageerror', e => console.log('client:', e.message))
  await two.goto(at + '/two')
  for (let job; (job = queue.shift());) {
    const { name, size: [kind, width, height] } = job, file = `${name.replaceAll('/', '-')}-${kind}`
    try {
      if (!mine.url().endsWith('/client')) { await mine.goto(at + '/client'); await mine.waitForFunction('window.ready') }
      await mine.setViewportSize({ width, height })
      let tree = job.tree
      if (!tree) {
        const e = open({ files: F, page: name, style, screen: { width, height } }); e.shell = false; e.draw()
        for (let i = 0; i < 3; i++) { const says = await mine.evaluate(j => window.lay(j), JSON.stringify(e.tree)), z = says.filter(s => s.size); if (!z.length) break; for (const s of z) e.sizes.set(s.size, { w: s.w, h: s.h }); e.draw() }
        tree = e.tree
      }
      const json = JSON.stringify(tree)
      await mine.evaluate(j => window.lay(j), json)
      const places = JSON.parse(await mine.evaluate(() => window.paint()))
      const b = await mine.screenshot({ path: `${out}/${file}-client.png` })
      const times = await mine.evaluate(j => window.time(j), json)
      await ref.setViewportSize({ width, height }); await ref.goto(at + '/ref')
      await ref.evaluate(([h, s]) => { const v = document.querySelector('#v'); v.style.cssText = s; v.innerHTML = h }, [body(tree), `background:${typeof tree.style.bg === 'object' ? `linear-gradient(${tree.style.bg.angle}deg,${[tree.style.bg.from, tree.style.bg.via, tree.style.bg.to].filter(Boolean)})` : tree.style.bg};color:${tree.style.text};font:${tree.style.size}px/1.45 'v-${tree.style.font}',sans-serif`])
      const boxes = await ref.evaluate(settle)
      const a = await ref.screenshot({ path: `${out}/${file}-html.png` })
      const [off, sum] = await two.evaluate(compare, [a, b].map(x => 'data:image/png;base64,' + x.toString('base64')))
      const moved = []
      for (const p of places) { const r = boxes[p.k]?.shift(); if (!r) continue; const d = Math.max(...r.map((v, i) => Math.abs(v - p.at[i]))); if (d > .6) moved.push({ k: p.k, d, html: r.map(v => +v.toFixed(1)), client: p.at.map(v => +v.toFixed(1)) }) }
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
