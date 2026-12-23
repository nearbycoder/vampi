export const page = { title: 'Gas and piston', icon: 'thermometer', about: 'Pressure, volume and heat of a trapped gas', style: {
  dark: false, colors: { bg: '#dfe3de', surface: '#eef0ec', raised: '#cdd3cc', line: '#a4ada3', text: '#171b18', muted: '#525b53', accent: '#f04e0f', onAccent: '#1a0b03' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 13, sm: 15, md: 17, lg: 20, xl: 25, title: 34, hero: 72 }, radius: { control: 4, card: 6 } } }

const R = 8.314, LOW = 6, HIGH = 48, GAMMA = 5 / 3 // volumes in litres, one atom to a molecule
const WAYS = [{ value: 'warm', label: 'Same temperature' }, { value: 'press', label: 'Same pressure' }, { value: 'sealed', label: 'No heat in or out' }]
const atoms = Array.from({ length: 42 }, (_, i) => { const a = i * 2.4 + 0.3, v = 0.6 + (i * 37 % 17) / 20; return { x: (i * 0.7549 + 0.2) % 1, y: (i * 0.5698 + 0.1) % 1, vx: Math.cos(a) * v, vy: Math.sin(a) * v } })
const bounce = (p, v) => p + v < 0 ? [-(p + v), Math.abs(v)] : p + v > 1 ? [2 - p - v, -Math.abs(v)] : [p + v, v]

function Cylinder({ V, T, list, high, onDrag }) {
  return (
    <Draw w="fill" h={high} label="Drag the piston" cursor="grab" onDrag={onDrag}>
      {({ w, h }) => {
        const wall = 16, wide = Math.min(320, w - 100), x = (w - wide) / 2, foot = h - 46, room = h - 150, top = foot - room * V / HIGH
        const hot = Math.max(0, Math.min(1, (T - 100) / 800)), ink = `#${[40 + 200 * hot, 110 - 40 * hot, 190 - 175 * hot].map(v => Math.round(v).toString(16).padStart(2, '0')).join('')}`
        return (
          <>
            <Rect x={x} y={top} w={wide} h={foot - top} fill={ink} opacity={0.13} />
            {list.map((p, i) => <Circle key={i} cx={x + 8 + p.x * (wide - 16)} cy={top + 8 + p.y * (foot - top - 16)} r={5.5} fill={ink} />)}
            <Path d={`M${x - wall} 60V${foot + wall}H${x + wide + wall}V60H${x + wide}V${foot}H${x}V60Z`} fill="text" />
            <Rect x={x + wide / 2 - 11} y={0} w={22} h={Math.max(1, top - 30)} fill="#8d978e" />
            <Rect x={x + wide / 2 - 11} y={0} w={7} h={Math.max(1, top - 30)} fill="#b9c1b9" />
            <Rect x={x + 2} y={top - 34} w={wide - 4} h={34} r={2} fill="accent" /><Path d={`M${x + 2} ${top - 24}h${wide - 4}M${x + 2} ${top - 10}h${wide - 4}`} stroke="text" strokeW={3} />
            {[12, 24, 36, 48].map(v => <Fragment key={v}><Path d={`M${x + wide + wall} ${foot - room * v / HIGH}h12`} stroke="text" strokeW={2} /><Label x={x - wall - 8} y={foot - room * v / HIGH} anchor="end" base="middle" size={15} color="muted">{v}</Label></Fragment>)}
            <Path d={Array.from({ length: 7 }, (_, i) => { const c = x + wide * (i + 0.5) / 7, t = 6 + 20 * hot; return `M${c - 7} ${h}Q${c - 6} ${h - t * 0.6} ${c} ${h - t}Q${c + 6} ${h - t * 0.6} ${c + 7} ${h}Z` }).join('')} fill="accent" />
          </>
        )
      }}
    </Draw>
  )
}

function Diagram({ V, T, moles, trail, high }) {
  const { P } = { P: moles * R * T / V }
  return (
    <Draw w="fill" h={high} label="Pressure against volume">
      {({ w, h }) => {
        const top = 420, X = v => 44 + (w - 60) * v / 50, Y = p => h - 30 - (h - 44) * Math.min(p, top * 1.1) / top
        const curve = f => Array.from({ length: 43 }, (_, i) => { const v = LOW + i; return `${i ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(f(v)).toFixed(1)}` }).join('')
        return (
          <>
            {[100, 200, 300, 400].map(p => <Fragment key={p}><Line x1={44} x2={w} y1={Y(p)} y2={Y(p)} stroke="line" strokeW={1} /><Label x={37} y={Y(p)} anchor="end" base="middle" size={14} color="muted">{p}</Label></Fragment>)}
            {[10, 20, 30, 40, 50].map(v => <Label key={v} x={X(v)} y={h - 10} anchor="center" size={14} color="muted">{v}</Label>)}
            {[200, 300, 450, 650].map(t => <Path key={t} d={curve(v => moles * R * t / v)} stroke="muted" strokeW={1} opacity={0.6} />)}
            <Path d={curve(v => moles * R * T / v)} stroke="text" strokeW={2} />
            {trail.length > 1 && <Path d={trail.map(([v, p], i) => `${i ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(p).toFixed(1)}`).join('')} stroke="accent" strokeW={4} />}
            <Path d={`M44 ${h - 30}H${w}M44 0V${h - 30}`} stroke="text" strokeW={2} />
            <Circle cx={X(V)} cy={Y(P)} r={8} fill="accent" stroke="text" strokeW={2.5} />
          </>
        )
      }}
    </Draw>
  )
}

