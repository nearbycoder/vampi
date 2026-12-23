export const page = { title: 'String board', icon: 'compass', about: 'Thread around nails, by multiplying', style: {
  dark: true, colors: { bg: '#3b2418', surface: '#4a2f20', raised: '#5a3b29', line: '#7a563f', text: '#fbeedd', muted: '#d3b59b', accent: '#f0c46b', onAccent: '#3b2418' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 4, card: 6 } } }

const THREADS = [['Brass', '#f0c46b'], ['Cotton', '#fbf3e4'], ['Red', '#e8694a'], ['Blue', '#8cc3d6'], ['Sage', '#b7c98f']]
const FRAMES = ['Circle', 'Square', 'Heart', 'Leaf']
// Where nail number `t` of 1 stands, on a board that is 2 wide.
const spot = (frame, t) => {
  const a = t * Math.PI * 2 - Math.PI / 2
  if (frame === 'Circle') return [Math.cos(a) * 0.92, Math.sin(a) * 0.92]
  if (frame === 'Heart') { const u = t * Math.PI * 2; return [0.056 * 16 * Math.pow(Math.sin(u), 3), -0.056 * (13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u)) - 0.12] }
  if (frame === 'Leaf') { const s = Math.abs(((t + 0.25) % 1) * 2 - 1), y = 1 - s * 2, side = t < 0.25 || t >= 0.75 ? -1 : 1, x = (1 - y * y) * 0.62; return [side * x * -1, y * 0.92] }
  const q = (t * 4) % 4, k = q % 1 * 2 - 1, e = Math.floor(q); return [[k, -1], [1, k], [-k, 1], [-1, -k]][e].map(v => v * 0.88)
}
export const samples = { './boards': [{ name: 'Heart of a cup', frame: 'Circle', n: 180, by: 2, ink: 1 }, { name: 'Three petals', frame: 'Circle', n: 200, by: 4, ink: 0 }, { name: 'For Ilse', frame: 'Heart', n: 160, by: 3, ink: 2 }] }
const strings = (b, half) => Array.from({ length: b.n }, (_, i) => { const p = spot(b.frame, i / b.n), q = spot(b.frame, (i * b.by % b.n) / b.n); return [p, q].map(([x, y]) => [half + x * half, half + y * half]) })

