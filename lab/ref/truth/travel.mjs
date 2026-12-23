import { about, inside, is, page, says } from './tools.mjs'
const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), day = (n, s = '2026-12-23') => new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10)
const mins = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m }

about('golden-hour', id => { // the almanac's sunrise and sunset, in the clock of the place
  for (const [k, a, b] of [['s1', '07:52', '17:19'], ['s2', '11:23', '15:32'], ['s4', '05:52', '21:29']]) { const w = page(id, { state: { at: k } }).words(), at = n => mins(w[w.indexOf(n) + 1]); is(`${k}: sunrise`, at('Sunrise'), mins(a), 4); is(`${k}: sunset`, at('Sunset'), mins(b), 4) }
})
about('great-circle', id => { const { CITY, vec, dot } = inside(id, 'CITY', 'vec', 'dot'), km = (a, b) => { const [p, q] = [a, b].map(n => CITY.find(c => c.name === n)); return Math.acos(dot(vec(p.la, p.lo), vec(q.la, q.lo))) * 6371 }
  for (const [a, b, r] of [['London', 'New York', 5570], ['Paris', 'Tokyo', 9713], ['Sydney', 'Auckland', 2157], ['Cairo', 'Cape Town', 7240], ['Los Angeles', 'Honolulu', 4120], ['Singapore', 'London', 10850]]) is(`${a} to ${b}`, km(a, b), r, 30) })
about('star-finder', id => { const { STARS, OF, LINES } = inside(id, 'STARS', 'OF', 'LINES'), s = inside('star-atlas', 'STARS').STARS
  is('every line joins known stars', LINES.flatMap(([, l]) => l).filter(n => !OF[n]), []); for (const a of s) if (a.name && OF[a.name]) is(`${a.name} stands where the other atlas has it`, Math.hypot(OF[a.name].ra - a.ra, OF[a.name].dec - a.dec) < 0.06, true); is('stars', STARS.length, new Set(STARS.map(x => x.name)).size) })
