#!/usr/bin/env node
// How fast Vampi feels, in numbers: from a press to the changed screen, what a streaming answer
// costs the server and the line, and what a screen costs the client. It takes under a minute,
// but for `--whole`, where a slow line stays behind for longer.
//
//   blood build vampi.main --release -o dist/bin/vampi && scripts/build-web.sh
//   node scripts/bench.mjs [--whole] [--port 19519] [--json FILE] [--bin FILE]
//
// It runs the built server with a data folder of its own and a pretend agent, and draws with the
// built web client's own core. `--whole` asks for whole screens, as clients before patches do. Every
// screen it follows by patches is compared with the one a fresh client gets.
import { spawn } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const flag = name => process.argv.includes(name)
const option = (name, other) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : other }
const whole = flag('--whole'), port = Number(option('--port', '19519')), bin = option('--bin', 'dist/bin/vampi')
const MESSAGES = 300, ANSWER = 20_000, STREAM_MS = 6000, STEP_MS = 40, SLOW = 24_000
const url = `http://127.0.0.1:${port}`
const sleep = ms => new Promise(done => setTimeout(done, ms))
const middle = (list, at = 0.5) => list.length ? [...list].sort((a, b) => a - b)[Math.min(list.length - 1, Math.floor(list.length * at))] : NaN
const ms = n => Number(n.toFixed(2)), kb = n => Number((n / 1000).toFixed(1))

for (const file of [bin, 'dist/web/surface.wasm']) if (!existsSync(file)) { console.error(`${file} is not built`); process.exit(2) }

// The pretend agent speaks Claude Code's streaming JSON. A prompt says what it should do.

const PROSE = 'The board now shows **every card** with its owner, and `status` moves with it. Filters keep what you typed, and nothing you had open was closed. '
const AGENT = `#!${process.execPath}
const say = o => process.stdout.write(JSON.stringify(o) + '\\n')
if (process.argv.includes('--version')) { console.log('9.9.9'); process.exit(0) }
const prose = ${JSON.stringify(PROSE)}
const event = event => say({ type: 'stream_event', event })
const words = text => event({ type: 'content_block_delta', delta: { type: 'text_delta', text } })
const open = () => event({ type: 'content_block_start', content_block: { type: 'text' } })
let n = 0, rest = '', session = false
async function turn(prompt) {
  if (!session) { session = true; say({ type: 'system', subtype: 'init', session_id: 'bench' }) }
  event({ type: 'message_start', message: { id: 'm' + ++n } })
  if (prompt.includes('bench:fill')) for (let i = 0; i < ${MESSAGES / 2}; i++) {
    const id = 't' + n + '.' + i
    say({ type: 'assistant', message: { id: 'x' + n, content: [{ type: 'tool_use', id, name: 'mcp__vampi__get_view', input: { id: 'board', part: i } }] } })
    say({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: id, content: [{ type: 'text', text: '{"line":' + i + '}\\n'.repeat(20) }] }] } })
    open()
    words(prose.repeat(1 + i % 4) + '\\n\\n- one thing\\n- and another')
    await new Promise(done => setTimeout(done, 5))
  }
  if (prompt.includes('bench:stream')) {
    const steps = ${STREAM_MS / STEP_MS}, size = Math.ceil(${ANSWER} / steps), all = (prose + prose + '\\n\\n').repeat(200), begun = Date.now()
    open()
    for (let i = 0; i < steps; i++) {
      words(all.slice(i * size, (i + 1) * size))
      await new Promise(done => setTimeout(done, begun + (i + 1) * ${STEP_MS} - Date.now()))
    }
  }
  say({ type: 'result', subtype: 'success', is_error: false })
}
let queue = Promise.resolve()
process.stdin.on('data', d => {
  rest += d
  for (let at; (at = rest.indexOf('\\n')) >= 0; rest = rest.slice(at + 1)) {
    let m; try { m = JSON.parse(rest.slice(0, at)) } catch { continue }
    if (m.type === 'user') queue = queue.then(() => turn(JSON.stringify(m.message.content)))
  }
})
process.stdin.on('end', () => process.exit(0))
`

