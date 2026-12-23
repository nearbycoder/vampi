export const page = { title: 'Lynx and hare', icon: 'paw', about: 'Hunters and hunted, round and round', style: {
  dark: false, colors: { bg: '#f1f3f2', surface: '#ffffff', raised: '#e2e7e6', line: '#c3cbca', text: '#14201f', muted: '#56645f', accent: '#b3401c', onAccent: '#ffffff' },
  fonts: { body: 'slab', title: 'slab' }, sizes: { xs: 12, sm: 14, md: 16, lg: 18, xl: 22, title: 34, hero: 60 }, radius: { control: 17, card: 0 } } }

const MAX_H = 120, MAX_L = 60, STEP = 0.05
// Lotka and Volterra: hares grow at `birth`, are caught at `hunt`; lynxes gain a fifth of that and starve at `starve`.
const slope = (h, l, k) => [h * (k.birth - k.hunt * l), l * (0.2 * k.hunt * h - k.starve)]
const step = ([h, l], k, dt = STEP) => {
  const [a, b] = slope(h, l, k), [c, d] = slope(h + a * dt / 2, l + b * dt / 2, k), [e, f] = slope(h + c * dt / 2, l + d * dt / 2, k), [g, i] = slope(h + e * dt, l + f * dt, k)
  return [Math.max(0.01, h + dt * (a + 2 * c + 2 * e + g) / 6), Math.max(0.01, l + dt * (b + 2 * d + 2 * f + i) / 6)]
}
const course = (start, k, steps) => { const l = [start]; for (let i = 0; i < steps; i++) l.push(step(l.at(-1), k)); return l }

