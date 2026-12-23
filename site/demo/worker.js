// The host of Vampi's server core in this page. Each world is a server of its own, with its own records. The worker hands messages
// between the screens and their server, and plays what a real agent did, tool call by tool call, when somebody asks for it.
import { openCore } from './core.js'
import { ALONE, NAME, PAGES } from './world.js'

const AGENT = 'claude', URL_HERE = 'http://this-page.invalid', utf8 = new TextEncoder()
const sleep = ms => new Promise(done => setTimeout(done, ms))

// Fetching, with how far it is. Sizes are those on the line.
let come = 0, whole = 0
async function packed(name) {
  const r = await fetch(new URL(name, import.meta.url))
  if (!r.ok) throw Error(`${name}: ${r.status}`)
  whole += +r.headers.get('Content-Length') || 0
  const count = new TransformStream({ transform(bytes, out) { come += bytes.length; postMessage({ came: come, whole }); out.enqueue(bytes) } })
  return new Response(r.body.pipeThrough(count).pipeThrough(new DecompressionStream('gzip')), { headers: { 'Content-Type': 'application/wasm' } })
}
const code = packed('core.wasm.gz').then(r => WebAssembly.compileStreaming(r))
const pack = packed('vampi.pack.gz').then(r => r.arrayBuffer())
const json = name => fetch(new URL(name, import.meta.url)).then(r => r.json())
let runs, pulls
const recorded = () => runs ??= json('runs.json'), sampled = () => pulls ??= json('pulls.json')

// This folder is of one build of the site: site/pages.mjs names it so. What lies outside of it is asked for with that name.
const BUILD = new URL('..', import.meta.url), ROOT = new URL('../../', BUILD)
// The files are as they are copied, with three lines before the source and one after it: docs/COPY.md.
const bare = text => text.split('\n').slice(3, -2).join('\n') + '\n'
const sources = new Map()
const sourceOf = id => {
  if (!sources.has(id)) sources.set(id, fetch(new URL(`code/page/${id}.txt?${BUILD.pathname.split('/').at(-2)}`, ROOT)).then(r => r.ok ? r.text().then(bare) : null, () => null))
  return sources.get(id)
}

// How long a run is played at most, and how long one step of it would last, both in ms and about.
const PLAYS = 4500, lasts = s => s.tool ? Math.min(900, 350 + s.s * 60) + 300 : s.text ? 1500 : 900

class World {
  // `alone`: pages stand without a frame, and nothing was kept.
  static async open(name, { alone = false } = {}) {
    const w = new World()
    Object.assign(w, { name, seats: [], watched: [], has: new Set(), read: new Map(), line: null, running: '', stopped: false, refused: false })
    w.ask = await openCore(await code, await pack)
    await w.bring(alone ? ['board'] : PAGES)
    Object.assign(w, w.core({ t: 'open', name: NAME }))
    w.agents()
    if (alone) { w.tool('write', { path: 'styles/alone', source: ALONE }); w.core({ t: 'act', device: w.device, client: 'pageaaaaaaaa', do: [{ style: 'alone' }] }) }
    else PAGES.forEach((id, i) => w.core({ t: 'put', kind: 'pages', id, body: { app: `apps/${id}`, order: i + 1 } }))
    w.clocks = [setInterval(() => w.beat(), 1000), setInterval(() => { for (const s of w.seats) if (s.live) s.port.postMessage({ event: 'ping', data: '{}' }) }, 15000)]
    return w
  }