// Patches, as docs/ARCHITECTURE.md describes them. Written apart from packages/pulse, so that each checks the other.

function patched(screen, ops) {
  for (const op of ops) {
    let node = screen
    if (op.p) { node = screen.root; for (const i of op.p) node = node.children[i] }
    for (const name of op.cut ?? []) delete node[name]
    Object.assign(node, op.set)
    for (const [name, [at, gone, words]] of Object.entries(op.edit ?? {})) {
      const old = Buffer.from(node[name])
      node[name] = Buffer.concat([old.subarray(0, at), Buffer.from(words), old.subarray(at + gone)]).toString()
    }
    if (op.kids) {
      const old = node.children ?? [], next = []
      for (const k of op.kids) Array.isArray(k) ? next.push(...old.slice(k[0], k[0] + k[1])) : next.push(k)
      if (next.length) node.children = next; else delete node.children
    }
  }
  return screen
}

let token = '', env = {}
const post = (path, body) => fetch(url + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...token && { Authorization: `Bearer ${token}` } }, body: JSON.stringify(body) })
const act = (client, list, more = {}) => post('/api/act', { client, do: list, form: {}, ...more })

// One connected device. `pace` is how many bytes it can take in a second.
class Device {
  constructor(name, { width = 1280, height = 800, pace = 0, patches = !whole } = {}) {
    Object.assign(this, { name: name.padEnd(12, '0'), width, height, pace, patches, bytes: 0, events: [], screen: null, id: 0, waiting: [], over: new AbortController(), whole: 0, log: null })
  }
  async open() {
    const r = await fetch(`${url}/api/live?client=${this.name}&width=${this.width}&height=${this.height}${this.patches ? '&knows=patch' : ''}`, { headers: { Authorization: `Bearer ${token}` }, signal: this.over.signal })
    if (!r.ok) throw Error(`live answered ${r.status}`)
    this.done = this.read(r.body.getReader()).catch(e => { if (!this.over.signal.aborted) throw e })
    await this.until(s => s)
    return this
  }
  async read(reader) {
    const utf8 = new TextDecoder()
    let text = ''
    for (;;) {
      const { done, value } = await reader.read()
      if (done) return
      this.bytes += value.length
      if (this.pace) await sleep(value.length / this.pace * 1000)
      text += utf8.decode(value, { stream: true })
      for (let cut; (cut = text.indexOf('\n\n')) >= 0; text = text.slice(cut + 2)) {
        const block = text.slice(0, cut).split('\n')
        const event = block.find(l => l.startsWith('event:'))?.slice(6).trim(), data = block.filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).join('\n')
        if (event === 'screen' || event === 'patch') this.take(event, data)
      }
    }
  }
  take(event, data) {
    const got = JSON.parse(data)
    this.log?.push({ event, data, at: performance.now() })
    if (event === 'screen') { this.screen = got; this.id = got.id ?? 0; this.whole++ } else {
      if (got.from !== this.id) throw Error(`a patch from ${got.from} came to a screen at ${this.id}`)
      patched(this.screen, got.ops)
      this.id = got.to
    }
    if (got.ack) act(this.name, [], { seen: this.id })
    this.waiting = this.waiting.filter(w => { if (!w.test(this.screen)) return true; w.done(performance.now()); return false })
  }
  until(test, limit = 60_000) {
    if (this.screen && test(this.screen)) return Promise.resolve(performance.now())
    return new Promise((done, fail) => {
      const timer = setTimeout(() => fail(Error(`${this.name} waited too long`)), limit)
      this.waiting.push({ test, done: at => { clearTimeout(timer); done(at) } })
    })
  }
  close() { this.over.abort(); return this.done }
}

const every = function* (node) { yield node; for (const k of node.children ?? []) yield* every(k) }
const has = (screen, test) => { for (const n of every(screen.root)) if (test(n)) return true; return false }
const idle = s => !has(s, n => n.key === 'busy' || n.key === 'stop')

// The client: the web client's core without a browser.

