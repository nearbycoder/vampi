// How Vampi holds up with many variants in its store: the real server, SQLite and all, with a
// pretend agent, first as made and then with more and more of the pages of pages.mjs in it.
//   node lab/stress.mjs AS SIZES [OUT.json]    AS: pages (listed), hidden (pages not listed), widgets (a kind of their own)
//   node lab/stress.mjs hidden 0,100,1000,10000,50000
import { spawn } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { pages } from './pages.mjs'

const [as = 'hidden', sizes = '0,100,1000,10000', out] = process.argv.slice(2)
const bin = process.env.BIN ?? 'dist/bin/vampi', port = +(process.env.PORT ?? 19540), url = `http://127.0.0.1:${port}`
const sleep = ms => new Promise(d => setTimeout(d, ms)), now = () => performance.now()
const middle = (l, at = .5) => [...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * at))]
const round = n => +n.toFixed(1)

// Says what it was sent, then times a few tools as an agent would call them.
const AGENT = `#!${process.execPath}
const fs = require('fs'), say = o => process.stdout.write(JSON.stringify(o) + '\\n')
if (process.argv.includes('--version')) { console.log('9.9.9'); process.exit(0) }
const at = process.argv.indexOf('--mcp-config'), server = at > 0 ? JSON.parse(process.argv[at + 1]).mcpServers.vampi : null
let rest = '', id = 0
for (const k in server?.headers) server.headers[k] = server.headers[k].replace(/\\$\\{(\\w+)\\}/g, (_, n) => process.env[n] ?? '')
const tool = async (name, args) => { const t = performance.now(); const r = await fetch(server.url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...server.headers }, body: JSON.stringify({ jsonrpc: '2.0', id: ++id, method: 'tools/call', params: { name, arguments: args } }) }); const text = await r.text(); return { ms: performance.now() - t, bytes: text.length, bad: /"isError":true|"error"/.test(text) ? text.slice(0, 300) : undefined, text } }
process.stdin.on('data', async d => { rest += d; for (let k; (k = rest.indexOf('\\n')) >= 0;) { const line = rest.slice(0, k); rest = rest.slice(k + 1); let m; try { m = JSON.parse(line) } catch { continue }
  if (m.type !== 'user') continue
  const got = { at: Date.now(), bytes: JSON.stringify(m.message.content).length, tools: {} }
  say({ type: 'system', subtype: 'init', session_id: 'lab' })
  try { for (const [key, name, args] of JSON.parse(fs.readFileSync(process.env.HOME + '/calls.json'))) { const all = []; for (let i = 0; i < 5; i++) all.push(await tool(name, args)); all.sort((a, b) => a.ms - b.ms); const { text, ...r } = all[2]; got.tools[key] = r } } catch (e) { got.trouble = e.stack }
  fs.writeFileSync(process.env.HOME + '/got.json.new', JSON.stringify(got)); fs.renameSync(process.env.HOME + '/got.json.new', process.env.HOME + '/got.json')
  say({ type: 'result', subtype: 'success', is_error: false }) } })
process.stdin.on('end', () => process.exit(0))
`
const dir = mkdtempSync(join(tmpdir(), 'vampi-stress-')), data = join(dir, 'data')
mkdirSync(join(dir, 'bin')); writeFileSync(join(dir, 'bin/claude'), AGENT); chmodSync(join(dir, 'bin/claude'), 0o755)
let server, token = ''
async function start(pair) {
  const t = now()
  server = spawn(bin, ['--port', String(port), '--data', data, '--web', 'dist/web', ...(pair ? ['--pair'] : [])], { env: { PATH: join(dir, 'bin'), HOME: dir }, stdio: ['ignore', 'pipe', 'inherit'] })
  let said = ''; server.stdout.on('data', d => said += d)
  for (;;) { try { await fetch(url + '/'); break } catch { if (now() - t > 60_000) throw Error('did not start: ' + said); await sleep(5) } }
  const took = now() - t
  if (pair) for (;;) { const m = said.match(/code=([A-Z0-9-]+)/); if (m) { token = (await (await post('/api/pair', { code: m[1], device: 'Stress' })).json()).token; break } await sleep(20) }
  return took
}
const stop = () => new Promise(d => { server.once('exit', d); server.kill('SIGTERM'); setTimeout(() => server.kill('SIGKILL'), 4000).unref() })
const post = (path, body) => fetch(url + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...token && { Authorization: `Bearer ${token}` } }, body: JSON.stringify(body) })
const act = list => post('/api/act', { client: 'stressstress', do: list, form: {} })

