export const page = { title: 'Bottling line', icon: 'package', about: 'Six machines and the belts between them; find the one that holds the others up. A simulation' }
const STEPS = [['Rinse', 420], ['Fill', 390], ['Cork', 400], ['Label', 330], ['Check', 440], ['Pack', 410]], ROOM = 60, rnd = n => { const x = Math.sin(n * 47.3 + 8.8) * 43758.5453; return x - Math.floor(x) }
// buf[i] is the belt in front of machine i. A machine starves on an empty belt and is blocked by a full one behind it.
const FIRST = { t: 0, speed: STEPS.map(q => q[1]), buf: [60, 30, 34, 58, 9, 6], stop: [0, 0, 0, 0, 0, 0], state: ['run', 'run', 'run', 'run', 'run', 'run'], made: 3120, lost: 14, rate: [], hist: STEPS.map(() => []), hall: 4 }
const step = s => {
  const t = s.t + 1, buf = [...s.buf], stop = s.stop.map(v => v > 0 ? v - 1 : 0), state = [...s.state]; let { made, lost } = s, out = 0; buf[0] = ROOM
  for (let i = 5; i >= 0; i--) {
    const risk = Math.max(0, s.speed[i] - STEPS[i][1]) / 100 * 0.05 + 0.004 * (s.hall === i ? 0 : 1)
    if (s.stop[i] === 0 && rnd(t * 1.31 + i * 17) < risk) stop[i] = s.hall === i ? 6 : 16
    if (stop[i] > 0) { state[i] = 'stop'; continue }
    const want = s.speed[i] / 60 * (0.9 + rnd(t * 3.1 + i) * 0.2), can = Math.min(want, buf[i]), room = i === 5 ? can : Math.min(can, ROOM - buf[i + 1]); buf[i] -= room
    if (i === 5) { made += room; out = room * 60 } else buf[i + 1] += room; state[i] = room >= want * 0.75 ? 'run' : can < want * 0.75 ? 'starve' : 'block'; if (i === 1 && s.speed[1] > 430) lost += (s.speed[1] - 430) / 400
  }
  buf[0] = ROOM; return { ...s, t, buf, stop, state, made, lost, rate: [...s.rate, out].slice(-90), hist: s.hist.map((h, i) => [...h, state[i]].slice(-90)) }
}
let start = FIRST; for (let i = 0; i < 95; i++) start = step(start)
const SAY = { run: 'runs', starve: 'waits for bottles', block: 'has no room ahead', stop: 'stands still' }