async function client() {
  const { instance: { exports: e } } = await WebAssembly.instantiate(readFileSync('dist/web/surface.wasm'), {})
  e.__wasm_call_ctors?.()
  const handle = e.open_surface(1280, 800, 1), header = e.blood_alloc(128, 16) >>> 0
  let now = 1_000_000n
  const step = (kind = 0, a = 0, b = 0) => { now += 16_000_000n; e.step_surface(handle, now, kind, 0, a, b, header, 32) }
  const tell = text => {
    const bytes = Buffer.from(text), at = e.blood_alloc(bytes.length, 16) >>> 0
    new Uint8Array(e.memory.buffer, at, bytes.length).set(bytes)
    e.tell_client(handle, at, bytes.length)
    e.blood_free(at, bytes.length)
  }
  const drain = () => { while (e.poll_client(handle) >>> 0) { const n = e.poll_client(handle) >>> 0, at = e.blood_alloc(n, 16) >>> 0; e.read_client(handle, at, n); e.blood_free(at, n); break } }
  const widths = new Float32Array(5 * 95).fill(0.52), at = e.blood_alloc(widths.byteLength, 16) >>> 0
  new Float32Array(e.memory.buffer, at, widths.length).set(widths)
  e.measure_client(handle, at, widths.length)
  tell(JSON.stringify({ t: 'size', width: 1280, height: 800 }))
  tell(JSON.stringify({ t: 'boot', platform: 'web', environments: [{ id: env.id, name: 'Bench', url, token: 'x', client: 'benchclient0' }] }))
  step(); drain()
  const timed = job => { const from = performance.now(); job(); return performance.now() - from }
  return {
    take: (event, data) => { const text = `{"t":"${event}","env":"${env.id}","${event}":${data}}`; const took = timed(() => tell(text)); const drew = timed(() => step()); drain(); return [took, drew] },
    scroll: up => timed(() => { step(EV.move, 1100 * 16, 400 * 16); step(EV.scroll, 0, (up ? 60 : -60) * 16) }),
  }
}
const { EV } = await import(join(process.cwd(), 'dist/web/abi.js'))

// The run

