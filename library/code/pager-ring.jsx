export const page = { title: 'Pager ring', icon: 'bell', about: 'Who is on call, twelve weeks around', style: {
  dark: false, colors: { bg: '#f1ece9', surface: '#ffffff', raised: '#e4dcd7', line: '#cbbfb8', text: '#241c1a', muted: '#74655f', accent: '#241c1a', onAccent: '#ffffff', bad: '#b5281c' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19, xl: 26, title: 36, hero: 60 }, radius: { control: 8, card: 12 }, chart: ['#1d6a72', '#d1552c', '#d9a21b', '#6d3b6b', '#4d7a3a', '#38507e'] } }
const W = k => today(k * 7 - (new Date(today()).getUTCDay() + 6) % 7)
export const samples = { './people': [{ name: 'Leyla', away: '' }, { name: 'Marcus', away: `${today(1)} to ${today(11)}` }, { name: 'Ayo', away: '' }, { name: 'Sanne', away: `${W(7)} to ${today(55)}` }], './calls': [{ week: W(-1), who: 's1', night: true, what: 'Disk full on the search host' }, { week: W(0), who: 's3', night: false, what: 'Mail queue three times its length' }] }
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DAY = 864e5, iso = t => new Date(t).toISOString().slice(0, 10), at0 = d => new Date(d).getTime(), show = t => { const d = new Date(t); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}` }
const monday = t => t - ((new Date(t).getUTCDay() + 6) % 7) * DAY
const away = (p, t) => { const m = (p.away ?? '').match(/(\d{4}-\d\d-\d\d)(?:\s*(?:to|-|–)\s*(\d{4}-\d\d-\d\d))?/); return !!m && at0(m[1]) < t + 7 * DAY && at0(m[2] ?? m[1]) >= t }

export default function PagerRing() {
  const n = screen.narrow, { chart } = useStyle(), people = useRecords('./people'), calls = useRecords('./calls')
  const [begin, setBegin] = useSaved('begin', iso(at0('2026-12-21') + Math.floor((at0(W(0)) - at0('2026-12-21')) / (84 * DAY)) * 84 * DAY))
  const [moves, setMoves] = useSaved('moves', {})
  const [pick, setPick] = useState(0)
  const [swap, setSwap] = useState(false)
  const [name, setName] = useState('')
  const [what, setWhat] = useState('')
  const start = monday(at0(begin)), today0 = at0(today()), ink = id => chart[Math.max(0, people.findIndex(p => p.id === id)) % 6]
  // Each week goes to the person who has waited longest and is there. A week changed by hand stays as it is.
  const weeks = [], last = Object.fromEntries(people.map((p, i) => [p.id, i - 100])), load = {}
  for (let i = 0; i < 12; i++) { const t = start + i * 7 * DAY, key = iso(t), hand = moves[key] && people.get(moves[key]), can = people.filter(p => !away(p, t)), who = hand || (can.length ? can : [...people]).sort((a, b) => last[a.id] - last[b.id])[0]; if (who) { last[who.id] = i; load[who.id] = (load[who.id] ?? 0) + 1 } weeks.push({ t, key, who, hand: !!hand, clash: !!who && away(who, t) }) }
  const now1 = weeks.findIndex(w => today0 >= w.t && today0 < w.t + 7 * DAY), w = weeks[pick], S = n ? 350 : 560, R = S * 0.325, next = weeks[(pick + 1) % 12], mine = calls.filter(c => c.week === w.key), most = Math.max(1, ...Object.values(load)), least = Math.min(...people.map(p => load[p.id] ?? 0))
  const press = e => { const a = (Math.atan2(e.y - S / 2, e.x - S / 2) * 180 / Math.PI + 450) % 360, i = Math.floor(a / 30) % 12; if (Math.hypot(e.x - S / 2, e.y - S / 2) < R * 0.62) return; if (swap && i !== pick && w.who && weeks[i].who) { setMoves({ ...moves, [w.key]: weeks[i].who.id, [weeks[i].key]: w.who.id }); setSwap(false) } setPick(i) }
  const pt = (a, r) => [S / 2 + r * Math.cos((a - 90) * Math.PI / 180), S / 2 + r * Math.sin((a - 90) * Math.PI / 180)], log = () => { if (what.trim() && w.who) calls.add({ week: w.key, who: w.who.id, night: false, what: what.trim() }); setWhat('') }
  return (
    <Row w="fill" minH={screen.height} pad={n ? [16, 14] : [44, 30]} gap={n ? 18 : 60} align="center" wrap={n}>
      <Stack w={S} h={S} align="center" justify="center">
        <Draw w={S} h={S} x={0} y={0} label="Ring of weeks: press one" cursor="pointer" onPress={press}>
          {weeks.map((q, i) => { const on = i === pick, a = i * 30, [x, y] = pt(a + 15, S * 0.46), [u, v] = pt(a + 15, R); return (<Fragment key={q.key}>
            <Arc cx={S / 2} cy={S / 2} r={R} from={a - 89} to={a - 61} stroke={q.who ? ink(q.who.id) : 'raised'} strokeW={on ? (n ? 60 : 92) : n ? 48 : 72} cap="butt" motion="smooth" />
            <Label x={u} y={v} anchor="center" base="middle" size={n ? 13 : 17} weight={700} color={q.who && ink(q.who.id) === chart[2] ? 'text' : '#ffffff'}>{(q.who?.name ?? '').slice(0, n ? 6 : 9)}</Label><Label x={x} y={y + (n ? 0 : 4)} anchor="center" base="middle" size={n ? 11 : 14} weight={i === now1 ? 700 : 400} color={i === now1 ? 'text' : 'muted'}>{show(q.t)}</Label>
            {(q.clash || q.hand) && <Circle cx={pt(a + 15, R * 0.8)[0]} cy={pt(a + 15, R * 0.8)[1]} r={n ? 3.5 : 5} fill={q.clash ? 'bad' : '#ffffff'} stroke="#ffffff" strokeW={2} />}</Fragment>) })}
          {now1 >= 0 && (() => { const a = (now1 + (today0 - weeks[now1].t) / (7 * DAY)) * 30, [x, y] = pt(a, R * 0.52), [u, v] = pt(a, R * 0.76); return <Line x1={x} y1={y} x2={u} y2={v} stroke="text" strokeW={4} cap="round" /> })()}
        </Draw>
        <Col align="center" gap={0}><Text size={n ? 'sm' : 'md'} color="muted">{pick === now1 ? 'on call now' : 'on call'}</Text><Text size={n ? 24 : 40} weight={700} leading={1.1}>{w.who?.name ?? 'nobody'}</Text></Col>
      </Stack>
      <Col w={n ? '100%' : undefined} grow={!n} gap={n ? 18 : 24}>
        <Col gap={8}><Text size="xl" weight={600}>{show(w.t)} to {show(w.t + 6 * DAY)}</Text><Text color={w.clash ? 'bad' : 'muted'}>{w.clash ? `${w.who.name} is away that week. Swap it or choose someone else.` : swap ? 'Press the week to swap with.' : `Hands over to ${next.who?.name ?? 'nobody'} on ${show(w.t + 7 * DAY)}${w.hand ? '. Changed by hand' : ''}.`}</Text>
          <Row gap={8} wrap><Button kind={swap ? 'primary' : 'plain'} icon="repeat" onPress={() => setSwap(!swap)}>Swap this week</Button>{people.filter(p => p.id !== w.who?.id).slice(0, 4).map(p => <Button key={p.id} kind="outline" onPress={() => setMoves({ ...moves, [w.key]: p.id })}>{p.name}</Button>)}{w.hand && <Button kind="quiet" icon="undo" onPress={() => { const { [w.key]: _, ...rest } = moves; setMoves(rest) }}>By turn</Button>}</Row></Col>
        <Col w="fill" gap={0} border="line" borders="t">{mine.map(c => <Row key={c.id} w="fill" minH={42} gap={10} border="line" borders="b"><Icon name={c.night ? 'moon' : 'sun'} size={16} color={c.night ? 'text' : 'muted'} label={c.night ? 'At night' : 'By day'} onPress={() => calls.put(c.id, { night: !c.night })} /><Text grow lines={1}>{c.what}</Text><Icon name="close" size={14} color="muted" label="Remove this call" onPress={() => calls.remove(c.id)} /></Row>)}<Entry w="fill" h={42} label="A call" placeholder="What woke them this week?" value={what} onChange={setWhat} onEnter={log} pad={0} /></Col>
        <Col w="fill" gap={6}>
          <Row w="fill"><Text grow weight={600}>People</Text><Text size="sm" color="muted">{most - least > 1 ? `Uneven: ${most} weeks against ${least}` : 'Weeks are shared evenly'}</Text></Row>
          {people.map(p => { const nights = calls.filter(c => c.who === p.id && c.night).length; return <Row key={p.id} w="fill" gap={10} minH={40}><Col w={16} h={16} radius={8} bg={ink(p.id)} /><Text w={n ? 66 : 84} lines={1} weight={600}>{p.name}</Text><Entry grow size="sm" label={`${p.name} away`} placeholder="Dates away" value={p.away} onChange={v => people.put(p.id, { away: v })} bg="surface" radius={6} pad={[10, 7]} /><Text w={n ? 54 : 110} size="sm" color="muted" align="end">{load[p.id] ?? 0} wk{n ? '' : `, ${nights} ${nights === 1 ? 'night' : 'nights'}`}</Text><Icon name="close" size={14} color="muted" label={`Remove ${p.name}`} onPress={() => people.remove(p.id)} /></Row> })}
          <Row w="fill" gap={10}><Input placeholder="Add someone" value={name} onChange={setName} onEnter={() => { if (name.trim()) people.add({ name: name.trim(), away: '' }); setName('') }} /><Button kind="outline" onPress={() => setBegin(iso(start + 28 * DAY))}>On 4 weeks</Button><Button kind="quiet" onPress={() => { setBegin(iso(monday(today0))); setPick(0) }}>Today</Button></Row></Col>
      </Col>
    </Row>
  )
}
