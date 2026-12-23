#!/usr/bin/env node
// How Vampi holds up with a lot in it: the real server with SQLite, a big library, many records, many devices that watch, and a
// pretend agent. It takes about a minute, and nothing outside a folder of its own is touched.
//
//   blood build vampi.main --release -o dist/bin/vampi
//   node lab/stress.mjs [--library 50000] [--records 200000] [--devices 50] [--port 19540] [--bin FILE] [--json FILE]
//
// Every device applies the changes it is sent with the code below, written apart from packages/pulse. At the end each one's rows
// are compared with what a fresh client gets. The budgets are those of docs/REWRITE.md.
import { execFileSync, spawn } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { isDeepStrictEqual } from 'node:util'

const option = (name, or) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : or }
const LIBRARY = +option('library', 50000), RECORDS = +option('records', 200000), DEVICES = +option('devices', 50)
const port = +option('port', 19540), bin = option('bin', 'dist/bin/vampi'), url = `http://127.0.0.1:${port}`
const sleep = ms => new Promise(d => setTimeout(d, ms)), now = () => performance.now()
const at = (l, p) => l.length ? [...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * p))] : NaN
const round = n => +n.toFixed(1), kb = n => round(n / 1000)
const both = l => ({ p50: round(at(l, .5)), p90: round(at(l, .9)), p95: round(at(l, .95)), max: round(Math.max(...l)), n: l.length })

// Speaks Claude Code's streaming JSON. It writes down what it was sent, times a few of Vampi's tools, and streams an answer.
const AGENT = `#!${process.execPath}
const fs = require('fs'), say = o => process.stdout.write(JSON.stringify(o) + '\\n'), sleep = ms => new Promise(d => setTimeout(d, ms))
if (process.argv.includes('--version')) { console.log('9.9.9'); process.exit(0) }
const i = process.argv.indexOf('--mcp-config'), server = i > 0 ? JSON.parse(process.argv[i + 1]).mcpServers.vampi : null
for (const k in server?.headers) server.headers[k] = server.headers[k].replace(/\\$\\{(\\w+)\\}/g, (_, n) => process.env[n] ?? '')
let rest = '', id = 0
const event = event => say({ type: 'stream_event', event })
const rpc = async (method, params) => { const t = performance.now(); const r = await fetch(server.url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...server.headers }, body: JSON.stringify({ jsonrpc: '2.0', id: ++id, method, params }) }); const text = await r.text(); return { ms: performance.now() - t, bytes: text.length, bad: /"isError":true|"error":/.test(text) ? text.slice(0, 300) : undefined } }
process.stdin.on('data', async d => { rest += d; for (let k; (k = rest.indexOf('\\n')) >= 0;) { const line = rest.slice(0, k); rest = rest.slice(k + 1); let m; try { m = JSON.parse(line) } catch { continue }
  if (m.type !== 'user') continue
  if (JSON.stringify(m.message.content).includes('Keep busy')) {
    // For eight seconds: programs that never end, pages that are heavy to try, and one that means no good.
    say({ type: 'system', subtype: 'init', session_id: 'busy' })
    const end = Date.now() + 8000, did = { programs: [], pages: [], hostile: [], bad: [] }, big = fs.readFileSync(process.env.HOME + '/big.jsx', 'utf8')
    const again = async (list, name, args, fine) => { for (let i = 0; Date.now() < end; i++) { const r = await rpc('tools/call', { name, arguments: args(i) }); list.push(r.ms); if (!fine(r.bad)) did.bad.push(name + ': ' + (r.bad ?? 'it went well')) } }
    const loop = () => ({ code: 'let n = 0; for (;;) n++' }), head = "export const page = { title: 'Bad', icon: 'star', about: 'x' }\\n"
    try { await Promise.all([again(did.programs, 'run', loop, bad => bad), again(did.programs, 'run', loop, bad => bad), again(did.programs, 'run', loop, bad => bad), again(did.programs, 'run', loop, bad => bad), again(did.programs, 'run', loop, bad => bad),
      again(did.pages, 'write', i => ({ path: 'pages/busy', source: big + '\\n// ' + i }), bad => !bad), again(did.hostile, 'write', i => ({ path: 'pages/bad', source: head + "export default () => { for (;;) { try { /^(a+)+$/.test('a'.repeat(60) + 'b') } catch (e) {} } } //" + i }), bad => bad)]) } catch (e) { did.bad.push(e.stack) }
    fs.writeFileSync(process.env.HOME + '/busy.new', JSON.stringify(did)); fs.renameSync(process.env.HOME + '/busy.new', process.env.HOME + '/busy.json')
    say({ type: 'result', subtype: 'success', is_error: false }); continue
  }
  const got = { bytes: JSON.stringify(m.message.content).length, argv: process.argv.join(' ').length, tools: {} }
  say({ type: 'system', subtype: 'init', session_id: 'lab' })
  try { got.list = (await rpc('tools/list', {})).bytes
    for (const [key, name, args] of JSON.parse(fs.readFileSync(process.env.HOME + '/calls.json'))) { const all = []; for (let i = 0; i < 5; i++) all.push(await rpc('tools/call', { name, arguments: args })); all.sort((a, b) => a.ms - b.ms); got.tools[key] = all[2] } } catch (e) { got.trouble = e.stack }
  event({ type: 'message_start', message: { id: 'm1' } }); event({ type: 'content_block_start', content_block: { type: 'text' } })
  for (let i = 0; i < 100; i++) { event({ type: 'content_block_delta', delta: { type: 'text_delta', text: (i ? ' ' : '') + 'It was said at @' + Date.now() + '@ and goes on for a while longer, as answers of agents do.' } }); await sleep(40) }
  fs.writeFileSync(process.env.HOME + '/got.new', JSON.stringify(got)); fs.renameSync(process.env.HOME + '/got.new', process.env.HOME + '/got.json')
  say({ type: 'result', subtype: 'success', is_error: false }) } })
process.stdin.on('end', () => process.exit(0))
`

