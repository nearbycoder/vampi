// Dates in the engine against Node's, in zones with and without summer time, through both changes of the clock.
//   node packages/stage_lab/zones.mjs
import { fork } from 'node:child_process'; import { load, Lab } from './lab.mjs'
const ZONES = ['Europe/Berlin', 'America/New_York', 'Australia/Lord_Howe', 'Asia/Kolkata', 'Asia/Kathmandu', 'America/St_Johns', 'Africa/Casablanca', 'Pacific/Apia', 'UTC']
if (!process.argv[2]) {
  const bad = await Promise.all(ZONES.map(z => new Promise(done => fork(import.meta.filename, [z], { env: { ...process.env, TZ: z } }).on('exit', done))))
  process.exit(bad.some(Boolean) ? 1 : 0)
}
await load()
const ahead = ms => -new Date(ms).getTimezoneOffset(), steps = [[0, ahead(0)]]
for (let t = 0; t < 4102444800000; t += 864e5) if (ahead(t + 864e5) !== steps.at(-1)[1]) { let lo = t, hi = t + 864e5; while (hi - lo > 6e4) { const mid = lo + Math.floor((hi - lo) / 12e4) * 6e4 || lo + 6e4; if (ahead(mid) === steps.at(-1)[1]) lo = mid; else hi = mid } steps.push([hi, ahead(hi)]) }
const turns = steps.filter(([t]) => t > Date.UTC(2026, 0) && t < Date.UTC(2027, 0)).map(s => s[0])
// The offset of 1970 stands for all the years before it.
const times = [Date.UTC(1975, 5, 1), Date.UTC(1999, 11, 31, 23, 59, 59), Date.UTC(2024, 1, 29, 12), Date.UTC(2026, 11, 23, 9, 41), ...turns.flatMap(t => [-864e5, -36e5, -6e4, -1, 0, 1, 6e4, 18e5, 36e5, 864e5].map(d => t + d))]
const tell = `const two = x => { const d = new Date(x), o = [d.getFullYear(), d.getMonth(), d.getDate(), d.getDay(), d.getHours(), d.getMinutes(), d.getSeconds(), d.getMilliseconds(), d.getTimezoneOffset(), d.toDateString(), String(d).slice(0, 33), d.toISOString(),
  +new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()), +new Date(d.getFullYear(), d.getMonth(), d.getDate()), +new Date(d.getFullYear(), d.getMonth() + 1, 0)]
  for (const [f, v] of [['setHours', 2], ['setHours', 0], ['setMinutes', 30], ['setDate', 1], ['setDate', 40], ['setMonth', 6], ['setFullYear', 2027], ['setSeconds', 75], ['setMilliseconds', -1]]) { const e = new Date(x); o.push(e[f](v), +e) }
  const p = n => String(n).padStart(2, '0'), day = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()), at = p(d.getHours()) + ':' + p(d.getMinutes())
  for (const s of [day, day + 'T' + at, day + ' ' + at, day + 'T' + at + 'Z', day + 'T' + at + '+02:00', d.toDateString(), d.toUTCString(), 'Dec 25, 1995', 'December 17, 1995 03:24:00', '2026-03', String(d), '12/25/1995', '1995/12/25 10:30', '25 Dec 1995 10:00 PM', 'Mon, 25 Dec 1995 13:30:00 GMT', 'Mon, 25 Dec 1995 13:30:00 +0430', 'Dec 25, 95', 'nothing', '']) o.push(+new Date(s))
  return JSON.stringify(o) }`
const here = new Function(`${tell}; return two`)()
const l = new Lab()
l.do(0, 'styles/night', 'export const style = { colors: { bg: "#000000", text: "#ffffff", accent: "#ff0000" }, sizes: { md: 14 }, fonts: { body: "sans" }, radius: {}, shadow: {} }')
l.do(0, 'apps/zone', `${tell}\nexport default function Zone() { return <Col>{[${times}].map(t => <Text>{two(t)}</Text>)}</Col> }`)
l.do(8, steps.map(s => s.join()).join(' ')); l.do(1, JSON.stringify({ kits: {}, page: 'apps/zone', now: times[3] })); l.do(3)
const got = JSON.parse(l.do(7)).kids[0].kids.map(k => k.text)
let bad = 0
times.forEach((t, i) => { const want = here(t); if (want !== got[i] && ++bad <= 3) { const a = JSON.parse(want), b = JSON.parse(got[i]); console.log(process.env.TZ, new Date(t).toISOString(), a.map((x, j) => x === b[j] ? '' : `[${j}] ${x} is ${b[j]}`).filter(Boolean).join('; ')) } })
console.log(`${process.env.TZ}: ${steps.length} changes since 1970, ${times.length} times, ${bad} wrong`)
process.exit(bad ? 1 : 0)
