#!/usr/bin/env node
// Follows one program all the way through the real server: a pretend agent runs it, it uses a pretend shop's tools, a person is asked and
// answers. Then an automation asks, the server is killed while the question is open, and the answer still counts. A few seconds.
//
//   blood build vampi.main --release -o dist/bin/vampi && node scripts/pack.mjs && node lab/program.mjs [--bin FILE] [--pack FILE]
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const option = (name, or) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : or }
const port = +option('port', 19541), bin = option('bin', 'dist/bin/vampi'), pack = option('pack', 'dist/vampi.pack'), url = `http://127.0.0.1:${port}`
const sleep = ms => new Promise(d => setTimeout(d, ms)), dir = mkdtempSync(join(tmpdir(), 'vampi-program-'))

const LINES = `let rest = ''; process.stdin.on('data', d => { rest += d; for (let k; (k = rest.indexOf('\\n')) >= 0;) { const line = rest.slice(0, k); rest = rest.slice(k + 1); try { hear(JSON.parse(line)) } catch {} } }); process.stdin.on('end', () => process.exit(0))`
// An MCP server that writes down every mail it is told to send.
const SHOP = `const fs = require('fs'), say = o => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...o }) + '\\n')
const text = { type: 'string' }, tools = [
  { name: 'list_orders', description: 'Lists orders', inputSchema: { type: 'object', properties: { state: text } }, annotations: { readOnlyHint: true } },
  { name: 'send_mail', description: 'Sends a mail', inputSchema: { type: 'object', properties: { to: text, text }, required: ['to', 'text'] } }]
function hear({ id, method, params }) {
  if (id === undefined) return
  if (method === 'initialize') return say({ id, result: { protocolVersion: params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: 'shop', title: 'Shop' } } })
  if (method === 'tools/list') return say({ id, result: { tools } })
  if (method !== 'tools/call') return say({ id, error: { code: -32601, message: 'no' } })
  if (params.name === 'send_mail') fs.appendFileSync(${JSON.stringify(join(dir, 'mails'))}, JSON.stringify(params.arguments) + '\\n')
  const data = params.name === 'send_mail' ? { sent: true } : { orders: [{ id: 1, late: true }, { id: 2 }, { id: 3, late: true }] }
  say({ id, result: { content: [{ type: 'text', text: JSON.stringify(data) }], structuredContent: data } })
}
${LINES}`
const AGENT = `#!${process.execPath}
const fs = require('fs'), say = o => process.stdout.write(JSON.stringify(o) + '\\n')
if (process.argv.includes('--version')) { console.log('9.9.9'); process.exit(0) }
const i = process.argv.indexOf('--mcp-config'), server = i > 0 ? JSON.parse(process.argv[i + 1]).mcpServers.vampi : null
for (const k in server?.headers) server.headers[k] = server.headers[k].replace(/\\$\\{(\\w+)\\}/g, (_, n) => process.env[n] ?? '')
async function hear(m) {
  if (m.type !== 'user') return
  say({ type: 'system', subtype: 'init', session_id: 'lab' })
  const code = fs.readFileSync(process.env.HOME + '/code.js', 'utf8')
  const r = await fetch(server.url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...server.headers }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'run', arguments: { code } } }) })
  fs.writeFileSync(process.env.HOME + '/answer', await r.text())
  say({ type: 'result', subtype: 'success', is_error: false })
}
${LINES}`
mkdirSync(join(dir, 'bin')); writeFileSync(join(dir, 'bin/claude'), AGENT); chmodSync(join(dir, 'bin/claude'), 0o755); writeFileSync(join(dir, 'shop.cjs'), SHOP)
const mails = () => existsSync(join(dir, 'mails')) ? readFileSync(join(dir, 'mails'), 'utf8').trim().split('\n').map(l => JSON.parse(l)) : []