const dir = mkdtempSync(join(tmpdir(), 'vampi-stress-')), data = join(dir, 'data'), pack = join(dir, 'vampi.pack')
mkdirSync(join(dir, 'bin')); writeFileSync(join(dir, 'bin/claude'), AGENT); chmodSync(join(dir, 'bin/claude'), 0o755)
let server, token = ''
async function start(pair) {
  const t = now()
  server = spawn(bin, ['--port', String(port), '--data', data, '--web', dir, '--pack', pack, ...(pair ? ['--pair'] : [])], { env: { PATH: join(dir, 'bin'), HOME: dir }, stdio: ['ignore', 'pipe', 'inherit'] })
  let said = ''; server.stdout.on('data', d => said += d)
  for (;;) { try { await fetch(url + '/api/environment'); break } catch { if (now() - t > 60_000 || server.exitCode !== null) throw Error('it did not start: ' + said); await sleep(5) } }
  const took = now() - t
  if (pair) for (;;) { const m = said.match(/pair=([A-Z0-9-]+)/); if (m) { token = (await (await post('/api/pair', { code: m[1], device: 'Stress' })).json()).token; break } await sleep(20) }
  return took
}
const stop = () => new Promise(d => { const c = server, late = setTimeout(() => c.kill('SIGKILL'), 4000).unref(); c.once('exit', () => { clearTimeout(late); d() }); c.kill('SIGTERM') })
const post = (path, body) => fetch(url + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...token && { Authorization: `Bearer ${token}` } }, body: JSON.stringify(body) })
async function until(test, what = 'something', limit = 20_000) { const t = now(); while (!test()) { if (now() - t > limit) throw Error(`waited too long for ${what}`); await sleep(1) } return now() - t }

