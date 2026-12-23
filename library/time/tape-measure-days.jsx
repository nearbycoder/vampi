export const page = { title: 'Tape measure', icon: 'ruler', about: 'Pull a tape between two dates and read the days', style: {
  dark: false, colors: { bg: '#d9d4ca', surface: '#efebe2', raised: '#c9c3b6', line: '#a9a294', text: '#1c1b19', muted: '#625d52', accent: '#c4201d', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 13, md: 16, lg: 20, xl: 30 }, radius: { control: 6, card: 6 } } }
export const samples = { './cuts': [{ name: 'Till the lease ends', a: today(-12), b: today(98) }, { name: 'Summer holidays', a: '2027-07-22', b: '2027-09-01' }, { name: 'Notice, four weeks', a: today(), b: today(28) }] }

const DAY = 864e5, MONTHS = 'January February March April May June July August September October November December'.split(' '), WD = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '), iso = t => new Date(t).toISOString().slice(0, 10), add = (d, k) => iso(Date.parse(d) + k * DAY), between = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY), nice = d => `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`, dow = d => new Date(Date.parse(d)).getUTCDay()
const read = t => { const m = t.trim().match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*(?:\s+(\d{4}))?$/), k = m && MONTHS.findIndex(x => x.slice(0, 3).toLowerCase() === m[2].toLowerCase()); if (!m || k < 0) return null; const d = new Date(Date.UTC(+(m[3] ?? today().slice(0, 4)), k, +m[1])); return d.getUTCDate() === +m[1] ? iso(d.getTime()) : null }
// Whole months by the calendar, then what is left in days.
const months = (a, b) => { const p = a.split('-').map(Number), q = b.split('-').map(Number); let m = (q[0] - p[0]) * 12 + q[1] - p[1]; const at = k => { const last = new Date(Date.UTC(p[0], p[1] + k, 0)).getUTCDate(); return iso(Date.UTC(p[0], p[1] - 1 + k, Math.min(p[2], last))) }; if (at(m) > b) m--; return [m, between(at(m), b)] }

