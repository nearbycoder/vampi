import { createHash, createHmac } from 'node:crypto'
import { about, inside, is, page, says } from './tools.mjs'
const bytes = s => [...Buffer.from(s, 'utf8')], WORDS = ['', 'a', 'abc', 'Ærø 東京 🌊', 'x'.repeat(55), 'x'.repeat(56), 'x'.repeat(64), 'long '.repeat(60)]

about('avalanche', id => { // against Node's own
  const { sha256, sha1, crc, fnv } = inside(id, 'sha256', 'sha1', 'crc', 'fnv'), hex = v => (typeof v === 'string' ? v : v.map(x => (x >>> 0).toString(16).padStart(8, '0')).join(''))
  for (const w of WORDS) { is(`SHA-256 of ${w.slice(0, 9)}`, hex(sha256(bytes(w))), createHash('sha256').update(w).digest('hex')); is(`SHA-1 of ${w.slice(0, 9)}`, hex(sha1(bytes(w))), createHash('sha1').update(w).digest('hex')) }
  is('CRC-32 of the usual test', crc(bytes('123456789')), 'cbf43926'); is('FNV-1a of a', fnv(bytes('a')), 'e40c292c'); is('FNV-1a of foobar', fnv(bytes('foobar')), 'bf9cf968')
})
about('token-reader', id => {
  const { seal, enc, dec, bytes: own } = inside(id, 'seal', 'enc', 'dec', 'bytes')
  for (const [t, k] of [['eyJhbGciOiJIUzI1NiJ9.e30', 'secret'], ['a.b', 'k'.repeat(80)], ['æ.ø', 'ß']]) is(`the seal of ${t}`, seal(t, k), createHmac('sha256', k).update(t).digest('base64url'))
  for (const w of WORDS) { is('base64url', enc(own(w)), Buffer.from(w).toString('base64url')); is('and back', (dec(enc(own(w))) ?? []).join(), bytes(w).join()) }
})
about('cron-punchcard', id => {
  const { parse, next } = inside(id, 'parse', 'next'), from = Date.parse('2026-12-23T09:41:00'), two = v => String(v).padStart(2, '0')
  const runs = (line, n = 3) => next(parse(line), from, n).map(d => `${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`).join(', ')
  for (const [l, r] of [['*/15 * * * *', '12-23 09:45, 12-23 10:00, 12-23 10:15'], ['0 9 * * 1-5', '12-24 09:00, 12-25 09:00, 12-28 09:00'], ['30 6 1,15 * *', '01-01 06:30, 01-15 06:30, 02-01 06:30'], ['0 0 13 * 5', '12-25 00:00, 01-01 00:00, 01-08 00:00'], ['0 0 29 2 *', '02-29 00:00'], ['5 4 * * SUN', '12-27 04:05, 01-03 04:05, 01-10 04:05'], ['@monthly', '01-01 00:00, 02-01 00:00, 03-01 00:00'], ['0 22-23 31 12 *', '12-31 22:00, 12-31 23:00, 12-31 22:00'], ['0 0 */2 * 1', '01-11 00:00, 01-25 00:00, 02-01 00:00']]) is(l, runs(l, r.split(', ').length), r)
  is('a line of four fields', !!parse('* * * *').bad, true); is('minute 60', !!parse('60 * * * *').bad, true)
})
about('css-units', id => {
  const { read, SIZE } = inside(id, 'read', 'SIZE'), px = w => { const v = read(w, SIZE); return typeof v === 'object' ? v?.px ?? v?.v ?? v?.sum : v }
  for (const [w, v] of [['1in', 96], ['72pt', 96], ['6pc', 96], ['2.54cm', 96], ['25.4mm', 96], ['1.5rem', 24], ['50%', 10], ['10vw', 128], ['10vh', 80], ['10vmin', 80], ['calc(100vw - 2rem)', 1248]]) is(w, px(w), v, 0.001)
})
about('epoch-ruler', id => {
  const { read, week } = inside(id, 'read', 'week'), w = d => week(new Date(d + 'T12:00Z'))
  for (const [d, r] of [['2026-12-23', '2026-W52-3'], ['2027-01-03', '2026-W53-7'], ['2027-01-04', '2027-W01-1'], ['2024-12-30', '2025-W01-1'], ['2021-01-01', '2020-W53-5']]) is(`the week of ${d}`, w(d), r)
  is('seconds', read('1700000000').s, 17e8); is('milliseconds', read('1700000000000').s, 17e8); is('nanoseconds', read('1700000000000000000').s, 17e8); is('hex', read('0x7fffffff').s, 2147483647); is('no time', read('soon'), null)
})
about('semver-marker', id => { // the examples of semver.org and of npm's own page
  const { ver, cmp, range, allows } = inside(id, 'ver', 'cmp', 'range', 'allows'), l = ['1.0.0-alpha', '1.0.0-alpha.1', '1.0.0-alpha.beta', '1.0.0-beta', '1.0.0-beta.2', '1.0.0-beta.11', '1.0.0-rc.1', '1.0.0', '2.0.0', '2.1.0', '2.1.1']
  is('the order of semver.org', [...l].reverse().map(ver).sort(cmp).map(v => v.t).join(' '), l.join(' '))
  for (const [r, yes, no] of [['^1.2.3', '1.2.3 1.9.9', '1.2.2 2.0.0 2.0.0-rc.1'], ['^0.2.3', '0.2.3 0.2.9', '0.3.0 0.2.2'], ['^0.0.3', '0.0.3', '0.0.4'], ['~1.2.3', '1.2.9', '1.3.0'], ['~1.2', '1.2.0 1.2.9', '1.3.0'], ['1.x', '1.0.0 1.99.0', '2.0.0 0.9.0'], ['1.2.3 - 2.3.4', '1.2.3 2.3.4', '2.3.5'], ['1.2 - 2.3', '2.3.9', '2.4.0'], ['>=1.2.7 <1.3.0', '1.2.7 1.2.99', '1.2.6 1.3.0 1.1.0'], ['1.2.7 || >=1.2.9 <2.0.0', '1.2.7 1.2.9 1.4.6', '1.2.8 2.0.0'], ['>1.2.3-alpha.3', '1.2.3-alpha.7 3.4.5', '3.4.5-alpha.9'], ['*', '0.0.1 9.9.9', '1.0.0-beta']]) {
    for (const v of yes.split(' ')) is(`${r} takes ${v}`, allows(range(r), ver(v)), true); for (const v of no.split(' ')) is(`${r} refuses ${v}`, allows(range(r), ver(v)), false) }
})
about('subnet-slicer', id => {
  const { read, room, cut } = inside(id, 'read', 'room', 'cut'), a = read('10.4.7.9/22')
  is('10.4.7.9/22 begins at 10.4.4.0', a.at, 10 * 2 ** 24 + 4 * 65536 + 4 * 256); is('it was moved', a.moved, true); is('a /22 holds', room(22), 1024); is('halves', cut({ at: 0, len: 24, name: '' }).map(s => `${s.at}/${s.len}`).join(' '), '0/25 128/25'); is('300 is no part of an address', read('10.300.0.0/8'), null)
})
about('radix-drums', id => {
  const { read, show, signed } = inside(id, 'read', 'show', 'signed')
  for (const [t, b, v] of [['ff', 16, 255], ['0b1011', 10, 11], ['0o755', 10, 493], ['36#zz', 10, 1295], ['1_000', 10, 1000], ['9007199254740991', 10, 2 ** 53 - 1]]) is(t, read(t, b).v, v)
  is('8 is no octal digit', !!read('8', 8).why, true); is('one more than fits', !!read('9007199254740992', 10).why, true); is('255 in binary', show(255, 2), '11111111'); is('255 as a signed byte', signed(255, 8), -1); is('128', signed(128, 8), -128); is('127', signed(127, 8), 127)
})
about('file-modes', id => {
  const { parse, letters, oct } = inside(id, 'parse', 'letters', 'oct')
  for (const [o, l] of [['644', 'rw-r--r--'], ['755', 'rwxr-xr-x'], ['4755', 'rwsr-xr-x'], ['2750', 'rwxr-s---'], ['1777', 'rwxrwxrwt'], ['4644', 'rwSr--r--'], ['600', 'rw-------']]) { is(`${o} in letters`, letters(parse(o)), l); is(`${l} in digits`, oct(parse(l)), o) }
  is('u=rw,g=r', oct(parse('u=rw,g=r')), '640')
})
about('colour-notation', id => { // oklch of the CSS Color 4 examples, contrast of the WCAG
  const { toOk, toHsl, parse, ratio } = inside(id, 'toOk', 'toHsl', 'parse', 'ratio')
  for (const [h, L, C, H] of [['#ff0000', 0.628, 0.2577, 29.23], ['#00ff00', 0.8664, 0.2948, 142.5], ['#0000ff', 0.452, 0.3132, 264.05], ['#ffffff', 1, 0, 0]]) { const o = toOk(h); is(`${h} lightness`, o[0], L, 0.001); is(`${h} strength`, o[1], C, 0.001); is(`${h} hue`, o[2], H, 0.1) }
  is('black on white', ratio('#000000', '#ffffff'), 21, 0.001); is('grey 767676 on white', ratio('#767676', '#ffffff'), 4.54, 0.01)
  for (const h of ['#ff6347', '#123456', '#abcdef', '#808080']) { const o = toOk(h); is(`${h} there and back`, parse(`oklch(${o.map(v => v.toFixed(6)).join(" ")})`), h) }
  is('hsl(9 100% 64%)', parse('hsl(9 100% 64%)'), '#ff6347'); is('rgb(255 99 71)', parse('rgb(255 99 71)'), '#ff6347')
})
about('zone-bands', id => { // against the zones of this machine, a day in every week of a year
  const { ZONES, off } = inside(id, 'ZONES', 'off'), at = { Honolulu: 'Pacific/Honolulu', 'San Francisco': 'America/Los_Angeles', Denver: 'America/Denver', 'Mexico City': 'America/Mexico_City', Chicago: 'America/Chicago', Bogotá: 'America/Bogota', 'New York': 'America/New_York', Halifax: 'America/Halifax', 'São Paulo': 'America/Sao_Paulo', UTC: 'UTC', Accra: 'Africa/Accra', Lisbon: 'Europe/Lisbon', London: 'Europe/London', Berlin: 'Europe/Berlin', Paris: 'Europe/Paris', Madrid: 'Europe/Madrid', Amsterdam: 'Europe/Amsterdam', Stockholm: 'Europe/Stockholm', Lagos: 'Africa/Lagos', Cairo: 'Africa/Cairo', Athens: 'Europe/Athens', Helsinki: 'Europe/Helsinki', Kyiv: 'Europe/Kyiv', Nairobi: 'Africa/Nairobi', Istanbul: 'Europe/Istanbul', Dubai: 'Asia/Dubai', Karachi: 'Asia/Karachi', Delhi: 'Asia/Kolkata', Mumbai: 'Asia/Kolkata', Kathmandu: 'Asia/Kathmandu', Dhaka: 'Asia/Dhaka', Bangkok: 'Asia/Bangkok', Jakarta: 'Asia/Jakarta', Singapore: 'Asia/Singapore', Shanghai: 'Asia/Shanghai', Perth: 'Australia/Perth', Seoul: 'Asia/Seoul', Tokyo: 'Asia/Tokyo', Brisbane: 'Australia/Brisbane', Adelaide: 'Australia/Adelaide', Sydney: 'Australia/Sydney', Auckland: 'Pacific/Auckland', Johannesburg: 'Africa/Johannesburg', 'Cape Town': 'Africa/Johannesburg', Riyadh: 'Asia/Riyadh', 'Buenos Aires': 'America/Argentina/Buenos_Aires', 'Hong Kong': 'Asia/Hong_Kong', Reykjavík: 'Atlantic/Reykjavik', Tehran: 'Asia/Tehran' }
  for (const c of Object.keys(ZONES)) { if (!at[c]) { is(`${c} is known here`, false, true); continue } let bad = ''; for (let k = 0; k < 52; k++) { const t = Date.UTC(2027, 0, 4, 12) + k * 6048e5, m = new Date(t).toLocaleString('en-US', { timeZone: at[c], timeZoneName: 'longOffset' }).match(/GMT([+-]\d\d):(\d\d)/), h = m ? +m[1] + Math.sign(+m[1] || 1) * m[2] / 60 : 0; if (Math.abs(off(c, t) - h) > 0.01) bad ||= new Date(t).toISOString().slice(0, 10) } is(`${c} differs`, bad, '') }
})
about('latency-budget', id => {
  const { chain } = inside(id, 'chain'); is('the parts that decide the end', chain([{ id: 'a', start: 0, ms: 50 }, { id: 'b', start: 50, ms: 30 }, { id: 'c', start: 50, ms: 80 }, { id: 'd', start: 130, ms: 10 }]).join(''), 'dca')
})
about('build-order', id => {
  const { read, plan, circle } = inside(id, 'read', 'plan', 'circle'), t = read('a 3\nb 2: a\nc 4: a\nd 1: b, c')
  is('with two hands the longest road decides', plan(t, 2).total, 8); is('with one hand all of it', plan(t, 1).total, 10); is('the road', plan(t, 2).road.join(''), 'acd'); is('no ring', circle(t), null); is('a ring', circle(read('a: b\nb: a')).length, 3)
})
about('sampling-field', id => {
  const { shares } = inside(id, 'shares'); is('by share', shares([50, 30, 20], 10).join(), '5,3,2'); is('rests go to the largest', shares([1, 1, 1], 2).reduce((a, b) => a + b), 2); is('the same from each, small groups whole', shares([2, 10, 10], 12, true).join(), '2,5,5')
})
about('spring-coil', id => { // the answer against the equation itself, in small steps
  const { place } = inside(id, 'place'); for (const s of [{ k: 170, d: 26, m: 1 }, { k: 100, d: 5, m: 2 }, { k: 100, d: 20, m: 1 }, { k: 50, d: 40, m: 1 }]) { let x = 1, v = 0; const h = 1e-5; for (let t = 0; t < 0.5 - h / 2; t += h) { v += h * (-s.k * x - s.d * v) / s.m; x += h * v } is(`a spring of ${s.k}, ${s.d}, ${s.m} after half a second`, place(s, 0.5), x, 0.002) }
})
about('growth-curves', id => { const { fit, CURVES } = inside(id, 'fit', 'CURVES'), best = f => { const l = fit([10, 100, 1000, 10000].map(n => ({ n, ms: f(n) }))).sort((a, b) => a.off - b.off)[0]; return l.name }; is('three times n', best(n => 3 * n), 'n'); is('n log n', best(n => n * Math.log(n)), 'n log n'); is('constant', best(() => 7), '1') })
about('csv-rinse', id => { const { read, quote, day } = inside(id, 'read', 'quote', 'day'); is('commas, quotes and lines inside quotes', JSON.stringify(read('a,b\n"x, ""y""","1\n2"')), JSON.stringify([['a', 'b'], ['x, "y"', '1\n2']])); is('semicolons', read('a;b\n1;2')[1].join('|'), '1|2'); is('quoted again', quote('a "b", c'), '"a ""b"", c"'); is('a date of the continent', day('3.12.2026'), '2026-12-03') })
about('code-points', id => { const { utf8, block } = inside(id, 'utf8', 'block'); for (const c of ['é', '€', '𝄞', 'я', '東']) is(`bytes of ${c}`, utf8(c.codePointAt(0)).join(), bytes(c).join()); is('я is Cyrillic', block('я'.codePointAt(0)), 'Cyrillic'); is('Ω is Greek', block('Ω'.codePointAt(0)), 'Greek') })
about('uuid-mint', id => { says('it says what it makes', page(id), 'UUID') })
