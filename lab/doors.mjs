#!/usr/bin/env node
// Knocks on the real server as strangers do: websites, machines on the network that guess, and those who send a delivery twice.
//
//   blood build vampi.main --release -o dist/bin/vampi
//   node lab/doors.mjs [--bin FILE]
import { createHmac } from 'node:crypto'
import { request } from 'node:http'
import { serve } from './server.mjs'

const option = (name, or) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : or }
const sleep = ms => new Promise(d => setTimeout(d, ms)), s = await serve({ bin: option('bin', 'dist/bin/vampi') })
process.on('exit', () => s.child?.kill('SIGKILL'))
let bad = 0, n = 0
const yes = (ok, what) => { n++; if (!ok) { bad++; console.log('NOT SO: ' + what) } }
// `fetch` does not let a program choose its Host and Origin, so this asks by hand.
const ask = (method, path, { headers = {}, body } = {}) => new Promise((done, fail) => { const r = request({ host: '127.0.0.1', port: s.port, method, path, headers: { ...body !== undefined && { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }, ...headers } }, a => { let text = ''; a.on('data', d => text += d); a.on('end', () => { let json = null; try { json = JSON.parse(text) } catch {} done({ status: a.statusCode, headers: a.headers, text, json }) }) }); r.on('error', fail); r.end(body) })
const post = (path, o, headers) => ask('POST', path, { body: typeof o === 'string' ? o : JSON.stringify(o), headers })
const SITE = { Origin: 'https://evil.example', 'Sec-Fetch-Site': 'cross-site' }

const count = db => k => db.prepare('SELECT count(*) AS n FROM pairs WHERE key >= ? AND key < ?').get(`d\t${k}\t`, `d\t${k}\u000b`).n

// Who is there.
const near = await ask('GET', '/api/environment'), id = near.json.id
yes(id?.length === 24 && !near.json.name && !near.json.version, 'an app hears which one it is, and no name')
const far = await ask('GET', '/api/environment', { headers: SITE })
yes(far.status === 200 && Object.keys(far.json).join() === 'protocol', 'a website hears nothing: ' + far.text)
yes((await ask('GET', '/api/environment', { headers: { 'Sec-Fetch-Site': 'cross-site' } })).json.id === undefined, 'nor as a picture or a script')
yes((await ask('GET', `/api/environment?id=${id}`, { headers: SITE })).json.id === id, 'a client of another address that knows it can make sure')
yes((await ask('GET', '/api/environment', { headers: { Origin: s.url, Host: `127.0.0.1:${s.port}` } })).json.id === id, 'its own page hears which one it is')

// Names a website can point at this machine.
for (const path of ['/', '/api/environment', '/core.js']) yes((await ask('GET', path, { headers: { Host: `evil.example:${s.port}` } })).status === 421, `a name of the world is turned away at ${path}`)
yes((await post('/api/pair', { code: s.code, device: 'x' }, { Host: 'evil.example' })).status === 421, 'and cannot pair, even with the right code')
yes((await ask('GET', '/api/environment', { headers: { Host: `my-computer.local:${s.port}` } })).status === 200, 'a name of the own network is fine')

// Headers.
const page = await ask('GET', '/')
yes(/frame-ancestors 'none'/.test(page.headers['content-security-policy']) && page.headers['x-frame-options'] === 'DENY', 'no site can put it in a frame')
yes(page.headers['access-control-allow-origin'] === undefined && page.headers['referrer-policy'] === 'no-referrer' && page.headers['x-content-type-options'] === 'nosniff', 'files are for its own pages')
yes((await post('/hook/x', '{}', SITE)).headers['access-control-allow-origin'] === undefined, 'a site cannot read what a hook says')
yes((await post('/mcp', '{}', SITE)).status === 403 && (await post('/mcp', '{}')).status === 401, 'the door of agents is not for browsers, nor without a token')
for (const path of ['/api/live?client=abcdefghijkl1', '/api/live?client=abcdefghijkl1&token=x']) yes((await ask('GET', path)).status === 401, 'nothing without a token')
yes((await post('/api/act', { client: 'abcdefghijkl1' })).status === 401, 'nor a step')

// Guessing. Hundreds of wrong codes do not keep the owner out.
const guess = await Promise.all(Array.from({ length: 400 }, (_, i) => post('/api/pair', { code: `AAAA${2000 + i}`, device: 'x' })))
yes(guess.every(r => r.status === 403), 'no guess gets in'); yes(guess.some(r => /Scan the square code/.test(r.text)), 'a flood of them rests the short code')
const paired = await post('/api/pair', { code: s.code, device: 'Mine' })
yes(paired.status === 200 && paired.json.environment.id === id && paired.json.environment.name, 'the link still works: ' + paired.text); s.token = paired.json?.token
yes((await post('/api/pair', { code: s.code, device: 'x' })).status === 403 && (await post('/api/pair', { code: s.typed, device: 'x' })).status === 403, 'once')
const mine = { Authorization: `Bearer ${s.token}` }
yes((await ask('GET', '/api/environment', { headers: mine })).json.name, 'a paired device hears the name')

// A client, as far as this needs one: the rows it asks for, and presses on the buttons that only a person presses.
const client = 'abcdefghijkl1', rows = {}, over = new AbortController(); let step = 0
{ const r = await fetch(`${s.url}/api/live?client=${client}`, { headers: mine, signal: over.signal }), utf8 = new TextDecoder()
  ;(async () => { let text = ''; for await (const b of r.body) { text += utf8.decode(b, { stream: true }); for (let k; (k = text.indexOf('\n\n')) >= 0; text = text.slice(k + 2)) { const f = n => text.slice(0, k).split('\n').filter(l => l.startsWith(n + ':')).map(l => l.slice(n.length + 1).trim()).join(''); if (f('event') !== 'news') continue; const m = JSON.parse(f('data')); if (m.ack) s.post('/api/act', { client, seen: +f('id') }); for (const e of m.rows ?? []) if (e.rows || e.error) rows[e.q] = e.rows ?? e.error } } })().catch(() => {}) }
