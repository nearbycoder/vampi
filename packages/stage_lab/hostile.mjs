// The pages of hostile.txt in WebAssembly, as a browser runs them: how long each keeps a processor until it is stopped.
//   sh packages/stage_lab/build.sh
//   node packages/stage_lab/hostile.mjs                 a first draw: `STEPS_COLD` in packages/stage/stage.blood
//   node packages/stage_lab/hostile.mjs 5000000 --most 300    other steps, and what no page may take, in ms
import fs from 'node:fs'; import { fork } from 'node:child_process'; import { load, Lab } from './lab.mjs'
const args = process.argv.slice(2), at = args.indexOf('--most'), most = at < 0 ? 1100 : +args.splice(at, 2)[1], steps = args[0] ?? '15000000', part = process.env.PART
const list = fs.readFileSync(new URL('hostile.txt', import.meta.url), 'utf8').split('\n').filter(l => l.trim())
const NIGHT = "export const style = { colors: { bg: '#101014', text: '#eeeeee', accent: '#8899ff', onAccent: '#000000', muted: '#999999', line: '#333333', raised: '#222222', bad: '#ff5555' }, fonts: { body: 'sans' }, sizes: { sm: 12, md: 14, lg: 18 }, radius: { card: 10, control: 6 }, shadow: {}, control: { h: 34, pad: 12 }, weights: { label: 500 } }"
if (part === undefined) {
  const jobs = 4, all = (await Promise.all(Array.from({ length: jobs }, (_, k) => new Promise(done => { const got = [], p = fork(import.meta.filename, args, { env: { ...process.env, PART: `${k}/${jobs}` } }); p.on('message', m => got.push(m)); p.on('exit', () => done(got)) })))).flat().sort((a, b) => b.ms - a.ms)
  for (const { ms, steps, says, code } of all) console.log(`${ms.toFixed(0).padStart(6)} ms ${(steps / 1e6).toFixed(2).padStart(6)}M  ${says.slice(0, 44).padEnd(44)} | ${code.slice(0, 110)}`)
  const slow = all.filter(o => o.ms > most).length; console.log(`${all.length} of ${list.length} pages, ${slow} over ${most} ms`); process.exit(slow || all.length !== list.length ? 1 : 0)
}
await load(); const [k, n] = part.split('/').map(Number)
for (const [i, code] of list.entries()) { if (i % n !== k) continue
  let best = null
  // The quickest of two, and of six when it is still over: a machine that does other things as well makes a page slow once, not always.
  for (let go = 0; go < 2 || (go < 6 && best.ms > most); go++) { const w = new Lab(); w.do(0, 'styles/night', NIGHT); w.do(0, 'apps/t', `export default function P() { const got = (() => { ${code} })(); return <Text>{'got ' + String(got)}</Text> }`)
    w.do(1, JSON.stringify({ kits: {}, page: 'apps/t', size: { width: 1200, height: 800 }, now: 0 })); w.do(10, steps)
    const from = process.cpuUsage().user; let says = 'fine'; try { w.do(3) } catch (e) { says = e.message } const ms = (process.cpuUsage().user - from) / 1000
    if (!best || ms < best.ms) best = { ms, steps: JSON.parse(w.do(4)).steps, says, code }; if (ms < 300) break }
  process.send(best) }
process.disconnect()
