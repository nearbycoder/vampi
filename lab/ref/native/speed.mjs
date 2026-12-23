#!/usr/bin/env node
// How fast the desktop app is, with the real server, on a display nobody sees (60 pictures a second). Takes about a minute.
// Build first: scripts/desktop.sh build, blood build vampi.main --release -o dist/bin/vampi
//   node lab/ref/native/speed.mjs [press rows stream idle start]
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { serve } from '../../server.mjs'
import { display, sleep, APP } from './live.mjs'

const at = (l, p) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : NaN }
const says = l => `middle ${at(l, .5).toFixed(1)}, 95% ${at(l, .95).toFixed(1)}, most ${at(l, 1).toFixed(1)} ms (${l.length})`
const sum = t => t.draw.map((d, i) => d + t.paint[t.paint.length - t.draw.length + i])
const cpu = pid => { const f = fs.readFileSync(`/proc/${pid}/stat`, 'utf8').split(') ')[1].split(' '); return (+f[11] + +f[12]) * 10 }
const memory = pid => { const t = fs.readFileSync(`/proc/${pid}/smaps_rollup`, 'utf8'), kb = n => +t.match(new RegExp(`^${n}:\\s+(\\d+)`, 'm'))[1] / 1024; return `${kb('Pss').toFixed(0)} MB its own share, ${kb('Rss').toFixed(0)} MB with what others use too` }
const paired = async (s, d, o) => { const a = await d.app({ args: [`${s.url}/#pair=${s.code}`], ...o }); await a.place(); await a.press('Connect'); await a.says('What do you want to make'); return a }
const COUNTER = 'export const page = { title: "Hundred", icon: "list", about: "A hundred rows" }\nexport default function P() { const [n, setN] = useState(0); return <Col><Button onPress={() => setN(n + 1)}>{"Pressed " + n}</Button><Grid cols={8}>{Array.from({ length: 48 }, (_, i) => <Card key={i}><Text>{"Card " + i + " of " + n}</Text></Card>)}</Grid></Col> }'

