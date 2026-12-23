#!/usr/bin/env node
// Records what a real agent does with a sentence, for the demo of the site: the real server with a folder of its own, the pages of
// site/demo/world.js opened in the real web client, and Claude Code as Vampi starts it. A program in between only writes down what
// it says; its login and settings are its own business and are not touched. Look through what comes out before it is kept.
//   node site/record.mjs filters choir       records these       node site/record.mjs --keep filters choir      puts them in site/demo/runs.json
// Build first: scripts/build-web.sh, blood build vampi.main --release -o dist/bin/vampi, node scripts/pack.mjs
import { execFileSync, spawn } from 'node:child_process'
import fs from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { chromium } from '../lab/node_modules/playwright-core/index.mjs'
import { NAME, PAGES } from './demo/world.js'
import { Hands } from '../lab/hands.mjs'
import { copied } from '../lab/fill.mjs'

const ROOT = path.join(import.meta.dirname, '..'), OUT = `${ROOT}/dist/runs`, KEPT = `${ROOT}/site/demo/runs.json`, sleep = ms => new Promise(d => setTimeout(d, ms))
// `page` is open when the words are said, `app` is taken from the library first, and `shows` is what to look at afterwards.
export const RUNS = JSON.parse(fs.readFileSync(`${ROOT}/site/demo/asks.json`))

