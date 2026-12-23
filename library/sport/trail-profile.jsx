export const page = { title: 'Ridge race', icon: 'mountain', about: 'The climb, the food and the clock', style: {
  dark: false, colors: { bg: '#f4efe3', surface: '#fbf8f0', raised: '#e6dcc6', line: '#c5b696', text: '#2a2417', muted: '#75684b', accent: '#c4501b', onAccent: '#ffffff' },
  fonts: { body: 'serif', title: 'slab' }, sizes: { sm: 14, md: 16 }, radius: { control: 4, card: 4 } } }
// Kilometre, height
const LINE = [[0, 640], [3, 820], [6, 1180], [8.5, 1540], [11, 1490], [13, 1720], [16, 2110], [18, 2240], [21, 1880], [24, 1420], [26, 1260], [29, 1480], [32, 1830], [34, 1960], [37, 1610], [40, 1150], [43, 860], [46, 640]]
export const samples = { './stops': [{ km: 11, name: 'Alm hut', rest: 4 }, { km: 24, name: 'Lake', rest: 8 }, { km: 37, name: 'Chapel', rest: 3 }] }
const END = 46, at = km => { const i = Math.max(1, LINE.findIndex(p => p[0] >= km)), [a, h] = LINE[i - 1], [b, k] = LINE[i]; return h + (k - h) * (km - a) / (b - a) }
const TRACK = Array.from({ length: END * 2 + 1 }, (_, i) => ({ km: i / 2, h: at(i / 2) }))
const ups = (from, to) => TRACK.reduce((s, p, i) => (i && p.km > from && p.km <= to ? s + Math.max(0, p.h - TRACK[i - 1].h) : s), 0)
// Each kilometre costs more uphill, and a little less down until it gets steep.
const cost = i => { const g = (TRACK[i].h - TRACK[i - 1].h) / 500; return 0.5 * (g > 0 ? 1 + g * 6.4 : g > -0.12 ? 1 + g * 1.5 : 0.82 - (g + 0.12) * 1.8) }
const mins = (from, to, flat) => TRACK.reduce((s, p, i) => (i && p.km > from && p.km <= to ? s + cost(i) * flat : s), 0)
const clock = m => `${Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, '0')}`