export default function LynxAndHare() {
  const [k, setK] = useSaved('rates', { birth: 0.9, hunt: 0.04, starve: 0.4 })
  const [start, setStart] = useSaved('start', [30, 12])
  const [i, setI] = useState(150)
  const [run, setRun] = useState(true)
  const n = screen.narrow, years = 24, all = useMemo(() => course(start, k, years / STEP), [start, k])
  const mid = [k.starve / (0.2 * k.hunt), k.birth / k.hunt]
  const rings = useMemo(() => [0.86, 0.68, 0.5, 0.32, 0.17].map(q => course([mid[0] * q, mid[1] * q], k, 220)), [k])
  useInterval(() => setI(j => (j + 1) % all.length), run ? 50 : null)
  const [hares, lynx] = all[i]
  let turn = 0 // the first time the course comes back round the middle
  for (let j = 2, seen = 0; j < all.length; j++) if (all[j - 1][1] < mid[1] && all[j][1] >= mid[1]) { if (seen) { turn = (j - seen) * STEP; break } seen = j }
  const pick = e => { setStart([Math.max(2, Math.round(e.x / e.w * MAX_H)), Math.max(1, Math.round((1 - e.y / e.h) * MAX_L))]); setI(0) }
  const phase = ({ w, h }) => {
    const P = l => l.map(([a, b], j) => `${j ? 'L' : 'M'}${(a / MAX_H * w).toFixed(1)} ${((1 - b / MAX_L) * h).toFixed(1)}`).join(''), at = ([a, b]) => ({ cx: a / MAX_H * w, cy: (1 - b / MAX_L) * h })
    return (
      <>
        {rings.map((r, j) => <Path key={j} d={P(r)} stroke="line" strokeW={1.3} />)}
        <Path d={P(all.slice(0, turn ? Math.ceil(turn / STEP) + 2 : 480))} stroke="text" strokeW={2.4} />
        <Path d={`M0 ${(1 - mid[1] / MAX_L) * h}H${w}M${mid[0] / MAX_H * w} 0V${h}`} stroke="muted" strokeW={1} dash={[2, 6]} />
        <Path d={P(all.slice(Math.max(0, i - 26), i + 1))} stroke="accent" strokeW={5} />
        <Circle {...at(start)} r={4.5} fill="bg" stroke="text" strokeW={2} />
        <Circle {...at(all[i])} r={9} fill="accent" stroke="bg" strokeW={3} />
        <Label x={w - 4} y={h - 10} anchor="end" size={14} color="muted">more hares</Label><Label x={8} y={18} size={14} color="muted">more lynxes</Label>
      </>
    )
  }
  const time = ({ w, h }) => {
    const X = j => j / (all.length - 1) * w, line = (q, max) => all.map((p, j) => `${j ? 'L' : 'M'}${X(j).toFixed(1)} ${((1 - p[q] / max) * (h - 26) + 4).toFixed(1)}`).join('')
    return (
      <>
        <Path d={`${line(0, MAX_H)}L${w} ${h - 22}L0 ${h - 22}Z`} fill="raised" />
        <Path d={line(0, MAX_H)} stroke="text" strokeW={2} /><Path d={line(1, MAX_H)} stroke="accent" strokeW={2.4} />
        <Line x1={X(i)} x2={X(i)} y1={0} y2={h - 22} stroke="text" strokeW={1} />
        <Path d={`M0 ${h - 22}H${w}`} stroke="text" strokeW={1} />
        {[0, 4, 8, 12, 16, 20].map(y => <Label key={y} x={y / years * w + (y ? 0 : 1)} y={h - 5} anchor={y ? 'center' : 'start'} size={13} color="muted">{y ? y : 'year 0'}</Label>)}
      </>
    )
  }
  const Rate = ({ name, id, min, max, show }) => <Col gap={2}><Row w="fill"><Text grow color="muted">{name}</Text><Text>{show(k[id])}</Text></Row><Slider label={name} min={min} max={max} step={(max - min) / 40} value={k[id]} onChange={v => setK({ ...k, [id]: v })} /></Col>
  return (
    <Col w="fill" minH={screen.height} pad={n ? 18 : [52, 36]} gap={n ? 22 : 26}>
      <Row w="fill" gap={n ? 18 : 56} align="stretch" wrap={n}>
        <Col w={n ? '100%' : 560} border="text" borderW={1.5} bg="surface"><Draw w="fill" h={n ? 330 : 420} label="Press to choose how many there are" cursor="crosshair" onPress={pick}>{phase}</Draw></Col>
        <Col grow gap={n ? 14 : 20} justify="between" minW={280}>
          <Row w="fill" gap={24} align="start">
            <Col grow gap={0}><Text size={n ? 64 : 104} weight={600} leading={0.95}>{Math.round(hares)}</Text><Text size="lg">thousand hares</Text></Col>
            <Col grow gap={0}><Text size={n ? 64 : 104} weight={600} leading={0.95} color="accent">{Math.round(lynx)}</Text><Text size="lg" color="accent">thousand lynxes</Text></Col>
          </Row>
          <Text size={n ? 'lg' : 'xl'} leading={1.45}>{turn ? `The two return to where they were every ${turn.toFixed(1)} years. ` : ''}Over a full round the average is always {Math.round(mid[0])} thousand hares and {Math.round(mid[1])} thousand lynxes, wherever you begin.</Text>
          <Row gap={8}><Button kind="primary" icon={run ? 'pause' : 'play'} onPress={() => setRun(!run)}>{run ? 'Hold' : 'Go on'}</Button><Button kind="quiet" icon="undo" onPress={() => { setK({ birth: 0.9, hunt: 0.04, starve: 0.4 }); setStart([30, 12]) }}>As it was</Button></Row>
        </Col>
      </Row>
      <Draw w="fill" h={n ? 150 : 170} label="Years" cursor="ew-resize" onPress={e => setI(Math.round(e.x / e.w * (all.length - 1)))} onDrag={e => setI(Math.max(0, Math.min(all.length - 1, Math.round(e.x / e.w * (all.length - 1)))))}>{time}</Draw>
      <Grid cols={n ? 1 : 3} gap={n ? 12 : 40}>
        <Rate name="Hares born, a year" id="birth" min={0.4} max={1.6} show={v => `${Math.round(v * 100)} %`} /><Rate name="Caught by a lynx" id="hunt" min={0.03} max={0.07} show={v => `${(v * 100).toFixed(1)} %`} />
        <Rate name="Lynxes that starve" id="starve" min={0.2} max={0.6} show={v => `${Math.round(v * 100)} %`} />
      </Grid>
    </Col>
  )
}
