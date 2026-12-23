// Puts every distinct page through the server's own check and draws it, wide and narrow.
//   node lab/check.mjs dist/site OUT.json    keeps the screens for lab/draw.mjs
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { openCore } from '../site/demo/core.js'
import { pages, shape } from './pages.mjs'
import { RECORDS } from './records.mjs'
export const distinct = () => { const seen = new Map(); for (const p of pages()) { const h = createHash('sha1').update(JSON.stringify(shape(p.view.root))).digest('hex'); if (!seen.has(h)) seen.set(h, p) } return [...seen.values()] }
const [site, out] = process.argv.slice(2)
const core = await openCore(fs.readFileSync(`${site}/demo/core.wasm`))
const { device } = core({ t: 'open', name: 'Lab' }), me = { device, client: 'labaaaaaaaaaaaaa' }
for (const [kind, rows] of Object.entries(RECORDS)) for (const { id, ...body } of rows) core({ t: 'put', kind, id, body })
core({ t: 'put', kind: 'views', id: 'shell', body: { title: 'Shell', root: { type: 'outlet' } } })
const say = (name, args) => { const { result, error } = JSON.parse(core({ t: 'mcp', ...me, chat: '', agent: 'claude', body: { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } } }).body); return { bad: Boolean(error || result.isError), text: error?.message ?? result.content[0].text } }
const all = distinct(), kept = [], words = new Map(), refused = []
const time = { put: [], wide: [], slim: [] }, clock = (k, f) => { const t = performance.now(), r = f(); time[k].push(performance.now() - t); return r }
const nodes = n => 1 + (n.children ?? []).reduce((a, c) => a + nodes(c), 0)
// `EVERY=6 FROM=2` takes every sixth, so that several of these can share the work.
const step = +(process.env.EVERY ?? 1)
for (let i = +(process.env.FROM ?? 0); i < all.length; i += step) {
  const p = all[i], r = clock('put', () => say('put_view', { id: 'page', ...p.view }))
  if (r.bad) { refused.push([p.id, r.text]); continue }
  for (const l of r.text.split('\n').filter(l => !/^(Saved|Reminder)/.test(l) && /too |blank|narrow|wide|overlap|cut off|no room|nothing to show|outside|taller|small/i.test(l))) { const k = l.replace(/\d+/g, 'N').slice(0, 140); words.set(k, [...(words.get(k) ?? []), p.id]) }
  if (!kept.length) core({ t: 'act', ...me, do: [{ go: 'page' }], form: {} })
  core({ t: 'size', ...me, width: 1200, height: 800 })
  const big = clock('wide', () => core({ t: 'screen', ...me })).screen
  core({ t: 'size', ...me, width: 390, height: 800 })
  const small = clock('slim', () => core({ t: 'screen', ...me })).screen
  kept.push({ i, id: p.id, topic: p.topic, frame: p.frame, lead: p.lead, lay: p.lay, nodes: nodes(big.root), bytes: JSON.stringify(p.view).length, big, small })
}
for (const [k, l] of Object.entries(time)) { l.sort((a, b) => a - b); console.log(k.padEnd(5), `median ${l[l.length >> 1].toFixed(1)} ms, p95 ${l[Math.floor(l.length * .95)].toFixed(1)}, worst ${l.at(-1).toFixed(1)}`) }
console.log(`${kept.length} of ${all.length} accepted, ${refused.length} refused; nodes: median ${kept.map(k => k.nodes).sort((a, b) => a - b)[kept.length >> 1]}, most ${Math.max(...kept.map(k => k.nodes))}`)
for (const [id, why] of refused.slice(0, 5)) console.log('REFUSED', id, why.slice(0, 300))
for (const [k, ids] of [...words].sort((a, b) => b[1].length - a[1].length).slice(0, 14)) console.log(String(ids.length).padStart(5), k, '| e.g.', ids[0])
if (out) fs.writeFileSync(out, JSON.stringify(kept))
