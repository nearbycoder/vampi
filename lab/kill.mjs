#!/usr/bin/env node
// Kills the server at any moment, again and again, and looks for what it had said was done. A change that a client, an agent or a
// service was told of must be there after every start.
//
//   blood build vampi.main --release -o dist/bin/vampi
//   node lab/kill.mjs [--rounds 200] [--lanes 8] [--bin FILE] [--cut] [--disk]
//
// `--disk` runs it where the system has no folder in memory, so changes are said to be done once the file beside the database has them.
// `--cut` also cuts the log of the database at any byte before the next start, as a machine that loses power can. What was said to be
// done is then still on the slate (packages/crypt/slate.blood), whose own tests cut that at every byte.
import { existsSync, readFileSync, statSync, truncateSync } from 'node:fs'
import { join } from 'node:path'
import { serve } from './server.mjs'

const option = (name, or) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : or }
const ROUNDS = +option('rounds', 200), LANES = +option('lanes', 8), bin = option('bin', 'dist/bin/vampi'), CUT = process.argv.includes('--cut')
const sleep = ms => new Promise(d => setTimeout(d, ms)), pick = (from, to) => from + Math.random() * (to - from)

// An agent that adds records for as long as it lives, and notes each one it was told is there before it goes on.
const AGENT = `#!${process.execPath}
const fs = require('fs'), say = o => process.stdout.write(JSON.stringify(o) + '\\n')
if (process.argv.includes('--version')) { console.log('9.9.9'); process.exit(0) }
const i = process.argv.indexOf('--mcp-config'), server = i > 0 ? JSON.parse(process.argv[i + 1]).mcpServers.vampi : null
for (const k in server?.headers) server.headers[k] = server.headers[k].replace(/\\$\\{(\\w+)\\}/g, (_, n) => process.env[n] ?? '')
let rest = ''
process.stdin.on('data', async d => { rest += d; for (let k; (k = rest.indexOf('\\n')) >= 0;) { const line = rest.slice(0, k); rest = rest.slice(k + 1); let m; try { m = JSON.parse(line) } catch { continue }
  if (m.type !== 'user') continue
  const kind = JSON.stringify(m.message.content).match(/INTO (\\w+) /)?.[1]
  say({ type: 'system', subtype: 'init', session_id: 'kill' })
  for (let n = 0; kind; n++) { const id = 'a' + n
    try { const r = await fetch(server.url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...server.headers }, body: JSON.stringify({ jsonrpc: '2.0', id: n, method: 'tools/call', params: { name: 'put_records', arguments: { records: [{ kind, id, fields: { n } }] } } }) }), t = await r.text()
      if (/which is the limit\\. Wait/.test(t)) { n--; await new Promise(d => setTimeout(d, 100)) } else if (r.ok && !/"isError":true|"error":/.test(t)) fs.appendFileSync(process.env.HOME + '/' + kind + '.told', id + '\\n'); else { fs.writeFileSync(process.env.HOME + '/agent.trouble', t); break } } catch { process.exit(0) } } } })
process.stdin.on('end', () => process.exit(0))
`

const name = () => 'kill' + Array.from({ length: 12 }, () => 'abcdefghij0123456789'[Math.floor(Math.random() * 20)]).join('')
/// Tried again, for the first post after a start may go to a line of the server that is no more.
const seen = async (s, client, id) => { for (let i = 0; i < 5; i++) try { return await s.post('/api/act', { client, seen: id }) } catch { await sleep(5) } }
/// Listens as a client does and calls `heard` with each `news`, until the server goes.
async function live(s, client, heard) {
  const over = new AbortController(), r = await fetch(`${s.url}/api/live?client=${client}&width=900&height=700`, { headers: { Authorization: `Bearer ${s.token}` }, signal: over.signal })
  if (!r.ok) throw Error(await r.text())
  ;(async () => { const utf8 = new TextDecoder(); let rest = ''
    // An answer can be tens of megabytes, so its pieces are put together once.
    const parts = []; for await (const b of r.body) { const more = rest + utf8.decode(b, { stream: true }); if (!more.includes('\n\n')) { rest = more.slice(-1); parts.push(more.slice(0, -1)); continue }
      let text = parts.splice(0).join('') + more; rest = ''; for (let k; (k = text.indexOf('\n\n')) >= 0; text = text.slice(k + 2)) { const lines = text.slice(0, k).split('\n'), f = n => lines.filter(l => l.startsWith(n + ':')).map(l => l.slice(n.length + 1).trim()).join(''); if (f('event') === 'news') { const n = JSON.parse(f('data')); if (n.ack) seen(s, client, +f('id')); heard(n) } } rest = text.slice(-1); parts.push(text.slice(0, -1)) } })().catch(e => { if (e.name === 'Error' || e instanceof SyntaxError || e instanceof ReferenceError) console.error(e) })
  return () => over.abort()
}
/// All rows of `kinds`.
async function rows(s, kinds) {
  const client = name(), got = {}, count = {}
  const stop = await live(s, client, n => { for (const e of n.rows ?? []) { if (e.error) throw Error(e.error); if (e.rows) { got[e.q] ??= []; e.rows.forEach((r, i) => got[e.q][(e.from ?? 0) + i] = r); count[e.q] = e.count ?? count[e.q] } } })
  const said = await (await s.post('/api/act', { client, want: Object.fromEntries(kinds.map(k => [k, { kind: k }])) })).text()
  const full = k => got[k] && got[k].filter(Boolean).length >= count[k], from = Date.now()
  for (let asked = new Set(); !kinds.every(full);) { for (const k of kinds) if (got[k] && !full(k) && !asked.has(k)) { asked.add(k); for (let i = 0; i < count[k]; i += 500) await s.post('/api/act', { client, need: { [k]: [[i, i + 500]] } }) } if (Date.now() - from > 15_000) throw Error(`the rows of ${kinds} did not come: ${JSON.stringify(count)}, ${said}`); await sleep(3) }
  stop(); return got
}

