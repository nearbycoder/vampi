// The host of the server core in this page. It hands messages between the screens and the core, and
// plays what a real agent did, tool call by tool call, when someone asks for it.
import { openCore } from './core.js'

const here = name => fetch(new URL(name, import.meta.url))
const bytes = name => here(name).then(r => r.arrayBuffer())
const [ask, runs, pulls] = await Promise.all([
  Promise.all([bytes('core.wasm'), bytes('vampi.pack')]).then(([wasm, pack]) => openCore(wasm, pack)),
  here('runs.json').then(r => r.json()),
  here('pulls.json').then(r => r.json()),
])
const sleep = ms => new Promise(done => setTimeout(done, ms))
const URL_HERE = 'http://this-page.invalid', AGENT = 'claude'

// Every message may change what screens show, so its answer also has the events for them.
const seats = [] // { port, client, name, seen, live, late }
const watched = []
let looking = 0
function core(message) {
  const r = ask(message)
  for (const e of r.out ?? []) {
    const s = seats.find(s => s.client === e.client), m = { event: e.event, n: e.id, data: e.data }
    if (!s?.live) continue
    if (s.seen) s.port.postMessage(m); else s.late.push(m)
  }
  if (watched.length) looking ||= setTimeout(look, 16)
  return r
}
// Tells the page around the screens about records it shows as they are stored.
function look() {
  looking = 0
  for (const w of watched) {
    const row = ask({ t: 'read', device, client: seats[0]?.client ?? 'pageaaaaaaaa', query: { kind: w.kind, where: { id: w.id } } }).rows?.[0]
    const text = row ? JSON.stringify(row, null, 2) : ''
    if (text !== w.text) postMessage({ record: `${w.kind}/${w.id}`, text: w.text = text })
  }
}

const { token, device, environment } = core({ t: 'open', name: 'Studio' })
const agents = () => core({ t: 'news', agent: AGENT, fields: {
  name: 'Claude Code', status: 'ready', account: 'in', version: '',
  models: [
    { id: 'opus', name: 'Opus 5.6', efforts: ['low', 'medium', 'high', 'max'] },
    { id: 'sonnet', name: 'Sonnet 5.6', efforts: ['low', 'medium', 'high'] },
    { id: 'haiku', name: 'Haiku 5.5' },
  ],
} })
agents()

// Screens

function act(client, list) {
  const r = core({ t: 'act', device, client, do: list })
  perform(r.fx, client)
  beat()
  if (seats[0]?.client === client) postMessage({ used: list })
  return r.trouble ?? ''
}

function seat({ port, name }) {
  const s = { port, name, client: `${name}aaaaaaaaaaaa`.slice(0, 16), seen: true, live: false, late: [] }
  seats.push(s)
  port.onmessage = ({ data: m }) => {
    if (m.t === 'live') {
      Object.assign(s, { live: true, late: [], width: m.width })
      port.postMessage({ id: m.id })
      if (s.start) { ask({ t: 'act', device, client: s.client, do: s.start }); s.start = null }
      core({ t: 'join', device, client: s.client, width: m.width, height: m.height, last: m.last, have: m.have })
    } else if (m.t === 'left') { s.live = false; core({ t: 'leave', device, client: s.client }) }
    else if (m.t === 'act') {
      const r = core({ t: 'post', device, client: s.client, body: m.body })
      port.postMessage({ id: m.id, answer: r.answer, away: r.away, trouble: r.trouble })
      perform(r.fx, s.client)
      if (m.body.steps?.length) beat()
      for (const x of m.body.steps ?? []) if (x.trusted?.answer === 'no') refused = true
      const done = (m.body.steps ?? []).flatMap(x => x.do ?? [])
      if (seats[0] === s && done.length) postMessage({ used: done })
    }
  }
  return s
}
setInterval(() => { for (const s of seats) if (s.live) s.port.postMessage({ event: 'ping', data: '{}' }) }, 15000)

// What the host of a real server does for the core: read feeds, start and stop agents.

let running = '', stopped = false, refused = false
const read = new Map() // feed -> how often it was read
function beat() {
  const { fx } = core({ t: 'tick' })
  perform(fx)
}
setInterval(beat, 1000)

function perform(fx = [], client = '') {
  for (const e of fx) {
    if (e.start) play(e.start, e.prompt, client)
    else if (e.stop) stopped = true
    else if (e.fetch) fetchFeed(e.fetch, e.source)
    else if (e.other && client) {
      core({ t: 'say', device, client, words: 'This needs Vampi on a computer of yours. Here it is only a page.' })
      agents()
    }
  }
}