export default function TapeMeasure() {
  const n = screen.narrow, cuts = useRecords('./cuts'), t = today()
  const [a, setA] = useSaved('from', t)
  const [b, setB] = useSaved('to', today(44))
  const [name, setName] = useState('')
  const [typed, setTyped] = useState(['', ''])
  const grab = useRef(null)
  const W = screen.width, H = n ? 236 : 330, all = between(a, b), x0 = n ? 26 : 96, reach = W - x0 - (n ? 58 : 150), u = Math.min(n ? 26 : 34, Math.max(0.4, reach / Math.max(6, all))), px = k => x0 + k * u
  let work = 0, off = 0; if (all <= 4000) for (let k = 0; k < all; k++) { const w = dow(add(a, k)); w === 0 || w === 6 ? off++ : work++ } else { work = Math.round(all * 5 / 7); off = all - work }
  const drag = e => {
    if (e.phase === 'start') grab.current = { b, u, x: e.x - e.dx }
    const g = grab.current; if (!g) return
    setB(add(g.b, Math.max(between(g.b, a), Math.min(3650 - between(a, g.b), Math.round(e.dx / Math.max(1.2, g.u))))))
    if (e.phase === 'end') grab.current = null
  }
  // Ticks thin out as the tape grows: days, then weeks, then months.
  const ty = n ? 62 : 84, th = n ? 112 : 150, end = px(all), days = u > 3.2 ? Array.from({ length: all + 1 }, (_, k) => k) : [], weeks = u > 0.9 ? Array.from({ length: Math.floor(all / 7) + 1 }, (_, k) => k * 7) : [], firsts = [], every = [1, 2, 5, 7, 14, 28, 56, 91, 182, 364].find(k => k * u > (n ? 34 : 46)) ?? 364
  for (let d = add(a.slice(0, 8) + '01', 32).slice(0, 8) + '01'; d <= b; d = add(d, 32).slice(0, 8) + '01') firsts.push([between(a, d), d])
  const gap = Math.ceil((n ? 44 : 58) / (30.4 * u)), hook = n ? 14 : 22
  const tape = <>
    <Rect x={x0 - 4} y={ty + 8} w={end - x0 + 30} h={th} fill="#00000026" /><Rect x={x0} y={ty} w={Math.max(2, end - x0)} h={th} fill={{ from: '#ffdb2e', via: '#ffd200', to: '#e9b900', angle: 180 }} />
    <Path d={days.map(k => dow(add(a, k)) % 6 === 0 && k < all ? `M${px(k)} ${ty}h${u}v${th}h${-u}Z` : '').join('') || 'M0 0'} fill="#d99e00" opacity={0.42} />
    <Path d={days.map(k => `M${px(k)} ${ty}v${k % 7 === 0 ? 0 : 20}`).join('') + weeks.map(k => `M${px(k)} ${ty}v${n ? 34 : 44}`).join('') + firsts.map(([k]) => `M${px(k)} ${ty + th}v${n ? -30 : -40}`).join('') || 'M0 0'} stroke="text" strokeW={1.6} />
    {Array.from({ length: Math.floor(all / every) }, (_, i) => (i + 1) * every).filter(k => px(k) < end - 6).map(k => <Label key={k} x={px(k) - 5} y={ty + (n ? 50 : 66)} anchor="end" size={n ? 17 : 23} weight={700} color={k % 7 === 0 ? 'accent' : 'text'}>{k}</Label>)}
    {firsts.map(([k, d], i) => i % gap === 0 && px(k) + (n ? 36 : 46) < end && <Label key={d} x={px(k) + 6} y={ty + th - 9} size={n ? 14 : 16} weight={600}>{MONTHS[+d.slice(5, 7) - 1].slice(0, 3)}</Label>)}
    <Rect x={x0 - hook * 0.4} y={ty - 6} w={hook * 0.4} h={th + 26} fill="#8f9498" /><Rect x={x0 - hook * 0.4} y={ty - 6} w={hook * 1.6} h={n ? 14 : 18} r={2} fill="#b9bdc0" />
    <Rect x={end} y={ty - 26} w={n ? 52 : 136} h={th + 48} r={n ? 12 : 22} fill="accent" /><Rect x={end + (n ? 7 : 14)} y={ty - 14} w={n ? 38 : 108} h={th + 24} r={n ? 8 : 14} fill="#a01412" />{[0, 1, 2].map(i => <Line key={i} x1={end + (n ? 17 : 52) + i * (n ? 9 : 16)} x2={end + (n ? 17 : 52) + i * (n ? 9 : 16)} y1={ty + th * 0.32} y2={ty + th * 0.68} stroke="#ffffff" strokeW={3} cap="round" opacity={0.8} />)}
    <Rect x={end - 2} y={ty - 8} w={8} h={th + 14} fill="#2a2a2a" /></>
  const [m, rest] = months(a, b), set = (i, v) => { const d = read(v); setTyped(typed.map((x, k) => k === i ? v : x)); if (d) i ? setB(d < a ? a : d) : (setA(d), b < d && setB(d)) }
  const plate = (i, d) => <Col grow gap={6} minW={n ? 160 : undefined}><Text size={n ? 20 : 26} weight={700} leading={1.2}>{nice(d)}</Text><Text color="muted">{WD[dow(d)]}</Text><Input h={42} label={i ? 'To' : 'From'} placeholder={i ? 'To 1 Sep' : 'From 22 Jul'} value={typed[i]} onChange={v => set(i, v)} /></Col>
  const keep = () => { if (name.trim()) { cuts.add({ name: name.trim(), a, b }); setName('') } }
  const Side = n ? Col : Row
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" pad={n ? [18, 20] : [52, 38]} gap={n ? 12 : 40} align="end" wrap={n}><Text size={n ? 74 : 130} weight={700} leading={0.95} track={-3}>{all}</Text><Col grow gap={0} pad={[0, 0, n ? 4 : 14, 0]}><Text size={n ? 22 : 32} weight={700} leading={1.2}>{all === 1 ? 'day' : 'days'}</Text><Text color="muted">{m > 0 ? `${m} ${m === 1 ? 'month' : 'months'} and ${rest} ${rest === 1 ? 'day' : 'days'}` : `${Math.floor(all / 7)} weeks and ${all % 7} days`}</Text></Col>{!n && [[work, 'working days'], [off, 'at weekends'], [(all / 7).toFixed(1), 'weeks']].map(([v, w]) => <Col key={w} gap={0} pad={[0, 0, 14, 0]} align="end"><Text size={32} weight={700} leading={1.2}>{v}</Text><Text color="muted">{w}</Text></Col>)}</Row>
      <Draw w={W} h={H} label="Tape: drag the red case" cursor="ew-resize" onDrag={drag}>{tape}</Draw>
      {n && <Text align="center" w="fill" color="muted">{work} working days, {off} at weekends</Text>}
      <Side w="fill" pad={n ? [18, 16] : [52, 10]} gap={n ? 22 : 64} align="start">
        <Row grow={!n} w={n ? '100%' : undefined} gap={n ? 14 : 28} align="start">{plate(0, a)}{plate(1, b)}</Row>
        <Col w={n ? '100%' : 430} gap={0}>{cuts.map(c => <Row key={c.id} w="fill" minH={42} gap={12} border="line" borders="b"><Row grow gap={12} onPress={() => { setA(c.a); setB(c.b) }} label={`Measure ${c.name}`}><Text w={52} weight={700} color="accent">{between(c.a, c.b)}</Text><Text grow>{c.name}</Text></Row><Icon name="close" size={15} color="muted" label={`Remove ${c.name}`} onPress={() => cuts.remove(c.id)} /></Row>)}
          <Row w="fill" gap={8} pad={[12, 0, 0, 0]}><Input grow label="Keep this length" placeholder="Keep this length as…" value={name} onChange={setName} onEnter={keep} end={<Icon name="plus" size={18} label="Keep" color={name.trim() ? 'accent' : 'muted'} onPress={keep} />} /></Row></Col>
      </Side>
    </Col>
  )
}
