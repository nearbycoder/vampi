export const page = { title: 'Silent depth', icon: 'anchor', about: 'Trim a submarine by tank, planes and engine. A simulation', style: {
  dark: false, colors: { bg: '#8fa3a3', surface: '#fdfdf8', raised: '#a5b6b5', line: '#5f7575', text: '#0f1b1c', muted: '#2c4142', accent: '#c4281c', onAccent: '#ffffff', good: '#1d6b4a', warn: '#8a4b00', bad: '#c4281c' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 22, title: 28, hero: 60 }, radius: { control: 4, card: 6 } } }
const RAD = Math.PI / 180, TELEGRAPH = [['Stop', 0], ['Slow', 3], ['Half', 7], ['Full', 14]]
const floor = x => 205 + 45 * Math.sin(x / 9) + 28 * Math.sin(x / 3.7 + 1) + 10 * Math.sin(x / 1.6)
const past = () => Array.from({ length: 60 }, (_, i) => ({ x: i * 0.5 - 30, d: 62 + 26 * Math.exp(-((i - 46) ** 2) / 24) * (i < 59 ? 1 : 0) }))
const FIRST = { x: 0, d: 62, v: 0, kn: 3, bell: 1, angle: 0, planes: 0, tank: 50, air: 80, log: past(), hit: false, order: 90, kept: 0 }
const step = s => {
  const kn = s.kn + (TELEGRAPH[s.bell][1] - s.kn) * 0.08, angle = s.angle + (s.planes * Math.min(1, kn / 6) - s.angle) * 0.12
  const v = s.v * 0.9 + (s.tank - 50) * 0.006 + kn * Math.sin(angle * RAD) * 0.05, d = Math.max(0, s.d + v), x = s.x + kn * 0.018, bed = floor(x), hit = d > bed - 6
  const near = Math.abs(d - s.order) < 5, kept = near ? s.kept + 1 : 0, next = kept > 60
  return { ...s, x, kn: hit ? 0 : kn, angle: hit ? 0 : angle, v: hit ? 0 : v, d: hit ? bed - 6 : d, hit, air: Math.min(100, s.air + (d < 1 ? 1.5 : 0.02)), kept: next ? 0 : kept, order: next ? 40 + Math.round(Math.abs(Math.sin(x * 7.3)) * 13) * 10 : s.order, log: x - s.log.at(-1).x > 0.35 ? [...s.log.slice(-90), { x, d }] : s.log }
}

// A white enamel dial. Its scale runs from `min` to `max` over 270 degrees.
function Gauge(p) { return p.size > 200 ? <Dial {...p} /> : <Col w="hug" align="center" gap={4}><Dial {...p} /><Text weight={600} leading={1.1}>{p.label}</Text><Text size="sm" color="muted">{p.unit}</Text></Col> }
function Dial({ size, value, min, max, step: every, label, unit, mark, show }) {
  const c = size / 2, R = c - 5, at = v => 135 + (Math.max(min, Math.min(max, v)) - min) / (max - min) * 270, xy = (v, r) => [c + Math.cos(at(v) * RAD) * r, c + Math.sin(at(v) * RAD) * r], count = Math.round((max - min) / every)
  const [x, y] = xy(value, R - 22), [a, b] = xy(value, -R * 0.2)
  return (
    <Draw w={size} h={size} label={`${label} ${show ?? Math.round(value)} ${unit}`}>
      <Circle cx={c} cy={c} r={R} fill="surface" stroke="#22302f" strokeW={5} /><Circle cx={c} cy={c} r={R - 5} stroke="#c9cec8" strokeW={1.5} />
      {Array.from({ length: count * 5 + 1 }, (_, i) => { const v = min + i * every / 5, big = i % 5 === 0, [p, q] = xy(v, R - 8), [r, s] = xy(v, R - (big ? 20 : 14)); return <Line key={i} x1={p} y1={q} x2={r} y2={s} stroke="text" strokeW={big ? 2.4 : 1} cap="butt" /> })}
      {Array.from({ length: count + 1 }, (_, i) => { const v = min + i * every, [p, q] = xy(v, R - (size > 200 ? 38 : 27)); return <Label key={i} x={p} y={q} anchor="center" base="middle" size={size > 200 ? 17 : 12} weight={600} color="text">{v}</Label> })}
      {mark !== undefined && <Path d={`M${xy(mark, R - 7).join(' ')}L${xy(mark - (max - min) * 0.016, R + 3).join(' ')}L${xy(mark + (max - min) * 0.016, R + 3).join(' ')}Z`} fill="good" stroke="good" strokeW={3} />}
      {size > 200 && <Label x={c} y={c + R * 0.42} anchor="center" size={15} weight={600} color="text">{label}</Label>}{size > 200 && <Label x={c} y={c + R * 0.42 + 17} anchor="center" size={12} color="muted">{unit}</Label>}
      <Line x1={a} y1={b} x2={x} y2={y} stroke="accent" strokeW={size > 200 ? 5 : 3} motion="smooth" /><Circle cx={c} cy={c} r={size > 200 ? 10 : 6} fill="#22302f" />
    </Draw>)
}

