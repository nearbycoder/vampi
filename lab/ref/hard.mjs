// What people type, and what they leave out: every field gets a minus, a nought, nothing, a huge number and a word without end;
// every list is emptied, and filled with a thousand. Then the page is read for words no person should see.
// No Chrome is needed, so it takes about a second a page: node lab/ref/check.mjs library/money --hard
// A page that is still busy after eight seconds with one thing is stopped, and that thing is named.
import { spawn } from 'node:child_process'
import { open } from './runtime.mjs'
const each = (l, f) => { for (const n of l ?? []) { f(n); each(n.kids, f) } }
const LONG = 'Donaudampfschifffahrtsgesellschaft'.repeat(9), WORDS = ['-5', '0', '', '1000000000000', LONG], NAMES = ['a minus', 'a nought', 'nothing', 'a huge number', 'a word without end']
const ODD = /\bNaN\b|\bInfinity\b|\bundefined\b|\bnull\b|\[object |Invalid Date/, ONE = /(?<!\bof |\+ |[\d.,:/×-])1 (?!times table)(?:days|weeks|months|years|hours|minutes|seconds|people|things|items|songs|pages|words|nights|times|pieces|games|letters|cards|tasks|orders|tickets|moves|points|rooms|books|lines|steps|names|notes|cups|jars|rows|guests|records|shows|cities|boxes|tins|trees|tables|seats|miles|bars|strokes|questions|answers|rounds|players|teams|goals|shifts|photos|files|entries|places|stops|sheets|colours|colors|holes|parts|parcels|bags|bottles|loaves|eggs|plants|stitches|lots|bids|votes|wins)\b/
// Pages that show such words on purpose: they are about code and data.
const MAY = new Set(['amber-json', 'payload-compare', 'csv-rinse', 'snippet-shelf'])
// Lists nobody lets grow to a thousand (staff, boats, the medicines of one person) are filled with sixty. A page, or one list of a page.
const FEW = new Set(('currency-rule/rates mortgage-offers pack-price payslip-run/staff shift-costs/crew market-stall/wares cap-table flap-board/runs hut-to-hut/huts sun-clocks/cities capsule-bag van-tanks/tanks settle-up/people lighthouse-id passport-drawer pill-week-box/pills repeat-runway/meds allergen-sheet dinner-backwards pass-rail/tickets family-table shelf-price/packs spice-tins exam-weeks grade-book quarterly-issue club-ballot bed-linen egg-carton/hens bins-tonight screen-tickets/kids drum-chart tour-routing zone-bands uptime-ledger/services quiet-figures quarter-on-a-page train-graph spool-queue flower-dates carpool-lane shift-gaps/jobs stairwell-windows who-should-meet boat-hire/boats trestle-plan delivery-rounds/stops habit-abacus/wires family-columns/people shift-stripes/crew agenda-clock queue-cost twelve-weeks/projects ward-rota/staff roadmap-lines goal-stripes/goals').split(' '))
/** What a page shows that nobody should read: words, and numbers in its drawings. */
export const odd = tree => {
  const out = new Set()
  each(tree.kids, n => {
    const t = [typeof n.text === 'string' ? n.text : '', ...(n.runs ?? []).map(r => r.text ?? '')].join(''), v = typeof n.value === 'string' && n.on?.change === undefined ? n.value : ''
    for (const w of [t, v, n.label ?? '']) if (w.length < 5000 && ODD.test(w)) out.add(`says "${w.slice(0, 80)}"`); else if (typeof w === 'string' && ONE.test(w)) out.add(`counts one as many: "${w.slice(0, 80)}"`)
    if (n.on?.change !== undefined && typeof n.value === 'string' && /^(NaN|undefined|null|Infinity|\[object)/.test(n.value)) out.add(`a field holds "${n.value.slice(0, 40)}"`)
    for (const [k, x] of Object.entries(n)) if (!['on', 'kids', 'runs', 'value', 'text', 'label', 'k'].includes(k) && (typeof x === 'number' && !Number.isFinite(x) || typeof x === 'string' && /NaN|Infinity|undefined/.test(x))) out.add(`draws ${n.t} with ${k} ${String(x).slice(0, 40)}`)
  })
  return [...out]
}
// A record named after its day gets earlier days; one with another name of its own (a tank, a square of a board) stays alone.
const more = (l, n) => {
  if (l.every(r => /^\d{4}-\d\d-\d\d$/.test(r.id))) { const t = Math.min(...l.map(r => Date.parse(r.id))); return [...l, ...Array.from({ length: Math.max(0, n - l.length) }, (_, i) => ({ ...l[i % l.length], id: new Date(t - (i + 1) * 864e5).toISOString().slice(0, 10) }))] }
  return l.some(r => !/^s\d+$/.test(r.id)) ? l : Array.from({ length: Math.max(n, l.length) }, (_, i) => ({ ...l[i % l.length], id: i < l.length ? l[i].id : `x${i}` }))
}
export const hard = (id, files, tell = () => {}, ms = 25000) => {
  const name = id.split('/').at(-1), bad = new Map(), t0 = Date.now(), late = () => Date.now() - t0 > ms, make = () => { const e = open({ files, page: id, screen: { width: 1200, height: 800 } }); e.draw(); return e }
  const say = (when, t) => { if (!bad.has(t)) bad.set(t, `${when}: ${t}`) }, run = (e, when, f) => { tell(when); try { f(); e.draw(); for (const t of odd(e.tree)) if (!MAY.has(name)) say(when, t); return true } catch (x) { say(when, `breaks: ${x.message.slice(0, 160)}`); return false } }
  const fields = e => { const l = []; each(e.tree.kids, n => n.on?.change !== undefined && ['input', 'entry', 'area', 'textarea'].includes(n.t) && l.push(n)); return l }, find = (e, k) => { let m; each(e.tree.kids, n => { if (n.k === k) m ??= n }); return m }
  const type = (e, w, when) => { const done = new Set(); for (let r = 0; r < 60; r++) { const n = fields(e).find(n => !done.has(n.k)); if (!n || late()) return; done.add(n.k); const name = n.label ?? n.placeholder ?? 'a field', v = n.type === 'number' && !/^-?\d*$/.test(w) ? '99999999999999999999' : w
    if (!run(e, `${when} in ${name}`, () => e.fire(n.on.change, v))) return
    const m = find(e, n.k); if (m?.on?.enter !== undefined && !run(e, `${when} and Enter in ${name}`, () => e.fire(m.on.enter, m.value ?? ''))) return } }
  const keys = Object.keys(make().db)
  run(make(), 'as it is', () => {})
  if (keys.length) {
    let e = make(); if (run(e, 'with no records', () => { for (const k of keys) e.db[k] = [] })) { const l = []; each(e.tree.kids, n => n.on?.press !== undefined && l.push(n.k)); for (const k of l.slice(0, 25)) { const m = find(e, k); if (m?.on?.press === undefined || late()) continue; if (!run(e, `with no records, after pressing ${m.label ?? JSON.stringify(m.kids ?? '').match(/"text":"([^"]*)"/)?.[1] ?? 'something'}`, () => e.fire(m.on.press, { x: 5, y: 5, w: 40, h: 40 }))) break } }
    for (const k of keys) { e = make(); if (e.db[k].length > 1) run(e, `with one record in ${k.split('/').at(-1)}`, () => { e.db[k] = e.db[k].slice(0, 1) }) }
    e = make(); const t = Date.now(); run(e, 'with a thousand records', () => { for (const k of keys) { const l = e.db[k]; if (l.length) e.db[k] = more(l, FEW.has(name) || FEW.has(`${name}/${k.split('/').at(-1)}`) ? 60 : 1000) } }); if (Date.now() - t > 6000) say('with a thousand records', `one drawing takes ${((Date.now() - t) / 1000).toFixed(1)} s`)
  }
  // The fields that stand on the page, and those behind a button: a dialog, a line that unfolds.
  const f = make(), first = new Set(fields(f).map(n => n.k)), l = [], doors = []; each(f.tree.kids, n => n.on?.press !== undefined && l.length < 16 && !/delete|remove/i.test(n.label ?? '') && l.push(n.k))
  const through = k => { tell('pressing buttons'); const g = make(), m = find(g, k); try { g.fire(m.on.press, { x: 5, y: 5, w: 40, h: 40 }); g.draw(); return [g, m.label ?? 'a button', fields(g).filter(n => !first.has(n.k)).map(n => n.k).join()] } catch { return } }
  const seen = new Set(); for (const k of l) { if (late()) break; const g = through(k); if (g?.[2] && !seen.has(g[2])) { seen.add(g[2]); doors.push(k) } }
  WORDS.forEach((w, i) => { if (late()) return; if (first.size) type(make(), w, NAMES[i]); for (const k of doors.slice(0, 3)) { const g = through(k); if (g && !late()) type(g[0], w, `${NAMES[i]}, after pressing ${g[1]},`) } })
  return [...bad.values()].slice(0, 12)
}
/** Many pages, four processes: a map from page to what is odd about it. */
export const hardAll = async ids => {
  const queue = [...ids], found = new Map()
  const worker = async () => { while (queue.length) await new Promise(done => {
    const mine = queue.splice(0, 8), c = spawn(process.execPath, [import.meta.filename, '--child', ...mine], { stdio: ['ignore', 'pipe', 'pipe'] }); let rest = '', id, what = 'opening it', clock, err = ''
    const wait = () => { clearTimeout(clock); clock = setTimeout(() => { found.set(id, [...(found.get(id) ?? []), `hangs ${what}`]); c.kill('SIGKILL') }, 8000) }; wait()
    c.stderr.on('data', d => { err += d }); c.stdout.on('data', d => { wait(); const l = (rest + d).split('\n'); rest = l.pop(); for (const x of l) { const m = JSON.parse(x); if (m.id) { id = m.id; what = 'opening it'; mine.splice(mine.indexOf(id), 1) } if (m.what) what = m.what; if (m.bad) found.set(id, m.bad) } })
    c.on('close', () => { clearTimeout(clock); if (id && !found.has(id)) found.set(id, [`stops ${what}: ${err.slice(0, 200)}`]); queue.unshift(...mine); done() })
  }) }
  await Promise.all([1, 2, 3, 4].map(worker)); return found
}
if (process.argv[2] === '--child') {
  const { files } = await import('./files.mjs'), F = files(), fs = await import('node:fs'), put = m => fs.writeSync(1, JSON.stringify(m) + '\n')
  for (const id of process.argv.slice(3)) { put({ id }); try { put({ bad: hard(id, F, what => put({ what })) }) } catch (x) { put({ bad: [`breaks: ${x.message.slice(0, 200)}`] }) } }
}
