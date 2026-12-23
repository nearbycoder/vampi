// Finds pages whose clock is not the person's own. A page may only depend on what their clock says: when it is 23:30 on
// 31 December for someone in Tokyo and for someone in London, both should read the same words.
//   node lab/ref/zones.mjs                       every page of the library
//   node lab/ref/zones.mjs library/money apps/moon-phase
//   --press   at two of those hours only, presses everything once, one after the other, and compares after each press
//   --now     prints what each page says at one moment in the four zones, for reading
import { spawn } from 'node:child_process'
import fs from 'node:fs'; import path from 'node:path'
import { files, ROOT } from './files.mjs'
import { open } from './runtime.mjs'

export const ZONES = ['America/New_York', 'Asia/Tokyo', 'Asia/Kolkata'], [NY, TOKYO, INDIA] = ZONES
// What the clock on the wall says, and where. Late and early in the day, a leap day, a year's end, and both days the clocks change in New York.
export const WALLS = Object.entries({
  '2026-12-23T09:41': ZONES, '2026-12-23T23:30': ZONES, '2026-12-24T00:30': ZONES, '2028-02-28T23:30': [NY], '2028-02-29T00:30': [TOKYO, INDIA], '2028-02-29T23:30': [NY], '2028-03-01T00:30': [TOKYO],
  '2026-12-31T23:30': [NY], '2027-01-01T00:30': [TOKYO, INDIA], '2026-03-07T23:30': [NY], '2026-03-08T00:30': [NY], '2026-03-08T12:00': [NY], '2026-03-09T00:30': [NY],
  '2026-10-31T23:30': [NY], '2026-11-01T00:30': [NY], '2026-11-01T12:00': [NY], '2026-11-01T23:30': [NY], '2026-11-02T00:30': [NY] }), TIMES = WALLS.reduce((n, w) => n + w[1].length, 0)
// Pages about something that is the same everywhere at once, or that move by themselves. Say why.
export const ELSEWHERE = { 'moon-year': 'the Moon is full at one moment for all the world', 'sun-clocks': 'the time in other cities', 'laundry-drum': 'the drum turns with the time', 'fish-tank': 'the fish swim with the time', 'brine-strength': 'the water moves with the time', 'plate-stack': 'the belt moves with the time',
  'epoch-ruler': 'the seconds since 1970', 'token-reader': 'a token holds seconds since 1970', 'uuid-mint': 'the id begins with the milliseconds since 1970', 'season-quarters': 'a solstice is one moment for all the world', 'one-dial-world': 'the city where it is this hour', 'zone-bands': 'the time in other cities', 'friends-awake': 'who is awake in other countries', 'horizon-tonight': 'the place is first guessed from the zone', 'water-clocks': 'the water moves with the time', 'candle-clock': 'the flame moves with the time', 'incense-seal': 'the smoke moves with the time' }
// Pages that count real hours. On the days the clocks change, eight hours before noon is not four in the morning.
export const HOURS = { 'night-feeds': 'hours slept', 'dark-hour-feeds': 'hours since a feed', 'sourdough-clock': 'hours a dough takes', 'fever-line': 'the last 72 hours', 'smoke-day': 'hours over the fire', 'handover-pad': 'hours since the last hand-over', 'spool-queue': 'hours a print takes', 'running-order': 'minutes a show lasts' }

const each = (l, f) => { for (const n of l ?? []) { f(n); each(n.kids, f) } }
export const wordsIn = e => { const out = []; each(e.tree.kids, n => { if (n.runs) out.push(n.runs.map(r => r.text ?? '').join('')); for (const k of ['text', 'value', 'placeholder', 'label', 'tip']) if (typeof n[k] === 'string' && n[k].trim()) out.push(n[k]); else if (typeof n[k] === 'number' && k !== 'label') out.push(String(n[k])) }); return out }
const F = files()
// The same page, drawn in `zone` when the clock there says `wall`.
export const at = (id, zone, wall, more = {}) => { process.env.TZ = zone; const e = open({ files: F, page: id, now: new Date(wall + ':00').getTime(), screen: { width: 1200, height: 800 }, ...more }); e.draw(); return e }
const press = (e, i) => { const l = []; each(e.tree.kids, n => n.on?.press !== undefined && l.push(n)); const n = l[i]; if (!n) return false; try { e.fire(n.on.press, { x: 5, y: 5, w: 40, h: 40 }); e.draw() } catch {} return n.label ?? n.t }
const shape = e => JSON.stringify(e.tree.kids, (k, v) => k === 'on' || k === 'k' ? undefined : typeof v === 'number' ? Math.round(v * 100) / 100 + 0 : k === 'd' && typeof v === 'string' ? v.replace(/-?\d+\.\d+/g, x => +(+x).toFixed(1) + 0) : v)
const differ = (a, b) => { const A = wordsIn(a), B = wordsIn(b), i = A.findIndex((x, i) => x !== B[i]); return i < 0 && A.length === B.length ? shape(a) === shape(b) ? null : 'the words are right and the drawing is not' : `"${(A[i] ?? '').slice(0, 60)}" should be "${(B[i] ?? '').slice(0, 60)}"` }

