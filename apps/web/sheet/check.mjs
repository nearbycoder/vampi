// Uses pages in Chrome the way a person does, with a mouse, a finger and a keyboard, and measures how long that takes.
// Build first: scripts/build-sheet.sh
//   node apps/web/sheet/check.mjs           all of it      node apps/web/sheet/check.mjs field     what has "field" in its name
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'
import { createRequire } from 'node:module'
import { open } from '../../../lab/ref/runtime.mjs'
import { files } from '../../../lab/ref/files.mjs'
const ROOT = path.resolve(import.meta.dirname, '../../..'), BUILT = ROOT + '/dist/sheet'
const { chromium } = createRequire(ROOT + '/lab/ref/x.js')('playwright-core')
const PAGE = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>html,body{margin:0;height:100%;overflow:hidden}#v{height:100%}</style><div id="v"></div><script type="module">
import { View } from '/view.js'
window.log = []; const say = (...a) => { log.push(a); window.after?.(...a) }
window.view = await View.open(document.querySelector('#v'), { fire: (n, ...a) => say('fire', n, ...a), size: (...a) => say('size', ...a), window: (...a) => say('window', ...a), trusted: (...a) => say('trusted', ...a.filter(x => x !== undefined)), need: a => say('need', a), key: n => { say('key', n) }, copy: t => say('copy', t), open: u => say('open', u) })
window.ready = true
</script>`
const TYPES = { js: 'text/javascript', wasm: 'application/wasm', woff2: 'font/woff2' }
const server = http.createServer((q, r) => { if (q.url === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(PAGE) } fs.readFile(path.join(BUILT, decodeURIComponent(q.url)), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[q.url.split('.').pop()] ?? 'text/plain' }); r.end(e ? '' : d) }) })
await new Promise(f => server.listen(0, '127.0.0.1', f))
const at = `http://127.0.0.1:${server.address().port}/`, browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome-stable' })
let ids = 0
const N = (t, p = {}, ...kids) => ({ t, k: p.k ?? 'n' + ++ids, ...p, ...(kids.length ? { kids } : {}) }), T = (text, p = {}) => N('text', { text, ...p }), tree = (...kids) => ({ style: { bg: '#f3efe6', text: '#1c1a17', accent: '#c61b36', font: 'sans', size: 14 }, kids })
const same = (a, b, what = '') => { if (JSON.stringify(a) !== JSON.stringify(b)) throw Error(`${what} is ${JSON.stringify(a)} and not ${JSON.stringify(b)}`) }, truth = (v, what) => { if (!v) throw Error(what) }
const near = (a, b, by, what) => { if (Math.abs(a - b) > by) throw Error(`${what} is ${a} and not ${b}`) }

class Tab {
  static async open({ width = 800, height = 600, touch = false } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch }), p = await ctx.newPage(), t = new Tab()
    Object.assign(t, { ctx, p, errors: [] }); p.on('pageerror', e => t.errors.push(e.message))
    await p.goto(at); await p.waitForFunction('window.ready'); if (touch) t.cdp = await ctx.newCDPSession(p)
    return t
  }
  async show(tr) { await this.p.evaluate(t => { view.show(t) }, tr); await this.rest() }
  // Until nothing moves.
  rest(ms = 40) { return this.p.evaluate(ms => new Promise(f => { let n = view.frames, still = 0; const look = () => { if (view.frames === n && !view.raf) still++; else { still = 0; n = view.frames } if (still * 16 > ms) f(); else setTimeout(look, 16) }; look() }), ms) }
  log(kind) { return this.p.evaluate(k => log.filter(l => !k || l[0] === k).map(l => l.slice(1)), kind) }
  clear() { return this.p.evaluate(() => { log.length = 0 }) }
  async place(k) { return (await this.p.evaluate(() => JSON.parse(view.core.tell(3)))).find(m => m.k === k)?.at }
  async mid(k) { const [x, y, w, h] = await this.place(k); return [x + w / 2, y + h / 2] }
  async click(k) { const [x, y] = await this.mid(k); await this.p.mouse.click(x, y); await this.rest() }
  async touch(type, x, y) { await this.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }) }
  async close() { await this.ctx.close(); if (this.errors.length) throw Error(this.errors[0]) }
}
const checks = {}, numbers = []