// docs/WIRE.md, as a client reads it.
function apply(old, e) {
  if (e.error) throw Error(`${e.q}: ${e.error}`)
  if (e.rows) { const rows = e.from === undefined || e.anew ? [] : old.slice(); e.rows.forEach((r, i) => rows[(e.from ?? 0) + i] = r); return rows }
  const rows = old.slice()
  for (const op of e.ops) {
    const id = op.del ?? op.id ?? op.put.id, i = rows.findIndex(r => r?.id === id)
    if (op.del !== undefined) { if (i >= 0) rows.splice(i, 1); else if (op.was !== undefined) rows.splice(op.was, 1); continue }
    if (op.put) { if (i >= 0) rows.splice(i, 1); else if (op.was !== undefined) rows.splice(op.was, 1); if (op.at > rows.length) rows.length = op.at; rows.splice(op.at, 0, op.put); continue }
    if (i < 0) continue
    const r = { ...rows[i], ...op.set }
    for (const f of op.cut ?? []) delete r[f]
    for (const [f, [from, gone, words]] of Object.entries(op.edit ?? {})) { const b = Buffer.from(r[f]); r[f] = Buffer.concat([b.subarray(0, from), Buffer.from(words), b.subarray(from + gone)]).toString() }
    rows[i] = r
    if (op.at !== undefined) { rows.splice(i, 1); rows.splice(op.at, 0, r) }
  }
  return rows
}
// The server's own time in ms, which other programs on a busy machine do not change.
const cpu = () => { const f = readFileSync(`/proc/${server.pid}/stat`, 'utf8').split(') ')[1].split(' '); return (+f[11] + +f[12]) * 10 }
// What the thread that serves everyone has computed, and how long it stood in line for a core while it had something to do, in ms.
const served = () => { const [ran, waited] = readFileSync(`/proc/${server.pid}/task/${server.pid}/schedstat`, 'utf8').split(' '); return { ran: ran / 1e6, waited: waited / 1e6 } }
class Device {
  constructor(i) { this.name = `stress${String(i).padStart(6, '0')}abc`; this.rows = {}; this.count = {}; this.at = {}; this.partial = {}; this.app = {}; this.paths = {}; this.sources = new Map(); this.bytes = 0; this.over = new AbortController(); this.wants = {}; this.n = 0; this.refused = []; this.heard = () => {} }
  // `kept` are sources by hash from an earlier time.
  async open(kept = new Map()) {
    this.sources = new Map([...kept].slice(-300)); const have = [...this.sources.keys()]
    const t = now(), r = await fetch(`${url}/api/live?client=${this.name}&width=1280&height=800&have=${have.join('.')}`, { headers: { Authorization: `Bearer ${token}` }, signal: this.over.signal })
    if (!r.ok) throw Error(await r.text())
    ;(async () => { const utf8 = new TextDecoder(); let text = ''; for await (const b of r.body) { this.bytes += b.length; text += utf8.decode(b, { stream: true }); for (let k; (k = text.indexOf('\n\n')) >= 0; text = text.slice(k + 2)) this.take(text.slice(0, k)) } })().catch(e => { if (e.name !== 'AbortError') console.error(e) })
    await until(() => this.ready(), 'the first page'); return now() - t
  }
  // Whether everything the open page imports is here.
  ready() { return this.app.page && this.paths[this.app.page.path] && Object.values(this.paths).every(h => this.sources.has(h)) }
  take(block) {
    let event = '', id = '', body = ''
    for (const l of block.split('\n')) { const k = l.indexOf(':'), v = l.slice(k + 1).trim(); if (l.startsWith('event')) event = v; else if (l.startsWith('id')) id = v; else if (l.startsWith('data')) body += v }
    if (event !== 'news') return
    const n = JSON.parse(body)
    if (n.ack) post('/api/act', { client: this.name, seen: +id })
    Object.assign(this.app, n.app); Object.assign(this.paths, n.modules?.paths)
    for (const [h, s] of Object.entries(n.modules?.sources ?? {})) this.sources.set(h, s)
    for (const e of n.rows ?? []) { this.partial[e.q] = !!e.partial; this.rows[e.q] = apply(this.rows[e.q] ?? [], e); if (e.count !== undefined) this.count[e.q] = e.count; this.at[e.q] = now() }
    this.heard(n)
  }
  async send(body) { const r = await (await post('/api/act', { client: this.name, ...body })).json(); if (r.error || r.refused?.length) this.refused.push(r); return r }
  async want(q, query) { this.wants[q] = query; delete this.at[q]; const t = now(); await this.send({ want: { [q]: query } }); await until(() => this.at[q], q); return this.at[q] - t }
  async act(...acts) { return this.send({ steps: [{ n: ++this.n, press: true, do: acts }] }) }
}

// Presses one after another until told to stop, and says how long the server took to answer each.
function presses(d, pause = 20) { let on = true; const took = []; const run = (async () => { for (let i = 0; on; i++) { const t = now(); await d.act({ put: 'presses', id: `p${i % 5}`, fields: { n: i } }); took.push(now() - t); await sleep(pause) } })(); return async () => { on = false; await run; return both(took) } }

