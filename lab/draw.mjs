// Draws the screens check.mjs kept, with the web client, many to a sheet: each wide and on a phone.
//   node lab/draw.mjs dist/site SCREENS.json OUTDIR FIRST_SHEET EVERY_NTH
import fs from 'node:fs'
import http from 'node:http'
import { createRequire } from 'node:module'
import { extname, join } from 'node:path'
import { dress } from './looks.mjs'
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? import.meta.url)('playwright-core')
const [site, from, out, first = 0, nth = 1] = process.argv.slice(2)
export const COLS = 4, ROWS = 4, W = 640, H = 427, P = 208, GAP = 8
const list = JSON.parse(fs.readFileSync(from)), per = COLS * ROWS
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm' }
const GRID = `<!doctype html><body style="margin:0;background:#000"><style>iframe{position:absolute;border:0;transform-origin:0 0}</style>`
const srv = http.createServer((q, r) => { const p = new URL(q.url, 'http://x').pathname; if (p === '/grid') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end(GRID) } try { const b = fs.readFileSync(join(site, p)); r.writeHead(200, { 'Content-Type': T[extname(p)] ?? 'application/octet-stream' }); r.end(b) } catch { r.writeHead(404); r.end() } }).listen(0)
await new Promise(d => srv.once('listening', d))
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome-stable', headless: true })
const page = await b.newPage({ viewport: { width: COLS * (W + P + GAP * 2), height: ROWS * (H + GAP) } })
page.on('pageerror', e => console.log('ERR', e.message))
await page.goto(`http://127.0.0.1:${srv.address().port}/grid`)
await page.evaluate(async ({ COLS, ROWS, W, H, P, GAP, BAR }) => {
  self.ports = []
  const env = { id: 'e', name: 'Lab', url: 'http://this-page.invalid', token: 't', client: 'labaaaaaaaaaaaaa' }
  const seats = new Map(), ready = []
  addEventListener('message', ev => { if (ev.data !== 'vampi') return; const s = seats.get(ev.source); const { port1, port2 } = new MessageChannel(); port1.onmessage = ({ data: m }) => { port1.postMessage({ id: m.id, trouble: '' }); if (m.t === 'live') s.done() }; ports[s.n] = port1; ev.source.postMessage(env, '*', [port2]) })
  let n = 0
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) for (const slim of [false, true]) {
    const f = document.createElement('iframe'), k = H / 800
    // The client's own bar with the server's name is not part of the page.
    const box = document.createElement('div')
    box.style.cssText = `position:absolute;overflow:hidden;width:${slim ? P : W}px;height:${H}px;left:${c * (W + P + GAP * 2) + (slim ? W + GAP : 0)}px;top:${r * (H + GAP)}px`
    f.style.cssText = `width:${slim ? 390 : 1200}px;height:${800 + BAR}px;top:${-BAR * k}px;transform:scale(${k})`
    f.src = 'app/index.html'; box.append(f); document.body.append(box)
    ready.push(new Promise(done => seats.set(f.contentWindow, { n: n++, done })))
  }
  await Promise.all(ready)
}, { COLS, ROWS, W, H, P, GAP, BAR: 40 })
const frame = { frame: JSON.parse(fs.readFileSync(`${from}.frame`)) }
await page.evaluate(({ frame }) => { for (const p of ports) p.postMessage({ event: 'frame', data: JSON.stringify(frame) }) }, frame)
fs.mkdirSync(out, { recursive: true })
let done = 0
for (let s = +first; s * per < list.length; s += +nth) {
  const some = list.slice(s * per, (s + 1) * per).flatMap(p => { const d = dress(p); return [{ ...p.big, ...d }, { ...p.small, ...d }] })
  await page.evaluate(async some => { some.forEach((x, i) => ports[i].postMessage({ event: 'screen', data: JSON.stringify(x) })); await new Promise(d => setTimeout(d, 350)); await new Promise(d => requestAnimationFrame(() => requestAnimationFrame(d))) }, some)
  await page.screenshot({ path: `${out}/${String(s).padStart(3, '0')}.png` })
  done++
}
console.log(done, 'sheets')
await b.close(); srv.close()