export default function Submarine() {
  const n = screen.narrow
  const [s, setS] = useState(FIRST)
  const [run, setRun] = useState(true)
  useInterval(() => setS(step), run ? 250 : null)
  const pump = d => setS(q => { const cost = d < 0 ? 4 : 0; return q.air < cost ? q : { ...q, air: q.air - cost, tank: Math.max(0, Math.min(100, q.tank + d)) } }), under = floor(s.x) - s.d
  const paper = ({ w, h }) => {
    const from = s.x - 9, to = s.x + 9, X = x => (x - from) / (to - from) * w, Y = d => 10 + d / 280 * (h - 18), bed = Array.from({ length: 91 }, (_, i) => from + i * 0.2)
    return (<>
      {[0, 50, 100, 150, 200, 250].map(d => Math.abs(d - s.order) > 12 && <Fragment key={d}><Line x1={0} x2={w} y1={Y(d)} y2={Y(d)} stroke="#c3cfc4" strokeW={1} /><Label x={6} y={Y(d) + (d ? -4 : 13)} size={12} color="muted">{d} m</Label></Fragment>)}
      <Path d={bed.map((x, i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(x > s.x + 5 ? floor(x) : floor(x)).toFixed(1)}`).join('') + `L${w} ${h}L0 ${h}Z`} fill="#6b7f79" />
      <Line x1={0} x2={w} y1={Y(s.order)} y2={Y(s.order)} stroke="good" strokeW={2} dash={[8, 6]} /><Label x={w - 8} y={Y(s.order) - 7} anchor="end" size={13} weight={600} color="good">Ordered {s.order} m</Label>
      <Path d={s.log.filter(p => p.x > from - 1).map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)} ${Y(p.d).toFixed(1)}`).join('') + `L${X(s.x)} ${Y(s.d)}`} stroke="text" strokeW={2} />
      <Path d={`M${X(s.x) - 22} ${Y(s.d)}q4 -7 22 -7q18 0 22 7q-4 7 -22 7q-18 0 -22 -7ZM${X(s.x) - 3} ${Y(s.d) - 6}v-7h9v7Z`} fill="accent" />
    </>)
  }
  const say = s.hit ? 'Aground. Blow the tank and go up.' : under < 25 ? `Only ${Math.round(under)} m of water below` : s.kept ? `Holding ${s.order} m, ${Math.ceil((60 - s.kept) / 4)} s to go` : `Go to ${s.order} m and hold it`
  const big = n ? 262 : 320, small = n ? 116 : 152
  return (
    <Col w="fill" minH={screen.height} pad={n ? 14 : [40, 28]} gap={n ? 16 : 24} justify="center">
      <Row w="fill" wrap={n} gap={n ? 14 : 28} justify="center">
        <Gauge size={big} value={s.d} min={0} max={250} step={50} label="Depth" unit="metres" mark={s.order} />
        <Row w="hug" gap={n ? 8 : 20}><Gauge size={small} value={s.kn} min={0} max={15} step={5} label="Speed" unit="knots" /><Gauge size={small} value={s.angle} min={-20} max={20} step={10} label="Trim" unit="degrees" /><Gauge size={small} value={s.air} min={0} max={100} step={50} label="Air" unit="percent" /></Row>
        <Col grow gap={10} minW={n ? 300 : 190}><Text size={26} weight={600} leading={1.2} color={s.hit || under < 25 ? '#7a0f08' : 'text'}>{say}</Text>
          <Button kind="outline" icon={run ? 'pause' : 'play'} onPress={() => setRun(!run)}>{run ? 'Pause' : 'Run'}</Button><Button kind="outline" onPress={() => { setS(FIRST); setRun(true) }}>Start again</Button></Col>
      </Row>
      <Col w="fill" bg="surface" border="#22302f" borderW={4} radius={6}><Draw w="fill" h={n ? 190 : 210} label="Echo sounder paper">{paper}</Draw></Col>
      <Grid cols={n ? 1 : 3} gap={n ? 16 : 32}>
        <Col gap={8}><Row w="fill"><Text grow weight={600}>Ballast tank</Text><Text>{s.tank}% water, 50% floats level</Text></Row><Progress value={s.tank / 100} color="#1d4f63" h={12} /><Row w="fill" gap={8}><Button wide bg="surface" onPress={() => pump(-5)} icon="arrow-up">Blow</Button><Button wide bg="surface" onPress={() => pump(5)} icon="arrow-down">Flood</Button></Row></Col>
        <Col gap={8}><Row w="fill"><Text grow weight={600}>Diving planes</Text><Text>{s.planes === 0 ? 'Level' : `${Math.abs(s.planes)}° ${s.planes > 0 ? 'down' : 'up'}`}</Text></Row><Slider label="Diving planes" min={-15} max={15} value={s.planes} onChange={planes => setS(q => ({ ...q, planes }))} /><Text size="sm" color="muted">They bite only when the boat moves.</Text></Col>
        <Col gap={8}><Text weight={600}>Engine telegraph</Text><Grid cols={4} gap={4}>{TELEGRAPH.map(([name], i) => <Row key={name} h={44} justify="center" bg={s.bell === i ? 'accent' : 'surface'} border="#22302f" borderW={2} radius={4} onPress={() => setS(q => ({ ...q, bell: i }))} label={name}><Text weight={600} color={s.bell === i ? 'onAccent' : 'text'}>{name}</Text></Row>)}</Grid></Col>
      </Grid>
    </Col>
  )
}
