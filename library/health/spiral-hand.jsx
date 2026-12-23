export const page = { title: 'Spiral', icon: 'pen', about: 'Trace one line and compare it with last week', style: {
  dark: false, colors: { bg: '#f8f9fb', surface: '#ffffff', raised: '#e9ecf3', line: '#c5ccdc', text: '#182038', muted: '#5f6a85', accent: '#2338c4', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'serif' }, sizes: { sm: 13, md: 15, lg: 18 }, radius: { control: 6, card: 8 } } }

const TURNS = 3, END = TURNS * 2 * Math.PI, A = 0.05, B = (0.94 - A) / END
// A point on the guide, in a circle of radius one.
const guide = t => { const r = A + B * t; return [r * Math.cos(t), r * Math.sin(t)] }
// How far a point is from the nearest turn of the guide.
const off = ([x, y]) => { const r = Math.hypot(x, y), a = (Math.atan2(y, x) + 2 * Math.PI) % (2 * Math.PI); return Math.min(...[0, 1, 2].map(k => Math.abs(r - (A + B * (a + k * 2 * Math.PI))))) }
const rate = p => Math.round(p.reduce((s, q) => s + off(q), 0) / Math.max(1, p.length) * 1000) / 10
const drawn = (amp, seed) => Array.from({ length: 90 }, (_, i) => { const t = i / 89 * END, [x, y] = guide(t), k = amp * (Math.sin(i * 1.9 + seed) + 0.6 * Math.sin(i * 0.7 + seed * 2)); return [Math.round((x + k * Math.cos(t)) * 1000) / 1000, Math.round((y + k * Math.sin(t)) * 1000) / 1000] })
const S = [[1, 0.012, 'Right', 14], [4, 0.018, 'Right', 16], [8, 0.015, 'Right', 13], [12, 0.024, 'Right', 19], [3, 0.03, 'Left', 21], [10, 0.034, 'Left', 24]]
export const samples = { './lines': S.map(([ago, amp, hand, sec]) => { const points = drawn(amp, ago); return { day: today(-ago), hand, sec, points, score: rate(points) } }) }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), short = d => (d === today() ? 'Today' : `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`)

export default function Spiral() {
  const lines = useRecords('./lines')
  const [hand, setHand] = useSaved('hand', 'Right')
  const [pts, setPts] = useState([])
  const [begin, setBegin] = useState(0)
  const [over, setOver] = useState(null)
  const narrow = screen.narrow, size = narrow ? screen.width - 24 : Math.min(740, screen.height - 40), c = size / 2, list = lines.where({ hand }).by('-day'), last = list[0], shown = lines.get(over)
  const path = (p, k = c, m = c) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${(m + x * k * 0.96).toFixed(1)} ${(m + y * k * 0.96).toFixed(1)}`).join('')
  const trace = e => {
    const p = [Math.round((e.x - c) / c / 0.96 * 1000) / 1000, Math.round((e.y - c) / c / 0.96 * 1000) / 1000]
    if (e.phase === 'start') { setBegin(now()); setPts([p]); setOver(null); return }
    const all = [...pts, p]; setPts(all)
    if (e.phase === 'end') {
      const thin = all.filter((_, i) => i % Math.ceil(all.length / 160) === 0)
      if (all.length > 12) setOver(lines.add({ day: today(), hand, sec: Math.max(1, Math.round((now() - begin) / 1000)), points: thin, score: rate(thin) }))
      setPts([])
    }
  }
  const usual = list.length ? list.slice(0, 6).reduce((a, l) => a + l.score, 0) / Math.min(6, list.length) : 0, view = shown ?? null, top = Math.max(4, ...list.map(l => l.score)), Flow = narrow ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={narrow ? 16 : 60} pad={narrow ? [12, 16] : [36, 20]}>
      <Draw w={size} h={size} onDrag={trace} label="Trace the spiral from the middle outwards" cursor="crosshair">
        <Path d={path(Array.from({ length: 181 }, (_, i) => guide(i / 180 * END)))} stroke="raised" strokeW={narrow ? 16 : 26} />
        <Path d={path(Array.from({ length: 181 }, (_, i) => guide(i / 180 * END)))} stroke="line" strokeW={1.2} dash={[2, 6]} />
        <Circle cx={c + A * c} cy={c} r={7} fill="accent" /><Circle cx={c + guide(END)[0] * c * 0.96} cy={c} r={7} fill="bg" stroke="accent" strokeW={2.5} />
        {view && !pts.length && <Path d={path(view.points)} stroke="accent" strokeW={narrow ? 2.6 : 3.4} />}
        {pts.length > 1 && <Path d={path(pts)} stroke="accent" strokeW={narrow ? 2.6 : 3.4} />}
      </Draw>
      <Col w={narrow ? 'fill' : 340} gap={narrow ? 16 : 28}>
        <Col gap={6}>
          <Text font="title" size={narrow ? 26 : 36} leading={1.15}>{pts.length ? 'Slowly, to the open ring' : view ? `${view.score} off the line` : 'Start at the dot and follow the band'}</Text>
          <Text color="muted">{view ? `${short(view.day)}, ${view.hand.toLowerCase()} hand, ${view.sec} seconds. Your usual is ${usual.toFixed(1)}.` : 'Rest the arm the same way each time. The number is the mean distance from the middle of the band, in hundredths of its radius.'}</Text>
        </Col>
        <Row w="hug" gap={8}><Choice value={hand} options={['Left', 'Right']} onChange={h => { setHand(h); setOver(null) }} />{view ? <><Button kind="primary" onPress={() => setOver(null)}>New line</Button><Button kind="quiet" icon="trash" label="Remove this line" onPress={() => { lines.remove(view.id); setOver(null) }} /></> : last && <Button onPress={() => setOver(last.id)}>Show the last</Button>}</Row>
        <Draw w="fill" h={92} label="Distance over time">{({ w }) => { const old = [...list].reverse().slice(-12), x = i => (old.length < 2 ? w / 2 : 8 + i * (w - 16) / (old.length - 1)), y = v => 78 - v / top * 66; return <>
          <Line x1={0} x2={w} y1={78} y2={78} stroke="text" strokeW={1.2} />
          {old.length > 1 && <Path d={old.map((l, i) => `${i ? 'L' : 'M'}${x(i)} ${y(l.score)}`).join('')} stroke="line" strokeW={2} />}
          {old.map((l, i) => <Circle key={l.id} cx={x(i)} cy={y(l.score)} r={l.id === over ? 7 : 4.5} fill={l.id === over ? 'accent' : 'text'} />)}
          <Label x={0} y={91} size={11} color="muted">{old.length ? short(old[0].day) : ''}</Label></> }}</Draw>
        <Grid cols={narrow ? 4 : 3} gap={10}>
          {list.slice(0, narrow ? 4 : 6).map(l => (
            <Col key={l.id} w="fill" gap={4} align="center" onPress={() => setOver(l.id)} label={`${short(l.day)}, ${l.score}`}>
              <Draw w={narrow ? 78 : 100} h={narrow ? 78 : 100} bg="surface" radius={8}><Path d={path(l.points, narrow ? 36 : 46, narrow ? 39 : 50)} stroke={l.id === over ? 'accent' : 'text'} strokeW={1.3} /></Draw>
              <Text size={12} color="muted">{short(l.day)}</Text>
            </Col>))}
        </Grid>
      </Col>
    </Flow>
  )
}
