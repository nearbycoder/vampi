export const page = { title: 'Late trains', icon: 'train', about: 'A pile of dots with its mean, median and spread', style: {
  dark: false, colors: { bg: '#d9f24b', surface: '#e6f97a', raised: '#c8e233', line: '#9db31b', text: '#12160a', muted: '#4b5711', accent: '#12160a', onAccent: '#d9f24b' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 13, sm: 14, md: 16, lg: 19, xl: 24, title: 34, hero: 96 }, radius: { control: 999, card: 0 }, line: 2 } }
export const samples = { './days': [2, 0, 3, 1, 4, 2, 2, 6, 1, 3, 2, 5, 0, 1, 3, 27, 2, 4, 1, 2, 3, 8].map((late, i) => ({ id: `d${i + 1}`, late })) }

const TOP = 30, mid = (l, q) => { const p = (l.length - 1) * q, i = Math.floor(p); return l[i] + ((l[i + 1] ?? l[i]) - l[i]) * (p - i) }
function sum(values) {
  const s = [...values].sort((a, b) => a - b), n = s.length, mean = n ? s.reduce((a, b) => a + b, 0) / n : 0, tally = {}
  for (const v of s) tally[v] = (tally[v] ?? 0) + 1
  const most = Math.max(...Object.values(tally), 0)
  return { n, mean, median: n ? mid(s, 0.5) : 0, low: n ? mid(s, 0.25) : 0, high: n ? mid(s, 0.75) : 0, sd: n > 1 ? Math.sqrt(s.reduce((a, v) => a + (v - mean) ** 2, 0) / (n - 1)) : 0, modes: Object.keys(tally).filter(k => tally[k] === most).map(Number), most }
}

export default function LateTrains() {
  const n = screen.narrow, days = useRecords('./days'), values = days.map(d => d.late), s = sum(values)
  const [held, setHeld] = useState(null)
  const [pick, setPick] = useState(null)
  const piles = {}
  for (const d of days) (piles[d.late] ??= []).push(d.id)
  const minute = e => Math.max(0, Math.min(TOP, Math.round((e.x - 26) / (e.w - 52) * TOP))), space = (w, h) => ({ u: Math.min((w - 52) / TOP * 0.94, (h - 120) / Math.max(8, s.most)), foot: h - 112 })
  const hit = e => { const { u, foot } = space(e.w, e.h), m = minute(e), k = Math.floor((foot - e.y) / u); return piles[m]?.[k] ?? null }
  const drag = e => {
    if (e.phase === 'start') { const id = hit(e); setHeld(id); setPick(id) }
    else if (held && days.get(held)) { if (days.get(held).late !== minute(e)) days.put(held, { late: minute(e) }); if (e.phase === 'end') setHeld(null) }
  }
  const press = e => { const id = hit(e); if (id) setPick(id === pick ? null : id); else if (e.y < e.h - 112 && days.length < 80) setPick(days.add({ late: minute(e) })) }
  const pile = ({ w, h }) => {
    const { u, foot } = space(w, h), X = v => 26 + v / TOP * (w - 52), tip = X(s.mean)
    return (
      <>
        {s.n > 0 && <Rect x={X(s.low)} y={0} w={Math.max(3, X(s.high) - X(s.low))} h={foot} fill="raised" />}
        {s.n > 0 && <Line x1={X(s.median)} x2={X(s.median)} y1={0} y2={foot} stroke="text" strokeW={2.5} dash={[3, 7]} />}
        {Object.entries(piles).map(([v, l]) => l.map((id, k) => <Circle key={id} cx={X(+v)} cy={foot - 3 - (k + 0.5) * u} r={u * 0.44} fill={id === pick ? 'bg' : 'text'} stroke="text" strokeW={3} />))}
        <Rect x={10} y={foot} w={w - 20} h={7} r={3} fill="text" />
        {s.n > 0 && <Poly closed points={[[tip, foot + 7], [tip - 24, foot + 48], [tip + 24, foot + 48]]} fill="text" />}
        {s.n > 0 && <Label x={Math.max(50, Math.min(w - 50, tip))} y={foot + 68} anchor="center" size={15} weight={600}>balances at {s.mean.toFixed(1)}</Label>}
        {[0, 5, 10, 15, 20, 25, 30].map(v => <Label key={v} x={X(v)} y={h - 8} anchor="center" size={14} color="muted">{v === 30 ? '30 min' : v}</Label>)}
      </>
    )
  }
  const skew = s.mean - s.median, sel = pick && days.get(pick), worst = Math.max(...values, 0), without = s.n > 2 ? (s.mean * s.n - worst) / (s.n - 1) : 0
  return (
    <Col w="fill" minH={screen.height} pad={n ? 14 : [44, 34]} gap={n ? 16 : 24} justify="between">
      <Row w="fill" gap={n ? 18 : 60} align="end" wrap={n}>
        {[['Mean', s.mean.toFixed(1)], ['Median', +s.median.toFixed(1)]].map(([k, v]) => <Col key={k} gap={0}><Text size="lg" weight={600}>{k}</Text><Text size={n ? 78 : 132} weight={700} leading={0.84} track={-5}>{v}</Text></Col>)}
        <Text grow minW={240} size={n ? 'lg' : 'xl'} weight={500} leading={1.35}>{!s.n ? 'Press above the bar to put down the first train.' : skew > 0.6 ? `The late few pull the mean up. Without the worst day it would be ${without.toFixed(1)}. The median hardly moves.` : skew < -0.6 ? 'The early few pull the mean down below the middle train.' : 'Mean and median agree: the pile is about even on both sides.'}</Text>
      </Row>
      <Draw w="fill" h={n ? 400 : 440} label="Minutes late: drag a dot, press to add one" cursor="pointer" onDrag={drag} onPress={press}>{pile}</Draw>
      <Row w="fill" gap={n ? 16 : 40} pad={[14, 0, 0, 0]} border="text" borders="t" borderW={4} wrap={n}>
        {[['Trains', s.n], ['Most often', s.n ? s.modes.slice(0, 3).join(', ') : 'none'], ['Middle half', s.n ? `${+s.low.toFixed(1)} to ${+s.high.toFixed(1)}` : 'none'], ['Spread', s.sd.toFixed(1)]].map(([k, v]) => <Col key={k} gap={0} minW={n ? 130 : 90}><Text color="muted" size="sm">{k}</Text><Text size="xl" weight={600}>{v}</Text></Col>)}
        <Row grow={!n} w={n ? '100%' : undefined} gap={8} justify={n ? 'start' : 'end'} wrap>{sel ? <><Text>{sel.late} min late</Text><Button kind="outline" icon="trash" onPress={() => { days.remove(pick); setPick(null) }}>Take it away</Button></> : <Text color="muted">Drag a dot. Press an empty place to add one.</Text>}</Row>
      </Row>
    </Col>
  )
}