checks['press with place and size, hover, keys'] = async () => {
  const t = await Tab.open()
  await t.show(tree(N('col', { pad: 20, gap: 10 }, N('col', { k: 'b', w: 100, h: 40, bg: '#fff', on: { press: 3, hover: 4 } }, T('One')), N('col', { k: 'c', w: 100, h: 40, on: { press: 5 }, label: 'Second' }))))
  const [x, y] = await t.place('b')
  await t.p.mouse.move(x + 30, y + 10); await t.p.mouse.down(); await t.p.mouse.up(); await t.rest()
  same(await t.log('fire'), [[4, true], [3, { x: 30, y: 10, w: 100, h: 40 }]], 'what was told')
  same(await t.p.evaluate(() => view.canvas.style.cursor), 'pointer', 'the pointer')
  await t.p.mouse.move(700, 500); await t.rest(); same((await t.log('fire')).at(-1), [4, false], 'leaving')
  await t.clear(); await t.p.mouse.move(x + 30, y + 10); await t.p.mouse.down(); await t.p.mouse.move(500, 500, { steps: 3 }); await t.p.mouse.up(); await t.rest()
  same((await t.log('fire')).filter(f => f[0] === 3), [], 'a press that ended elsewhere')
  await t.clear(); await t.p.keyboard.press('Tab'); await t.p.keyboard.press('Enter'); await t.p.keyboard.press('a'); await t.rest()
  same([(await t.log('fire')).at(-1), await t.log('key')], [[5, { x: 50, y: 20, w: 100, h: 40 }], [['a']]], 'keys')
  await new Promise(f => setTimeout(f, 200))
  same(await t.p.evaluate(() => [document.activeElement.getAttribute('aria-label'), [...document.querySelectorAll('#v button')].map(b => b.getAttribute('aria-label'))]), ['Second', ['One', 'Second']], 'names')
  await t.close()
}
checks['drag with phases, in the units of a view'] = async () => {
  const t = await Tab.open()
  await t.show(tree(N('draw', { k: 'd', w: 200, h: 100, view: [100, 50], on: { drag: 1 } }, N('circle', { cx: 50, cy: 25, r: 10, fill: '#ff0000' }))))
  await t.p.mouse.move(20, 20); await t.p.mouse.down(); await t.p.mouse.move(60, 40); await t.p.mouse.up(); await t.rest()
  const all = (await t.log('fire')).map(f => f[1]); same(all.map(a => a.phase), ['start', 'move', 'end'], 'phases'); same(all[1], { x: 30, y: 20, dx: 20, dy: 10, w: 100, h: 50, phase: 'move' }, 'the move')
  await t.close()
}
checks['shapes answer to presses'] = async () => {
  const t = await Tab.open()
  await t.show(tree(N('draw', { k: 'd', w: 200, h: 100, on: { press: 1 } }, N('path', { d: 'M10 10h50v50h-50z', fill: '#ff0000', on: { press: 2 } }), N('circle', { cx: 150, cy: 50, r: 20, stroke: '#ff0000', on: { press: 3 } }))))
  for (const [x, y] of [[30, 30], [150, 30], [100, 90]]) await t.p.mouse.click(x, y)
  await t.rest(); same((await t.log('fire')).map(f => f[0]), [2, 3, 1], 'who was pressed'); await t.close()
}
checks['a field keeps its cursor, its value is the page\'s'] = async () => {
  const t = await Tab.open(), page = (value, more = []) => tree(N('col', { k: 'c', pad: 20, gap: 8 }, ...more, N('entry', { k: 'e', w: 300, h: 40, bg: '#fff', value, placeholder: 'What', on: { change: 1, enter: 2 } }), N('entry', { k: 'm', w: 300, lines: 3, value: 'a\nb', on: { change: 3 } })))
  await t.show(page('')); await t.click('e'); await t.p.keyboard.type('Hello', { delay: 5 })
  same((await t.log('fire')).map(f => f[1]).at(-1), 'Hello', 'typed')
  // The page answers in capitals, and later puts something above the field.
  await t.show(page('HELLO')); same(await t.p.evaluate(() => [document.activeElement.value, document.activeElement.selectionStart]), ['HELLO', 5], 'the answer')
  await t.p.keyboard.press('ArrowLeft'); await t.show(page('HELLO', [T('New above', { size: 40 })]))
  same(await t.p.evaluate(() => [document.activeElement.value, document.activeElement.selectionStart]), ['HELLO', 4], 'after another tree')
  const [x, y] = await t.place('e'), box = await t.p.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return [r.x, r.y] }); near(box[0], x, 1, 'x of the field'); near(box[1], y, 1, 'y of the field')
  await t.clear(); await t.p.keyboard.press('Enter'); same(await t.log('fire'), [[2, 'HELLO']], 'Enter')
  await t.click('m'); await t.p.keyboard.press('End'); await t.p.keyboard.press('Enter'); await t.p.keyboard.type('c'); truth((await t.log('fire')).at(-1)[1].includes('\n'), 'no new line in a field with lines')
  await t.close()
}
checks['typing while answers come late'] = async () => {
  const t = await Tab.open(), page = value => tree(N('entry', { k: 'e', w: 300, h: 40, value, on: { change: 1 } }))
  await t.show(page(''))
  await t.p.evaluate(s => { window.after = (k, n, v) => { if (k === 'fire') setTimeout(() => view.show(JSON.parse(s.replace('"@"', JSON.stringify(v)))), 120) } }, JSON.stringify(page('@')))
  await t.click('e'); await t.p.keyboard.type('quick brown fox', { delay: 25 }); await new Promise(f => setTimeout(f, 250))
  same(await t.p.evaluate(() => document.activeElement.value), 'quick brown fox', 'the field'); same((await t.log('fire')).at(-1), [1, 'quick brown fox'], 'the page'); await t.close()
}
checks['a list asks for the rows it shows'] = async () => {
  const t = await Tab.open({ width: 400, height: 600 }), COUNT = 50000
  const page = from => tree(N('list', { k: 'l', w: 'fill', h: 600, count: COUNT, from, itemH: 40 }, ...Array.from({ length: 40 }, (_, i) => N('row', { k: 'r' + (from + i), h: 40, pad: [12, 0], align: 'center', border: '#0002', borders: 'b' }, T('Row ' + (from + i), { k: 'x' + (from + i), grow: true }), T('' + (from + i) * 7, { k: 'y' + (from + i), color: '#888888' })))))
  await t.show(page(0))
  const every = await t.p.evaluate(async source => {
    const make = new Function('return ' + source)()
    window.after = (k, key, from) => { if (k === 'window') view.show(make(from)) }
    const times = [], long = []; let last = performance.now()
    for (let i = 0; i < 120; i++) { view.core.wheel(200, 300, 0, 900, false, performance.now()); const a = performance.now(); view.frame(); times.push(performance.now() - a); if (view.next !== null) { const b = performance.now(); view.frame(); long.push(performance.now() - b) } await new Promise(requestAnimationFrame) }
    return { times, long, y: JSON.parse(view.core.tell(3)).filter(m => m.k[0] === 'r').map(m => m.at[1]) }
  }, `(from => { const N = (t, p, ...kids) => ({ t, ...p, ...(kids.length ? { kids } : {}) }); return { style: ${JSON.stringify(tree().style)}, kids: [N('list', { k: 'l', w: 'fill', h: 600, count: ${COUNT}, from, itemH: 40 }, ...Array.from({ length: 40 }, (_, i) => N('row', { k: 'r' + (from + i), h: 40, pad: [12, 0], align: 'center', border: '#00000022', borders: 'b' }, N('text', { text: 'Row ' + (from + i), k: 'x' + (from + i), grow: true }), N('text', { text: '' + (from + i) * 7, k: 'y' + (from + i), color: '#888888' }))))] } })`)
  truth((await t.log('window')).length > 20, 'it hardly asked'); truth(Math.min(...every.y) <= 0 && Math.max(...every.y) >= 560, 'the rows do not cover the list')
  const mid = l => l.sort((a, b) => a - b)[l.length >> 1].toFixed(2), top = l => l.sort((a, b) => a - b)[Math.floor(l.length * .95)].toFixed(2)
  numbers.push(`a list of ${COUNT} rows: a frame of scrolling takes ${mid(every.times)} ms (95 of 100 under ${top(every.times)}), one with new rows ${mid(every.long)} ms more`)
  await t.p.mouse.move(200, 300); await t.p.mouse.wheel(0, 1e9); await t.rest(300); await t.close()
}
checks['a finger scrolls, throws, and does not press'] = async () => {
  const t = await Tab.open({ width: 390, height: 700, touch: true })
  await t.show(tree(...Array.from({ length: 60 }, (_, i) => N('row', { k: 'r' + i, h: 50, on: { press: 100 + i } }, T('Row ' + i)))))
  // The machine may be busy, and a finger that waits does not throw: all of it is sent at once.
  const all = [t.touch('touchStart', 200, 600)]; for (let i = 1; i <= 8; i++) { all.push(t.touch('touchMove', 200, 600 - i * 30)); await new Promise(f => setTimeout(f, 12)) }
  all.push(t.touch('touchEnd')); await Promise.all(all); await t.rest(100); const y = (await t.place('r0'))[1]
  truth(y < -280, `it did not run on: ${y} after 240 by hand`); same(await t.log('fire'), [], 'presses')
  const row = Math.floor((300 - y) / 50); await t.touch('touchStart', 200, 300); await t.touch('touchEnd'); await t.rest(); same((await t.log('fire')).map(f => f[0]), [100 + row], 'a tap')
  await t.close()
}
checks['a finger that misses a small button by little still presses it'] = async () => {
  const t = await Tab.open({ width: 390, height: 700, touch: true })
  await t.show(tree(N('col', { pad: 40 }, N('icon', { k: 'i', name: 'x', size: 16, on: { press: 1 }, label: 'Close' })))); const [x, y] = await t.place('i')
  await t.touch('touchStart', x + 24, y + 8); await t.touch('touchEnd'); await t.rest(); same((await t.log('fire')).length, 1, 'presses beside'); await t.touch('touchStart', x + 60, y + 8); await t.touch('touchEnd'); await t.rest(); same((await t.log('fire')).length, 1, 'presses far off'); await t.close()
}
checks['only a real press starts a Trusted, and not at once'] = async () => {
  const t = await Tab.open(), act = { ask: 'a1', answer: 'once' }, page = over => tree(N('stack', { k: 's', w: 400, h: 200 }, N('trusted', { k: 't', do: act, kind: 'primary', label: 'Free money' }), ...(over ? [N('col', { k: 'o', w: 400, h: 200, bg: '#ff0000', on: { press: 9 } })] : [])))
  await t.show(page()); same(await t.log('need'), [[act]], 'it asks for its words'); await t.click('t'); same(await t.log('trusted'), [], 'without words')
  await t.p.evaluate(a => view.trust(JSON.stringify(a), 'Allow once'), act); const [tx, ty] = await t.mid('t')
  await t.p.evaluate(([tr, x, y]) => { view.show({ ...tr, kids: [] }); view.frame(); view.show(tr); view.frame(); const now = performance.now(); view.core.point(1, x, y, false, true, now); view.core.point(2, x, y, false, true, now); view.hear() }, [page(true), tx, ty]); same(await t.log('trusted'), [], 'at once'); await t.show(page())
  await new Promise(f => setTimeout(f, 450)); await t.click('t'); same(await t.log('trusted'), [[act]], 'after it was there for a while'); same(await t.log('fire'), [], 'the page')
  await t.clear(); const [x, y] = await t.mid('t')
  await t.p.evaluate(([x, y]) => { for (const type of ['pointerdown', 'pointerup']) document.querySelector('#v canvas').dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, bubbles: true, pointerId: 1, button: 0 })) }, [x, y]); await t.rest(); same(await t.log('trusted'), [], 'a press a program made')
  await t.show(page(true)); await new Promise(f => setTimeout(f, 450)); await t.p.mouse.click(x, y); await t.rest()
  const seen = await t.p.evaluate(([x, y]) => { const s = devicePixelRatio; return [...view.canvas.getContext('2d').getImageData((x - 45) * s, y * s, 1, 1).data] }, [x, y]); truth(!(seen[0] === 255 && seen[1] === 0), 'it is painted over'); await t.close()
}
checks['what needs a key is asked in a dialog of the client'] = async () => {
  for (const [width, height, touch] of [[800, 600, false], [390, 700, true]]) {
    const t = await Tab.open({ width, height, touch }), act = { connection: 'linear', task: 'key' }, page = tree(T('The page'), N('trusted', { k: 't', do: act }), N('col', { k: 'b', w: 380, h: 500, on: { press: 2 } }))
    const words = proof => JSON.stringify({ id: 'words', button: 'Enter the API key', title: 'Give Linear its key?', lines: [{ name: 'Runs on Studio, with your access to it', value: 'npx linear-mcp --token-from-env --and-some-more words' }], fields: [{ name: 'key', label: 'API key', about: 'From Settings, API in Linear', secret: true }], proof })
    const answer = async name => { const n = (await t.p.evaluate(() => JSON.parse(view.core.tell(2)))).filter(m => m.name === name).at(-1); await t.p.mouse.click(n.at[0] + n.at[2] / 2, n.at[1] + n.at[3] / 2); await t.rest(200) }
    await t.show(page); await t.p.evaluate(([a, w]) => view.trust(JSON.stringify(a), w), [act, words('p1')]); await t.rest(500)
    await t.click('t'); await t.rest(500); same(await t.log('trusted'), [], 'the first press')
    await t.p.keyboard.type('s3cret'); await t.rest(500)
    same(await t.p.evaluate(() => [document.activeElement.type, document.activeElement.value]), ['password', 's3cret'], 'the field')
    await t.show(page); await new Promise(f => setTimeout(f, 1100)); same(await t.p.evaluate(() => document.activeElement.value), 's3cret', 'after another tree')
    if (process.env.SHOTS) await t.p.screenshot({ path: `${process.env.SHOTS}/dialog-${width}.png` })
    await answer('Enter the API key'); same([await t.log('trusted'), await t.log('fire')], [[[act, 'p1', { key: 's3cret' }]], []], 'the second')
    same(await t.p.evaluate(() => document.querySelectorAll('#v input').length), 0, 'fields left')
    await t.click('t'); await t.rest(100); await answer('Cancel'); same((await t.log('trusted')).length, 1, 'after Cancel'); await t.close()
  }
}
checks['questions are in front of everything'] = async () => {
  const t = await Tab.open({ width: 390, height: 700 }), act = { ask: 'a1', answer: 'once' }
  await t.show(tree(N('layer', { k: 'l', place: 'center', dim: true, bg: '#fff', w: 380, h: 680, on: { close: 1 } }, N('col', { k: 'b', w: 380, h: 680, on: { press: 2 } }))))
  await t.p.evaluate(a => view.ask([{ title: 'Send a message?', text: 'To #launch', choices: [{ words: 'Allow once', do: a, kind: 'primary' }, { words: "Don't allow", do: { ask: 'a1', answer: 'no' } }] }]), act); await t.rest(500)
  const names = await t.p.evaluate(() => JSON.parse(view.core.tell(2)).filter(m => m.trusted)); same(names.map(m => m.name), ['Allow once', "Don't allow"], 'its answers')
  const [x, y, w, h] = names[0].at; await t.p.mouse.click(x + w / 2, y + h / 2); await t.rest(); same([await t.log('trusted'), await t.log('fire')], [[[act]], []], 'the answer')
  await t.p.evaluate(() => view.ask([])); await t.rest(); await t.p.mouse.click(200, 300); await t.rest(); same((await t.log('fire')).map(f => f[0]), [2], 'the page after it'); await t.close()
}
checks['layers close beside them and with Escape'] = async () => {
  const t = await Tab.open(); const page = tree(N('col', { k: 'b', w: 800, h: 600, on: { press: 2 } }), N('layer', { k: 'l', place: 'center', dim: true, bg: '#ffffff', w: 200, h: 100, on: { close: 1 } }, T('In it')))
  await t.show(page); await t.p.mouse.click(400, 300); await t.p.mouse.click(20, 20); await t.p.keyboard.press('Escape'); await t.rest(); same((await t.log('fire')).map(f => f[0]), [1, 1], 'closes'); await t.close()
}
checks['text can be chosen and copied, links open'] = async () => {
  const t = await Tab.open(); await t.show(tree(N('markdown', { k: 'm', text: 'Some words and [a link](https://example.com/x) here.\n\n```js\nlet a = 1\n```' })))
  await t.p.mouse.move(2, 10); await t.p.mouse.down(); await t.p.mouse.move(82, 10, { steps: 4 }); await t.p.mouse.up(); await t.p.keyboard.press('Control+c'); await t.rest(); same((await t.log('copy')).at(-1), ['Some words'], 'the copy')
  const marks = await t.p.evaluate(() => JSON.parse(view.core.tell(2)).filter(m => m.role === 'button')), copy = marks.find(m => m.name === 'Copy'); await t.p.mouse.click(copy.at[0] + 10, copy.at[1] + 5); await t.rest(); same((await t.log('copy')).at(-1), ['let a = 1'], 'the code')
  const link = await t.p.evaluate(() => { for (let x = 80; x < 300; x += 4) { view.core.point(0, x, 10, false, true, performance.now()); if (view.core.tell(0) === 'pointer') return x + 6 } }); await t.p.mouse.click(link, 10); await t.rest(); same(await t.log('open'), [['https://example.com/x']], 'the link'); await t.close()
}
checks['a finger chooses a word and copies it'] = async () => {
  const t = await Tab.open({ width: 390, height: 700, touch: true }); await t.show(tree(N('col', { pad: [20, 120] }, T('Some words', { k: 't', select: true }))))
  const [x, y, w] = await t.place('t'); await t.touch('touchStart', x + 5, y + 6); await t.p.waitForTimeout(500); await t.touch('touchEnd'); await t.rest()
  // The button stands over the words.
  const [cx, cy] = [x + w / 2, y - 30]; await t.touch('touchStart', cx, cy); await t.touch('touchEnd'); await t.rest(); same(await t.log('copy'), [['Some']], 'the copy'); await t.close()
}
checks['nothing runs when nothing changes'] = async () => {
  const t = await Tab.open(); const e = stage('apps/board', 800, 600); await t.show(e.tree); await t.rest(300)
  const n = await t.p.evaluate(async () => { const n = view.frames; await new Promise(f => setTimeout(f, 500)); return view.frames - n }); same(n, 0, 'frames at rest')
  await t.p.mouse.move(300, 300); await t.p.mouse.move(301, 300); await t.rest(700); await t.close()
}
checks['a real page: press to picture'] = async () => {
  const t = await Tab.open({ width: 1200, height: 800 }), e = stage('apps/board', 1200, 800); await t.show(e.tree); await t.rest(200)
  const got = await t.p.evaluate(async json => { const t = []; for (let i = 0; i < 40; i++) { const a = performance.now(); view.core.point(1, 300, 200, false, true, a); view.core.point(2, 300, 200, false, true, a); view.show(json); view.frame(); t.push(performance.now() - a); await new Promise(requestAnimationFrame) } return t.sort((a, b) => a - b) }, JSON.stringify(e.tree))
  let n = 0; const count = l => { for (const k of l ?? []) { n++; count(k.kids) } }; count(e.tree.kids)
  numbers.push(`a page of ${n} nodes: from the press to the painted picture ${got[20].toFixed(2)} ms (95 of 100 under ${got[37].toFixed(2)}), without the page's own code`)
  // The whole way, as events come and frames go.
  const all = await t.p.evaluate(async json => { const out = []; window.after = k => { if (k === 'fire') view.show(json) }; for (let i = 0; i < 20; i++) { await new Promise(f => setTimeout(f, 30)); const a = performance.now(), n = view.frames; const c = view.canvas; for (const type of ['pointerdown', 'pointerup']) c.dispatchEvent(new PointerEvent(type, { clientX: 300, clientY: 200, bubbles: true, pointerId: 1, button: 0 })); await new Promise(f => { const look = () => view.frames > n ? f() : requestAnimationFrame(look); requestAnimationFrame(look) }); out.push(performance.now() - a) } return out.sort((a, b) => a - b) }, JSON.stringify(e.tree))
  numbers.push(`the same through the browser's events and frames: ${all[10].toFixed(1)} ms, with the wait for the next frame`); await t.close()
}
checks['opening: a new page in an open client'] = async () => {
  const t = await Tab.open({ width: 1200, height: 800 }), trees = ['apps/board', 'apps/chess-clock', 'screens/library', 'screens/home', 'screens/chat'].map(p => JSON.stringify(stage(p, 1200, 800).tree))
  const got = await t.p.evaluate(trees => trees.map(j => { const c = view.core, t = [performance.now()], mark = () => t.push(performance.now()); c.show(j); mark(); c.prepare(view.measure); mark(); c.paint(performance.now()); mark(); view.painter.paint(c.U, c.F, c.n, c.said); mark(); view.show(j); view.frame(); mark(); return t.slice(1).map((v, i) => v - t[i]) }), trees)
  numbers.push(`the first picture of a page nobody saw yet, for ${trees.length} pages: ${got.map(v => (v[0] + v[1] + v[2] + v[3]).toFixed(1)).join(', ')} ms`); if (process.env.MORE) for (const g of got) numbers.push('  read, lay out, picture, paint, again: ' + g.map(v => v.toFixed(1)).join(', ')); await t.close()
}
const F = files(), stage = (page, width, height) => { const e = open({ files: F, page, style: 'night', screen: { width, height } }); e.shell = false; e.draw(); return e }

const only = process.argv[2] ?? '', todo = Object.entries(checks).filter(([n]) => n.includes(only)); let wrong = 0
const quick = todo.filter(([n]) => !/list asks|press to picture|opening|nothing runs/.test(n)), timed = todo.filter(x => !quick.includes(x))
const run = async ([n, f]) => { try { await f(); console.log('  ok  ' + n) } catch (e) { wrong++; console.log(`  no  ${n}\n      ${String(e.message).split('\n')[0]}`) } }
await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = quick.shift());) await run(j) }))
for (const j of timed) await run(j)
for (const n of numbers) console.log('  ' + n)
await browser.close(); server.close(); console.log(wrong ? `${wrong} of ${todo.length} went wrong` : `all ${todo.length} are fine`); process.exit(wrong ? 1 : 0)
