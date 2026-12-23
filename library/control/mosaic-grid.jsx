export const page = { title: 'Grid balance', icon: 'power', about: 'Keep a small power grid at 50 hertz through one day. Sample data', style: {
  dark: false, colors: { bg: '#d5ddcf', surface: '#e6ebe0', raised: '#c5cfbf', line: '#9fac99', text: '#17211a', muted: '#4d5b50', accent: '#c8372d', onAccent: '#ffffff', good: '#2c7a4b', warn: '#b86a00', bad: '#c8372d' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 22, title: 28, hero: 72 }, radius: { control: 2, card: 0 } } }

// Plants in the order they are stacked. Three follow the weather or run flat; three obey.
const PLANTS = [['nuclear', 'Nuclear', 1200, '#5b4b8a'], ['wind', 'Wind', 1500, '#3f8f86'], ['solar', 'Solar', 900, '#e0a92e'], ['hydro', 'Lake', 800, '#2f6fb3'], ['gas', 'Gas', 1800, '#8b8f86'], ['store', 'Battery', 500, '#d0673a']]
const wave = (x, s) => Math.sin(x * 0.9 + s) * 0.5 + Math.sin(x * 2.3 + s * 3) * 0.3 + Math.sin(x * 5.1 + s) * 0.2
const demand = h => 2700 + 900 * Math.exp(-(((h - 8.2) / 1.9) ** 2)) + 1450 * Math.exp(-(((h - 18.6) / 2.5) ** 2)) + 420 * Math.exp(-(((h - 13) / 3) ** 2)) + wave(h * 4, 1) * 45
const weather = h => ({ nuclear: 1200, wind: 760 + 430 * wave(h * 0.8, 4), solar: Math.max(0, 860 * Math.sin((h - 7) / 11 * Math.PI)) * (h > 7 && h < 18 ? 0.85 + 0.15 * wave(h * 5, 2) : 0) })
const START = 7.5, autoGas = h => { const w = weather(h); return Math.max(0, demand(h) - 1200 - w.wind - w.solar - 300) }
const first = () => { const log = []; for (let h = 0; h <= START; h += 0.25) log.push({ h, ...weather(h), hydro: 300, gas: autoGas(h), store: 0, f: 50 + wave(h * 6, 1) * 0.03 }); return { h: START, f: 50.02, hydro: 300, gas: Math.round(autoGas(START) / 20) * 20, store: 0, lake: 3400, charge: 900, out: 0, log } }
const step = s => {
  const h = s.h + 1 / 24; if (h >= 24) return { ...s, h: 24 }
  const w = weather(h), store = s.store > 0 && s.charge <= 0 || s.store < 0 && s.charge >= 1500 ? 0 : s.store, hydro = s.lake > 0 ? s.hydro : 0
  const gap = 1200 + w.wind + w.solar + hydro + s.gas + store - demand(h), f = Math.max(49, Math.min(51, s.f + gap / 9000 - (s.f - 50) * 0.12)), row = { h, ...w, hydro, gas: s.gas, store, f }
  return { ...s, h, f, hydro, store, lake: Math.max(0, s.lake - hydro / 24), charge: Math.max(0, Math.min(1500, s.charge - store / 24)), out: s.out + (Math.abs(f - 50) > 0.2 ? 2.5 : 0), log: h - s.log.at(-1).h > 0.2 ? [...s.log, row] : s.log }
}
const hour = h => `${String(Math.floor(h) % 24).padStart(2, '0')}:${String(Math.floor(h % 1 * 60 + 0.01)).padStart(2, '0')}`

function Dial({ f, size }) {
  const c = size / 2, R = c - 8, at = v => (v - 50) / 0.5 * 125 - 90, xy = (v, r) => [c + Math.cos(at(v) * Math.PI / 180) * r, c + Math.sin(at(v) * Math.PI / 180) * r]
  const [x, y] = xy(Math.max(49.5, Math.min(50.5, f)), R - 42)
  return (
    <Draw w={size} h={size} label={`${f.toFixed(2)} hertz`}>
      <Circle cx={c} cy={c} r={R + 4} fill="#fbfbf6" stroke="#17211a" strokeW={3} />
      <Arc cx={c} cy={c} r={R - 8} from={at(49.8)} to={at(50.2)} stroke="good" strokeW={7} cap="butt" />
      {Array.from({ length: 21 }, (_, i) => { const v = 49.5 + i * 0.05, [a, b] = xy(v, R - 4), [d, e] = xy(v, R - (i % 2 ? 12 : 18)); return <Line key={i} x1={a} y1={b} x2={d} y2={e} stroke="#17211a" strokeW={i % 2 ? 1 : 2} cap="butt" /> })}
      {[49.6, 49.8, 50, 50.2, 50.4].map(v => { const [a, b] = xy(v, v === 50 ? R - 26 : R - 36); return <Label key={v} x={a} y={b} anchor="center" base="middle" size={13} weight={600} color="#17211a">{v.toFixed(1)}</Label> })}
      <Line x1={c - (x - c) * 0.2} y1={c - (y - c) * 0.2} x2={x} y2={y} stroke="accent" strokeW={4} motion="smooth" /><Circle cx={c} cy={c} r={8} fill="#17211a" />
      <Label x={c} y={c + R * 0.52} anchor="center" size={size / 7} weight={600} color="#17211a">{f.toFixed(2)}</Label><Label x={c} y={c + R * 0.52 + 17} anchor="center" size={13} color="#4d5b50">hertz</Label>
    </Draw>)
}