// The dates a page shows. They may change at midnight and at no other time.
const DATE = /\b(?:\d{1,2}\.? (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{1,2}|(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*|\d{4}-\d\d-\d\d|\d\d?[./]\d\d)\b/g
const datesIn = e => wordsIn(e).flatMap(w => w.match(DATE) ?? [])
// Pages whose dates rightly move during a day: what is ready in nine hours is ready tomorrow when it is late.
export const MOVES = { 'school-bags': 'from two in the afternoon it packs for tomorrow', 'painted-hours': 'after closing it names the next day it opens', 'spool-queue': 'a print that takes the night is ready tomorrow', 'handover-pad': 'its samples lie so many hours back' }
export const sameDay = id => { const said = ['00:30', '11:30', '12:30', '23:30'].map(h => datesIn(at(id, 'UTC', '2026-12-23T' + h))), s = said.map(l => l.join(', ')), i = s.findIndex(x => x !== s[0]); if (i < 0) return []; const j = said[i].findIndex((x, k) => x !== said[0][k]); return [`the dates change during the day: "${said[0][j] ?? ''}" after midnight, "${said[i][j] ?? ''}" at ${['00:30', '11:30', '12:30', '23:30'][i]}`] }
export const check = (id, { presses = false } = {}) => {
  const bad = []
  if (!/\b(now|today|useNow|Date)\b/.test(F.get(id))) return bad
  // UTC stands for "what the words should be"; the page must say the same elsewhere.
  for (const [wall, zones] of WALLS) { if (presses && !/2026-12-2[34]T[20][30]:30/.test(wall)) continue; if (HOURS[id.slice(5)] && /^2026-(03|11|10)/.test(wall)) continue; let plain; 
    for (const zone of zones) try {
      const night = presses && (wall === '2026-12-23T23:30' && zone === NY || wall === '2026-12-24T00:30' && zone === TOKYO)
      const right = night ? at(id, 'UTC', wall) : plain ??= at(id, 'UTC', wall), first = at(id, zone, wall); let d = differ(first, right)
      if (!d && night) for (let i = 0; i < 25 && !d; i++) { process.env.TZ = 'UTC'; const name = press(right, i); if (!name) break; process.env.TZ = zone; press(first, i); d = differ(first, right); if (d) d = `after pressing ${name}, ${d}` }
      if (d) bad.push(`${wall} in ${zone}: ${d}`)
    } catch (x) { bad.push(`${wall} in ${zone}: ${x.message.split('\n')[0]}`) } }
  if (!presses && !MOVES[id.slice(5)]) bad.push(...sameDay(id))
  return bad
}
if (process.argv[1] === import.meta.filename) {
  const args = process.argv.slice(2), presses = args.includes('--press'), say = args.includes('--now'), asked = args.filter(a => !a.startsWith('--'))
  const ids = (asked.length ? asked : ['library']).flatMap(a => fs.existsSync(path.join(ROOT, a)) && fs.statSync(path.join(ROOT, a)).isDirectory() ? fs.readdirSync(path.join(ROOT, a), { recursive: true }).filter(f => f.endsWith('.jsx')).map(f => 'apps/' + path.basename(f, '.jsx')) : ['apps/' + path.basename(a, '.jsx')])
  if (say) for (const id of ids) { const when = Date.UTC(2026, 11, 23, 15, 40); for (const z of ['UTC', ...ZONES]) { process.env.TZ = z; const e = open({ files: F, page: id, now: when, screen: { width: 1200, height: 800 } }); e.draw(); console.log(`${id} ${z}: ${wordsIn(e).join(' | ').slice(0, 600)}`) } process.exitCode = 0 }
  else if (ids.length > 12 && !process.env.PART) { // four processes share the work
    const runs = await Promise.all([0, 1, 2, 3].map(k => new Promise(done => { let out = ''; const c = spawn(process.execPath, [import.meta.filename, ...ids.filter((_, i) => i % 4 === k), ...(presses ? ['--press'] : [])], { env: { ...process.env, PART: '1' } }); c.stdout.on('data', d => { out += d }); c.stderr.on('data', d => { out += d }); c.on('close', code => done({ out, code })) })))
    let fine = 0; for (const { out } of runs) { fine += +(out.match(/(\d+) of \d+ keep/)?.[1] ?? 0); process.stdout.write(out.replace(/\d+ of \d+ keep.*\n/, '')) }
    console.log(`${fine} of ${ids.length} keep the person's own time`); process.exit(fine === ids.length ? 0 : 1)
  } else { let wrong = 0; for (const id of ids) { if (ELSEWHERE[id.slice(5)]) continue; const bad = check(id, { presses }); if (bad.length) { wrong++; console.log(`${id}: ${bad.length} of ${TIMES}\n  ${bad.slice(0, 2).join('\n  ')}`) } } console.log(`${ids.length - wrong} of ${ids.length} keep the person's own time`); process.exit(wrong ? 1 : 0) }
}