export default function RidgeRace() {
  const stops = useRecords('./stops', { sort: 'km' })
  const [flat, setFlat] = useSaved('flat', 6.5)
  const [start, setStart] = useSaved('start', 360)
  const [sel, setSel] = useState('s2')
  const [held, setHeld] = useState(null)
  const small = screen.narrow, H = small ? 300 : 430, foot = 34, top = small ? 76 : 96, left = small ? 14 : 56, right = small ? 14 : 56
  const legs = [...stops.map(s => ({ ...s })), { id: 'end', km: END, name: 'Finish', rest: 0 }].reduce((l, s) => { const p = l.at(-1), m = mins(p.km, s.km, flat); return [...l, { ...s, from: p.km, run: m, in: p.out + m, out: p.out + m + s.rest, up: ups(p.km, s.km) }] }, [{ km: 0, out: 0 }]).slice(1)
  const total = legs.at(-1).in, cur = stops.get(sel), add = () => { const gaps = legs.map(l => ({ mid: (l.from + l.km) / 2, w: l.km - l.from })).sort((a, b) => b.w - a.w); setSel(stops.add({ km: Math.round(gaps[0].mid * 2) / 2, name: 'Water', rest: 2 })) }
  const drag = e => {
    const km = Math.round(Math.max(1, Math.min(END - 1, (e.x - left) / (e.w - left - right) * END)) * 2) / 2
    if (e.phase === 'start') { const s = [...stops].sort((a, b) => Math.abs(a.km - km) - Math.abs(b.km - km))[0]; const id = s && Math.abs(s.km - km) < 3 ? s.id : null; setHeld(id); if (id) setSel(id); return }
    if (held) stops.put(held, { km }); if (e.phase === 'end') setHeld(null)
  }
  return (
    <Col w="fill" minH={screen.height} justify="between" gap={small ? 18 : 10} pad={[0, small ? 18 : 36]}>
      <Row w="fill" pad={[left, 0]} align="end" gap={24} wrap={small}>
        <Col grow={!small} gap={0}><Text font="title" size={small ? 78 : 132} weight={700} leading={1.1} track={-3}>{clock(total)}</Text><Text color="muted" size={small ? 'md' : 'lg'}>{`${END} km and ${Math.round(ups(0, END))} m up, home at ${clock((start + total) % 1440)}`}</Text></Col>
        <Col w={small ? '100%' : 300} gap={8}>
          <Row w="fill"><Text grow>On the flat</Text><Text weight={700}>{`${clock(flat * 60)} a km`}</Text></Row><Slider value={flat} min={4} max={10} step={0.1} onChange={setFlat} label="Pace on the flat" />
          <Row w="fill"><Text grow>Start at</Text><Button size="sm" icon="minus" label="Start earlier" onPress={() => setStart((start + 1425) % 1440)} /><Text w={56} align="center" weight={700}>{clock(start)}</Text><Button size="sm" icon="plus" label="Start later" onPress={() => setStart((start + 15) % 1440)} /></Row>
        </Col>
      </Row>
      <Draw w="fill" h={H} onDrag={drag} onPress={e => { const km = (e.x - left) / (e.w - left - right) * END, s = stops.find(o => Math.abs(o.km - km) < 2.5); if (s) setSel(s.id) }} label="Course profile. Drag a stop along it" cursor="ew-resize">{({ w }) => {
        const X = km => left + km / END * (w - left - right), Y = h => H - foot - (h - 400) / 1900 * (H - foot - top), ridge = TRACK.map(p => `${X(p.km).toFixed(1)} ${Y(p.h).toFixed(1)}`).join('L')
        return <>
          {[800, 1200, 1600, 2000].map(h => <Fragment key={h}><Line x1={left} x2={w - right} y1={Y(h)} y2={Y(h)} stroke="line" strokeW={1} dash={[1, 5]} />{!small && <Label x={left - 8} y={Y(h)} anchor="end" base="middle" size={12} color="muted">{h}</Label>}</Fragment>)}
          <Path d={`M${left} ${H - foot}L${ridge}L${w - right} ${H - foot}Z`} fill={{ from: '#8a7748', to: '#ddcda6' }} />
          {TRACK.map((p, i) => i > 0 && (p.h - TRACK[i - 1].h) / 500 > 0.13 && <Line key={i} x1={X(p.km - 0.5)} x2={X(p.km)} y1={Y(TRACK[i - 1].h)} y2={Y(p.h)} stroke="accent" strokeW={5} />)}
          <Path d={'M' + ridge} stroke="text" strokeW={2} />
          {[0, 10, 20, 30, 40].map(k => <Label key={k} x={X(k)} y={H - 12} anchor={k ? 'center' : 'start'} size={12} color="muted">{k ? k : 'km'}</Label>)}
          {legs.slice(0, -1).map((s, i) => { const x = X(s.km), y = Y(at(s.km)), on = s.id === sel, ly = 24 + (small ? i % 2 * 36 : 0); return <Fragment key={s.id}>
            <Line x1={x} x2={x} y1={ly + 24} y2={y} stroke={on ? 'accent' : 'text'} strokeW={on ? 2 : 1} /><Circle cx={x} cy={y} r={on ? 9 : 7} fill={on ? 'accent' : '#ffffff'} stroke={on ? '#ffffff' : 'text'} strokeW={2} />
            <Label x={x} y={ly} anchor="center" size={15} weight={700} color={on ? 'accent' : 'text'}>{s.name}</Label><Label x={x} y={ly + 17} anchor="center" size={13} color="muted">{clock((start + s.in) % 1440)}</Label></Fragment> })}
        </>
      }}</Draw>
      <Col pad={[left, 0]} gap={14}>
        <Row w="fill" gap={8} wrap>
          {cur && <><Input w={small ? 140 : 170} label="Name of the stop" value={cur.name} onChange={name => stops.put(cur.id, { name })} /><Text color="muted">{`at ${cur.km} km, stay`}</Text><Stepper value={cur.rest} max={60} onChange={rest => stops.put(cur.id, { rest })} /><Text color="muted">min</Text><Button kind="quiet" icon="trash" label={`Remove ${cur.name}`} onPress={() => stops.remove(cur.id)} /></>}
          <Button icon="plus" off={stops.length > 7} onPress={add}>Add a stop</Button>
        </Row>
        <Grid cols={small ? 1 : legs.length} gap={small ? 0 : 20}>
          {legs.map((l, i) => small
            ? <Row key={l.id} w="fill" h={46} gap={10} border="line" borders="t"><Text grow lines={1}>{`To ${l.name.toLowerCase() === 'finish' ? 'the finish' : l.name}`}</Text><Text color="muted" size="sm">{`${(l.km - l.from).toFixed(1)} km, ${Math.round(l.up)} m up`}</Text><Text w={48} align="end" weight={700}>{clock(l.run)}</Text></Row>
            : <Col key={l.id} gap={0} border="text" borders="t" pad={[0, 8]}><Text color="muted" size="sm" lines={1}>{`${i ? legs[i - 1].name : 'Start'} to ${l.name}`}</Text><Text font="title" size={30} weight={700}>{clock(l.run)}</Text><Text size="sm">{`${(l.km - l.from).toFixed(1)} km, ${Math.round(l.up)} m up`}</Text></Col>)}
        </Grid>
      </Col>
    </Col>
  )
}