about('stay-days', id => {
  const stays = [[-168, -147], [-96, -83], [-47, -20]], on = n => stays.some(([a, b]) => n >= a && n <= b), used = n => each(180, i => n - i).filter(on).length
  const p = page(id); is('days left', +p.words().find(w => /^-?\d+$/.test(w)), 90 - used(0)); let k = 0; const more = new Set(); while (k < 200) { more.add(k); if (each(180, i => k - i).filter(n => on(n) || more.has(n)).length > 90) break; k++ } says('the longest stay', p, `you could stay ${k} days in one go`)
})
about('contour-hike', id => { // the same walk in very small steps; Naismith: 5 km an hour, and an hour for 600 m of climb
  const { height, KM } = inside(id, 'height', 'KM'), walk = [[.08, .84], [.2, .7], [.27, .52], [.36, .38], [.44, .3], [.56, .36], [.63, .5], [.72, .43], [.79, .36], [.88, .5], [.9, .7], [.8, .86]]
  let km = 0, up = 0, down = 0; for (let i = 1; i < walk.length; i++) { const [a, b] = [walk[i - 1], walk[i]]; km += Math.sqrt(((b[0] - a[0]) * KM) ** 2 + ((b[1] - a[1]) * KM * .68) ** 2); for (let k = 0; k < 400; k++) { const p = t => height(a[0] + (b[0] - a[0]) * t / 400, a[1] + (b[1] - a[1]) * t / 400), d = p(k + 1) - p(k); if (d > 0) up += d; else down -= d } }
  const [, K, U, D, H, M] = page(id).says().match(/([\d.]+) \| km \| (\d+) \| m up \| (\d+) \| m down \| (\d+):(\d\d)/); is('length', +K, km, .051); is('climb', +U, up, up * .02); is('descent', +D, down, down * .02); is('up less down is the end less the start', U - D, height(.8, .86) - height(.08, .84), 1.1); is('minutes', H * 60 + +M, (km / 5 + up / 600) * 60, 5)
})
about('dive-log', id => { const { LIMIT } = inside(id, 'LIMIT'); is('no-stop times grow shorter', LIMIT.every((l, i) => !i || l[0] > LIMIT[i - 1][0] && l[1] < LIMIT[i - 1][1]), true); says('it says what it is not', page(id), 'It is no dive computer') })
about('foreign-signs', id => { const { SIGN, inches } = inside(id, 'SIGN', 'inches'); is('30 mph', SIGN.Speed.to(30), 48.28, 0.01); is('a mile on foot', SIGN.Distance.say(SIGN.Distance.to(1)), 'About 20 minutes on foot'); is('3 miles', SIGN.Distance.say(SIGN.Distance.to(3)), 'About 60 minutes on foot'); is('68 °F', SIGN.Warmth.to(68), 20, 1e-9); is('9.75 ft', inches(9.75), '9′ 9″'); for (const [k, s] of Object.entries(SIGN)) is(`${k} there and back`, s.back(s.to(s.max)), s.max, 1e-9) })
about('market-numbers', id => {
  const { SPEAK } = inside(id, 'SPEAK'), say = (l, n) => SPEAK[l].say(n), right = { Italian: { 21: 'ventuno', 23: 'ventitré', 28: 'ventotto', 71: 'settantuno', 100: 'cento', 303: 'trecentotre' }, Spanish: { 16: 'dieciséis', 22: 'veintidós', 31: 'treinta y uno', 100: 'cien', 101: 'ciento uno', 555: 'quinientos cincuenta y cinco', 700: 'setecientos', 900: 'novecientos' },
    French: { 21: 'vingt et un', 70: 'soixante-dix', 71: 'soixante et onze', 77: 'soixante-dix-sept', 80: 'quatre-vingts', 81: 'quatre-vingt-un', 91: 'quatre-vingt-onze', 99: 'quatre-vingt-dix-neuf', 200: 'deux cents', 201: 'deux cent un' }, German: { 1: 'eins', 17: 'siebzehn', 21: 'einundzwanzig', 30: 'dreißig', 66: 'sechsundsechzig', 101: 'einhunderteins', 999: 'neunhundertneunundneunzig' } }
  for (const [l, o] of Object.entries(right)) for (const [n, w] of Object.entries(o)) is(`${l} ${n}`, say(l, +n), w)
})
about('metro-lines', id => { // the shortest way, once more, by trying every way without a loop
  const { route, LINES, AT } = inside(id, 'route', 'LINES', 'AT'), next = {}; LINES.forEach(([, , s], l) => s.slice(1).forEach((b, i) => { (next[s[i]] ??= []).push([b, l]); (next[b] ??= []).push([s[i], l]) }))
  const best = (a, b) => { let low = 999; const go = (at, line, cost, seen) => { if (cost >= low) return; if (at === b) { low = cost; return } for (const [n, l] of next[at]) if (!seen.includes(n)) go(n, l, cost + 2 + (line >= 0 && l !== line ? 4 : 0), [...seen, n]) }; go(a, -1, 0, [a]); return low }
  for (const a of Object.keys(AT)) for (const b of Object.keys(AT)) if (a < b && route(a, b).cost !== best(a, b)) is(`${a} to ${b}`, route(a, b).cost, best(a, b)); is('stations drawn', Object.keys(next).sort(), Object.keys(AT).sort())
})
about('point-of-sail', id => { const { speed, gap } = inside(id, 'speed', 'gap'); is('dead into the wind', speed(0, 12), 0); is('never faster than the hull', speed(110, 34) <= 7.4, true); is('across north', gap(350, 20), 30); says('port tack with the wind from 340 and heading 34', page(id), 'on port tack') })
about('settle-up', id => { const p = page(id, { records: { people: ['a', 'b', 'c'].map(i => ({ id: i, name: i.toUpperCase() })), bills: [{ what: 'x', sum: 90, by: 'a', not: [], day: '2026-12-01' }, { what: 'y', sum: 30, by: 'b', not: ['c'], day: '2026-12-01' }] } }); says('A gets 45, B 15 and C 30 owe', p, '2 payments settle it'); is('the sums', p.words().filter(w => w === '30' || w === '15').length >= 2, true) })
about('signal-flags', id => { const { FLAG, SAYS } = inside(id, 'FLAG', 'SAYS'); is('26 flags and meanings', [Object.keys(FLAG).length, SAYS.length], [26, 26]); is('some known ones', ['A', 'C', 'N', 'O', 'P', 'U', 'V', 'W'].map(c => SAYS[c.charCodeAt(0) - 65]), ['Diver down, keep clear', 'Yes', 'No', 'Man overboard', 'All aboard, we sail', 'You are running into danger', 'I need help', 'I need a doctor']) })
about('socket-check', id => { const { LAND, fits } = inside(id, 'LAND', 'fits'), ok = (p, c) => fits(p, LAND[c]).length > 0; is('the two-pin plug', ['Switzerland', 'Italy', 'Denmark', 'South Africa', 'United Kingdom', 'Japan', 'Australia'].map(c => ok('C', c)), [true, true, true, true, false, false, false]); is('the German earthed plug', ['France', 'Switzerland', 'Italy', 'Poland'].map(c => ok('F', c)), [true, false, true, true]) })
about('sun-clocks', id => {
  const { there } = inside(id, 'there'), zones = { 'Europe/Lisbon': [0, 'eu'], 'America/New_York': [-300, 'us'], 'Australia/Sydney': [600, 'au'], 'Asia/Kolkata': [330, ''], 'Europe/Berlin': [60, 'eu'] }
  for (const [z, [off, rule]] of Object.entries(zones)) { let bad = null; for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2029, 0, 1); t += 36e5 * 7) { const d = there({ off, rule }, t), q = new Date(t).toLocaleString('sv', { timeZone: z }).slice(0, 16); if (d.toISOString().slice(0, 16).replace('T', ' ') !== q) { bad = `${d.toISOString().slice(0, 16)}, not ${q}`; break } } is(`${z}, three years`, bad, null) }
})
about('tide-window', id => { // low 03:38 of 1.1 m, high 09:46 of 5.4 m: half way there is half the water; the rule of twelfths for the rest
  const at = t => page(id, { state: { draft: 1.8 }, now: new Date(`2026-12-23T${t}`).getTime() }); says('half way between the tides', at('06:42'), /1\.[01] m \| under the keel/); says('at the top of the tide', at('09:46'), '3.2 m | under the keel'); says('at the bottom', at('03:38'), '1.1 m short')
  // 2.7 m are needed; the angle is counted from the nearest turn
  const wait = 218 + 368 * Math.acos(-(2.7 - 3.25) / 2.15) / Math.PI, shut = 586 + 375 * Math.acos((2.7 - 3.15) / 2.25) / Math.PI, min = s => +s.slice(0, 2) * 60 + +s.slice(3); is('water enough from', min(at('04:30').says().match(/Wait for (\d\d:\d\d)/)[1]), wait, 2); is('and until', min(at('09:46').says().match(/Go, until (\d\d:\d\d)/)[1]), shut, 2)
})
about('pace-beads', id => { const p = page(id, { state: { metres: 4900 } }); p.press('Pull a bead'); says('fifty beads', p, '5.0') })
about('odometer-log', id => says('last leg', page(id), '6.1'))
about('exchange-rule', id => is('a price there and back', (() => { const p = page(id, { state: { at: Math.log10(14500 / 163.2) } }); return p.has('14,500') && p.has('88.8') })(), true))
about('country-tiles', id => { const { MAP } = inside(id, 'MAP'); is('no tile lies on another', new Set(MAP.map(m => `${m.x},${m.y}`)).size, MAP.length); is('codes are different', new Set(MAP.map(m => m.code)).size, MAP.length) })
about('tight-connection', id => says('100 minutes less 61 and 20', page(id), '19 min'))
about('passport-drawer', id => { const p = page(id, { now: new Date('2030-05-05T12:00').getTime() }); is('nothing in the samples has run out, whenever it is', p.has('Ran out'), false) })
about('island-hopper', id => { const { BOATS, ISLES } = inside(id, 'BOATS', 'ISLES'); is('ferries sail between islands on the map', BOATS.every(([a, b]) => ISLES[a] && ISLES[b]), true) })
about('season-wheel', id => { const { samples } = inside(id, 'samples'); is('twelve months each', samples['./places'].map(p => p.year.length), Array(6).fill(12)) })