const dir = mkdtempSync(join(tmpdir(), 'vampi-bench-'))
mkdirSync(join(dir, 'bin'))
writeFileSync(join(dir, 'bin', 'claude'), AGENT)
chmodSync(join(dir, 'bin', 'claude'), 0o755)
const server = spawn(bin, ['--port', String(port), '--data', join(dir, 'data'), '--web', 'dist/web', '--pair'], { env: { PATH: join(dir, 'bin'), HOME: dir }, stdio: ['ignore', 'pipe', 'inherit'] })
const cpu = () => { const f = readFileSync(`/proc/${server.pid}/stat`, 'utf8').split(') ')[1].split(' '); return (Number(f[11]) + Number(f[12])) * 10 }
const report = { mode: whole ? 'whole screens' : 'patches' }
let failed = ''
try {
  const code = await new Promise((done, fail) => {
    let out = ''
    server.stdout.on('data', d => { out += d; const m = out.match(/code=([A-Z0-9-]+)/); if (m) done(m[1]) })
    server.on('exit', c => fail(Error(`the server stopped with ${c}`)))
  })
  const paired = await (await post('/api/pair', { code, device: 'Benchmark' })).json()
  token = paired.token; env = paired.environment

  const one = await new Device('benchone').open()
  await one.until(s => has(s, n => n.name === 'prompt'))
  await sleep(1200)
  await act(one.name, [{ go: 'todos' }, { ask: 'bench:fill' }])
  await one.until(s => !idle(s)); await one.until(idle)
  report.messages = MESSAGES
  report.screen_kb = kb(JSON.stringify(one.screen).length)
  report.nodes = [...every(one.screen.root)].length

  // From a press to the changed screen.
  const press = async (count, list, seen) => {
    const waits = []
    for (let i = 0; i < count; i++) {
      await sleep(20 + Math.random() * 40)
      const from = performance.now()
      const sent = act(one.name, list(i))
      waits.push(await one.until(seen(i)) - from)
      await sent
    }
    return { median_ms: ms(middle(waits)), worst_tenth_ms: ms(middle(waits, 0.9)) }
  }
  const ticked = s => { for (const n of every(s.root)) if (n.type === 'check' || n.key?.includes('/copy/')) { if (JSON.stringify(n).includes('todos/copy')) return JSON.stringify(n) } }
  let before = ''
  report.press_small = await press(25, () => { before = ticked(one.screen); return [{ toggle: 'todos/copy', field: 'done' }] }, () => s => ticked(s) !== before)
  report.press_view = await press(20, i => [{ go: i % 2 ? 'todos' : 'board' }], i => s => s.view === (i % 2 ? 'todos' : 'board'))

  // Doing nothing.
  let from = cpu(); await sleep(1500)
  report.idle_cpu_percent = ms((cpu() - from) / 15)

  // An answer streams, with one screen and with five.
  const stream = async devices => {
    for (const d of devices) { d.bytes = 0; d.log = []; d.whole = 0 }
    const from = cpu(), begun = performance.now()
    await act(one.name, [{ ask: 'bench:stream' }])
    await one.until(s => !idle(s)); const over = await one.until(idle)
    const spent = cpu() - from, d = devices[0]
    const gaps = d.log.slice(1).map((e, i) => e.at - d.log[i].at)
    return { cpu_ms: spent, cpu_percent: ms(spent / (over - begun) * 100), kb_per_screen: kb(d.bytes), events: d.log.length, whole_screens: d.whole, bytes_per_event: Math.round(d.bytes / d.log.length), gap_ms: ms(middle(gaps)), worst_gap_ms: ms(middle(gaps, 0.98)) }
  }
  const c = await client()
  c.take('screen', JSON.stringify(one.screen))
  if (one.patches) { delete one.screen.ack; c.take('screen', JSON.stringify({ ...one.screen, id: one.id })) }
  report.stream_1 = await stream([one])
  const log = one.log
  one.log = null

  // A phone that takes in 24 KB a second joins them, and must not fall behind.
  const phone = await new Device('benchphone', { width: 390, height: 844, pace: SLOW }).open()
  const more = [await new Device('benchtwo').open(), await new Device('benchthree').open(), await new Device('benchfour', { width: 900 }).open()]
  await act(phone.name, [{ go: 'chat' }])
  await phone.until(s => s.view === 'chat')
  report.stream_5 = await stream([one, phone, ...more])
  const end = performance.now()
  report.slow_line = { kb: kb(phone.bytes), events: phone.log.length, behind_ms: await phone.until(idle).then(at => ms(at - end), () => 'over a minute') }

  // Whoever followed by patches must see what a newcomer sees.
  if (!whole) for (const d of [one, phone, ...more]) {
    await d.close()
    const fresh = await new Device(d.name.replace(/0+$/, ''), { width: d.width, height: d.height, patches: false }).open()
    for (const s of [d.screen, fresh.screen]) for (const name of ['id', 'ack']) delete s[name]
    if (!isDeepStrictEqual(d.screen, fresh.screen)) failed = `${d.name} drifted from the screen a fresh client gets`
    await fresh.close()
  }

  // The same stream, taken in and drawn by the client's core.
  const took = [], drew = [], scrolls = []
  log.forEach(({ event, data }, i) => {
    const [t, d] = c.take(event, data)
    took.push(t); drew.push(d)
    if (i % 5 === 0) scrolls.push(c.scroll(i % 10 === 0))
  })
  report.client = { take_in_ms: ms(middle(took)), draw_ms: ms(middle(drew)), worst_tenth_ms: ms(middle(took.map((t, i) => t + drew[i]), 0.9)), scroll_ms: ms(middle(scrolls)) }
} catch (e) { failed = e.stack } finally {
  server.removeAllListeners('exit')
  server.kill('SIGTERM')
  await Promise.race([new Promise(done => server.on('exit', done)), sleep(4000).then(() => server.kill('SIGKILL'))])
  rmSync(dir, { recursive: true, force: true })
}
console.log(JSON.stringify(report, null, 2).replace(/\{\n\s+([^{}]*?)\n\s+\}/g, (_, body) => `{ ${body.replace(/\n\s+/g, ' ')} }`))
if (option('--json')) writeFileSync(option('--json'), JSON.stringify(report))
if (failed) { console.error(failed); process.exit(1) }
process.exit(0)