// Follows whole screens, so that a screen's size is what is counted.
async function watch() {
  const over = new AbortController(), r = await fetch(`${url}/api/live?client=stressstress&width=1280&height=800`, { headers: { Authorization: `Bearer ${token}` }, signal: over.signal })
  const w = { screen: null, bytes: 0, count: 0, close: () => over.abort() }
  ;(async () => { const utf8 = new TextDecoder(); let text = ''; for await (const b of r.body) { text += utf8.decode(b, { stream: true }); for (let k; (k = text.indexOf('\n\n')) >= 0; text = text.slice(k + 2)) { const block = text.slice(0, k); if (!block.includes('event:screen') && !block.includes('event: screen')) continue; const body = block.split('\n').filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).join('\n'); w.screen = JSON.parse(body); w.bytes = body.length; w.count++; if (w.screen.ack) post('/api/act', { client: 'stressstress', do: [], form: {}, seen: w.screen.id }) } } })().catch(() => {})
  await until(() => w.screen); return w
}
async function until(test, limit = 90_000) { const t = now(); while (!test()) { if (now() - t > limit) throw Error('waited too long'); await sleep(1) } return now() - t }

// Every combination, then the same again with another number in its title.
const base = [...pages()]
const variant = i => { const p = base[i % base.length]; return { id: `lab-${i}`, body: { title: `${p.view.title} ${i}`, icon: p.view.icon, about: `${p.topic}, ${p.lay}, ${p.lead}, ${p.frame}`, family: p.lay, ...(as === 'hidden' ? { hidden: true } : {}), root: p.view.root } } }
const kind = as === 'widgets' ? 'widgets' : 'views'
const rows = []
let have = 0
try {
  await start(true); await sleep(1500); await stop()
  for (const size of sizes.split(',').map(Number)) {
    const db = new DatabaseSync(join(data, readdirSync(data).find(f => /\.(db|sqlite)$/.test(f) || f === 'vampi')))
    db.exec('BEGIN'); const add = db.prepare('INSERT INTO records(kind,id,seq,body) VALUES(?,?,?,?)')
    const plain = t => (' ' + t.toLowerCase()).replace(/[^a-z0-9]+/g, ' ').trimEnd()
    const word = as === 'widgets' && process.env.FIND ? db.prepare('INSERT INTO finds(seq,id,title,words) VALUES(?,?,?,?)') : null
    for (; have < size; have++) { const v = variant(have), title = plain(v.body.title); add.run(kind, v.id, 1_000_000 + have, JSON.stringify(v.body)); word?.run(1_000_000 + have, v.id, title, title + plain(v.body.about)) }
    db.exec('COMMIT'); const mb = db.prepare('SELECT page_count*page_size AS n FROM pragma_page_count(), pragma_page_size()').get().n / 1e6; db.close()
    const row = { size, store_mb: round(mb), start_ms: round(await start()) }
    const w = await watch(); row.first_screen_kb = round(w.bytes / 1000)
    const press = async (list, seen) => { const from = w.count, t = now(); await act(list); await until(() => w.count > from && seen(w.screen)); return now() - t }
    const goes = [], sets = []
    for (let i = 0; i < 12; i++) goes.push(await press([{ go: i % 2 ? 'todos' : 'board' }], s => s.view === (i % 2 ? 'todos' : 'board')))
    for (let i = 0; i < 12; i++) sets.push(await press([{ toggle: 'todos/copy', field: 'done' }], () => true))
    row.open_page_ms = round(middle(goes)); row.press_ms = round(middle(sets)); row.press_p90_ms = round(middle(sets, .9)); row.screen_kb = round(w.bytes / 1000)
    const palette = await press([{ set: { palette: 'open', find: 'lab' } }], () => true); row.palette_ms = round(palette); row.palette_kb = round(w.bytes / 1000); await press([{ set: { palette: '' } }], () => true)
    const calls = [['list', 'list_views', {}], ['put', 'put_view', { id: 'stress-new', title: 'New', root: { type: 'col', children: [{ type: 'text', text: 'Hello' }] } }], ['records', 'list_records', { kind: 'todos' }]]
    if (process.env.FIND && as === 'widgets') calls.push(['find', 'find_widgets', { words: process.env.FIND }], ['find_one', 'find_widgets', { words: 'habits' }], ['use', 'put_view', { id: 'stress-use', title: 'Use', root: { type: 'use', widget: 'lab-7' } }])
    writeFileSync(join(dir, 'calls.json'), JSON.stringify(calls)); rmSync(join(dir, 'got.json'), { force: true })
    const asked = Date.now(); await act([{ ask: 'Please look around' }]); await until(() => existsSync(join(dir, 'got.json')))
    const got = JSON.parse(readFileSync(join(dir, 'got.json')))
    if (got.trouble) console.error(got.trouble)
    row.ask_ms = got.at - asked; row.prompt_kb = round(got.bytes / 1000); row.tools = Object.fromEntries(Object.entries(got.tools).map(([k, t]) => [k, { ms: round(t.ms), kb: round(t.bytes / 1000), bad: t.bad }]))
    row.memory_mb = round(+readFileSync(`/proc/${server.pid}/status`, 'utf8').match(/VmHWM:\s+(\d+)/)[1] / 1000)
    rows.push(row); console.log(JSON.stringify(row)); w.close(); await stop()
  }
} finally { try { server?.kill('SIGKILL') } catch {} rmSync(dir, { recursive: true, force: true }) }
if (out) writeFileSync(out, JSON.stringify({ as, rows }))
process.exit(0)
