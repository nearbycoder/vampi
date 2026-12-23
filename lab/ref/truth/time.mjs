import { about, inside, is, page, says } from './tools.mjs'
const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), utc = s => Date.parse(s + 'Z'), iso = t => new Date(t).toISOString().slice(0, 10)

about('moveable-feasts', id => { // the published dates; the eastern ones again by adding up epacts another way
  const { west, east } = inside(id, 'west', 'east')
  for (const d of ['2000-04-23', '2008-03-23', '2011-04-24', '2016-03-27', '2019-04-21', '2024-03-31', '2025-04-20', '2026-04-05', '2027-03-28', '2028-04-16', '2029-04-01', '2030-04-21', '2038-04-25']) is(`Easter ${d.slice(0, 4)}`, iso(west(+d.slice(0, 4))), d)
  for (const d of ['2010-04-04', '2016-05-01', '2019-04-28', '2021-05-02', '2024-05-05', '2025-04-20', '2026-04-12', '2027-05-02', '2028-04-16', '2030-04-28']) is(`Pascha ${d.slice(0, 4)}`, iso(east(+d.slice(0, 4))), d)
  const p = page(id, { state: { eastern: true } }); is('no Ash Wednesday in the east', p.has('Ash Wednesday'), false); says('but Clean Monday', p, 'Clean Monday')
})
about('republican-clock', id => { // days of its first years as history books give them; later years by Romme's rule, which the page says it keeps, so from year IV to XIV it may stand a day beside the old papers
  const { turn } = inside(id, 'turn'), say = d => { const t = turn(d); return `${t.d}/${t.m + 1}/${t.y}` }
  for (const [d, r, n] of [['1792-09-22', '1/1/1', 'the Republic begins'], ['1793-10-05', '14/1/2', 'the calendar is taken'], ['1794-07-27', '9/11/2', 'the ninth of Thermidor'], ['2026-09-22', '1/1/235', 'the year 235'], ['2028-09-21', '6/13/236', 'the sixth extra day of a leap year']]) is(n, say(d), r)
})
about('season-quarters', id => { // equinoxes and solstices of the almanacs, UTC
  const { turn } = inside(id, 'turn'); for (const [y, q, s] of [[2024, 0, '2024-03-20T03:06'], [2024, 1, '2024-06-20T20:51'], [2024, 2, '2024-09-22T12:44'], [2024, 3, '2024-12-21T09:21'], [2026, 0, '2026-03-20T14:46'], [2026, 1, '2026-06-21T08:24'], [2026, 2, '2026-09-23T00:05'], [2026, 3, '2026-12-21T20:50'], [2027, 0, '2027-03-20T20:25']]) is(`minutes off at ${s}`, (turn(y, q) - utc(s)) / 6e4, 0, 1.5)
})
about('one-dial-world', id => { // against the zones of this machine, every week of 2027. British Columbia and others stopped changing in 2026: iana.org/time-zones/releases/2026b
  const { ZONES, offset } = inside(id, 'ZONES', 'offset'), odd = { 'San Francisco': 'America/Los_Angeles', 'Mexico City': 'America/Mexico_City', 'Buenos Aires': 'America/Argentina/Buenos_Aires', Delhi: 'Asia/Kolkata', 'Cape Town': 'Africa/Johannesburg', 'New York': 'America/New_York', 'São Paulo': 'America/Sao_Paulo', Bogotá: 'America/Bogota', Reykjavík: 'Atlantic/Reykjavik', 'Hong Kong': 'Asia/Hong_Kong' }, all = Intl.supportedValuesOf('timeZone')
  for (const c of Object.keys(ZONES)) { if (c === 'Vancouver') { is('Vancouver stays seven hours behind', offset(c, Date.UTC(2027, 0, 5)), -420); continue } const z = odd[c] ?? all.find(x => x.endsWith('/' + c)) ?? { Kyiv: 'Europe/Kiev', Kathmandu: 'Asia/Katmandu' }[c]; let bad = z ? '' : 'no zone'
    if (z) for (let k = 0; k < 53; k++) { const t = Date.UTC(2027, 0, 3, 12) + k * 6048e5, m = new Date(t).toLocaleString('en-US', { timeZone: z, timeZoneName: 'longOffset' }).match(/GMT([+-])(\d\d):(\d\d)/), v = m ? (m[1] === '-' ? -1 : 1) * (m[2] * 60 + +m[3]) : 0; if (offset(c, t) !== v) bad ||= iso(t) }
    is(`${c} differs`, bad, '') }
})
about('time-in-words', id => {
  const { of } = inside(id, 'of'), at = (l, t) => { const [h, m] = t.split(':').map(Number); return of(l, h * 60 + m).join(' ') }
  for (const [l, t, r] of [['English', '15:35', 'It is twenty-five to four'], ['English', '12:15', 'It is quarter past twelve'], ['Deutsch', '15:35', 'Es ist fünf nach halb vier'], ['Deutsch', '13:00', 'Es ist ein Uhr'], ['Deutsch', '13:30', 'Es ist halb zwei'], ['Nederlands', '08:40', 'Het is tien over half negen'], ['Nederlands', '08:20', 'Het is tien voor half negen'], ['Svenska', '14:25', 'Klockan är fem i halv tre'], ['Svenska', '01:00', 'Klockan är ett'], ['Français', '12:00', 'Il est midi'], ['Français', '01:15', 'Il est une heure et quart'], ['Français', '16:45', 'Il est cinq heures moins le quart'], ['Italiano', '13:10', 'È l’una e dieci'], ['Italiano', '12:40', 'È l’una meno venti'], ['Italiano', '15:30', 'Sono le tre e mezza'], ['Español', '13:15', 'Es la una y cuarto'], ['Español', '15:50', 'Son las cuatro menos diez']]) is(`${t} in ${l}`, at(l, t), r)
})
about('ships-bells', id => { const { bells } = inside(id, 'bells'); for (const [h, n] of [[0, 8], [0.5, 1], [4, 8], [7.5, 7], [12, 8], [16, 8], [18, 4], [18.5, 1], [19.5, 3], [20, 8], [20.5, 1], [23.5, 7]]) is(`bells at ${h}`, bells(h), n) })
const cut = (l, up) => { for (let i = 1; i < l.length; i++) if (up ? l[i - 1][1] < 0 && l[i][1] >= 0 : l[i - 1][1] >= 0 && l[i][1] < 0) return l[i - 1][0] + (l[i][0] - l[i - 1][0]) * l[i - 1][1] / (l[i - 1][1] - l[i][1]) }
about('horizon-tonight', id => { // the Sun of the same places by the usual equation; the Moon by the moments it stands opposite
  const { height } = inside(id, 'height'), day = Date.UTC(2026, 11, 23), sun = each(289, i => [i * 5, height(day + i * 3e5, 51.48, 0, false) + 0.833])
  is('sunrise at Greenwich, minutes of the day', cut(sun, true), 8 * 60 + 5, 2); is('and sunset', cut(sun, false), 15 * 60 + 54, 2)
  const full = Date.UTC(2026, 11, 24, 1, 28), up = each(49, i => height(full + (i - 24) * 18e5, 51.48, 0, true)), low = each(49, i => height(full + (i - 24) * 18e5, 51.48, 0, false)); is('at the full Moon it stands high while the Sun is deep', up.indexOf(Math.max(...up)) === low.indexOf(Math.min(...low)) || Math.abs(up.indexOf(Math.max(...up)) - low.indexOf(Math.min(...low))) < 2, true)
})
about('almanac-page', id => { // timeanddate and the almanacs, to two minutes
  const { sun, moon, phase } = inside(id, 'sun', 'moon', 'phase'), s = sun('2026-12-23', 51.48, 0, 0), keys = Object.keys(s)
  is('sunrise at Greenwich', s.up ?? s.rise, 485, 2); is('sunset', s.down ?? s.set, 954, 2); is('it knows the length', keys.includes('long'), true); is('full on the 24th', phase(moon('2026-12-23')), 'Full'); is('new on 7 January', phase(moon('2027-01-07')), 'New'); is('first quarter on 15 January', phase(moon('2027-01-15')), 'First quarter')
})
about('unequal-hours', id => { const { half } = inside(id, 'half'); is('half the day at midsummer in Edinburgh', half('2026-06-21', 55.95) * 2, 17.6, 0.05); is('and at midwinter', half('2026-12-21', 55.95) * 2, 6.96, 0.05); is('at the equator', half('2026-03-20', 0) * 2, 12.12, 0.03) })
about('sundial-garden', id => { const { sunOf } = inside(id, 'sunOf'); is('the Sun runs ahead in November', sunOf('2026-11-03').eq, 16.4, 0.3); is('and behind in February', sunOf('2026-02-11').eq, -14.2, 0.3); is('north in June', sunOf('2026-06-21').dec, 23.44, 0.01) })
about('seventy-two-seasons', id => { const { YEAR, at } = inside(id, 'YEAR', 'at'); is('seasons', YEAR.length, 72); is('they stand in order', YEAR.every((s, i) => !i || s.on > YEAR[i - 1].on), true); is('none is longer than six days', YEAR.every((s, i) => { const n = YEAR[(i + 1) % 72], d = k => Date.UTC(2026, +k.slice(0, 2) - 1, +k.slice(2)); return (d(n.on) - d(s.on) + (i === 71 ? 365 * 864e5 : 0)) / 864e5 <= 7 }), true); is('the first day of the year', at('0101'), 0) })
about('week-spread', id => { const { weekNo, mon } = inside(id, 'weekNo', 'mon'); for (const [d, n] of [['2026-12-23', 52], ['2027-01-03', 53], ['2027-01-04', 1], ['2024-12-30', 1], ['2021-01-01', 53]]) is(`the week of ${d}`, weekNo(mon(d)), n) })
about('tape-measure-days', id => { const { months, between } = inside(id, 'months', 'between'); is('31 January to 1 March', months('2027-01-31', '2027-03-01').join(), '1,1'); is('a leap February', between('2028-02-01', '2028-03-01'), 29); is('a year', months('2026-12-23', '2027-12-23').join(), '12,0') })
about('round-numbers', id => { const { comes } = inside(id, 'comes'), l = comes({ id: 'a', name: '', day: '1988-02-29' }, 0, 1e13), t = (v, u) => iso(l.find(x => x.v === v && x.unit === u).t); is('ten thousand days', t(10000, 'days'), '2015-07-17'); is('a billion seconds', t(1e9, 'seconds'), '2019-11-07'); is('forty years', t(40, 'years'), '2028-02-29'); is('five hundred months', t(500, 'months'), '2029-10-29') })
about('lamp-rows-clock', id => { const { lampsOf } = inside(id, 'lampsOf'); is('13:58', lampsOf(838).join(), '2,3,11,3'); is('every minute adds up', each(1440, m => lampsOf(m)).every((l, m) => l[0] * 300 + l[1] * 60 + l[2] * 5 + l[3] === m), true) })
about('life-weeks', id => { // counted day by day: a week ends after seven days, the last of a year at the birthday
  const count = (born, day, first = [born.slice(5)]) => { let n = 1, d = 0; for (let t = Date.parse(born); t < Date.parse(day);) { t += 864e5; const s = new Date(t).toISOString().slice(5, 10); if (first.includes(s)) { n += 52 - Math.min(51, Math.floor(d / 7)); d = 0 } else { const w = Math.min(51, Math.floor(d / 7)); d++; n += Math.min(51, Math.floor(d / 7)) - w } } return n }
  for (const born of ['1988-07-04', '1951-12-24', '2000-01-01', '2026-12-22']) says(`born ${born}`, page(id, { state: { born } }), `Week ${count(born, '2026-12-23').toLocaleString('en-GB')} `)
  says('born on a leap day, so first of March', page(id), 'Week 2,019'); says('years', page(id, { state: { born: '1951-12-24' } }), 'aged 74')
})
