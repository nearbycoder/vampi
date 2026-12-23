export const page = { title: 'Dam gates', icon: 'drop', about: 'A reservoir through a wet week: hold the flood back, keep the river inside its banks. A simulation', style: {
  dark: false, colors: { bg: '#dfe5e2', surface: '#f2f5f3', raised: '#cdd6d2', line: '#aebab5', text: '#16262b', muted: '#4c5f63', accent: '#0b5a73', onAccent: '#ffffff', good: '#2c6b46', warn: '#9a5200', bad: '#b0231c' },
  fonts: { body: 'grotesk', title: 'condensed' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34, hero: 80 }, radius: { control: 2, card: 2 } } }
// Water in cubic metres a second, level in metres above the sea, one step is one hour of a week.
const RAIN = [[20, 9, 420], [66, 12, 690], [118, 15, 300]], inflow = t => 90 + RAIN.reduce((a, [at, wide, q]) => a + q * Math.exp(-(((t - at) / wide) ** 2)), 0) + Math.sin(t * 0.9) * 9
const CREST = 212, BANK = 520, LOW = 196, DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], rule = t => 206 - 1.6 * Math.exp(-(((t - 66) / 40) ** 2)) // where the level ought to be
const out = (gates, level) => gates.reduce((a, g) => a + g * 0.01 * 190 * Math.sqrt(Math.max(0, level - 194) / 14), 0)
const step = s => { if (s.t >= 167) return s; const t = s.t + 1, turbine = s.turbine ? 110 : 0, go = out(s.gates, s.level) + turbine + (s.level > CREST ? (s.level - CREST) * 900 : 0), level = Math.max(LOW, s.level + (inflow(t) - go) * 3600 / 3.4e6 * 0.62); return { ...s, t, level, power: s.power + (s.turbine ? turbine * (level - 160) * 0.0088 : 0), trail: [...s.trail, [level, go]] } }
let first = { t: 0, level: 205.2, gates: [0, 25, 25, 0], turbine: true, power: 0, trail: [[205.2, 200]] }; for (let i = 0; i < 44; i++) first = step(i === 14 ? { ...first, gates: [10, 40, 40, 10] } : i === 34 ? { ...first, gates: [0, 30, 30, 0] } : first)

