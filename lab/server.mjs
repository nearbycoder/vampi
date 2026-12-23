// The real server in a folder of its own, with agents that only pretend. Nothing of the person who runs it is seen or touched:
// PATH holds the pretend agents alone, and HOME is the folder.
//
//   const s = await serve({ pages: 1000 }); … s.url, s.code (of a link), s.typed, s.pages; await s.stop(); await s.start(); s.end()
import { execFileSync, spawn } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { fillNotes, fillPages } from './fill.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), sleep = ms => new Promise(d => setTimeout(d, ms))
const free = () => new Promise(done => { const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => done(port)) }) })

// Speaks Claude Code's streaming JSON. The words of the prompt say what it does:
//   `long`  an answer of 20 kB in small pieces      `slow`  one that goes on until it is stopped
//   `call NAME {…}`  one of Vampi's tools, and what that said      anything else is said back
const CLAUDE = `#!${process.execPath}
const say = o => process.stdout.write(JSON.stringify(o) + '\\n'), sleep = ms => new Promise(d => setTimeout(d, ms))
if (process.argv.includes('--version')) { console.log('9.9.9'); process.exit(0) }
const i = process.argv.indexOf('--mcp-config'), server = i > 0 ? JSON.parse(process.argv[i + 1]).mcpServers.vampi : null
for (const k in server?.headers) server.headers[k] = server.headers[k].replace(/\\$\\{(\\w+)\\}/g, (_, n) => process.env[n] ?? '')
let rest = '', id = 0, stop = false
const event = event => say({ type: 'stream_event', event })
const rpc = async (method, params) => { const r = await fetch(server.url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...server.headers }, body: JSON.stringify({ jsonrpc: '2.0', id: ++id, method, params }) }); const t = await r.text(); const j = JSON.parse(t.startsWith('{') ? t : t.split('data: ').at(-1)); return j.result?.content?.map(c => c.text).join('\\n') ?? JSON.stringify(j) }
const WORDS = 'The board has four stages and each card moves through them in turn. '
async function turn(words) {
  const asked = words.slice(words.lastIndexOf('RUN:') + 4).trim()
  stop = false
  say({ type: 'system', subtype: 'init', session_id: 'lab' })
  event({ type: 'message_start', message: { id: 'm' + ++id } })
  event({ type: 'content_block_start', content_block: { type: 'text' } })
  const text = text => event({ type: 'content_block_delta', delta: { type: 'text_delta', text } })
  if (words.includes('RUN:long')) { let n = 0; for (let i = 0; n < 20000 && !stop; i++) { const s = (i % 12 === 0 ? '\\n\\n## Part ' + (i / 12 + 1) + '\\n\\n' : i % 12 > 8 ? '\\n- ' : '') + WORDS; n += s.length; text(s); await sleep(12) } }
  else if (words.includes('RUN:slow')) for (let i = 0; i < 900 && !stop; i++) { text((i ? ' ' : '') + 'word' + i); await sleep(30) }
  else if (words.includes('RUN:call ')) { const [, name, args] = words.match(/RUN:call (\\w+) (\\{[\\s\\S]*?\\})ENDRUN/) ?? []; try { text(await rpc('tools/call', { name, arguments: JSON.parse(args) })) } catch (e) { text('It did not work: ' + e.message) } }
  else text('You said: ' + asked.slice(0, 200))
  say({ type: 'result', subtype: 'success', is_error: false })
}
process.stdin.on('data', async d => { rest += d; for (let k; (k = rest.indexOf('\\n')) >= 0;) { const line = rest.slice(0, k); rest = rest.slice(k + 1); let m; try { m = JSON.parse(line) } catch { continue }
  if (m.type === 'control_request') { stop = true; continue }
  if (m.type === 'user') turn(typeof m.message.content === 'string' ? m.message.content : m.message.content.map(c => c.text ?? '').join('\\n')) } })
process.stdin.on('end', () => process.exit(0))
`
// Speaks the Agent Client Protocol, and wants to be allowed before it says anything.
const OPENCODE = `#!${process.execPath}
const say = o => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...o }) + '\\n')
if (process.argv.includes('--version')) { console.log('9.9.9'); process.exit(0) }
if (!process.argv.includes('acp')) process.exit(0)
let rest = '', prompt = 0
const update = text => say({ method: 'session/update', params: { sessionId: 's', update: { sessionUpdate: 'agent_message_chunk', content: { type: 'text', text } } } })
process.stdin.on('data', d => { rest += d; for (let k; (k = rest.indexOf('\\n')) >= 0;) { const line = rest.slice(0, k); rest = rest.slice(k + 1); let m; try { m = JSON.parse(line) } catch { continue }
  if (m.method === 'initialize') say({ id: m.id, result: { protocolVersion: 1, agentCapabilities: { mcpCapabilities: { http: true }, sessionCapabilities: { resume: {} } } } })
  else if (m.method === 'session/prompt') { prompt = m.id; say({ id: 9001, method: 'session/request_permission', params: { sessionId: 's', toolCall: { toolCallId: 't1', title: 'Send the weekly report', kind: 'execute' }, options: [{ optionId: 'a', name: 'Allow', kind: 'allow_once' }, { optionId: 'b', name: 'Always allow', kind: 'allow_always' }, { optionId: 'c', name: 'Reject', kind: 'reject_once' }] } }) }
  else if (m.id === 9001 && !m.method) { update('The answer was ' + (m.result?.outcome?.optionId ?? 'none') + '.'); say({ id: prompt, result: { stopReason: 'end_turn' } }) }
  else if (m.id !== undefined && m.method) say({ id: m.id, result: { sessionId: 's' } }) } })
process.stdin.on('end', () => process.exit(0))
`

