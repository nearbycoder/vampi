// The host of the server core in this page. It hands messages between the screens and the core, and
// plays what a real agent did, tool call by tool call, when someone asks for it.
import { openCore } from './core.js'

const here = name => fetch(new URL(name, import.meta.url))
const [core, runs, pulls] = await Promise.all([
  here('core.wasm').then(r => r.arrayBuffer()).then(openCore),
  here('runs.json').then(r => r.json()),
  here('pulls.json').then(r => r.json()),
])
const sleep = ms => new Promise(done => setTimeout(done, ms))
const URL_HERE = 'http://this-page.invalid', AGENT = 'claude'

const { token, device } = core({ t: 'open', name: 'Studio' })
const { environment } = core({ t: 'environment' })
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

const seats = [] // { port, client, name, seen, live, frame, screen }
let due = 0
const show = () => { due ||= setTimeout(draw, 16) }
function draw() {
  due = 0
  let frame
  for (const s of seats) {
    if (!s.live || !s.seen) continue
    const now = core({ t: 'screen', device, client: s.client })
    frame = JSON.stringify(now.frame)
    const screen = JSON.stringify(now.screen)
    if (frame !== s.frame) s.port.postMessage({ event: 'frame', data: s.frame = frame })
    if (screen !== s.screen) s.port.postMessage({ event: 'screen', data: s.screen = screen })
  }
  for (const w of watched) {
    const { text = '' } = core({ t: 'record', kind: w.kind, id: w.id })
    if (text !== w.text) postMessage({ record: `${w.kind}/${w.id}`, text: w.text = text })
  }
}
const watched = []

function act(client, list, form = {}) {
  const r = core({ t: 'act', device, client, do: list, form })
  perform(r.fx, client)
  beat()
  for (const a of list) if (a.answer && a.option !== 'allow') refused = true
  if (seats[0]?.client === client) postMessage({ used: list })
  show()
  return r.trouble ?? ''
}

function seat({ port, name }) {
  const s = { port, name, client: `${name}aaaaaaaaaaaa`.slice(0, 16), seen: true, live: false }
  seats.push(s)
  port.onmessage = ({ data: m }) => {
    if (m.t === 'live') {
      core({ t: 'size', device, client: s.client, width: m.width, height: m.height })
      Object.assign(s, { live: true, frame: '', screen: '', width: m.width })
      port.postMessage({ id: m.id })
      if (s.start) { act(s.client, s.start); s.start = null }
      show()
    } else if (m.t === 'act') port.postMessage({ id: m.id, trouble: act(s.client, m.body.do, m.body.form) })
  }
  return s
}
setInterval(() => { for (const s of seats) if (s.live) s.port.postMessage({ event: 'ping', data: '{}' }) }, 15000)

// What the host of a real server does for the core: read feeds, start and stop agents.

let running = '', stopped = false, refused = false
const read = new Map() // feed -> how often it was read
function beat() {
  const { fx } = core({ t: 'tick', running: running ? [running] : [] })
  perform(fx)
}
setInterval(() => { beat(); show() }, 1000)

function perform(fx = [], client = '') {
  for (const e of fx) {
    if (e.start) play(e.start, e.prompt, client)
    else if (e.stop) stopped = true
    else if (e.fetch) fetchFeed(e.fetch, e.source)
    else if (e.other && client) {
      core({ t: 'act', device, client, do: [{ set: { notice: 'This needs Vampi on a computer of yours. Here it is only a page.' } }], form: {} })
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
  show()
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
      show()
      await sleep(Math.min(900, 350 + s.s * 60))
      const { body = '', fx } = core({ t: 'mcp', device, client, chat, agent: AGENT, body: { jsonrpc: '2.0', id: call, method: 'tools/call', params: { name: s.tool, arguments: s.args } } })
      perform(fx, client)
      const { result, error } = JSON.parse(body || '{}')
      const words = result?.content?.map(c => c.text ?? '').join('\n') ?? error?.message ?? ''
      const failed = Boolean(error || result?.isError)
      core({ t: 'tool', chat, id, name: s.tool, status: failed ? 'failed' : 'done', input: '', output: words })
      show()
      if (failed) { console.warn(s.tool, words); await say(chat, GONE, over); break }
      const feeds = s.tool === 'put_records' ? s.args.records.filter(r => r.kind === 'feeds').map(r => r.id) : []
      if (feeds.some(f => !read.has(f))) {
        postMessage({ asking: true })
        // A narrow screen has no room for the chat beside the page, and the question is in the chat.
        if (seats.find(s => s.client === client)?.width < 720) act(client, [{ go: 'chat' }])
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
  if (run && !over()) for (const s of seats) if (s.client !== client && s.live && s.follows) act(s.client, [{ go: run.view }])
  postMessage({ played: run?.id ?? '' })
  show()
}
// A few words at a time, as they come from an agent, in a second or two whatever their number.
async function say(chat, text, over, t = 'text') {
  const words = text.match(/\S+\s*/g) ?? [], each = Math.max(2, Math.ceil(words.length / 28))
  for (let i = 0; i < words.length && !over(); i += each) {
    core({ t, chat, text: words.slice(i, i + each).join('') })
    show()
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
    if (s) { s.seen = seen; if (seen) show() }
  },
  play({ run }) {
    if (running) return
    const r = runs.find(r => r.id === run), first = seats[0]
    for (const s of seats) if (s !== first && s.follows) act(s.client, [{ go: 'board' }])
    act(first.client, [{ go: 'board' }, { new_chat: true }, { ask: r.prompt }])
  },
  act({ name, list }) { act(seats.find(s => s.name === name).client, list) },
  watch({ kind, id }) { watched.push({ kind, id, text: null }); show() },
  // A view someone wrote by hand, checked the way an agent's is.
  write({ view }) {
    const { body } = core({ t: 'mcp', device, client: seats[0]?.client ?? 'pageaaaaaaaa', chat: '', agent: AGENT, body: { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'put_view', arguments: view } } })
    const { result, error } = JSON.parse(body || '{}')
    postMessage({ wrote: error?.message ?? (result?.isError ? result.content.map(c => c.text).join('\n') : '') })
    show()
  },
}
onmessage = ({ data }) => answers[data.t]?.(data)
postMessage({ ready: true })