export default function Grid50() {
  const n = screen.narrow
  const [s, setS] = useState(first)
  const [run, setRun] = useState(true)
  useInterval(() => setS(step), run && s.h < 24 ? 600 : null)
  const now = { ...weather(s.h), hydro: s.hydro, gas: s.gas, store: s.store }, want = demand(s.h), have = PLANTS.reduce((a, [k]) => a + now[k], 0), gap = Math.round(have - want)
  const set = (k, v) => setS(q => ({ ...q, [k]: v }))
  const wall = ({ w, h }) => {
    const L = 40, B = h - 22, X = t => L + t / 24 * (w - L - 6), Y = v => B - v / 5200 * (B - 8), rows = [...s.log, { h: s.h, ...now }]
    let below = rows.map(r => Math.min(0, r.store))
    const areas = PLANTS.map(([k, , , ink]) => { const top = rows.map((r, i) => below[i] + Math.max(0, r[k])), d = rows.map((r, i) => `${i ? 'L' : 'M'}${X(r.h).toFixed(1)} ${Y(top[i]).toFixed(1)}`).join('') + rows.map((r, i) => `L${X(rows[rows.length - 1 - i].h).toFixed(1)} ${Y(below[rows.length - 1 - i]).toFixed(1)}`).join('') + 'Z'; below = top; return <Path key={k} d={d} fill={ink} stroke="#e6ebe0" strokeW={1} /> })
    const line = Array.from({ length: 97 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 4).toFixed(1)} ${Y(demand(i / 4)).toFixed(1)}`).join('')
    return (<>
      <Path d={Array.from({ length: 25 }, (_, i) => `M${X(i).toFixed(1)} 0V${B}`).join('') + [0, 1, 2, 3, 4, 5].map(v => `M${L} ${Y(v * 1000)}H${w}`).join('')} stroke="line" strokeW={1} opacity={0.55} />
      {areas}<Path d={line} stroke="#17211a" strokeW={2.4} />
      {[1, 2, 3, 4, 5].map(v => <Label key={v} x={L - 7} y={Y(v * 1000)} anchor="end" base="middle" size={12} color="muted">{v}{v === 5 ? ' GW' : ''}</Label>)}
      {[0, 6, 12, 18].map(v => <Label key={v} x={X(v) + 3} y={h - 6} size={12} color="muted">{hour(v)}</Label>)}
      <Line x1={X(s.h)} x2={X(s.h)} y1={0} y2={B} stroke="accent" strokeW={2} /><Label x={X(14.2)} y={Y(demand(14)) + 28} anchor="center" size={13} weight={600} color="text">Expected use</Label>
    </>)
  }
  const ruled = [['gas', 0, 1800, 'Follows at once, burns gas'], ['hydro', 0, 800, `${Math.round(s.lake)} MWh of water left`], ['store', -500, 500, `${Math.round(s.charge / 15)}% full${s.store < 0 ? ', charging' : ''}`]]
  return (
    <Col w="fill" minH={screen.height} pad={n ? 14 : [36, 28]} gap={n ? 18 : 22} justify="center">
      <Row w="fill" gap={n ? 16 : 40} wrap={n} align="center" justify="center">
        <Dial f={s.f} size={n ? 240 : 280} />
        <Col grow gap={14} minW={300}>
          <Row w="fill" align="end" gap={12}><Text size={n ? 30 : 38} weight={600} leading={1.05} grow>{s.h >= 24 ? `Day done. ${Math.round(s.out)} minutes out of bounds` : Math.abs(gap) < 60 ? 'In balance' : gap > 0 ? `${gap} MW too much` : `${-gap} MW short`}</Text><Text size={n ? 22 : 28} weight={500}>{hour(s.h)}</Text></Row>
          <Row w="fill" h={34} gap={0} label="Where the power comes from" border="text" borderW={2} clip>{PLANTS.map(([k, , , ink]) => now[k] > 0 && <Col key={k} grow={now[k]} h="fill" bg={ink} border="#e6ebe0" borders="r" />)}</Row>
          <Grid cols={n ? 2 : 3} gap={[18, 6]}>{PLANTS.map(([k, name, , ink]) => <Row key={k} gap={8}><Col w={12} h={12} bg={ink} /><Text grow>{name}</Text><Text weight={600}>{Math.round(now[k])}</Text></Row>)}</Grid>
          <Row gap={8}><Button kind="primary" icon={run ? 'pause' : 'play'} onPress={() => setRun(!run)}>{run ? 'Pause' : 'Run'}</Button><Button kind="outline" onPress={() => { setS(first()); setRun(true) }}>Start the day again</Button></Row>
        </Col>
      </Row>
      <Draw w="fill" h={n ? 210 : 250} label="Power over the day against what is used">{wall}</Draw>
      <Grid cols={n ? 1 : 3} gap={n ? 14 : 28}>
        {ruled.map(([k, min, max, about]) => { const p = PLANTS.find(q => q[0] === k); return (
          <Col key={k} gap={6} border="text" borders="t" borderW={2} pad={[10, 0, 0, 0]}><Row w="fill"><Text grow weight={600} size={18}>{p[1]}</Text><Text size={18}>{Math.round(s[k])} MW</Text></Row>
            <Slider label={p[1]} min={min} max={max} step={20} value={s[k]} color={p[3]} onChange={v => set(k, v)} /><Text size="sm" color="muted">{about}</Text></Col>) })}
      </Grid>
    </Col>
  )
}
