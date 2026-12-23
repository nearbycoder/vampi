// Numbers, dates and the order of words in the engine against Node's (ICU).
//   node packages/stage_lab/words.mjs
process.env.TZ = 'UTC'
const { load, Lab } = await import('./lab.mjs'); await load()
const N = ['en-US', 'en-GB', 'en', 'de-DE', 'de-CH', 'de-AT', 'fr-FR', 'es-ES', 'it-IT', 'pt-BR', 'pt-PT', 'nl-NL', 'sv-SE', 'nb-NO', 'da-DK', 'fi-FI', 'pl-PL', 'cs-CZ', 'ru-RU', 'uk-UA', 'tr-TR', 'ja-JP', 'hu-HU', 'ro-RO', 'el-GR'], D = ['en-US', 'en-GB', 'de-DE', 'fr-FR', 'es-ES', 'it-IT', 'pt-BR', 'nl-NL']
const n = 'numeric', two = '2-digit', fmt = { nums: [0, -0, 1, 1234.5, 12345.678, 0.5, -3, 1e6, 999.995, 0.0004, 1.005, 2.5, 1234567.891, -0.001, 99.95],
  numbers: [{}, { minimumFractionDigits: 2, maximumFractionDigits: 2 }, { maximumFractionDigits: 0 }, { minimumFractionDigits: 1 }, { maximumFractionDigits: 1 }, { style: 'currency', currency: 'EUR' }, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }, { style: 'percent' }, { style: 'percent', maximumFractionDigits: 1 }, { useGrouping: false }, { maximumSignificantDigits: 3 }, { minimumIntegerDigits: 2 }, { signDisplay: 'always' }],
  times: [Date.UTC(2026, 11, 3, 9, 5, 7), Date.UTC(2026, 6, 25, 15, 30), Date.UTC(2027, 2, 14, 0, 0, 59), Date.UTC(2024, 1, 29, 12)],
  dates: [{}, { weekday: 'short', day: n, month: 'short' }, { weekday: 'long', day: n, month: 'long' }, { weekday: 'long', day: n, month: 'long', year: n }, { weekday: 'short', day: n, month: 'short', year: n }, { day: n, month: 'short' }, { day: n, month: 'long' }, { day: n, month: 'long', year: n }, { month: 'long', year: n }, { month: 'short', year: n }, { day: two, month: two }, { day: two, month: two, year: n }, { month: 'long' }, { month: 'short' }, { weekday: 'long' }, { weekday: 'short' }, { weekday: 'narrow' }, { hour: two, minute: two }, { hour: n, minute: two }, { hour: n }, { day: n, month: 'short', hour: two, minute: two }, { dateStyle: 'short' }, { dateStyle: 'medium' }, { dateStyle: 'long' }, { dateStyle: 'full' }, { timeStyle: 'short' }, { dateStyle: 'long', timeStyle: 'short' }, { weekday: 'short', hour: n, minute: two }, { month: n, year: n }, { day: n }, { weekday: 'short', day: n }, { weekday: 'long', day: n, month: n }, { day: n, month: n }, { day: n, month: n, year: two }, { year: n }, { month: n }, { hour: n, minute: two, hour12: true }, { hour: two, minute: two, hour12: false }, { weekday: 'long', year: n, month: two, day: two }] }
const list = 'résumé resume Resume résume zebra Zebra äpfel Apfel apfel Äpfel ß ss straße strasse 10 9 1 _x -x x (x) x-y xy "a" œuf oeuf ñu nu nz Ångström angstrom ça ca cb Éa ea ez łódź lodz lz привет Привет яблоко ёж еж ελλάδα Αθήνα a1 a10 a2 A'.split(' ').concat(['a b', 'ab', 'a c', ''])
const src = `const F = ${JSON.stringify({ ...fmt, nums: 0 })}, NUMS = [${fmt.nums.map(x => Object.is(x, -0) ? '-0' : x)}], L = ${JSON.stringify(list)}, ND = ${JSON.stringify(N)}, DD = ${JSON.stringify(D)}
const out = () => { const o = {}
  for (const l of ND) for (const f of F.numbers) for (const x of NUMS) o['n ' + l + ' ' + JSON.stringify(f) + ' ' + x] = x.toLocaleString(l, f)
  for (const l of DD) for (const f of F.dates) for (const t of F.times) { o['d ' + l + ' ' + JSON.stringify(f) + ' ' + t] = new Date(t).toLocaleString(l, { ...f, timeZone: 'UTC' }); o['dd ' + l + ' ' + JSON.stringify(f) + ' ' + t] = f.dateStyle || f.timeStyle ? '' : new Date(t).toLocaleDateString(l, f); o['dt ' + l + ' ' + JSON.stringify(f) + ' ' + t] = f.dateStyle || f.timeStyle ? '' : new Date(t).toLocaleTimeString(l, f) }
  for (const a of L) { for (const b of L) { o['c ' + a + ' ' + b] = Math.sign(a.localeCompare(b)); o['cn ' + a + ' ' + b] = Math.sign(a.localeCompare(b, undefined, { numeric: true })); o['cb ' + a + ' ' + b] = Math.sign(a.localeCompare(b, 'en', { sensitivity: 'base' })) }
    for (const f of ['NFC', 'NFD']) o[f + a] = a.normalize('NFD').normalize(f) }
  for (const w of ['한국어 값', 'Tiếng Việt ở đâu ự ẳ', 'ﬁ x́̇ q̣̇', 'ÅÇé']) for (const f of ['NFC', 'NFD']) o[f + w] = w.normalize(f)
  return o }`
const want = new Function(src + '; return out()')(), l = new Lab()
l.do(0, 'styles/night', 'export const style = { colors: { bg: "#000000", text: "#ffffff", accent: "#ff0000" }, sizes: { md: 14 }, fonts: { body: "sans" }, radius: {}, shadow: {} }')
l.do(0, 'apps/words', `${src}\nexport default function Words() { return <Text>{JSON.stringify(out())}</Text> }`); l.do(1, JSON.stringify({ kits: {}, page: 'apps/words' })); l.do(3)
const got = JSON.parse(JSON.parse(l.do(7)).kids[0].text), bad = Object.keys(want).filter(k => want[k] !== got[k]), kinds = {}
for (const k of bad) (kinds[k.split(' ')[0]] ??= []).push(k)
for (const [k, all] of Object.entries(kinds)) { console.log(`${k}: ${all.length} wrong`); for (const x of all.filter((_, i) => i % Math.ceil(all.length / 40) === 0)) console.log(`   ${x}: ${JSON.stringify(want[x])} is ${JSON.stringify(got[x])}`) }
console.log(`${Object.keys(want).length} compared, ${bad.length} wrong`); process.exit(bad.length ? 1 : 0)