export default function BottlingLine() {
  const n = screen.narrow
  const [s, setS] = useState(start)
  const [sel, setSel] = useState(3)
  useInterval(() => setS(step), 1000)
  const mean = s.rate.slice(-40).reduce((a, b) => a + b, 0) / Math.max(1, Math.min(40, s.rate.length)), slow = s.speed.indexOf(Math.min(...s.speed)), broken = s.stop.findIndex(v => v > 0), share = (i, k) => Math.round(s.hist[i].filter(q => q === k).length / Math.max(1, s.hist[i].length) * 100)
  const tone = k => ({ run: 'good', starve: 'muted', block: 'warn', stop: 'bad' })[k]
  const say = broken >= 0 ? `${STEPS[broken][0]} stands still. ${s.hall === broken ? 'Somebody is at it.' : 'Send the fitter.'}` : `${STEPS[slow][0]} sets the pace.`
  const belt = i => ({ w, h }) => { const many = Math.round(s.buf[i]), cols = n ? 20 : 6, rows = Math.ceil(ROOM / cols), cw = w / cols, ch = h / rows; return Array.from({ length: ROOM }, (_, k) => { const x = (k % cols) * cw + cw / 2, y = h - Math.floor(k / cols) * ch - ch / 2; return <Circle key={k} cx={x} cy={y} r={Math.min(cw, ch) * 0.34} fill={k < many ? many > 54 ? 'warn' : 'text' : 'line'} opacity={k < many ? 0.9 : 0.6} /> }) }
  const past = i => ({ w, h }) => s.hist[i].map((k, j) => <Rect key={j} x={j * w / 90} y={0} w={w / 90 + 0.3} h={h} fill={tone(k)} opacity={k === 'run' ? 0.75 : 1} />)
  const speed = d => setS(v => ({ ...v, speed: v.speed.map((q, i) => i === sel ? Math.max(200, Math.min(600, q + d)) : q) }))
  const rate = ({ w, h }) => { const X = i => i / 89 * (w - 36), Y = v => 6 + (1 - v / 480) * (h - 12); return (<>{[0, 200, 400].map(v => <Fragment key={v}><Line x1={0} x2={w - 36} y1={Y(v)} y2={Y(v)} stroke="line" /><Label x={w} y={Y(v)} anchor="end" base="middle" size={12} color="muted">{v}</Label></Fragment>)}<Poly points={s.rate.map((v, i) => [X(i), Y(Math.min(480, v))])} stroke="accent" strokeW={2.5} /></>) }
  return (
    <Col w="fill" minH={screen.height} pad={n ? [14, 18] : [44, 34]} gap={n ? 18 : 28} justify="center">
      <Row w="fill" wrap={n} gap={n ? 8 : 40} align="end"><Text grow minW={n ? 340 : 0} size={n ? 30 : 48} weight={600} leading={1.08} track={-1}>{say}</Text><Text size={n ? 'md' : 'lg'} color="muted"><Text color="text" weight={600}>{Math.round(mean)}</Text> bottles a minute, {Math.round(s.made).toLocaleString('en-US')} packed, {Math.round(s.lost)} broken</Text></Row>
      {n ? <Col w="fill" gap={0}>{STEPS.map(([name], i) => <Col key={name} w="fill" gap={7} pad={[0, 12]} border="line" borders="t" onPress={() => setSel(i)} label={`${name} ${SAY[s.state[i]]}`}><Draw w="fill" h={36} label="Bottles on the belt before it">{belt(i)}</Draw><Row w="fill" gap={8}><Dot tone={tone(s.state[i])} size={10} /><Text weight={sel === i ? 700 : 500} color={sel === i ? 'accent' : 'text'}>{name}</Text><Text size="sm" color="muted" grow>{SAY[s.state[i]]}</Text><Text weight={600}>{s.speed[i]}</Text></Row></Col>)}</Col>
        : <Row w="fill" gap={12} align="end">{STEPS.map(([name], i) => <Row key={name} grow gap={12} align="end"><Draw grow h={150} label={`Belt before ${name}`}>{belt(i)}</Draw><Col w={96} h={150} pad={12} gap={2} justify="between" radius="card" bg={sel === i ? 'accent' : 'surface'} border={tone(s.state[i])} borderW={sel === i ? 0 : 2} onPress={() => setSel(i)} label={`${name} ${SAY[s.state[i]]}`}><Text weight={600} color={sel === i ? 'onAccent' : 'text'}>{name}</Text><Text size={28} weight={600} leading={1.1} color={sel === i ? 'onAccent' : 'text'}>{s.speed[i]}</Text><Text size="sm" leading={1.25} color={sel === i ? 'onAccent' : s.state[i] === 'run' ? 'muted' : tone(s.state[i])}>{SAY[s.state[i]]}</Text></Col></Row>)}</Row>}
      <Row w="fill" wrap={n} gap={n ? 22 : 48} align="start">
        <Col w={n ? '100%' : 420} gap={12}><Text size="xl" weight={600}>{STEPS[sel][0]}</Text><Text color="muted" leading={1.45}>Built for {STEPS[sel][1]} a minute. {s.speed[sel] > STEPS[sel][1] ? 'It runs faster than it was built for and will jam more often.' : 'It ran'}{s.speed[sel] > STEPS[sel][1] ? '' : ` ${share(sel, 'run')}% of the last minute and a half, waited ${share(sel, 'starve')}% and was blocked ${share(sel, 'block')}%.`}</Text>
          <Row gap={8} wrap><Button icon="minus" onPress={() => speed(-10)}>Slower</Button><Button icon="plus" onPress={() => speed(10)}>Faster</Button><Button kind={s.hall === sel ? 'primary' : undefined} icon="wrench" onPress={() => setS(v => ({ ...v, hall: sel, stop: v.stop.map((q, i) => i === sel ? Math.min(q, 4) : q) }))}>{s.hall === sel ? 'Fitter is here' : 'Send the fitter'}</Button></Row></Col>
        <Col grow gap={6} minW={n ? 340 : 0}>{STEPS.map(([name], i) => <Row key={name} w="fill" gap={12}><Text w={48} size="sm" color={sel === i ? 'text' : 'muted'}>{name}</Text><Draw grow h={14} label={`${name}, the last ninety seconds`}>{past(i)}</Draw></Row>)}<Row w="fill" gap={14} wrap pad={[4, 0, 8, 60]}>{Object.keys(SAY).map(k => <Row key={k} gap={6}><Dot tone={tone(k)} size={8} /><Text size="sm" color="muted">{SAY[k]}</Text></Row>)}</Row><Draw w="fill" h={90} label="Bottles packed a minute">{rate}</Draw></Col>
      </Row>
    </Col>
  )
}