  // The library's sources come one by one: whatever names an app waits until its source is here.
  async bring(ids) {
    const got = await Promise.all(ids.filter(id => !this.has.has(id)).map(async id => [id, await sourceOf(id)]))
    for (const [id, source] of got) if (source !== null && !this.has.has(id)) { this.has.add(id); this.ask({ t: 'source', path: `apps/${id}`, source }) }
  }
  lacks(message) {
    const text = JSON.stringify(message), ids = new Set()
    for (const [, id] of text.matchAll(/(?:\bapps\/|"app":")([a-z0-9][a-z0-9-]*)/g)) if (!this.has.has(id)) ids.add(id)
    return [...ids]
  }
  // In the order they came. Without anything to fetch it is done at once.
  inOrder(message, f) {
    const lacks = this.lacks(message)
    if (!lacks.length && !this.line) return f()
    const mine = this.line = (this.line ?? Promise.resolve()).then(() => this.bring(lacks)).then(f).catch(e => console.error(e)).then(() => { if (this.line === mine) this.line = null })
    return mine
  }

  // Every message may change what screens show, so its answer also has the events for them.
  core(message) {
    const r = this.ask(message)
    for (const e of r.out ?? []) {
      const s = this.seats.find(s => s.client === e.client), m = { event: e.event, n: e.id, data: e.data }
      if (!s?.live) continue
      if (s.seen) s.port.postMessage(m); else s.late.push(m)
    }
    if (this.watched.length) this.looking ||= setTimeout(() => this.look(), 16)
    return r
  }
  agents() {
    this.core({ t: 'news', agent: AGENT, fields: {
      name: 'Claude Code', status: 'ready', account: 'in', version: '',
      models: [{ id: 'opus', name: 'Opus 5.6', efforts: ['low', 'medium', 'high', 'max'] }, { id: 'sonnet', name: 'Sonnet 5.6', efforts: ['low', 'medium', 'high'] }, { id: 'haiku', name: 'Haiku 5.5' }],
    } })
  }
  tool(name, args, chat = '', client = this.seats[0]?.client ?? 'pageaaaaaaaa', n = 1) {
    const { body, fx } = this.core({ t: 'mcp', device: this.device, client, chat, agent: AGENT, body: { jsonrpc: '2.0', id: n, method: 'tools/call', params: { name, arguments: args } } })
    this.perform(fx, client)
    const { result, error } = JSON.parse(body || '{}')
    return { failed: Boolean(error || result?.isError), words: result?.content?.map(c => c.text ?? '').join('\n') ?? error?.message ?? '' }
  }
  // Tells the page around the screens about records it shows as they are stored.
  look() {
    this.looking = 0
    for (const w of this.watched) {
      const { rows } = this.ask({ t: 'read', device: this.device, client: this.seats[0]?.client ?? 'pageaaaaaaaa', query: { kind: w.kind, limit: 200 } }), text = JSON.stringify(rows ?? [])
      if (text !== w.text) postMessage({ world: this.name, rows: w.kind, list: JSON.parse(w.text = text) })
    }
  }

  // Screens

  act(client, list) {
    return this.inOrder(list, () => {
      const r = this.core({ t: 'act', device: this.device, client, do: list })
      this.perform(r.fx, client)
      this.beat()
      if (r.trouble) console.warn(r.trouble, list)
    })
  }
  seat({ port, name, start }) {
    const s = { port, name, client: `${name}aaaaaaaaaaaa`.slice(0, 16), seen: true, live: false, late: [], seeded: new Set() }
    this.seats.push(s)
    port.onmessage = ({ data: m }) => {
      if (m.t === 'live') {
        Object.assign(s, { live: true, late: [], width: m.width })
        port.postMessage({ id: m.id })
        const join = () => this.core({ t: 'join', device: this.device, client: s.client, width: m.width, height: m.height, last: m.last, have: m.have })
        const first = s.start; s.start = null
        this.inOrder(first ?? [], () => { if (first) this.ask({ t: 'act', device: this.device, client: s.client, do: first }); join() })
      } else if (m.t === 'left') { s.live = false; this.core({ t: 'leave', device: this.device, client: s.client }) }
      else if (m.t === 'act') this.inOrder(m.body, () => {
        const r = this.core({ t: 'post', device: this.device, client: s.client, body: m.body }), steps = m.body.steps ?? []
        port.postMessage({ id: m.id, answer: r.answer, away: r.away, trouble: r.trouble })
        this.perform(r.fx, s.client)
        if (steps.length) this.beat()
        for (const x of steps) { if (x.trusted?.answer === 'no') this.refused = true; for (const a of x.do ?? []) if (a.seed) s.seeded.add(a.seed) }
      })
    }
    s.start = start
    return s
  }
  // Opens every page once, as a person did before: so each has its records, and Home its pictures.
  async prepare(client) {
    const s = this.seats.find(s => s.client === client)
    for (const id of [...PAGES].reverse()) {
      await this.act(client, [{ open: id, replace: true }])
      for (let i = 0; i < 100 && !s.seeded.has(id); i++) await sleep(15)
    }
  }

  // What the host of a real server does for the core: read feeds, start and stop agents.

  beat() { this.perform(this.core({ t: 'tick' }).fx) }
  perform(fx = [], client = '') {
    for (const e of fx) {
      if (e.start) this.play(e.start, e.prompt, client)
      else if (e.stop) this.stopped = true
      else if (e.fetch) this.fetchFeed(e.fetch, e.source)
      else if (e.other && client) { this.core({ t: 'say', device: this.device, client, words: 'This needs Vampi on a computer of yours. Here it is only a page.' }); this.agents() }
    }
  }
  // GitHub, as this page knows it: a made-up account whose checks move on each time it is read.
  async fetchFeed(feed, source) {
    const all = await sampled(), times = this.read.get(feed) ?? 0
    await sleep(500)
    this.read.set(feed, times + 1)
    const items = (all[source?.github] ?? []).map(p => {
      const checks = p.checks === 'running' && times > 0 ? 'passing' : p.checks, m = p.minutes + times
      return {
        ...p, checks, id: `${p.repo}#${p.number}`, kind: 'pull request', state: 'open', author: p.author ?? 'you', labels: '', url: '', updated_at: new Date(Date.now() - m * 60000).toISOString(),
        ago: m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)} h ago` : `${Math.floor(m / 1440)} d ago`,
      }
    })
    this.perform(this.core({ t: 'got', feed, items, state: `read ${times}` }).fx)
  }

  // Agents. What one did in a real run is done again, for real, on the records of this page. Only its thinking time is cut short.
  async play(chat, prompt, client) {
    const all = await recorded(), run = all.find(r => prompt.trim().endsWith(r.prompt)), over = () => this.stopped, tell = m => postMessage({ world: this.name, ...m })
    this.running = chat; this.stopped = false; this.refused = false; this.hurry = false
    tell({ playing: run?.id ?? '' })
    let call = 0, trouble = '', broke = false
    // Nobody watches for as long as an agent worked: a long run is played quicker, a short one as it is.
    const pace = Math.min(1, PLAYS / (run?.steps ?? []).reduce((ms, s) => ms + lasts(s), 1)), rest = ms => this.hurry ? 0 : sleep(ms * pace)
    await rest(300)
    try {
      if (!run) await this.say(chat, NOBODY, over)
      for (const [i, s] of (run?.steps ?? []).entries()) {
        if (over()) break
        tell({ step: i, of: run.steps.length, does: s.tool ?? (s.thought ? 'think' : 'say'), on: s.args?.path ?? s.args?.paths?.[0] ?? '' })
        if (s.thought) { await this.say(chat, s.thought, over, 'thought', pace); continue }
        if (s.text) { await this.say(chat, s.text, over, 'text', pace); await rest(250); continue }
        const id = `call${++call}`, input = JSON.stringify(s.args, null, 2)
        this.core({ t: 'tool', chat, id, name: s.tool, status: 'running', input, output: '' })
        await Promise.all([this.bring(this.lacks(s.args)), rest(Math.min(900, 350 + s.s * 60))])
        const { failed, words } = this.tool(s.tool, s.args, chat, client, call)
        this.core({ t: 'tool', chat, id, name: s.tool, status: failed ? 'failed' : 'done', input: '', output: words })
        // A call that was refused in the real run is refused here too. Any other trouble means that this page went another way.
        if (failed && !s.failed) { console.warn(s.tool, words); await this.say(chat, GONE, over); broke = true; break }
        await rest(300)
      }
    } catch (err) { trouble = String(err?.message ?? err) }
    this.perform(this.core({ t: 'end', chat, trouble: over() ? '' : trouble }).fx, client)
    this.running = ''
    tell({ played: run?.id ?? '', broke: broke || Boolean(trouble) || over() })
  }
  // A few words at a time, as they come from an agent, in a second or two whatever their number.
  async say(chat, text, over, t = 'text', pace = 1) {
    const words = text.match(/\S+\s*/g) ?? [], many = Math.max(2, Math.ceil(words.length / (28 * Math.max(.3, pace))))
    for (let i = 0, each; i < words.length && !over(); i += each) { each = this.hurry ? words.length : many; this.core({ t, chat, text: words.slice(i, i + each).join('') }); if (!this.hurry) await sleep(t === 'text' ? 45 : 32) }
  }
}
const NOBODY = 'No agent lives in this page, so it can only play the changes that were recorded for it. On your own computer you can ask for anything.'
const GONE = 'This was recorded on Vampi as it starts out, and the page has changed too much since then for it to fit. Start over and ask again.'

// The page around the screens. Every message names a world, which is made when it is first named.

const worlds = new Map()
const answers = {
  seat(w, m) { const s = w.seat(m); postMessage({ world: w.name, seated: m.name, env: { id: w.environment.id, name: w.environment.name, url: URL_HERE, token: w.token, client: s.client } }) },
  seen(w, { name, seen }) {
    const s = w.seats.find(s => s.name === name)
    if (!s) return
    s.seen = seen
    if (seen) for (const m of s.late.splice(0)) s.port.postMessage(m)
  },
  left(w, { name }) { const i = w.seats.findIndex(s => s.name === name); if (i >= 0) { const [s] = w.seats.splice(i, 1); if (s.live) w.core({ t: 'leave', device: w.device, client: s.client }); s.port.close() } },
  async act(w, { name, list, prepare, done }) {
    const s = w.seats.find(s => s.name === name)
    if (!s) return
    if (prepare) await w.prepare(s.client)
    await w.act(s.client, list)
    if (done) postMessage({ world: w.name, did: done })
  },
  // Somebody wants the next thing: what is played now is done at once to its end.
  hurry(w) { w.hurry = true },
  watch(w, { kind }) { w.watched.push({ kind, text: null }); w.look() },
  // A page somebody wrote by hand, checked the way an agent's is.
  write(w, { path, source, id }) { const { failed, words } = w.tool('write', { path, source }); postMessage({ world: w.name, wrote: id, why: failed ? words : '' }) },
  source(w, { path, id }) { postMessage({ world: w.name, read: id, source: w.tool('read', { paths: [path] }).words }) },
}
onmessage = async ({ data }) => {
  try {
    // One that is let go of: its records are gone.
    if (data.t === 'end') { const w = worlds.get(data.world); worlds.delete(data.world); if (w) { const { clocks, seats } = await w; clocks.forEach(clearInterval); seats.forEach(s => s.port.close()) } return }
    if (!worlds.has(data.world)) worlds.set(data.world, World.open(data.world, data.make))
    answers[data.t]?.(await worlds.get(data.world), data)
  } catch (e) { postMessage({ world: data.world, broken: String(e?.message ?? e) }) }
}
