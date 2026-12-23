// Tries the core that scripts/build-site.sh made: node apps/demo/try.mjs [dist/site/demo]
// A page joins, watches records, presses, an agent looks something up and runs a program, and an undo takes the press back.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { openCore } from '../../site/demo/core.js'
const dir = process.argv[2] ?? 'dist/site/demo', client = 'tryaaaaaaaaaa', rows = new Map()
let app = {}, sources = 0
const core = await openCore(...['core.wasm', 'vampi.pack'].map(f => gunzipSync(readFileSync(`${dir}/${f}.gz`))))
const { token, device } = core({ t: 'open', name: 'Studio' }); assert(token && device)
function tell(message) {
  const r = core({ device, client, ...message }); assert.equal(r.trouble, undefined)
  for (const e of r.out) {
    if (e.event !== 'news') continue
    const news = JSON.parse(e.data); app = { ...app, ...news.app }; sources += Object.keys(news.modules?.sources ?? {}).length
    for (const x of news.rows ?? []) if (x.rows) { rows.clear(); for (const row of x.rows) rows.set(row.id, row) } else for (const o of x.ops) if (o.put) rows.set(o.put.id, o.put); else if (o.del) rows.delete(o.del); else rows.set(o.id, { ...rows.get(o.id), ...o.set })
    if (news.ack) tell({ t: 'post', body: { seen: e.id } })
  }
  return r
}
let n = 0
const press = (...acts) => tell({ t: 'post', body: { steps: [{ n: ++n, press: true, do: acts }] } })
tell({ t: 'join', width: 1200, height: 800, have: [], last: 0 }); assert.equal(app.page.path, 'screens/home'); assert(sources > 10)
tell({ t: 'post', body: { want: { a: { kind: 'board/cards', limit: 5 } } } })
press({ add: 'board/cards', id: 'c1', fields: { title: 'Hello' } }, { open: 'board' }); assert.equal(rows.get('c1').title, 'Hello'); assert.equal(app.page.path, 'pages/board')
const { body } = tell({ t: 'mcp', chat: '', agent: 'claude', body: { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'find', arguments: { find: 'board' } } } }); assert.match(body, /pages\/board/)
tell({ t: 'act', do: [{ do: 'undo' }] }); assert.equal(rows.size, 0)
press({ add: 'board/cards', id: 'c2', fields: { title: 'x' } })
const ran = tell({ t: 'mcp', chat: '', agent: 'claude', body: { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'run', arguments: { code: "return (await vampi.records('board/cards')).map(c => c.title + '!')" } } } }); assert.match(ran.body, /x!/)
const from = performance.now()
for (let i = 0; i < 200; i++) press({ put: 'board/cards', id: 'c2', fields: { title: `x${i}` } })
assert.equal(rows.get('c2').title, 'x199')
console.log(`The core works. A press takes ${((performance.now() - from) / 200).toFixed(2)} ms.`)
