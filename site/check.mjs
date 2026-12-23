// Plays every recorded run on the core that was just built, as the page would, and fails when one no
// longer fits: a changed starter screen or tool would otherwise break the demo unseen.
import fs from 'node:fs'
import { openCore } from './demo/core.js'

const out = process.argv[2], bytes = fs.readFileSync(`${out}/demo/core.wasm`)
const runs = JSON.parse(fs.readFileSync(`${out}/demo/runs.json`))
const pulls = JSON.parse(fs.readFileSync(`${out}/demo/pulls.json`))
let bad = 0
const fail = (id, why) => { bad++; console.error(`${id}: ${why}`) }

async function world() {
  const core = await openCore(bytes), { device } = core({ t: 'open', name: 'Check' }), me = { device, client: 'checkaaaaaaaa' }
  core({ t: 'size', ...me, width: 1200, height: 800 })
  core({ t: 'news', agent: 'claude', fields: { name: 'Claude Code', status: 'ready', account: 'in', models: [{ id: 'opus', name: 'Opus' }] } })
  const act = list => { const r = core({ t: 'act', ...me, do: list, form: {} }); if (r.trouble) throw Error(r.trouble); return r.fx }
  return { core, me, act }
}
function play({ core, me, act }, run) {
  const start = act([{ go: 'board' }, { new_chat: true }, { ask: run.prompt }]).find(e => e.start)
  if (!start) return fail(run.id, 'asking started no agent')
  const chat = start.start
  for (const [n, s] of run.steps.entries()) {
    if (!s.tool) { core({ t: s.thought ? 'thought' : 'text', chat, text: s.thought ?? s.text }); continue }
    const { body } = core({ t: 'mcp', ...me, chat, agent: 'claude', body: { jsonrpc: '2.0', id: n, method: 'tools/call', params: { name: s.tool, arguments: s.args } } })
    const { result, error } = JSON.parse(body)
    if (error || result.isError) fail(run.id, `${s.tool}: ${error?.message ?? result.content[0].text}`)
    for (const r of s.args.records ?? []) if (r.kind === 'feeds') {
      const asked = JSON.stringify(core({ t: 'screen', ...me }).screen)
      const id = /"answer":"([^"]+)","option":"allow"/.exec(asked)?.[1]
      if (!id) { fail(run.id, 'the feed was not asked about'); continue }
      const fx = [...act([{ answer: id, option: 'allow' }]), ...core({ t: 'tick', running: [chat] }).fx]
      if (!fx.some(e => e.fetch === r.id)) fail(run.id, `allowing ${r.id} did not read it`)
      core({ t: 'got', feed: r.id, state: '1', items: pulls[r.fields.source.github].map(p => ({ ...p, id: `${p.repo}#${p.number}`, author: 'you', ago: '1 h ago' })) })
    }
  }
  core({ t: 'end', chat, trouble: '' })
  act([{ go: run.view }])
  if (!core({ t: 'record', kind: 'views', id: run.view }).text) fail(run.id, `there is no view ${run.view}`)
  if (/"notice":"[^"]/.test(JSON.stringify(core({ t: 'screen', ...me }).screen))) fail(run.id, 'the screen shows a refusal')
}

const all = await world()
for (const run of runs) { play(await world(), run); play(all, run) }
if (bad) process.exit(1)
console.log(`${runs.length} recorded runs play, alone and one after another`)
