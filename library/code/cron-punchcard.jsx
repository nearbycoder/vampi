export const page = { title: 'Cron punchcard', icon: 'clock', about: 'What a cron line means, punched into a card', style: {
  colors: { bg: '#b9a77c', surface: '#f0e2ba', raised: '#e3d2a2', line: '#c5b27f', text: '#2b2415', muted: '#6e5f3c', accent: '#9c2f1d', onAccent: '#fff3d6' },
  fonts: { body: 'type', title: 'type' }, sizes: { xs: 12, sm: 14, md: 15, lg: 18 }, radius: { control: 2, card: 4 } } }
export const samples = { './lines': [
  { name: 'Backup', c: '30 2 * * *' }, { name: 'Reminders', c: '0 9,13,17 * * 1-5' }, { name: 'Readings', c: '*/15 * * * *' } ] }
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'], DAY = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
const cap = s => s[0] + s.slice(1).toLowerCase()
const F = [['minute', 0, 59], ['hour', 0, 23], ['day', 1, 31], ['month', 1, 12], ['weekday', 0, 6]], AS = { '@hourly': '0 * * * *', '@daily': '0 0 * * *', '@weekly': '0 0 * * 0', '@monthly': '0 0 1 * *' }
const two = v => String(v).padStart(2, '0'), list = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`
// One field as the numbers it stands for. Throws what is wrong.
function field(s, i) {
  const [name, lo, hi] = F[i], got = new Set(), num = t => { const k = i === 3 ? MON.indexOf(t.toUpperCase()) + 1 : i === 4 ? DAY.indexOf(t.toUpperCase()) + 1 : 0, v = k ? (i === 4 ? k - 1 : k) : /^\d+$/.test(t) ? +t : NaN; if (isNaN(v) || v < lo || v > (i === 4 ? 7 : hi)) throw Error(`“${t}” is not a ${name}.`); return v }
  for (const part of s.split(',')) { const [range, by] = part.split('/'), st = by === undefined ? 1 : +by; if (!Number.isInteger(st) || st < 1) throw Error(`The step in “${part}” must be a whole number.`)
    const [a, b] = range === '*' ? [lo, hi] : range.includes('-') ? range.split('-').map(num) : [num(range), by === undefined ? num(range) : hi]; if (b < a) throw Error(`“${range}” runs backwards.`); for (let v = a; v <= b; v += st) got.add(i === 4 ? v % 7 : v) }
  return [...got].sort((a, b) => a - b)
}
function parse(line) {
  const p = (AS[line.trim()] ?? line).trim().split(/\s+/)
  try { if (p.length !== 5) throw Error(`A cron line has five fields. This one has ${line.trim() ? p.length : 0}.`); return { p, sets: p.map(field) } } catch (e) { return { bad: e.message } }
}
function pack(l, i) {
  const [, lo, hi] = F[i], all = hi - lo + 1; if (l.length === all) return '*'
  const st = l[1] - l[0]; if (l.length > 2 && l[0] === lo && st > 1 && l.length === Math.ceil(all / st) && l.every((v, k) => v === lo + k * st)) return `*/${st}`
  const out = []; for (let k = 0; k < l.length;) { let e = k; while (l[e + 1] === l[e] + 1) e++; out.push(e - k > 1 ? `${l[k]}-${l[e]}` : e > k ? `${l[k]},${l[e]}` : l[k]); k = e + 1 } return out.join(',')
}
function say({ p, sets: [m, h, d, mo, w] }) {
  const every = p[0].match(/^\*\/(\d+)$/), hours = p[1] === '*' ? '' : p[1].match(/^\d+-\d+$/) ? ` from ${two(h[0])}:00 to ${two(h.at(-1))}:59` : ` in hours ${list(h.map(two))}`
  const t = m.length * h.length < 7 && p[1] !== '*' ? `At ${list(h.flatMap(x => m.map(y => `${two(x)}:${two(y)}`)))}` : p[0] === '*' ? `Every minute${hours}` : every ? `Every ${every[1]} minutes${hours}` : `At minute ${list(m)} of each hour${p[1] === '*' ? '' : hours}`
  const wk = w.join() === '1,2,3,4,5' ? 'on weekdays' : w.join() === '0,6' ? 'at weekends' : `on ${list(w.map(x => cap(DAY[x])))}`, dm = `on day ${list(d)} of the month`
  return `${t}, ${p[2] === '*' && p[4] === '*' ? 'every day' : p[2] === '*' ? wk : p[4] === '*' ? dm : `${dm} ${p[2][0] !== '*' && p[4][0] !== '*' ? 'or' : 'and'} ${wk}`}${p[3] === '*' ? '' : ` in ${list(mo.map(x => cap(MON[x - 1])))}`}.`
}
function next({ p, sets: [m, h, d, mo, w] }, from, many) {
  const out = [], s = new Date(from)
  for (let k = 0; k < 1500 && out.length < many; k++) { const x = new Date(s.getFullYear(), s.getMonth(), s.getDate() + k), a = d.includes(x.getDate()), b = w.includes(x.getDay())
    if (!mo.includes(x.getMonth() + 1) || !(p[2][0] !== '*' && p[4][0] !== '*' ? a || b : a && b)) continue
    for (const hh of h) for (const mm of m) { const t = new Date(x.getFullYear(), x.getMonth(), x.getDate(), hh, mm); if (t.getTime() > from && out.length < many) out.push(t) } }
  return out
}

export default function CronPunchcard() {
  const n = screen.narrow, lines = useRecords('./lines'), t = useNow(30000)
  const [line, setLine] = useSaved('line', '0 9,13,17 * * 1-5')
  const [name, setName] = useState('')
  const c = parse(line), runs = c.bad ? [] : next(c, t, 6), left = n ? 24 : 44, top = n ? 26 : 34, rowH = n ? 13 : 15
  const flip = (i, v) => { if (c.bad) return; const l = c.sets[i].includes(v) ? c.sets[i].filter(x => x !== v) : [...c.sets[i], v].sort((a, b) => a - b); if (l.length) setLine(c.p.map((s, k) => k === i ? pack(l, k) : s).join(' ')) }
  const with1 = (i, v) => c.sets[i].includes(v) ? c.p[i] : pack([...c.sets[i], v].sort((a, b) => a - b), i)
  const press = e => { const v = Math.floor((e.x - left) / ((e.w - left - 6) / 60)), h = Math.floor((e.y - top) / rowH), row = h >= 0 && h < 24; if (e.x < left) row && flip(1, h); else if (v > 59 || c.bad) return; else if (e.y < top) flip(0, v); else if (row) setLine([with1(0, v), with1(1, h), ...c.p.slice(2)].join(' ')) }
  const Chips = ({ i, names, from }) => <Row w="fill" gap={n ? 4 : 6} wrap>{names.map((k, v) => { const all = c.p?.[i] === '*', on = c.sets?.[i].includes(v + from); return <Row key={k} h={n ? 40 : 30} w={i === 2 ? (n ? 40 : 30) : 46} justify="center" bg={all ? 'raised' : on ? 'text' : undefined} border="line" label={String(k)} onPress={() => flip(i, v + from)}><Text size="xs" color={on && !all ? 'surface' : 'text'}>{k}</Text></Row> })}</Row>
  return (
    <Col w="fill" minH={screen.height} pad={n ? 10 : [48, 36]} gap={n ? 14 : 20} justify="center">
      <Col w="fill" bg="surface" radius={[n ? 26 : 46, 4, 4, 4]} pad={n ? [12, 18] : [36, 24]} gap={n ? 14 : 16}>
        <Row w="fill" gap={20} wrap={n} align="end">
          <Entry w={n ? '100%' : 560} label="Cron line" size={n ? 30 : 44} weight={700} value={line} onChange={setLine} placeholder="* * * * *" pad={[n ? 12 : 0, 0]} />
          <Text grow minW={n ? 300 : 0} size={n ? 'md' : 'lg'} leading={1.35} color={c.bad ? 'accent' : 'text'}>{c.bad ?? say(c)}</Text>
        </Row>
        <Draw w="fill" h={top + 24 * rowH + 6} label="Card" onPress={press} cursor="pointer">{({ w }) => {
          const u = (w - left - 6) / 60, hole = (l, big) => l.map(([x, y]) => `M${(left + x * u + u * 0.2).toFixed(1)} ${top + y * rowH + 2}h${(u * 0.6).toFixed(1)}v${rowH - (big ? 4 : 5)}h${(-u * 0.6).toFixed(1)}Z`).join('')
          return (<>
            <Path d={hole(Array.from({ length: 1440 }, (_, i) => [i % 60, Math.floor(i / 60)]))} fill="raised" />
            {!c.bad && c.p[1] !== '*' && c.sets[1].map(h => <Rect key={'r' + h} x={left} y={top + h * rowH} w={w - left} h={rowH - 1} fill="accent/15" />)}
            {!c.bad && <Path d={hole(c.sets[1].flatMap(h => c.sets[0].map(m => [m, h])), true)} fill="#3a2f18" />}
            {Array.from({ length: n ? 6 : 12 }, (_, i) => i * (n ? 10 : 5)).map(m => <Label key={m} x={left + (m + 0.5) * u} y={top - 12} anchor="center" size={n ? 11 : 13} color={c.sets?.[0].includes(m) ? 'accent' : 'muted'}>{two(m)}</Label>)}
            {Array.from({ length: 24 }, (_, h) => <Label key={h} x={left - 8} y={top + (h + 0.5) * rowH} anchor="end" base="middle" size={n ? 11 : 13} weight={c.sets?.[1].includes(h) ? 700 : 400} color={c.sets?.[1].includes(h) ? 'accent' : 'muted'}>{two(h)}</Label>)}
          </>) }}</Draw>
        <Row w="fill" gap={n ? 12 : 28} align="start" wrap={n}><Col w={n ? '100%' : 360} gap={10}><Chips i={4} names={DAY} from={0} /><Chips i={3} names={MON} from={1} /></Col><Col w={n ? '100%' : undefined} grow={!n}><Chips i={2} names={Array.from({ length: 31 }, (_, i) => i + 1)} from={1} /></Col></Row>
      </Col>
      <Row w="fill" gap={n ? 18 : 44} align="start" wrap={n} pad={[n ? 8 : 0, 0]}>
        <Grid w={n ? '100%' : undefined} grow={!n} cols={n ? 1 : 3} gap={[24, 6]}>{runs.map((d, i) => <Row key={i} w="fill" gap={8} minH={26}><Text weight={700} lines={1}>{two(d.getHours())}:{two(d.getMinutes())}</Text><Text grow size="sm" lines={1}>{DAY[d.getDay()]} {d.getDate()} {MON[d.getMonth()]}</Text></Row>)}{!runs.length && <Text>No run in four years.</Text>}</Grid>
        <Col w={n ? '100%' : 380} gap={0}>{lines.map(l => <Row key={l.id} w="fill" minH={n ? 42 : 28} gap={10} border="muted" borders="b"><Row grow gap={10} label={l.name} onPress={() => setLine(l.c)}><Text grow lines={1} size="sm">{l.name}</Text><Text size="sm" weight={700}>{l.c}</Text></Row><Icon name="close" size={14} label={`Remove ${l.name}`} onPress={() => lines.remove(l.id)} /></Row>)}
          <Entry w="fill" h={36} size="sm" label="Name" placeholder="Name it to keep" value={name} onChange={setName} onEnter={() => { if (name.trim() && !c.bad) { lines.add({ name: name.trim(), c: line.trim() }); setName('') } }} /></Col>
      </Row>
    </Col>
  )
}
