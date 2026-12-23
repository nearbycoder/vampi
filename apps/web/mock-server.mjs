// Development only: the server API with a sample board, for work on the web client alone.
//
//   node apps/web/mock-server.mjs [PORT] [WEB_DIR]      then open the link it prints
//
// GET /mock/filters?on=1 adds a row of filters above what you are typing, for every client.
// GET /mock/owners?on=1 adds a row of names that scrolls sideways.
// GET /mock/drop?ms=4000 closes every line and answers nothing for that long.
// GET /mock/event?name=NAME sends an event of that name with the body `{"mock":true}`.
// GET /mock/log lists the actions received.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import { extname, join, normalize } from 'node:path'

const port = Number(process.argv[2] ?? 18990), web = process.argv[3] ?? 'dist/web'
const id = 'mock' + port, name = 'Mock', code = randomBytes(4).toString('hex')
const theme = { bg: '#0c0b0b', surface: '#131110', raised: '#1b1918', line: '#2a2725', text: '#eeebe9', muted: '#97918d', accent: '#c61b36', accent_text: '#ffffff', good: '#7fb89a', warn: '#cda15c', bad: '#e0685f' }
const lanes = [['now', 'In progress'], ['next', 'Next'], ['done', 'Done']]
const cards = Array.from({ length: 36 }, (_, i) => ({ id: `c${i}`, title: `${['Write the launch notes', 'Check the import', 'Ask for the logo files', 'Plan the first week'][i % 4]} ${i + 1}`, lane: lanes[i % 3][0] }))
const tokens = new Set(), live = new Map(), state = new Map(), log = []
let filters = false, owners = false, downUntil = 0

const text = (key, words, more) => ({ type: 'text', key, text: words, ...more })
function screen(client) {
  const s = state.get(client) ?? {}
  const shown = cards.filter(c => c.title.toLowerCase().includes((s.q ?? '').toLowerCase()))
  return {
    view: 'board', title: 'Board', theme,
    root: {
      type: 'col', key: 'root', w: 'fill', h: 'fill', pad: 20, gap: 16, children: [
        text('title', 'Board', { size: 'title', weight: 'medium' }),
        ...(filters ? [{ type: 'row', key: 'filters', gap: 8, children: [
          { type: 'button', key: 'all', text: 'Everything', do: [{ set: { q: '' } }] },
          { type: 'button', key: 'notes', kind: 'quiet', text: 'Notes', do: [{ set: { q: 'notes' } }] },
          { type: 'input', key: 'q', bind: 'q', value: s.q ?? '', placeholder: 'Filter by title', w: 220 },
        ] }] : []),
        ...(owners ? [{ type: 'scroll', key: 'owners', dir: 'x', gap: 8, children: ['Mina', 'Priya', 'Tom', 'Elena', 'Marcus', 'Unassigned', 'Everyone else'].map(n => ({ type: 'button', key: n, text: n, w: 120, do: [{ set: { owner: n } }] })) }] : []),
        { type: 'row', key: 'add', gap: 8, children: [
          { type: 'input', key: 'new', name: 'title', placeholder: 'New card', enter: [{ add: 'cards', fields: { title: '{form.title}', lane: 'now' } }] },
          { type: 'button', key: 'go', kind: 'primary', text: 'Add', do: [{ add: 'cards', fields: { title: '{form.title}', lane: 'now' } }] },
        ] },
        { type: 'row', key: 'lanes', w: 'fill', h: 'fill', gap: 16, align: 'start', children: lanes.map(([lane, title]) => ({
          type: 'col', key: lane, w: 'fill', h: 'fill', gap: 8, children: [
            text('name', `${title}  ${shown.filter(c => c.lane === lane).length}`, { size: 'sm', color: 'muted', weight: 'medium' }),
            { type: 'scroll', key: 'list', h: 'fill', gap: 8, children: shown.filter(c => c.lane === lane).map(c => ({
              type: 'card', key: c.id, children: [text('title', c.title), { type: 'button', key: 'done', kind: 'quiet', text: 'Done', do: [{ update: `cards/${c.id}`, fields: { lane: 'done' } }] }],
            })) },
          ],
        })) },
      ],
    },
  }
}
const send = (client, event, data) => { for (const r of live.get(client) ?? []) r.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`) }
const all = () => { for (const client of live.keys()) send(client, 'screen', screen(client)) }

// Knows only the actions its own screen uses.
function run(client, act, form) {
  const fill = v => typeof v === 'string' ? v.replace(/\{form\.(\w+)\}/g, (_, k) => form[k] ?? '') : v
  if (act.set) state.set(client, { ...state.get(client), ...act.set })
  if (act.add === 'cards' && fill(act.fields.title)) cards.unshift({ id: randomBytes(4).toString('hex'), title: fill(act.fields.title), lane: act.fields.lane })
  if (act.update) Object.assign(cards.find(c => `cards/${c.id}` === act.update) ?? {}, act.fields)
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png', '.wgsl': 'text/plain' }
createServer(async (q, r) => {
  const url = new URL(q.url, 'http://mock'), path = url.pathname
  if (Date.now() < downUntil) return q.socket.destroy()
  r.setHeader('Access-Control-Allow-Origin', '*')
  r.setHeader('Access-Control-Allow-Headers', 'authorization, content-type')
  const reply = (status, body) => { r.writeHead(status, { 'Content-Type': 'application/json' }); r.end(JSON.stringify(body)) }
  if (q.method === 'OPTIONS') return reply(200, {})
  let body = ''
  for await (const part of q) body += part
  if (path.startsWith('/mock/')) {
    if (path === '/mock/filters') { filters = url.searchParams.get('on') !== '0'; all() }
    if (path === '/mock/owners') { owners = url.searchParams.get('on') !== '0'; all() }
    if (path === '/mock/event') for (const c of live.keys()) send(c, url.searchParams.get('name'), { mock: true })
    if (path === '/mock/drop') {
      downUntil = Date.now() + Number(url.searchParams.get('ms') ?? 4000)
      for (const set of live.values()) for (const line of set) line.destroy()
    }
    return reply(200, path === '/mock/log' ? log : {})
  }
  if (path === '/api/environment') return reply(200, { id, name, version: 'mock', protocol: 1 })
  if (path === '/api/pair') {
    if (JSON.parse(body).code !== code) return reply(403, { error: 'That code is not valid.' })
    const token = randomBytes(16).toString('hex')
    tokens.add(token)
    return reply(200, { token, environment: { id, name } })
  }
  if (path.startsWith('/api/')) {
    if (!tokens.has((q.headers.authorization ?? '').replace('Bearer ', ''))) return reply(401, { error: 'Pair this device again.' })
    if (path === '/api/act') {
      const { client, do: acts, form } = JSON.parse(body)
      log.push({ do: acts, form })
      for (const act of acts) run(client, act, form ?? {})
      all()
      return reply(200, {})
    }
    if (path === '/api/live') {
      const client = url.searchParams.get('client')
      r.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' })
      if (!live.has(client)) live.set(client, new Set())
      live.get(client).add(r)
      const beat = setInterval(() => r.write(': still here\n\n'), 10000)
      r.on('close', () => { clearInterval(beat); live.get(client).delete(r) })
      return send(client, 'screen', screen(client))
    }
    return reply(404, { error: 'There is nothing here.' })
  }
  const file = normalize(path === '/' ? '/index.html' : path)
  try {
    const bytes = await readFile(join(web, file))
    r.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' })
    r.end(bytes)
  } catch { reply(404, { error: 'There is nothing here.' }) }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/#code=${code}`))