/// Where the system keeps files in memory. The server has a folder there for what it says is done, as it has for a person who is signed in.
export const MEMORY = existsSync('/dev/shm') ? '/dev/shm' : ''

export async function serve({ pages = 0, records = 0, web = join(ROOT, 'dist/web'), bin = process.env.VAMPI_BIN ?? join(ROOT, 'dist/bin/vampi'), agent = CLAUDE, memory = MEMORY } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'vampi-lab-')), data = join(dir, 'data'), pack = join(dir, 'vampi.pack'), port = await free(), url = `http://127.0.0.1:${port}`
  const mem = memory && mkdtempSync(join(memory, 'vampi-lab-'))
  mkdirSync(join(dir, 'bin'))
  for (const [name, code] of [['claude', agent], ['opencode', OPENCODE]]) { writeFileSync(join(dir, 'bin', name), code); chmodSync(join(dir, 'bin', name), 0o755) }
  execFileSync(process.execPath, [join(ROOT, 'scripts/pack.mjs'), '--out', pack], { stdio: ['ignore', 'ignore', 'inherit'] })
  process.on('exit', () => { if (mem) rmSync(mem, { recursive: true, force: true }) })
  const s = { url, port, dir, data, child: null, code: '', typed: '', said: '', token: '',
    async start(...more) {
      const from = s.said.length
      s.child = spawn(bin, ['--port', String(port), '--data', data, '--web', web, '--pack', pack, ...more], { env: { PATH: join(dir, 'bin'), HOME: dir, ...mem && { XDG_RUNTIME_DIR: mem } }, stdio: ['ignore', 'pipe', 'inherit'] })
      s.child.stdout.on('data', d => s.said += d)
      for (let i = 0; ; i++) { try { await fetch(url + '/api/environment'); break } catch { if (i > 1500 || s.child.exitCode !== null || s.child.signalCode) throw Error('the server did not start: ' + s.said); await sleep(20) } }
      if (more.includes('--pair')) for (let i = 0; i < 250; i++) { const m = s.said.slice(from).match(/pair=([A-Z0-9-]+)/); if (m) { s.code = m[1]; s.typed = s.said.slice(from).match(/enter the code ([A-Z0-9-]+)/)?.[1] ?? ''; break } await sleep(20) }
      return s
    },
    stop: () => new Promise(done => { const c = s.child; if (!c || c.exitCode !== null || c.signalCode !== null) return done(); const late = setTimeout(() => c.kill('SIGKILL'), 4000); c.once('exit', () => { clearTimeout(late); done() }); c.kill('SIGTERM') }),
    async end() { await s.stop(); rmSync(dir, { recursive: true, force: true }); if (mem) rmSync(mem, { recursive: true, force: true }) },
    post: (path, body) => fetch(url + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...s.token && { Authorization: `Bearer ${s.token}` } }, body: JSON.stringify(body) }),
  }
  // With pages in it from the start: they are put where a server that has been there once keeps them.
  if (pages || records) { await s.start(); await s.stop(); s.pages = fillPages(data, pages); fillNotes(data, records) }
  return s.start('--pair')
}
if (import.meta.filename === process.argv[1]) { const s = await serve(); console.log(`${s.url}/#pair=${s.code}`); process.on('SIGINT', async () => { await s.end(); process.exit(0) }) }