const sum = { rounds: 0, told: 0, by_answer: 0, by_done: 0, by_agent: 0, lost: 0, bad_rounds: 0, cuts: 0, slowest_start_ms: 0 }, lost = []
const servers = []
process.on('exit', () => { for (const s of servers) s.child?.kill('SIGKILL') })
for (const how of ['SIGTERM', 'SIGINT']) process.on(how, () => process.exit(1))
async function lane(l, rounds) {
  const s = await serve({ bin, agent: AGENT, ...process.argv.includes('--disk') && { memory: '' } }); servers.push(s)
  s.token = (await (await s.post('/api/pair', { code: s.code, device: 'Kill' })).json()).token
  const before = new Map()
  try {
    for (let round = 0; round < rounds; round++) {
      const kind = `k${l}x${round}`, told = new Map(), pressing = [], note = (id, how) => { if (!told.has(id)) { told.set(id, how); sum[how]++ } }
      let dead = false, counted = -1
      // Four clients press as fast as they are answered, two of them with a lot of text, so that the log of the database fills and is folded in.
      for (let c = 0; c < 4; c++) pressing.push((async () => {
        const client = name(), ids = []
        await live(s, client, n => { if (n.done !== undefined) for (let i = 0; i < n.done; i++) note(ids[i], 'by_done') })
        for (let n = 0; !dead; n++) {
          ids.push(`c${c}n${n}`)
          const r = await (await s.post('/api/act', { client, steps: [{ n: n + 1, do: [{ put: kind, id: ids[n], fields: { n, text: 'x'.repeat(c < 2 ? pick(0, 200_000) : pick(0, 300)) } }, ...c === 3 ? [{ put: kind, id: 'count', fields: { n } }] : []] }] })).json()
          if (r.error || r.refused?.length) throw Error(JSON.stringify(r))
          note(ids[n], 'by_answer'); if (c === 3) counted = n
        }
      })().catch(e => { if (!dead && s.child.exitCode === null && !s.child.killed) throw e }))
      if (round % 2) await s.post('/api/act', { client: name(), steps: [{ n: 1, press: true, do: [{ ask: `INTO ${kind} now`, agent: 'claude' }] }] })
      await sleep(round % 2 ? pick(250, 900) : pick(20, 500))
      dead = true; const gone = new Promise(d => s.child.once('exit', d)); s.child.kill('SIGKILL'); await gone; await Promise.all(pressing)
      try { for (const id of readFileSync(join(s.dir, `${kind}.told`), 'utf8').split('\n').slice(0, -1)) note(id, 'by_agent') } catch {}
      if (CUT) {
        const log = join(s.data, 'crypt.db-wal'), { size } = statSync(log), shared = readFileSync(join(s.data, 'crypt.db-shm'))
        // What of the log is in the database file, or was on its way there, the disk had before that began. In SQLite's index of its log that
        // is `nBackfillAttempted`, in frames of a page and 24 bytes. So only what came later can be missing after the power went.
        const safe = 32 + shared.readUInt32LE(128) * 4120
        if (size > safe) { truncateSync(log, Math.floor(pick(safe, size))); sum.cuts++ }
      }
      const t = Date.now(); await s.start(); sum.slowest_start_ms = Math.max(sum.slowest_start_ms, Date.now() - t)
      const all = await rows(s, [kind]), have = new Map(all[kind].map(r => [r.id, r])), missing = [...told.keys()].filter(id => !have.has(id))
      if (counted >= 0 && !(have.get('count')?.n >= counted)) missing.push(`count ${counted}, not ${have.get('count')?.n}`)
      sum.rounds++; sum.told += told.size; sum.lost += missing.length; before.set(kind, have.size)
      if (missing.length) { sum.bad_rounds++; lost.push(`${kind}: ${missing.length} of ${told.size}, ${missing.slice(0, 5)}`) }
    }
    // What was there after one start is there after all of them.
    for (const [kind, n] of before) { const all = await rows(s, [kind]); if (all[kind].length < n) { sum.lost += n - all[kind].length; lost.push(`${kind}: ${all[kind].length} of ${n} at the end`) } }
    if (existsSync(join(s.dir, 'agent.trouble'))) throw Error(readFileSync(join(s.dir, 'agent.trouble'), 'utf8'))
  } finally { await s.end() }
}
const from = Date.now()
await Promise.all(Array.from({ length: LANES }, (_, l) => lane(l, Math.ceil(ROUNDS / LANES))))
console.log(JSON.stringify({ ...sum, seconds: Math.round((Date.now() - from) / 1000) }, null, 1)); for (const l of lost) console.log(l)
process.exit(sum.lost ? 1 : 0)