export default function StringBoard() {
  const boards = useRecords('./boards')
  const [b, setB] = useSaved('board', { name: 'Untitled', frame: 'Circle', n: 200, by: 51, ink: 0 })
  const [cm, setCm] = useSaved('cm', 40)
  const [done, setDone] = useState(null)
  const slim = screen.narrow, size = slim ? 366 : Math.min(740, screen.height - 40), set = f => { setDone(null); setB(q => ({ ...q, ...f })) }
  const lines = useMemo(() => strings(b, 200), [b.frame, b.n, b.by])
  useInterval(() => setDone(d => (d + 1 >= b.n ? null : d + 1)), done === null ? null : 60)
  const shown = done === null ? lines : lines.slice(0, done + 1), here = done === null ? null : lines[done], to = done === null ? 0 : Math.round(done * b.by % b.n)
  const metres = lines.reduce((a, [p, q]) => a + Math.hypot(p[0] - q[0], p[1] - q[1]), 0) / 400 * cm / 100 * 1.08, loops = b.by - 1
  const board = (
    <Draw w={size} h={size} view={[400, 400]} label="String board">
      <Rect x={2} y={2} w={396} h={396} r={5} fill="#2b1910" /><Path d={Array.from({ length: 16 }, (_, i) => `M4 ${i * 25 + 12}C120 ${i * 25 + 4 + Math.sin(i * 2) * 9} 260 ${i * 25 + 22 + Math.cos(i * 3) * 8} 396 ${i * 25 + 10}`).join('')} stroke="#ffffff" strokeW={0.7} opacity={0.05} />
      <Path d={shown.map(([p, q]) => `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('')} stroke={THREADS[b.ink][1]} strokeW={0.45} opacity={0.85} />
      <Path d={lines.map(([p]) => `M${p[0].toFixed(1)} ${p[1].toFixed(1)}h.1`).join('')} stroke="#e9d7bf" strokeW={Math.min(3.4, 420 / b.n)} />
      {here && <><Line x1={here[0][0]} y1={here[0][1]} x2={here[1][0]} y2={here[1][1]} stroke="#ffffff" strokeW={1.6} />{here.map((p, i) => <Circle key={i} cx={p[0]} cy={p[1]} r={5} fill={i ? 'accent' : '#ffffff'} />)}</>}
    </Draw>
  )
  const Dial = ({ name, k, min, max, note }) => <Col w="fill" gap={4}><Row w="fill" align="baseline" gap={10}><Text grow>{name}</Text><Text size="sm" color="muted">{note}</Text><Text size={24} weight={600}>{b[k]}</Text></Row><Row w="fill" gap={8}><Button size="sm" icon="minus" label={`${name}, one less`} onPress={() => set({ [k]: Math.max(min, b[k] - 1) })} /><Col grow><Slider label={name} min={min} max={max} value={b[k]} onChange={v => set({ [k]: v })} /></Col><Button size="sm" icon="plus" label={`${name}, one more`} onPress={() => set({ [k]: Math.min(max, b[k] + 1) })} /></Row></Col>
  const panel = (
    <Col w={slim ? 'fill' : 360} gap={slim ? 20 : 26}>
      {done === null ? <Col gap={4} w="fill"><Text size={slim ? 32 : 44} font="title" weight={600} leading={1.05}>{`Times ${b.by}`}</Text><Text color="muted">{`From every nail the thread goes to ${b.by} times its number.${b.frame === 'Circle' && loops > 0 && loops < 12 ? ` It leaves ${loops === 1 ? 'one hollow' : `${loops} hollows`}.` : ''}`}</Text></Col>
        : <Col gap={4} w="fill"><Text size={slim ? 32 : 44} font="title" weight={600} leading={1.05}>{`${done} to ${to}`}</Text><Text color="muted">{`${b.n - done - 1} strings left`}</Text></Col>}
      <Dial name="Multiply by" k="by" min={2} max={100} /><Dial name="Nails" k="n" min={40} max={300} note={`${(cm * 10 * 2.9 / b.n).toFixed(0)} mm apart`} />
      <Row w="fill" gap={6}>{FRAMES.map(f => <Button key={f} grow kind={b.frame === f ? 'primary' : 'outline'} onPress={() => set({ frame: f })}>{f}</Button>)}</Row>
      <Row w="fill" gap={12}>{THREADS.map(([n, c], i) => <Stack key={n} w={40} h={44} align="center" justify="center" label={`Thread ${n}`} tip={n} onPress={() => set({ ink: i })}><Draw w={34} h={40}><Rect x={5} y={0} w={24} h={6} r={2} fill="line" /><Rect x={8} y={6} w={18} h={28} fill={c} /><Path d="M8 12H26M8 18H26M8 24H26M8 30H26" stroke="#3b2418" strokeW={1} opacity={0.35} /><Rect x={5} y={34} w={24} h={6} r={2} fill="line" />{b.ink === i && <Rect x={1} y={0} w={32} h={40} r={3} stroke="text" strokeW={2} />}</Draw></Stack>)}<Space /><Col gap={0} align="end"><Text weight={600} size={20}>{`${metres.toFixed(1)} m`}</Text><Text size="sm" color="muted">of thread</Text></Col></Row>
      <Row w="fill" gap={12}><Text color="muted" grow>Board, cm across</Text><Stepper value={cm} min={15} max={120} step={5} onChange={setCm} /></Row>
      <Row w="fill" gap={8}><Button kind="primary" icon={done === null ? 'play' : 'stop'} onPress={() => setDone(done === null ? 0 : null)}>{done === null ? 'String it' : 'Show it all'}</Button><Button icon="plus" onPress={() => boards.add({ ...b, name: `${b.frame}, times ${b.by}` })}>Keep</Button></Row>
      <Row w="fill" gap={12} wrap>{boards.map(q => <Col key={q.id} w={slim ? 78 : 80} gap={4}><Draw w={78} h={78} view={[400, 400]} bg="#2b1910" radius={3} label={`Open ${q.name}`} onPress={() => { setDone(null); setB({ name: q.name, frame: q.frame, n: q.n, by: q.by, ink: q.ink }) }}><Path d={strings(q, 200).filter((_, i) => i % 2 === 0).map(([a, z]) => `M${a[0].toFixed(0)} ${a[1].toFixed(0)}L${z[0].toFixed(0)} ${z[1].toFixed(0)}`).join('')} stroke={THREADS[q.ink][1]} strokeW={1.6} opacity={0.8} /></Draw><Row w="fill" gap={2}><Text size="xs" color="muted" grow lines={1}>{q.name}</Text><Icon name="close" size={12} color="muted" label={`Remove ${q.name}`} onPress={() => boards.remove(q.id)} /></Row></Col>)}</Row>
    </Col>
  )
  return slim ? <Col w="fill" align="center" gap={20} pad={[12, 14]}>{board}<Col pad={[6, 0]}>{panel}</Col></Col> : <Row w="fill" minH={screen.height} justify="center" gap={56} pad={20}>{board}{panel}</Row>
}