// GitHub, as this page knows it: a made-up account whose checks move on each time it is read.
function rows(source, times) {
  return (pulls[source?.github] ?? []).map(p => {
    const checks = p.checks === 'running' && times > 0 ? 'passing' : p.checks, m = p.minutes + times
    return {
      ...p, checks, id: `${p.repo}#${p.number}`, kind: 'pull request', state: 'open', author: p.author ?? 'you', labels: '',
      url: '', updated_at: new Date(Date.now() - m * 60000).toISOString(),
      ago: m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)} h ago` : `${Math.floor(m / 1440)} d ago`,
    }
  })
}
async function fetchFeed(feed, source) {
  await sleep(500)
  const times = read.get(feed) ?? 0
  read.set(feed, times + 1)
  perform(core({ t: 'got', feed, items: rows(source, times), state: `read ${times}` }).fx)
}

// Agents. What one did in a real run is done again, for real, on the records of this page. Only its
// thinking time is cut short.

const NOBODY = 'No agent lives in this page, so it can only play the changes that were recorded for it: the buttons above, and the suggestions on Home. On your own computer you can ask for anything.'
const GONE = 'This was recorded on Vampi as it starts out, and the page has changed too much since then for it to fit. Press Start over and ask again.'

async function play(chat, prompt, client) {
  const run = runs.find(r => prompt.trim().endsWith(r.prompt))
  running = chat; stopped = false; refused = false
  postMessage({ playing: run?.id ?? '', seconds: run?.seconds })
  const over = () => stopped
  let call = 0, trouble = ''
  await sleep(350)
  try {
    if (!run) await say(chat, NOBODY, over)
    for (const s of run?.steps ?? []) {
      if (over()) break
      if (s.thought) { await say(chat, s.thought, over, 'thought'); continue }
      if (s.text) { await say(chat, s.text, over); await sleep(250); continue }
      const id = `call${++call}`, input = JSON.stringify(s.args, null, 2)
      core({ t: 'tool', chat, id, name: s.tool, status: 'running', input, output: '' })
      await sleep(Math.min(900, 350 + s.s * 60))
      const { body = '', fx } = core({ t: 'mcp', device, client, chat, agent: AGENT, body: { jsonrpc: '2.0', id: call, method: 'tools/call', params: { name: s.tool, arguments: s.args } } })
      perform(fx, client)
      const { result, error } = JSON.parse(body || '{}')
      const words = result?.content?.map(c => c.text ?? '').join('\n') ?? error?.message ?? ''
      const failed = Boolean(error || result?.isError)
      core({ t: 'tool', chat, id, name: s.tool, status: failed ? 'failed' : 'done', input: '', output: words })
      if (failed) { console.warn(s.tool, words); await say(chat, GONE, over); break }
      const feeds = s.tool === 'put_records' ? s.args.records.filter(r => r.kind === 'feeds').map(r => r.id) : []
      if (feeds.some(f => !read.has(f))) {
        postMessage({ asking: true })
        // A narrow screen has no room for the chat beside the page, and the question is in the chat.
        if (seats.find(s => s.client === client)?.width < 720) act(client, [{ open: 'chat' }])
        beat()
        while (!over() && !refused && feeds.some(f => !read.has(f))) await sleep(150)
        postMessage({ asking: false })
        if (refused) { await say(chat, 'You turned the feed down, so I stopped there. Nothing was read.', over); break }
      }
      await sleep(300)
    }
  } catch (err) { trouble = String(err?.message ?? err) }
  perform(core({ t: 'end', chat, trouble: over() ? '' : trouble }).fx, client)
  running = ''
  if (run && !over()) for (const s of seats) if (s.client !== client && s.live && s.follows) act(s.client, [{ open: run.page }])
  postMessage({ played: run?.id ?? '' })
}
// A few words at a time, as they come from an agent, in a second or two whatever their number.
async function say(chat, text, over, t = 'text') {
  const words = text.match(/\S+\s*/g) ?? [], each = Math.max(2, Math.ceil(words.length / 28))
  for (let i = 0; i < words.length && !over(); i += each) {
    core({ t, chat, text: words.slice(i, i + each).join('') })
    await sleep(t === 'text' ? 45 : 32)
  }
}

// The page around the screens

const answers = {
  seat(m) {
    const s = seat(m)
    s.start = m.start
    s.follows = m.follows
    postMessage({ seated: m.name, env: { id: environment.id, name: environment.name, url: URL_HERE, token, client: s.client } })
  },
  seen({ name, seen }) {
    const s = seats.find(s => s.name === name)
    if (!s) return
    s.seen = seen
    if (seen) for (const m of s.late.splice(0)) s.port.postMessage(m)
  },
  play({ run }) {
    if (running) return
    const r = runs.find(r => r.id === run), first = seats[0]
    for (const s of seats) if (s !== first && s.follows) act(s.client, [{ open: 'board' }])
    act(first.client, [{ open: 'board' }, { ask: r.prompt, page: 'board' }])
  },
  act({ name, list }) { act(seats.find(s => s.name === name).client, list) },
  watch({ kind, id }) { watched.push({ kind, id, text: null }); look() },
  // A page someone wrote by hand, checked the way an agent's is.
  write({ path, source }) {
    const { body } = core({ t: 'mcp', device, client: seats[0]?.client ?? 'pageaaaaaaaa', chat: '', agent: AGENT, body: { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'write', arguments: { path, source } } } })
    const { result, error } = JSON.parse(body || '{}')
    postMessage({ wrote: error?.message ?? (result?.isError ? result.content.map(c => c.text).join('\n') : '') })
  },
}
onmessage = ({ data }) => answers[data.t]?.(data)
postMessage({ ready: true })