let asked = 0
const want = async query => { const q = `q${++asked}`; await s.post('/api/act', { client, want: { [q]: query } }); for (let i = 0; !rows[q] && i < 500; i++) await sleep(10); await s.post('/api/act', { client, drop: [q] }); return rows[q] }
const act = async o => (await (await s.post('/api/act', { client, steps: [{ n: ++step, press: true, ...o }] })).json()).refused?.[0]?.why ?? ''
const press = async (action, given) => act({ trusted: action, proof: (await want({ words: action }))[0].proof, given })
const until = async (test, what) => { for (let i = 0; i < 500; i++) { const v = await test(); if (v) return v; await sleep(20) } yes(false, what) }

// What a service sends: an agent writes the feed, a person allows it and sets the secret, and then a delivery counts once.
await act({ do: [{ ask: `RUN:call put_records {"records":[{"kind":"feeds","id":"orders","fields":{"title":"Orders","source":{"hook":"github"},"into":"orders","key":"{item.id}","fields":{"title":"{item.title}"},"then":[{"add":"news","fields":{"text":"An order came"}}]}}]}ENDRUN`, chat: 'doorschat123', agent: 'claude' }] })
const feed = await until(async () => { const l = await want({ kind: 'automations' }); return Array.isArray(l) && l.find(a => a.id === 'feeds/orders') }, 'the feed is there')
yes(feed?.status === 'waiting' && feed.address === `${s.url}/hook/orders` && feed.secret === 'none', 'it waits for a person: ' + JSON.stringify(feed))
yes(await press({ automation: 'feeds/orders', task: 'allow', terms: feed.terms }) === '', 'allowed'); yes(await press({ automation: 'feeds/orders', task: 'secret' }, { secret: '' }) === '', 'a secret is made')
yes(!JSON.stringify(await want({ kind: 'automations' })).includes('whsec_'), 'no page reads the secret')
const secret = (await want({ words: { automation: 'feeds/orders', task: 'show_secret' } }))[0].lines[1].value, order = JSON.stringify({ id: 'o1', title: 'Two lamps' }), signed = (b, key = secret) => ({ 'x-hub-signature-256': 'sha256=' + createHmac('sha256', key).update(b).digest('hex'), Host: 'hooks.some-tunnel.example' })
yes((await post('/hook/orders', order, signed(order, 'wrong secret of a stranger'))).status === 403 && (await post('/hook/orders', order)).status === 403, 'a delivery without the right signature is turned away')
yes((await post('/hook/orders', order, signed(order))).status === 200, 'a delivery is taken')
await until(async () => (await want({ kind: 'news' }))?.length === 1, 'the automation ran')
for (let i = 0; i < 3; i++) yes((await post('/hook/orders', order, signed(order))).status === 200, 'the same again is taken')
await s.stop(); { const { DatabaseSync } = await import('node:sqlite'); const db = new DatabaseSync(`${s.data}/crypt.db`), n = count(db); yes(n('orders') === 1 && n('news') === 1, `one order and one run, not ${n('orders')} and ${n('news')}`); db.close() } await s.start(); yes((await post('/hook/orders', order, signed(order))).status === 200, 'also after a start')

// Too much at once is put off and not lost: 5,000 actions at once and 200 a second for each device, 120 deliveries at once and 2 a second.
{ const many = Array.from({ length: 60 }, (_, k) => ({ n: ++step, press: true, do: Array.from({ length: 100 }, (_, i) => ({ put: 'flood', id: `f${k}-${i}`, fields: { i } })) })); let put_off = 0
  for (const s1 of many) for (;;) { const r = await s.post('/api/act', { client, steps: [s1] }); if (r.status !== 429) { yes(r.status === 200, 'a step is taken: ' + r.status); break } put_off++; yes(+r.headers.get('retry-after') >= 1, 'it says when'); await sleep(200) }
  yes(put_off > 0, 'thousands of actions at once are put off') }
{ const some = await Promise.all(Array.from({ length: 200 }, (_, i) => { const b = JSON.stringify({ id: `x${i}`, title: 'x' }); return post('/hook/orders', b, signed(b)) })), late = some.filter(r => r.status === 429)
  yes(late.length > 20 && late.every(r => +r.headers['retry-after'] >= 1) && some.filter(r => r.status === 200).length > 100, `a flood of deliveries is put off: ${late.length}`)
  yes((await post('/hook/orders', order, signed(order, 'wrong'))).status === 403, 'and a wrong one is still just wrong') }
over.abort(); await sleep(1500)
const now = await fetch(`${s.url}/api/environment`, { headers: mine }); yes(now.ok, 'it is well')
{ const { DatabaseSync } = await import('node:sqlite'); await s.stop(); const db = new DatabaseSync(`${s.data}/crypt.db`); const n = count(db); yes(n('flood') === 6000, `nothing of the flood is lost: ${n('flood')}`); db.close(); await s.start() }

// The words of the server when it listens to the network.
{ await s.stop(); const from = s.said.length; await s.start('--listen', '0.0.0.0'); await sleep(100); yes(/nothing between them is encrypted/.test(s.said.slice(from)), 'it says that the network can read along'); await s.stop(); const now = s.said.length; await s.start(); yes(!/encrypted/.test(s.said.slice(now)), 'and says nothing of it when only this machine reaches it') }

await s.end(); console.log(bad ? `${bad} of ${n} are not so` : `ok, ${n} checks`); process.exit(bad ? 1 : 0)