async function record(run) {
  const dir = fs.mkdtempSync(path.join(tmpdir(), 'vampi-run-')), log = `${dir}/said.jsonl`, claude = execFileSync('which', ['claude']).toString().trim(), port = 21000 + Math.floor(Math.random() * 20000)
  fs.mkdirSync(`${dir}/bin`)
  fs.writeFileSync(`${dir}/bin/claude`, `#!${process.execPath}
const { spawn } = require('node:child_process'), fs = require('node:fs')
const c = spawn(${JSON.stringify(claude)}, process.argv.slice(2), { stdio: ['inherit', 'pipe', 'inherit'] }), keep = !process.argv.includes('--version') && !process.argv.includes('--no-session-persistence')
let rest = ''
c.stdout.on('data', d => { process.stdout.write(d); if (!keep) return; rest += d; for (let i; (i = rest.indexOf('\\n')) >= 0; rest = rest.slice(i + 1)) if (!rest.startsWith('{"type":"stream_event"') && /"type":"(assistant|user|result)"/.test(rest)) fs.appendFileSync(${JSON.stringify(log)}, Date.now() + '\\t' + rest.slice(0, i) + '\\n') })
c.on('close', code => process.exit(code ?? 1))
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => c.kill(s))
`, { mode: 0o755 })
  const url = `http://127.0.0.1:${port}`, server = spawn(`${ROOT}/dist/bin/vampi`, ['--port', String(port), '--data', `${dir}/data`, '--web', `${ROOT}/dist/web`, '--pack', `${ROOT}/dist/vampi.pack`, '--name', NAME, '--pair'], { env: { ...process.env, PATH: `${dir}/bin:${path.dirname(process.execPath)}:/usr/bin:/bin` }, stdio: ['ignore', 'pipe', 'inherit'] })
  let said = ''; server.stdout.on('data', d => { said += d })
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    for (let i = 0; i < 400 && !/pair=[A-Z0-9-]+/.test(said); i++) await sleep(25)
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } }), told = () => p.evaluate(() => self.view.core.told()), until = async f => { for (let i = 0; i < 600; i++) { if (await f()) return; await sleep(25) } throw Error('waited too long') }
    await p.goto(`${url}/#pair=${said.match(/pair=([A-Z0-9-]+)/)[1]}`); await p.evaluate(() => self.vampi.then(v => { self.view = v })); await until(async () => (await told()).path === 'screens/home')
    const { token, device } = await p.evaluate(async () => { const all = await new Promise(done => { const r = indexedDB.open('vampi'); r.onsuccess = () => { const g = r.result.transaction('kept').objectStore('kept').get('homes'); g.onsuccess = () => done(g.result) } }); return JSON.parse(all).homes[0] })
    let n = 0
    const act = async (...list) => { const r = await fetch(`${url}/api/act`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ client: 'recorderwindow', steps: [{ n: ++n, press: true, do: list }] }) }), t = await r.text(); if (!r.ok || t.includes('"why"')) throw Error(t) }
    // The pages of the demo, pasted as somebody does who copied them from the site.
    const h = new Hands(p), library = fs.readdirSync(`${ROOT}/library`, { recursive: true })
    for (const id of [...PAGES, ...(run.app ? [run.app] : [])].reverse()) {
      await h.paste(copied(`library/${library.find(f => path.basename(f) === `${id}.jsx`)}`)); await sleep(500); await h.press('Add page'); await until(async () => (await told()).path === `pages/${id}`); await sleep(400)
    }
    if (run.page) { await p.evaluate(a => { location.hash = `/${a}` }, run.page); await sleep(400) }
    await until(async () => JSON.parse(await p.evaluate(() => self.view.core.tell(2))).length > 5)
    // Until the server has looked for its agents.
    await sleep(2500)
    const chat = 'run' + Math.random().toString(36).slice(2, 14).padEnd(12, 'a'), from = Date.now()
    await act({ add: 'chats', id: chat, fields: { title: run.prompt.slice(0, 80), agent: 'claude', model: run.model ?? 'opus' } }, { ask: run.prompt, chat, page: run.page ?? 'home' })
    const lines = () => fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim().split('\n').filter(Boolean).map(l => [+l.slice(0, l.indexOf('\t')), JSON.parse(l.slice(l.indexOf('\t') + 1))]).filter(([, m]) => ['assistant', 'user', 'result'].includes(m.type)) : []
    for (;;) { await sleep(500); if (lines().some(([, m]) => m.type === 'result')) break; if (Date.now() - from > 600000) throw Error('it did not end') }
    const steps = [], calls = new Map(); let last = from, model = ''
    for (const [at, m] of lines()) {
      const s = Math.round((at - last) / 100) / 10
      if (m.type === 'assistant') { model = m.message.model; for (const c of m.message.content) { const o = c.type === 'thinking' ? c.thinking.trim() && { thought: c.thinking, s } : c.type === 'text' ? c.text.trim() && { text: c.text, s } : c.type === 'tool_use' ? { tool: c.name.replace('mcp__vampi__', ''), args: c.input, s } : null; if (!o) continue; if (c.type === 'tool_use') calls.set(c.id, o); steps.push(o); last = at } }
      if (m.type === 'user') for (const c of m.message.content) if (c.type === 'tool_result') { last = at; if (c.is_error) calls.get(c.tool_use_id).failed = true }
    }
    const end = lines().find(([, m]) => m.type === 'result'), out = { ...run, model, seconds: Math.round((end[0] - from) / 1000), recorded: new Date().toISOString().slice(0, 10), steps }
    if (end[1].is_error) throw Error(end[1].result)
    if (run.shows) { await p.evaluate(a => { location.hash = `/${a}` }, run.shows); await sleep(1500) }
    fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(`${OUT}/${run.id}.json`, JSON.stringify(out, null, 1)); await p.screenshot({ path: `${OUT}/${run.id}.png` })
    const [told_] = steps.filter(s => s.text).slice(-1)
    console.log(`${run.id}: ${out.seconds} s, ${steps.map(s => s.tool ? s.tool + (s.failed ? ' (refused)' : '') : s.thought ? 'thinks' : 'says').join(', ')}\n    ${told_?.text}`)
  } finally {
    await b.close(); const gone = new Promise(d => server.once('exit', d)); server.kill('SIGTERM'); await Promise.race([gone, sleep(5000).then(() => server.kill('SIGKILL'))]); fs.rmSync(dir, { recursive: true, force: true })
  }
}

const args = process.argv.slice(2)
if (args[0] === '--keep') {
  const had = fs.existsSync(KEPT) ? JSON.parse(fs.readFileSync(KEPT)) : [], new_ = args.slice(1).map(id => JSON.parse(fs.readFileSync(`${OUT}/${id}.json`)))
  const all = RUNS.map(r => new_.find(x => x.id === r.id) ?? had.find(x => x.id === r.id)).filter(Boolean)
  fs.writeFileSync(KEPT, JSON.stringify(all, null, 1) + '\n'); console.log(`${all.length} runs are kept`)
} else await Promise.all(args.map(async (id, i) => { await sleep(i * 1500); return record(RUNS.find(r => r.id === id) ?? { id }).catch(e => { console.log(`${id}: ${e.stack}`); process.exitCode = 1 }) }))