let server, token = '', over, asks = [], rows = {}, refused = [], n = 0
const client = 'programaaaaaa'
const post = (path, body) => fetch(url + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...token && { Authorization: `Bearer ${token}` } }, body: JSON.stringify(body) }).then(r => r.json())
async function until(test, what) { for (const from = Date.now(); ;) { const got = test(); if (got) return got; if (Date.now() - from > 15_000) throw Error(`waited too long for ${what}: ${JSON.stringify({ asks, rows, refused }).slice(0, 3000)}`); await sleep(5) } }
async function start() {
  server = spawn(bin, ['--port', String(port), '--data', join(dir, 'data'), '--web', dir, '--pack', pack, ...(token ? [] : ['--pair'])], { env: { PATH: `${join(dir, 'bin')}:${process.env.PATH}`, HOME: dir }, stdio: ['ignore', 'pipe', 'inherit'] })
  let said = ''; server.stdout.on('data', d => said += d)
  if (!token) token = (await post('/api/pair', { code: await until(() => said.match(/pair=([A-Z0-9-]+)/)?.[1], 'a code'), device: 'Lab' })).token
  else for (;;) { try { await fetch(url + '/api/environment'); break } catch { await sleep(10) } }
  over = new AbortController(); asks = []; rows = {}
  const r = await fetch(`${url}/api/live?client=${client}&width=1200&height=800`, { headers: { Authorization: `Bearer ${token}` }, signal: over.signal })
  ;(async () => { const utf8 = new TextDecoder(); let all = ''; for await (const b of r.body) { all += utf8.decode(b, { stream: true }); for (let k; (k = all.indexOf('\n\n')) >= 0; all = all.slice(k + 2)) hear(all.slice(0, k)) } })().catch(() => {})
}
function hear(block) {
  const at = f => block.split('\n').filter(l => l.startsWith(f + ':')).map(l => l.slice(f.length + 1).trim()).join('')
  if (at('event') !== 'news') return
  const news = JSON.parse(at('data'))
  if (news.ack) post('/api/act', { client, seen: +at('id') })
  if (news.asks) asks = news.asks
  refused.push(...news.refused ?? [])
  // Every query here has a few rows, and whole new rows are all that is looked at.
  for (const e of news.rows ?? []) { const old = e.rows ?? rows[e.q] ?? []; for (const op of e.ops ?? []) { const i = old.findIndex(r => r.id === (op.del ?? op.id ?? op.put.id)); if (op.put) old.splice(i < 0 ? old.length : i, i < 0 ? 0 : 1, op.put); else if (i >= 0) op.del ? old.splice(i, 1) : Object.assign(old[i], op.set) } rows[e.q] = old }
}
const step = async s => { const r = await post('/api/act', { client, steps: [{ n: ++n, ...s }] }); assert.deepEqual(r.refused ?? [], [], JSON.stringify(r)) }
// What the client does for a `Trusted` button: asks for its words, shows them, and sends their proof with the press.
async function press(action, given = {}) {
  const q = `t${n}`; await post('/api/act', { client, want: { [q]: { words: action } } })
  const w = await until(() => rows[q]?.[0], 'the words'); assert(!w.off, w.off); await step({ trusted: action, proof: w.proof, given }); return w
}
async function answer(option) { const a = await until(() => asks.find(a => a.run), 'a question'); const o = a.options.find(o => o.id === option); await step({ trusted: { ask: a.id, answer: option }, proof: o.proof, given: {} }); await until(() => !asks.some(x => x.id === a.id), 'it to go'); return a }

try {
  await start()
  await post('/api/act', { client, want: { shops: { kind: 'connections' }, runs: { kind: 'runs' }, autos: { kind: 'automations' } } })
  const words = await press({ connection: 'shop', task: 'add', fields: { title: 'Shop', command: process.execPath, args: [join(dir, 'shop.cjs')] } })
  assert(JSON.stringify(words.lines).includes('shop.cjs'), 'the person sees what will be run')
  await until(() => rows.shops?.find(s => s.id === 'shop')?.status === 'ready', 'the shop')

  // An agent's program reads without a question, and is asked about before it writes.
  writeFileSync(join(dir, 'code.js'), "const { orders } = await shop.list_orders(); const late = orders.filter(o => o.late); await shop.send_mail({ to: 'me@example.com', text: `${late.length} are late` }); return { late: late.length }")
  await step({ do: [{ ask: 'What is late?', chat: 'chataaaaaaaa' }] })
  const asked = await until(() => asks.find(a => a.run), 'a question')
  assert(JSON.stringify(asked).includes('2 are late')); assert.equal(mails().length, 0)
  const pressed = performance.now(); await answer('once')
  const said = await until(() => existsSync(join(dir, 'answer')) && readFileSync(join(dir, 'answer'), 'utf8'), 'the agent to hear')
  const took = performance.now() - pressed
  assert.match(said, /late.{1,6}2/); assert.deepEqual(mails(), [{ to: 'me@example.com', text: '2 are late' }])
  await until(() => rows.runs?.[0]?.status === 'done', 'the run to be shown as done')

  // An automation asks, and the server dies.
  await step({ do: [{ put: 'crons', id: 'late', fields: { title: 'Late orders', when: '0 9 * * 1-5', code: "const { orders } = await shop.list_orders(); await shop.send_mail({ to: 'team@example.com', text: `${orders.length} orders` }); return 'told'" } }] })
  const auto = await until(() => rows.autos?.find(a => a.id === 'crons/late'), 'the automation'); assert(auto.code.includes('team@example.com'))
  await press({ automation: auto.id, task: 'allow', terms: auto.terms }); await press({ automation: 'crons/late', task: 'run' })
  await until(() => asks.find(a => a.run), 'the automation to ask')
  over.abort(); server.kill('SIGKILL'); await new Promise(d => server.once('exit', d))
  await start()
  await post('/api/act', { client, want: { shops: { kind: 'connections' }, runs: { kind: 'runs', where: { automation: 'crons/late' } } } })
  await until(() => rows.shops?.find(s => s.id === 'shop')?.status === 'ready', 'the shop to be back')
  await answer('once')
  await until(() => rows.runs?.[0]?.status === 'done', 'the automation to go on'); assert.equal(rows.runs[0].said, 'told')
  assert.deepEqual(mails().slice(1), [{ to: 'team@example.com', text: '3 orders' }])
  assert.deepEqual(refused, [])
  console.log(`Programs work. From a person's answer to the mail sent and the agent told: ${took.toFixed(0)} ms.`)
} finally { over?.abort(); if (server?.exitCode === null && !server.killed) { server.kill('SIGTERM'); await new Promise(d => { server.once('exit', d); setTimeout(() => server.kill('SIGKILL'), 4000).unref() }) } await sleep(100); rmSync(dir, { recursive: true, force: true }) }