const STAGES = ['idea', 'todo', 'doing', 'review', 'done'], OWNERS = ['Mina', 'Lucy', 'Jonathan', 'Arthur', 'Quincey', 'Abraham', 'Renfield']
const WORDS = 'coffin garlic mirror candle bat castle velvet ledger harbor midnight invoice garden window letter train wolf river planner'.split(' ')
const word = (i, k) => WORDS[(i * 7 + k * 13 + (i >> 5)) % WORDS.length]
const out = { library: LIBRARY, records: RECORDS, devices: DEVICES }
try {
  let t = now()
  execFileSync(process.execPath, ['scripts/pack.mjs', '--copies', String(LIBRARY), '--out', pack], { stdio: ['ignore', 'ignore', 'inherit'] })
  await start(true); await sleep(600); await stop()
  // As packages/crypt/crypt.blood lays it out. Asking the server for this many one after another would only take longer.
  const db = new DatabaseSync(join(data, 'crypt.db')); db.exec('BEGIN')
  const add = db.prepare('INSERT INTO pairs(key, value) VALUES(?, ?)'), pad = n => String(n).padStart(12, '0')
  let seq = 1_000_000
  const half = RECORDS >> 1
  for (let i = 0; i < half; i++) add.run(`d\tboard/cards\tc${i}`, pad(++seq) + JSON.stringify({ title: `${word(i, 1)} ${word(i, 2)} ${i}`, stage: STAGES[i % 5], owner: OWNERS[i % 7], date: `2026-${String(1 + i % 12).padStart(2, '0')}-${String(1 + i % 28).padStart(2, '0')}`, size: i % 13 }))
  for (let i = 0; i < RECORDS - half; i++) add.run(`d\tnotes\tn${i}`, pad(++seq) + JSON.stringify({ text: `${word(i, 1)} ${word(i, 3)} ${word(i, 5)} and ${word(i, 8)}`, at: i, tag: word(i, 9) }))
  const set = db.prepare('INSERT INTO pairs(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
  set.run('c\tboard/cards', String(half)); set.run('c\tnotes', String(RECORDS - half)); set.run('m\tseq', String(seq)); db.exec('COMMIT'); db.close()
  out.made_s = round((now() - t) / 1000)

  out.start_ms = round(await start())
  const me = new Device(0)
  out.first_page_ms = round(await me.open()); await me.want('chats', { kind: 'chats' }); out.first_page_kb = kb(me.bytes)
  // Searches while the words are still being read in. What is not found yet is said to be missing, and comes by itself.
  { const early = [], t = now(), stop = presses(me); let k = 0
    do { const w = `${WORDS[k % WORDS.length]} ${'abc'[k++ % 3] === 'a' ? 'a' : ''}`.trim(); early.push(await me.want('found', { kind: 'found', find: w, limit: 30 })); await sleep(30) } while (me.partial.found && now() - t < 15_000)
    out.early_search_ms = both(early); out.search_whole_ms = round(now() - t); out.early_search_press_ms = await stop() }
  { const stop = presses(me, 5)
    out.first_query_ms = round(await me.want('cold', { kind: 'board/cards', where: { stage: 'todo' }, sort: '-date', limit: 50 })); out.first_query_press_ms = await stop() }
  // A page that asks for every record there is, and one that is changed under it.
  { const greedy = new Device(7777); await greedy.open(me.sources); const stop = presses(me, 5)
    out.every_row_ms = round(await greedy.want('all', { kind: 'board/cards', sort: '-date' })); const c = cpu(); for (let i = 0; i < 20; i++) { await me.act({ put: 'board/cards', id: `c${i * 991}`, fields: { size: i } }); await sleep(20) }
    out.every_row_change_cpu_ms = round((cpu() - c) / 20); out.every_row_press_ms = await stop(); out.every_row_count = greedy.count.all; greedy.over.abort() }
  const again = new Device(9999); out.warm_page_ms = round(await again.open(me.sources)); out.warm_page_kb = kb(again.bytes); again.over.abort()

  const all = [me]
  const joins = [], asks = []
  await Promise.all(Array.from({ length: DEVICES - 1 }, async (_, k) => { const d = new Device(k + 1); all.push(d); joins.push(await d.open(me.sources)) }))
  out.join_ms = both(joins)
  await Promise.all(all.map(async (d, k) => {
    asks.push(await d.want('stage', { kind: 'board/cards', where: { stage: STAGES[k % 5] }, sort: '-date', limit: 50 }))
    asks.push(await d.want('mine', { kind: 'board/cards', where: { owner: OWNERS[k % 7], stage: STAGES[k % 5] }, sort: 'size', limit: 30 }))
    asks.push(await d.want('notes', { kind: 'notes', sort: '-at', limit: 30 }))
    asks.push(await d.want('changes', { kind: 'changes', limit: 20 })); asks.push(await d.want('pages', { kind: 'pages' })); if (k) await d.want('chats', { kind: 'chats' })
  }))
  out.new_query_ms = both(asks)

  // A press: the card moves to the top of the first column, seen by who pressed and by everyone who watches that column.
  const mine = [], others = []
  const watching = all.filter((d, k) => k % 5 === 0), before = cpu()
  for (let i = 0; i < 40; i++) {
    const id = `c${1 + i * 37}`, date = `2027-01-${String(1 + i % 28).padStart(2, '0')}T${pad(i)}`
    const t = now(), seen = d => d.rows.stage.some(r => r?.id === id && r.date === date)
    me.act({ put: 'board/cards', id, fields: { stage: STAGES[0], date } })
    await until(() => seen(me), 'the pressed card'); mine.push(now() - t)
    await until(() => watching.every(seen), 'the others'); others.push(now() - t)
  }
  out.press_cpu_ms = round((cpu() - before) / 40); out.press_ms = both(mine); out.press_all_ms = both(others)
  const undo = []; for (let i = 0; i < 10; i++) { const was = me.at.stage, t = now(); await me.act({ do: 'undo' }); await until(() => me.at.stage !== was, 'the undo'); undo.push(now() - t) } out.undo_ms = both(undo)

  const found = [], c0 = cpu()
  for (const w of ['coff', 'coffin garlic', 'midnight', 'velvet 77', 'timer', 'wolf river', 'invoice', 'ga']) found.push(await me.want('found', { kind: 'found', find: w, limit: 30 }))
  out.search_ms = both(found); out.search_cpu_ms = round((cpu() - c0) / found.length)
  const lib = []
  for (const w of ['', 'timer', 'plan', 'water', 'budget', 'ga']) lib.push(await me.want('library', { kind: 'library', find: w }))
  out.library_ms = both(lib); await me.want('library', { kind: 'library' }); out.library_count = me.count.library
  { const far = me.count.library - 100, t = now(); await me.send({ need: { library: [[far, far + 60]] } }); await until(() => me.rows.library[far + 59], 'the end of the library'); out.library_jump_ms = round(now() - t) }
  const opens = [], c1 = cpu()
  const some = Array.from({ length: 20 }, (_, i) => me.rows.library[i]?.id).filter(Boolean)
  for (const id of [...some, 'home', 'library']) { const path = id, t = now(); await me.act({ open: id }); await until(() => me.app.page.path.endsWith(path) && me.ready(), `${id} to open`); opens.push(now() - t) }
  out.open_page_ms = both(opens); out.open_page_cpu_ms = round((cpu() - c1) / opens.length)

  // One agent at work in a chat that everyone has open.
  writeFileSync(join(dir, 'calls.json'), JSON.stringify([['find', 'find', { find: 'timer' }], ['records', 'records', { kind: 'notes', find: 'coffin', limit: 20 }], ['put', 'put_records', { records: [{ kind: 'notes', id: 'agent', fields: { text: 'From the agent', at: 1e9 } }] }], ['read', 'read', { paths: ['screens/home'] }], ['run', 'run', { code: "const all = await vampi.records('notes', { find: 'coffin', limit: 1000 }); return all.filter(n => n.tag === 'bat').length" }]]))
  const chat = 'stressstress', late = [], last = new Map()
  await Promise.all(all.map(d => d.want('messages', { kind: 'messages', where: { chat }, limit: 60 })))
  for (const d of all) d.heard = n => { for (const e of n.rows ?? []) if (e.q === 'messages') { const m = d.rows.messages.findLast(r => r?.role === 'agent')?.text?.match(/@(\d+)@(?!.*@\d+@)/s); if (m && last.get(d) !== m[1]) { last.set(d, m[1]); late.push(Date.now() - m[1]) } } }
  const sent = all.map(d => d.bytes), asked = Date.now()
  await me.act({ ask: 'Please look around', chat })
  await until(() => all.every(d => last.has(d)), 'an answer'); const from = cpu(), t0 = now()
  await until(() => existsSync(join(dir, 'got.json')), 'the agent')
  out.stream_cpu_percent = round((cpu() - from) / (now() - t0) * 100); out.stream_late_ms = both(late); out.stream_kb_each = kb(all.reduce((n, d, i) => n + d.bytes - sent[i], 0) / all.length)
  const got = JSON.parse(readFileSync(join(dir, 'got.json'))); if (got.trouble) console.error(got.trouble)
  out.prompt_kb = kb(got.bytes); out.tool_list_kb = kb(got.list); out.guide_and_flags_kb = kb(got.argv)
  out.tools = Object.fromEntries(Object.entries(got.tools).map(([k, x]) => [k, { ms: round(x.ms), kb: kb(x.bytes), bad: x.bad }]))
  await sleep(500)

  // The same agent does its worst, and everyone else goes on.
  writeFileSync(join(dir, 'big.jsx'), readFileSync('library/arcade/emberdeck.jsx'))
  await me.act({ ask: 'Keep busy', chat: 'stressbusy00' }); await sleep(1500)
  { const busy = [], ran = [], waited = [], c = cpu(), t0 = now()
    for (let i = 0; i < 60; i++) {
      const id = `c${2 + i * 41}`, date = `2027-02-01T${pad(i)}`, t = now(), s0 = served(), seen = d => d.rows.stage.some(r => r?.id === id && r.date === date)
      me.act({ put: 'board/cards', id, fields: { stage: STAGES[0], date } }); await until(() => seen(me), 'a press while all is busy'); busy.push(now() - t); { const s1 = served(); ran.push(s1.ran - s0.ran); waited.push(s1.waited - s0.waited) } await sleep(60)
    }
    out.press_busy_ms = both(busy); out.press_busy_ran_ms = both(ran); out.press_busy_waited_ms = both(waited); out.busy_cpu_percent = round((cpu() - c) / (now() - t0) * 100) }
  await until(() => existsSync(join(dir, 'busy.json')), 'the busy agent', 40_000)
  { const did = JSON.parse(readFileSync(join(dir, 'busy.json'))); out.endless_program_ms = both(did.programs); out.heavy_page_ms = both(did.pages); out.hostile_page_ms = both(did.hostile); out.busy_wrong = did.bad.length; if (did.bad.length) console.error(did.bad.slice(0, 3)) }

  // Does everyone have what is really there? What happened just now may be on its way to some, so what differs is looked at again for a while.
  const fresh = new Device(8888); await fresh.open()
  let wrong = 0, agree = 0
  for (const d of all) for (const [q, query] of Object.entries(d.wants)) {
    if (q === 'library' || q === 'found') continue
    const t = now(); let same
    do { await fresh.want('x', query); same = isDeepStrictEqual(d.rows[q], fresh.rows.x); if (!same) await sleep(50) } while (!same && now() - t < 2000)
    if (same) agree = Math.max(agree, now() - t)
    else if (!wrong++) console.error(`${d.name} ${q}`, JSON.stringify(d.rows[q]).slice(0, 500), '\nreally', JSON.stringify(fresh.rows.x).slice(0, 500))
  }
  out.agree_ms = round(agree)
  out.wrong_answers = wrong; out.refused = all.flatMap(d => d.refused).length; if (out.refused) console.error(JSON.stringify(all.find(d => d.refused.length).refused[0]))
  out.memory_mb = round(+readFileSync(`/proc/${server.pid}/status`, 'utf8').match(/VmHWM:\s+(\d+)/)[1] / 1000)
  for (const d of [...all, fresh]) d.over.abort()
} finally { try { server?.kill('SIGKILL') } catch {} rmSync(dir, { recursive: true, force: true }) }
console.log(JSON.stringify(out, null, 1).replace(/\{\s+"(p50|ms)"[^}]+\}/g, s => s.replace(/\s+/g, ' ')))
if (option('json')) writeFileSync(option('json'), JSON.stringify(out))
// On a machine that others keep busy the clock says more about them than about Vampi: compare `press_cpu_ms`.
const over = [['press_ms', 'p50', 16], ['open_page_ms', 'p50', 50], ['search_ms', 'max', 50], ['early_search_ms', 'max', 50], ['press_busy_ms', 'p95', 16]].filter(([k, p, most]) => !(out[k][p] <= most))
for (const [k, p, most] of over) console.error(`${k} (${p}) is over its budget of ${most} ms`)
process.exit(out.wrong_answers || out.busy_wrong || over.length ? 1 : 0)