const Dial = ({ name, value, unit }) => (
  <Col grow gap={0}><Text color="muted" weight={500}>{name}</Text><Row align="baseline" gap={5}><Text size={screen.narrow ? 42 : 58} weight={600} leading={1}>{value}</Text><Text size="lg" color="muted">{unit}</Text></Row></Col>
)

export default function GasPiston() {
  const [gas, setGas] = useSaved('gas', { V: 24, T: 300, moles: 1 })
  const [way, setWay] = useSaved('way', 'warm')
  const [list, setList] = useState(atoms)
  const [trail, setTrail] = useState([])
  const [work, setWork] = useState(0)
  const { V, T, moles } = gas, P = moles * R * T / V, n = screen.narrow, high = n ? 380 : screen.height - 64
  useInterval(() => setList(l => l.map(p => {
    const s = Math.sqrt(T / 300) * 0.02, [x, vx] = bounce(p.x, p.vx * s), [y, vy] = bounce(p.y, p.vy * s * 24 / V)
    return { x, y, vx: Math.sign(vx) * Math.abs(p.vx), vy: Math.sign(vy) * Math.abs(p.vy) }
  })), 40)
  const go = (next, fresh) => { const p = next.moles * R * next.T / next.V; setWork(fresh ? 0 : work + (P + p) / 2 * (next.V - V)); setTrail(fresh ? [] : [...trail.slice(-160), trail.length ? null : [V, P], [next.V, p]].filter(Boolean)); setGas(next) }
  const drag = e => {
    const v = Math.max(LOW, Math.min(HIGH, Math.round((e.h - 46 - e.y - 17) / (e.h - 150) * HIGH * 2) / 2))
    const t = way === 'warm' ? T : way === 'press' ? T * v / V : T * Math.pow(V / v, GAMMA - 1)
    if (v !== V && t >= 80 && t <= 1200) go({ ...gas, V: v, T: t })
  }
  return (
    <Row w="fill" minH={screen.height} pad={n ? 16 : [44, 32]} gap={n ? 24 : 52} align="start" wrap={n}>
      <Col w={n ? '100%' : 420}><Cylinder V={V} T={T} list={list} high={high} onDrag={drag} /></Col>
      <Col grow={!n} w={n ? '100%' : undefined} gap={n ? 20 : 26}>
        <Row w="fill" gap={12} pad={[0, 0, 14, 0]} border="text" borders="b" borderW={3}>
          <Dial name="Pressure" value={P.toFixed(0)} unit="kPa" /><Dial name="Volume" value={V.toFixed(1)} unit="L" /><Dial name="Temperature" value={T.toFixed(0)} unit="K" />
        </Row>
        <Col w="fill" gap={8}>
          <Text weight={600} size="lg">While the piston moves, keep</Text>
          <Choice wide value={way} options={n ? [{ value: 'warm', label: 'Temperature' }, { value: 'press', label: 'Pressure' }, { value: 'sealed', label: 'Heat inside' }] : WAYS} onChange={setWay} />
        </Col>
        <Diagram V={V} T={T} moles={moles} trail={trail} high={n ? 240 : 300} />
        <Row w="fill" gap={24} wrap={n}>
          <Col grow gap={4} minW={200}><Row w="fill"><Text grow>Burner</Text><Text color="muted">{(T - 273.15).toFixed(0)} °C</Text></Row><Slider label="Temperature" min={100} max={900} step={5} value={T} onChange={t => go({ ...gas, T: t })} /></Col>
          <Col gap={4}><Text>Gas, mol</Text><Stepper value={moles} min={0.5} max={2} step={0.5} onChange={m => go({ ...gas, moles: m }, true)} /></Col>
        </Row>
        <Row w="fill" gap={12}>
          <Text grow size="lg">{Math.abs(work) < 1 ? 'Move the piston to see its path.' : `The gas ${work > 0 ? 'did' : 'took in'} ${Math.abs(work / 1000).toFixed(2)} kJ of work.`}</Text>
          <Button icon="refresh" onPress={() => { go({ V: 24, T: 300, moles }, true) }}>Start again</Button>
        </Row>
      </Col>
    </Row>
  )
}
