export const page = { title: 'Core map', icon: 'atom', about: 'A small research reactor: rods in, rods out, and the power you were asked for. A simplified model', style: {
  dark: true, colors: { bg: '#0a1230', surface: '#121d46', raised: '#1d2b5e', line: '#33447f', text: '#f2f4ff', muted: '#a9b4dc', accent: '#66e0ff', onAccent: '#04122a', good: '#66e0ff', warn: '#ffd166', bad: '#ff8066' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34, hero: 110 }, radius: { control: 6, card: 6 } } }
// Hexagons by ring; six rods stand in the second ring, one in the middle.
const HEX = []; for (let q = -4; q <= 4; q++) for (let r = Math.max(-4, -q - 4); r <= Math.min(4, -q + 4); r++) HEX.push({ q, r, x: 1.5 * q, y: Math.sqrt(3) * (r + q / 2), ring: Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) })
const RODS = [[0, 0], [2, 0], [0, 2], [-2, 2], [-2, 0], [0, -2], [2, -2]].map(([q, r], i) => ({ q, r, i, x: 1.5 * q, y: Math.sqrt(3) * (r + q / 2) })), NAME = ['Centre', 'A', 'B', 'C', 'D', 'E', 'F']
const WORK = [['Neutron beam', 'steady at 40', 40], ['Isotopes', 'needs 75', 75], ['Silicon', 'needs 60', 60], ['Teaching', 'no more than 10', 10]]
const HEAT = ['#17235a', '#21418a', '#2467b3', '#2592cf', '#39bfe6', '#83e2f3', '#d8f8ff']
const step = s => {
  const rods = s.rods.map((v, i) => { const to = s.scram ? 0 : s.want[i]; return v + Math.max(s.scram ? -14 : -1.2, Math.min(1.2, to - v)) }), rho = (rods.reduce((a, v, i) => a + v * (i ? 1 : 1.5), 0) / 7.5 - 50) * 0.011 - (s.temp - 38) * 0.004 - s.xenon * 0.0014
  let power = Math.max(0.05, Math.min(140, s.power * Math.exp(Math.max(-0.35, Math.min(0.16, rho))))); const scram = s.scram || power > 112
  return { ...s, t: s.t + 1, rods, power, scram, want: scram ? s.want.map(() => 0) : s.want, temp: s.temp + (24 + power * 0.42 - s.temp) * 0.12, xenon: s.xenon + (power * 0.6 - s.xenon) * 0.004, trail: [...s.trail, [power, s.goal]].slice(-150), held: Math.abs(power - s.goal) <= 3 && !scram ? s.held + 1 : 0, why: !s.scram && scram ? 'Too much power. All rods dropped.' : s.why }
}
let start = { t: 0, rods: [58, 57, 57, 57, 57, 57, 57], want: [62, 60, 60, 60, 60, 60, 60], power: 18, temp: 32, xenon: 14, scram: false, goal: 60, trail: [], held: 0, why: '' }; for (let i = 0; i < 90; i++) start = step(start)