export default function DamGates() {
  const n = screen.narrow
  const [s, setS] = useState(first)
  const [run, setRun] = useState(true)
  useInterval(() => setS(step), run ? 1400 : null)
  const now9 = s.trail.at(-1)[1], over = s.trail.filter(q => q[1] > BANK).length, end = s.t >= 167, peak = Math.max(...Array.from({ length: 24 }, (_, i) => inflow(Math.min(167, s.t + i)))), off = s.level - rule(s.t)
  const set = (i, v) => setS(q => ({ ...q, gates: q.gates.map((g, k) => k === i ? Math.max(0, Math.min(100, Math.round(v / 5) * 5)) : g) }))
  const say = end ? over ? `The week is over. The river stood over its banks for ${over} hours.` : 'The week is over, and the river stayed inside its banks.' : now9 > BANK ? 'The river is over its banks. Close the gates a little.' : s.level > CREST ? 'Water runs over the crest.' : s.level > 210 ? `${(CREST - s.level).toFixed(1)} m left under the crest.` : peak > 450 ? 'A flood is on its way. Make room.' : off > 1 ? 'Higher than it ought to be. Let some go.' : off < -1 ? 'Lower than it ought to be. Hold some back.' : 'The lake is where it ought to be.'
  // The wall seen from below, lake behind it. Drag a gate up or down.
  const wall = ({ w, h }) => {
    const top = h * 0.2, foot = h * 0.86, Y = m => top + (CREST - m) / 18 * (foot - top - 30), gw = w * (n ? 0.13 : 0.115), X = i => w * (n ? 0.2 : 0.22) + i * w * (n ? 0.2 : 0.185), gt = h * 0.36, gh = h * 0.23
    return (<><Rect x={0} y={Y(s.level)} w={w} h={foot - Y(s.level)} fill="#7fa9b3" motion="smooth" /><Path d={`M${w * 0.06} ${top}H${w * 0.94}V${top + 16}L${w * 0.88} ${foot}H${w * 0.12}L${w * 0.06} ${top + 16}Z`} fill="#b9bcb4" />{Array.from({ length: 7 }, (_, i) => <Line key={i} x1={w * 0.075 + i * w * 0.006} x2={w * 0.925 - i * w * 0.006} y1={top + 16 + i * (foot - top - 16) / 7} y2={top + 16 + i * (foot - top - 16) / 7} stroke="#a5a89f" strokeW={1} />)}<Rect x={w * 0.05} y={top - 7} w={w * 0.9} h={9} fill="#8e9189" />
      <Rect x={0} y={foot} w={w} h={h - foot} fill={now9 > BANK ? '#8f7a5a' : '#5b8f9b'} motion="smooth" />
      {s.gates.map((g, i) => { const x = X(i), open = gh * g / 100, f = g * 0.01; return <Fragment key={i}><Rect x={x - 5} y={gt - 26} w={gw + 10} h={gh + 32} fill="#8e9189" /><Rect x={x} y={gt} w={gw} h={gh} fill="#1f4c59" />{g > 0 && <Path d={`M${x} ${gt + gh}H${x + gw}L${x + gw + 10 * f + 4} ${foot + 8 + 14 * f}H${x - 10 * f - 4}Z`} fill="#eef6f6" opacity={0.55 + f * 0.45} motion="smooth" />}<Rect x={x} y={gt - open} w={gw} h={gh} fill="#c4562a" motion="smooth" />{[0.25, 0.5, 0.75].map(k => <Line key={k} x1={x} x2={x + gw} y1={gt - open + gh * k} y2={gt - open + gh * k} stroke="#8f3c1b" strokeW={2} motion="smooth" />)}<Label x={x + gw / 2} y={gt + gh - 10 - open} anchor="center" size={n ? 13 : 17} weight={700} color="#ffffff">{g}%</Label></Fragment> })}
      <Label x={w * 0.5} y={h - 9} anchor="center" size={n ? 13 : 15} weight={600} color="#ffffff">{`${Math.round(now9)} m³/s to the river`}</Label></>)
  }
  const grab = e => { const w = e.w, h = e.h, i = Math.max(0, Math.min(3, Math.round((e.x - w * (n ? 0.265 : 0.2775)) / (w * (n ? 0.2 : 0.185))))); set(i, (h * 0.59 - e.y) / (h * 0.23) * 100) }
  const levels = ({ w, h }) => { const X = t => 34 + t / 167 * (w - 38), Y = m => 8 + (213 - m) / 13 * (h - 30); return (<>{[200, 204, 208, 212].map(m => <Fragment key={m}><Line x1={34} x2={w} y1={Y(m)} y2={Y(m)} stroke={m === 212 ? 'bad' : 'line'} strokeW={m === 212 ? 1.5 : 1} /><Label x={28} y={Y(m)} anchor="end" base="middle" size={12} color={m === 212 ? 'bad' : 'muted'}>{m}</Label></Fragment>)}<Poly points={Array.from({ length: 43 }, (_, i) => [X(i * 4), Y(rule(i * 4))])} stroke="text" strokeW={1.3} dash={[2, 4]} /><Poly points={s.trail.map((q, i) => [X(i), Y(q[0])])} stroke="accent" strokeW={3} /><Circle cx={X(s.t)} cy={Y(s.level)} r={5} fill="accent" />{DAYS.map((d, i) => <Label key={d} x={X(i * 24)} y={h - 3} size={12} color="muted">{d}</Label>)}</>) }
  const flows = ({ w, h }) => { const X = t => 34 + t / 167 * (w - 38), Y = q => 6 + (1 - q / 900) * (h - 28); return (<>{[0, 300, 600, 900].map(q => <Fragment key={q}><Line x1={34} x2={w} y1={Y(q)} y2={Y(q)} stroke="line" /><Label x={28} y={Y(q)} anchor="end" base="middle" size={12} color="muted">{q}</Label></Fragment>)}<Path d={`M${X(0)} ${Y(0)}${Array.from({ length: 84 }, (_, i) => `L${X(i * 2).toFixed(1)} ${Y(inflow(i * 2)).toFixed(1)}`).join('')}L${X(166)} ${Y(0)}Z`} fill="#7fa9b3" opacity={0.55} /><Line x1={34} x2={w} y1={Y(BANK)} y2={Y(BANK)} stroke="bad" strokeW={1.5} /><Label x={w} y={Y(BANK) - 5} anchor="end" size={12} color="bad">the banks</Label><Poly points={s.trail.map((q, i) => [X(i), Y(q[1])])} stroke="#c4562a" strokeW={2.5} /><Line x1={X(s.t)} x2={X(s.t)} y1={6} y2={Y(0)} stroke="text" strokeW={1} />{DAYS.map((d, i) => <Label key={d} x={X(i * 24)} y={h - 3} size={12} color="muted">{d}</Label>)}</>) }
  return (
    <Col w="fill" minH={screen.height} pad={n ? 14 : [40, 28]} gap={n ? 18 : 22} justify="center">
      <Row w="fill" wrap={n} align="end" gap={n ? 8 : 40}><Text grow minW={n ? 340 : 0} font="condensed" size={n ? 32 : 50} weight={700} leading={1.08} color={now9 > BANK || s.level > CREST ? 'bad' : 'text'}>{say}</Text><Text color="muted" size="lg">{DAYS[Math.floor(s.t / 24)]} {s.t % 24}:00</Text></Row>
      <Row w="fill" wrap={n} gap={n ? 20 : 40} align="start">
        <Col w={n ? '100%' : 610} gap={14}><Draw w="fill" h={n ? 270 : 440} bg="surface" label="The dam. Drag a gate up to open it" cursor="grab" onPress={grab} onDrag={grab}>{wall}</Draw>
          <Row w="fill" gap={10} wrap><Button kind={s.turbine ? 'primary' : undefined} icon="bolt" onPress={() => setS(q => ({ ...q, turbine: !q.turbine }))}>{s.turbine ? 'Turbine runs' : 'Turbine stands'}</Button><Button icon={run ? 'pause' : 'play'} onPress={() => setRun(!run)}>{run ? 'Hold time' : 'Go on'}</Button><Button kind="quiet" icon="refresh" onPress={() => setS(first)}>Tuesday evening again</Button></Row></Col>
        <Col grow gap={n ? 18 : 20} minW={n ? 340 : 0}>
          <Row w="fill" align="baseline" gap={10}><Text font="condensed" size={n ? 56 : 72} weight={700} leading={1}>{s.level.toFixed(1)}</Text><Text size="lg" grow>m</Text><Text color="muted">{(s.power / 1000).toFixed(1)} GWh made</Text></Row>
          <Col w="fill" gap={6}><Text weight={600}>Level of the lake <Text color="muted" weight={400}>dotted, where it ought to be</Text></Text><Draw w="fill" h={160} label="Level through the week">{levels}</Draw></Col>
          <Col w="fill" gap={6}><Text weight={600}>Water in <Text color="muted" weight={400}>blue, with the forecast, and out, red, m³/s</Text></Text><Draw w="fill" h={160} label="Water in and out">{flows}</Draw></Col>
        </Col>
      </Row>
    </Col>
  )
}