const PARTS = {
  async press({ s, d, say }) {
    const a = await paired(s, d)
    const { token } = JSON.parse(fs.readFileSync(`${a.keep}/keep/homes`, 'utf8')).homes[0]
    await a.press('Library'); await a.says('Afterimage'); await sleep(2500)
    // Letters, each until it is on the picture.
    await a.write('Search the library', 'a'); await sleep(500); await a.times()
    await d.type('bcdefgh ijklm nopq', 90); say('a letter in the search of the library, to the picture', says((await a.times()).touch))
    await d.keys('ctrl+a', 'back'); await sleep(800); await a.times()
    // Between pages that have been open, by pressing.
    for (let i = 0; i < 8; i++) { await a.press('Home'); await sleep(250); await a.press('Library'); await sleep(250); await a.press('Board'); await sleep(250) }
    let t = await a.times(); say('a press or a move, to the picture', says(t.touch)); say('from a press to another page', says(t.pages.map(p => p.ms)), t.pages.filter(p => p.ms > 40).map(p => `${p.page} ${p.ms.toFixed(0)}`).join(' '))
    // Library apps, warm: each was open once.
    const apps = ['ten-thousand', 'freezer-drawers', 'egg-minutes', 'curling-sheet', 'metronome', 'afterimage-grid', 'amber-wordfall', 'apex-laps', 'ant-country', 'table-plan']
    for (const app of apps) { await a.go(`/apps/${app}`); await sleep(350) }
    await a.times(); for (const app of apps) { await a.go(`/apps/${app}`); await sleep(300) }
    t = await a.times(); say('open an app of the library, warm', says(t.pages.map(p => p.ms)), t.pages.map(p => `${p.page.split('/')[1]} ${p.ms.toFixed(0)}`).join(' '))
    // A page of a hundred nodes, all of which change.
    await fetch(s.url + '/api/act', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ client: 'labsecondwindow', steps: [{ n: 1, do: [{ add: 'chats', id: 'labchat1', fields: { title: 'From the lab', agent: 'claude' } }, { ask: `RUN:call write ${JSON.stringify({ path: 'pages/board', source: COUNTER })}ENDRUN`, chat: 'labchat1' }] }] }) })
    await a.press('Hundred'); await a.says('Pressed 0'); await sleep(500); const b = (await a.find(/^Pressed/)).at; await a.move(b[0] + 20, b[1] + 10); await sleep(1000); await a.times()
    for (let i = 0; i < 30; i++) { await d.hand('down'); await sleep(30); await d.hand('up'); await sleep(60) }
    t = await a.times(); const nodes = (await a.told()).nodes; say(`a page of ${nodes} nodes in all, 100 of them change: script, layout and painting`, says(t.paint.filter(p => p > .3))); say('  and handing it to the screen', says(t.draw)); say('  from the press to the picture', says(t.touch))
    say('memory after all that', memory(a.child.pid))
  },
  async rows({ s, d, say }) {
    const a = await paired(s, d); await a.press('Library'); await a.says('Afterimage'); await sleep(2500)
    await a.move(700, 500)
    const run = async (name, by, times, ms) => { await a.times(); for (let i = 0; i < times; i++) { await d.hand(`wheel 0 ${by}`); await sleep(ms) }; const t = await a.times(), gaps = t.gap.filter(g => g < 200); say(name, `pictures ${gaps.length}, between two: ${says(gaps)}, over 20 ms: ${gaps.filter(g => g > 20).length}`); say('  work for each', says(sum(t))) }
    await run('50,000 rows, slowly', 15, 120, 40)
    await run('50,000 rows, fast', 120, 200, 16)
    say('memory', memory(a.child.pid))
  },
  async stream({ s, d, say }) {
    const a = await paired(s, d); await a.press('New chat'); await a.write('Message', 'RUN:Hello'); await d.keys('enter'); await a.says('You said: Hello'); await sleep(500)
    await a.write('Message', 'RUN:long'); await a.times(); await d.keys('enter'); await a.says('Part 3', 20000); await a.until(async () => { const w = await a.words(); return /Part 1\d/.test(w) || !(await a.told()).waits && w.includes('Claude Code · ') && w.includes('Part 9') }, 'the end', 20000); await sleep(500)
    const t = await a.times(), all = sum(t); say('an answer that streams, work for each picture', says(all)); say('  pictures that took over 16 ms', String(all.filter(x => x > 16).length))
  },
  async idle({ s, d, say }) {
    const a = await paired(s, d); await a.press('Board'); await a.says('Board'); await a.move(700, 600); await sleep(4000)
    const f = (await a.told()).frames, c = cpu(a.child.pid), from = performance.now(); await sleep(12000)
    say('idle, 12 s on a page', `${(await a.told()).frames - f} pictures, ${((cpu(a.child.pid) - c) / (performance.now() - from) * 100).toFixed(2)} % of one processor`)
    await a.press('Home'); await a.says('What do you want to make'); await sleep(5000); const f2 = (await a.told()).frames, c2 = cpu(a.child.pid), from2 = performance.now(); await sleep(10000)
    say('idle with a cursor that blinks', `${(await a.told()).frames - f2} pictures, ${((cpu(a.child.pid) - c2) / (performance.now() - from2) * 100).toFixed(2)} % of one processor`)
    say('memory', memory(a.child.pid))
  },
  async start({ s, d, say }) {
    let a = await paired(s, d); await sleep(1500); await a.close(); const l = []
    for (let i = 0; i < 8; i++) { a = await d.app(); l.push(a.began); await a.says('What do you want to make'); if (i === 7) say('memory on the first page', memory(a.child.pid)); await a.close() }
    say('from the start to the first picture, with an environment', says(l))
    say('the program', `${(fs.statSync(APP).size / 1e6).toFixed(1)} MB`)
  },
}
const only = process.argv.slice(2).filter(a => PARTS[a]), names = only.length ? only : Object.keys(PARTS)
// One after the other what is timed closely; what waits goes beside the rest.
const out = new Map(names.map(n => [n, []]))
const one = async name => { const s = await serve({ web: '/nowhere', library: name === 'rows' ? 50000 : 0 }), d = await display(); try { await PARTS[name]({ s, d, say: (what, ...f) => out.get(name).push(`${what}: ${f.join('\n      ')}`) }) } catch (e) { out.get(name).push(`FAIL ${e.stack.slice(0, 2500)}`) } finally { await d.end(); await s.end() } }
console.log(`load ${fs.readFileSync('/proc/loadavg', 'utf8').split(' ').slice(0, 3).join(' ')}`)
await Promise.all([names.includes('idle') && one('idle'), (async () => { for (const n of names) if (n !== 'idle') await one(n) })()])
for (const [n, l] of out) console.log(`${n}\n    ${l.join('\n    ')}`)
process.exit(0)