export default function CoreMap() {
  const n = screen.narrow
  const [s, setS] = useState(start)
  const [sel, setSel] = useState(-1) // -1: all rods together
  useInterval(() => setS(step), 500)
  const move = d => { if (s.scram) app.notify('The rods are dropped. Take the shutdown back first.'); else setS(v => ({ ...v, want: v.want.map((x, i) => sel < 0 || sel === i ? Math.max(0, Math.min(100, x + d)) : x) })) }
  useKey('up', () => move(1)); useKey('down', () => move(-1))
  const flux = HEX.map(c => { const drag = RODS.reduce((a, r) => a + (1 - s.rods[r.i] / 100) * Math.exp(-((c.x - r.x) ** 2 + (c.y - r.y) ** 2) / 3.2), 0); return Math.max(0, Math.cos(Math.hypot(c.x, c.y) / 9.6 * Math.PI / 2)) * Math.exp(-drag * 0.75) }), top = Math.max(...flux), mean = flux.reduce((a, b) => a + b, 0) / flux.length, peak = top / mean
  const size = n ? 362 : Math.min(660, screen.height - 100), trend = s.trail.length > 8 ? s.power - s.trail.at(-8)[0] : 0
  const say = s.scram ? s.why || 'All rods are down. The core is quiet.' : s.held > 20 ? 'Held. The users can work.' : s.power < s.goal - 3 ? trend > 0.5 ? 'Rising to what was asked.' : 'Below what was asked. Draw the rods a little.' : s.power > s.goal + 3 ? trend < -0.5 ? 'Falling to what was asked.' : 'Above what was asked. Put the rods in a little.' : 'On the mark. Keep it there.'
  const core = ({ w, h }) => {
    const a = w / 15.6, X = x => w / 2 + x * a, Y = y => h / 2 + y * a, hex = (x, y, k) => Array.from({ length: 6 }, (_, i) => [X(x) + Math.cos(i * Math.PI / 3) * a * k, Y(y) + Math.sin(i * Math.PI / 3) * a * k])
    return (<><Circle cx={w / 2} cy={h / 2} r={w / 2 - 2} fill="#0e1a45" stroke="line" strokeW={2} />
      {HEX.map((c, i) => { const v = flux[i] * s.power / 100 / 0.95, rod = RODS.find(r => r.q === c.q && r.r === c.r); if (rod) { const hot = sel === rod.i || sel < 0; return <Fragment key={i}><Poly closed points={hex(c.x, c.y, 0.94)} fill="#0a1230" stroke={hot ? 'warn' : 'line'} strokeW={hot ? 2.5 : 1.5} onPress={() => setSel(sel === rod.i ? -1 : rod.i)} /><Arc cx={X(c.x)} cy={Y(c.y)} r={a * 0.58} from={0} to={Math.max(1, s.rods[rod.i] * 3.6)} stroke="warn" strokeW={n ? 3 : 5} /><Label x={X(c.x)} y={Y(c.y) + 1} anchor="center" base="middle" size={n ? 12 : 15} weight={600} color="#ffffff">{Math.round(s.rods[rod.i])}</Label></Fragment> } return <Poly key={i} closed points={hex(c.x, c.y, 0.94)} fill={HEAT[Math.max(0, Math.min(6, Math.floor(v * 7)))]} motion="smooth" /> })}</>)
  }
  const chart = ({ w, h }) => { const X = i => i / 149 * (w - 34), Y = v => 6 + (1 - v / 120) * (h - 12); return (<>{[0, 50, 100].map(v => <Fragment key={v}><Line x1={0} x2={w - 34} y1={Y(v)} y2={Y(v)} stroke="line" /><Label x={w} y={Y(v)} anchor="end" base="middle" size={12} color="muted">{v}</Label></Fragment>)}<Line x1={0} x2={w - 34} y1={Y(112)} y2={Y(112)} stroke="bad" strokeW={1.5} dash={[4, 4]} /><Poly points={s.trail.map((q, i) => [X(i), Y(q[1])])} stroke="warn" strokeW={1.5} dash={[2, 3]} /><Poly points={s.trail.map((q, i) => [X(i), Y(Math.min(120, q[0]))])} stroke="accent" strokeW={3} /></>) }
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="center" gap={n ? 16 : 56} pad={n ? 14 : [44, 30]}>
      <Col w={n ? '100%' : size} gap={12} align="center"><Draw w={size} h={size} label="The core from above. Press a rod to take it alone">{core}</Draw><Row w="fill" gap={4}><Text size="sm" color="muted">cool</Text>{HEAT.map(c => <Col key={c} grow h={8} bg={c} />)}<Text size="sm" color="muted">hot</Text></Row></Col>
      <Col grow gap={n ? 18 : 24} minW={n ? 340 : 0}>
        <Col gap={0}><Row align="baseline" gap={8}><Text size={n ? 84 : 124} weight={500} leading={1} track={-5} color={s.power > 100 ? 'bad' : 'text'}>{s.power < 10 ? s.power.toFixed(1) : Math.round(s.power)}</Text><Text size="xl" color="muted">of {s.goal} kW</Text></Row><Text size={n ? 18 : 22} leading={1.3}>{say}</Text></Col>
        <Draw w="fill" h={130} label="Power in the last minute">{chart}</Draw>
        <Row w="fill" gap={8} wrap><Text w={n ? 340 : 100} color="warn" weight={600}>{sel < 0 ? 'All rods' : sel ? `Rod ${NAME[sel]}` : 'Centre rod'}</Text>{[-5, -1, 1, 5].map(d => <Button key={d} onPress={() => move(d)}>{d > 0 ? `Out ${d}` : `In ${-d}`}</Button>)}</Row>
        <Row w="fill" gap={8} wrap>{WORK.map(([name, note, goal]) => <Col key={name} w={n ? 171 : 194} pad={[12, 10]} radius={6} border={s.goal === goal ? 'accent' : 'line'} onPress={() => setS(v => ({ ...v, goal, held: 0 }))} label={`${name}, ${goal} kilowatts`}><Text weight={600}>{name}</Text><Text size="sm" color="muted">{note}</Text></Col>)}</Row>
        <Row w="fill" gap={14} wrap><Button kind={s.scram ? undefined : 'danger'} icon={s.scram ? 'refresh' : 'arrow-down'} onPress={() => setS(v => v.scram ? { ...v, scram: false, why: '', want: v.want.map(() => 45), power: Math.max(1, v.power) } : { ...v, scram: true, why: '', want: v.want.map(() => 0) })}>{s.scram ? 'Start again' : 'Drop all rods'}</Button><Text color="muted" size="sm" grow>Water {s.temp.toFixed(0)} °C. The hottest place has {peak.toFixed(1)} times the mean.</Text></Row>
      </Col>
    </Row>
  )
}
