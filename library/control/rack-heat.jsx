export const page = { title: 'Rack heat', icon: 'server', about: 'A server room by temperature. Move the load, steer the fans. Simulated', style: {
  dark: true, colors: { bg: '#141011', surface: '#1d1718', raised: '#2c2223', line: '#43363a', text: '#f7ece2', muted: '#b39f97', accent: '#ff8a3d', onAccent: '#1a0d05', good: '#9fd0b4', warn: '#ffb45c', bad: '#ff5b3a' },
  fonts: { body: 'mono', title: 'mono' }, sizes: { xs: 11, sm: 12, md: 14, lg: 16, xl: 20, title: 26, hero: 64 }, radius: { control: 0, card: 0 } } }
const COLS = 12, UNITS = 18, rnd = (a, b) => { const x = Math.sin(a * 12.99 + b * 78.23) * 43758.5; return x - Math.floor(x) }
const NAMES = Array.from({ length: COLS }, (_, i) => 'ABC'[Math.floor(i / 4)] + (i % 4 + 1))
// One hue from dark to light: colder than 20 degrees is almost black, 44 is nearly white.
const STOPS = ['#241a1c', '#4a1f1e', '#86291c', '#c9481d', '#f58a34', '#ffd08a', '#fff4df'], tint = t => STOPS[Math.max(0, Math.min(6, Math.round((t - 20) / 4)))]
const FIRST = { k: 0, load: [62, 48, 91, 40, 55, 72, 88, 35, 44, 30, 58, 51], fan: [55, 55, 55], heat: [27, 26, 34, 25, 27, 30, 33, 25, 25, 24, 27, 26.5], moved: 0 }
const step = s => ({ ...s, k: s.k + 1, load: s.load.map((l, i) => Math.max(5, Math.min(100, l + (rnd(s.k, i) - 0.5) * 3))), heat: s.heat.map((t, i) => { const near = ((s.heat[i - 1] ?? t) + (s.heat[i + 1] ?? t)) / 2, want = 17 + s.load[i] * 0.27 - (s.fan[Math.floor(i / 4)] - 50) * 0.14; return t + (want - t) * 0.08 + (near - t) * 0.05 }) })
const cell = (s, i, u) => s.heat[i] - 2 + (UNITS - u) * 0.32 + (rnd(i, u) - 0.4) * s.load[i] * 0.09

export default function RackHeat() {
  const n = screen.narrow
  const [s, setS] = useState(FIRST)
  const [from, setFrom] = useState(null)
  const [amount, setAmount] = useState(15)
  useInterval(() => setS(step), 1000)
  const all = s.heat.map((_, i) => Array.from({ length: UNITS }, (_, u) => cell(s, i, u))), peaks = all.map(c => Math.max(...c)), top = Math.max(...peaks), hot = peaks.indexOf(top), power = s.load.reduce((a, l) => a + 1.1 + l * 0.055, 0), cool = s.fan.reduce((a, f) => a + 2.4 * (f / 55) ** 3, 0)
  const press = i => {
    if (from === null) { setFrom(i); return }
    if (from !== i) { const much = Math.min(amount, s.load[from] - 5, 100 - s.load[i]); if (much < 1) app.notify('There is no room for it'); else setS(q => ({ ...q, moved: q.moved + 1, load: q.load.map((l, k) => k === from ? l - much : k === i ? l + much : l) })) }
    setFrom(null)
  }
  const wall = ({ w, h }) => {
    const L = n ? 0 : 40, aisle = n ? 8 : 26, cw = (w - L - aisle * 2) / COLS, X = i => L + i * cw + Math.floor(i / 4) * aisle, T = 26, r = (h - T - 52) / UNITS
    return (<>
      {!n && [1, 6, 12, 18].map(u => <Label key={u} x={L - 10} y={T + (UNITS - u + 0.5) * r} anchor="end" base="middle" size={11} color="muted">{u}</Label>)}
      {all.map((c, i) => <Fragment key={i}>
        {c.map((t, u) => <Rect key={u} x={X(i) + 1.5} y={T + u * r + 0.75} w={cw - 3} h={r - 1.5} fill={tint(t)} motion="smooth" />)}
        <Label x={X(i) + cw / 2} y={16} anchor="center" size={n ? 12 : 14} weight={600} color={i === from ? 'accent' : 'text'}>{NAMES[i]}</Label>
        <Rect x={X(i) + 1.5} y={T + UNITS * r + 8} w={cw - 3} h={5} fill="raised" /><Rect x={X(i) + 1.5} y={T + UNITS * r + 8} w={(cw - 3) * s.load[i] / 100} h={5} fill="text" motion="smooth" />
        <Label x={X(i) + cw / 2} y={h - 14} anchor="center" size={n ? 11 : 13} color="muted">{Math.round(s.load[i])}</Label>
        {i === from && <Rect x={X(i) - 1} y={T - 2} w={cw + 2} h={UNITS * r + 4} stroke="text" strokeW={2.5} />}
        <Rect x={X(i)} y={0} w={cw} h={h} fill="#000000" opacity={0.01} onPress={() => press(i)} /></Fragment>)}
    </>)
  }
  return (
    <Col w="fill" minH={screen.height} pad={n ? 14 : [44, 34]} gap={n ? 18 : 24} justify="center">
      <Row w="fill" wrap={n} gap={n ? 14 : 48} align="end">
        <Row gap={14} align="end"><Text size={n ? 64 : 84} weight={300} leading={0.9} color={top > 40 ? 'bad' : 'text'} track={-5}>{top.toFixed(1)}°</Text><Text size={14} color="muted">hottest unit,{'\n'}rack {NAMES[hot]}</Text></Row>
        <Text grow minW={n ? 300 : 0} size={16} leading={1.4}>{from === null ? 'Press a rack to take load off it, then the rack that shall have it.' : `Where do ${amount} points of ${NAMES[from]} go? Press ${NAMES[from]} again to leave it.`}</Text>
        <Choice value={amount} options={[5, 15, 30].map(v => ({ value: v, label: `${v} %` }))} onChange={setAmount} />
      </Row>
      <Draw w="fill" h={n ? 330 : 400} label="Racks by temperature">{wall}</Draw>
      <Row w="fill" gap={n ? 18 : 48} wrap={n} align="start">
        <Grid cols={n ? 1 : 3} gap={n ? 12 : 26} grow={!n} w={n ? '100%' : undefined}>
          {s.fan.map((f, a) => <Col key={a} gap={6}><Row w="fill"><Text grow>Fans, aisle {'ABC'[a]}</Text><Text>{f}%</Text></Row><Slider label={`Fans, aisle ${'ABC'[a]}`} min={20} max={100} step={5} value={f} onChange={v => setS(q => ({ ...q, fan: q.fan.map((g, i) => i === a ? v : g) }))} /></Col>)}
        </Grid>
        <Col w={n ? '100%' : 280} gap={8}>
          <Row gap={0} w="fill">{STOPS.map((c, i) => <Col key={c} grow h={10} bg={c} />)}</Row><Row w="fill"><Text size="sm" color="muted" grow>20°</Text><Text size="sm" color="muted" grow align="center">32°</Text><Text size="sm" color="muted" grow align="end">44°</Text></Row>
          <Text size="sm" color="muted">{power.toFixed(0)} kW of machines, {cool.toFixed(1)} kW of fans. Each kilowatt of work costs {(1 + cool / power + 0.12).toFixed(2)}.</Text>
        </Col>
      </Row>
    </Col>
  )
}
