export const page = { title: 'Crossing', icon: 'train', about: 'Walk across a city of tram lines', style: {
  dark: false, colors: { bg: '#fbfaf6', surface: '#ffffff', raised: '#ecebe5', line: '#d5d3ca', text: '#16181a', muted: '#67696b', accent: '#0d62c9', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 22, card: 6 } } }

const LINES = ['#e2231a', '#0d62c9', '#f2a900', '#00843d', '#8c4799', '#00a3ad'], WATER = '#bfe3ef'
const view = () => { const s = screen.narrow ? screen.width / 7 : 72; return { s, C: screen.width / s, R: screen.height / s } }
const rnd = (a, b) => a + Math.random() * (b - a)
// A row is pavement, a tram line or a canal. Everything on a row moves together and comes round again.
function row(i, last) {
  if (i < 3) return { i, kind: 'walk' }
  const kind = last.kind === 'walk' ? (i > 8 && Math.random() < 0.3 ? 'canal' : 'tram') : last.run > Math.min(4, 1 + i / 14) || Math.random() < 0.34 ? 'walk' : last.kind
  if (kind === 'walk') return { i, kind, run: 0, bench: Math.random() < 0.6 ? Math.floor(rnd(0, view().C)) : -1 }
  const len = kind === 'canal' ? Math.floor(rnd(2, 4)) + 0.6 : Math.floor(rnd(1, 4)) + 0.7, span = len + (kind === 'canal' ? rnd(1.4, 2.2) : rnd(2.8, 5.2) - Math.min(0.8, i / 90))
  return { i, kind, run: (last.kind === kind ? last.run : 0) + 1, dir: last.kind === kind ? -last.dir : Math.random() < 0.5 ? 1 : -1, v: kind === 'canal' ? rnd(0.012, 0.024) : rnd(0.022, 0.05) + Math.min(0.03, i / 2600), len, span, at: rnd(0, 9), no: Math.floor(rnd(0, 6)), }
}
function fresh() {
  const rows = [row(0, {})]
  for (let i = 1; i < 26; i++) rows.push(row(i, rows.at(-1)))
  return { rows, x: Math.floor(view().C / 2) + 0.5, r: 1, sx: Math.floor(view().C / 2) + 0.5, sr: 1, cam: 0, t: 0, far: 1, state: 'ready' }
}
const cars = (q, t, C) => { const a = (((q.at + q.dir * q.v * t) % q.span) + q.span) % q.span, out = []; for (let x = a - q.span; x < C + 1; x += q.span) out.push(x); return out }
const over = (q, t, x, C, edge) => cars(q, t, C).some(a => x > a - edge && x < a + q.len + edge)

function tick(n) {
  const { C } = view(), here = n.rows.find(q => q.i === n.r)
  n.t += 1
  n.sx += (n.x - n.sx) * 0.4; n.sr += (n.r - n.sr) * 0.4
  if (n.state !== 'play') return
  if (here.kind === 'canal') { n.x += here.dir * here.v; n.sx += here.dir * here.v }
  n.cam += Math.max(0.004 + Math.min(0.008, n.far / 9000), (n.r - 4 - n.cam) * 0.05)
  if (here.kind === 'tram' && over(here, n.t, n.x, C, 0.2)) { n.state = 'over'; n.why = `Line ${here.no + 1} did not stop` }
  if (here.kind === 'canal' && !over(here, n.t, n.x, C, 0.12)) { n.state = 'over'; n.why = 'Into the canal' }
  if (n.x < 0 || n.x > C || n.r < n.cam - 0.6) { n.state = 'over'; n.why = 'The city moved on' }
  while (n.rows.at(-1).i < n.r + 20) n.rows = [...n.rows, row(n.rows.at(-1).i + 1, n.rows.at(-1))].filter(q => q.i > n.cam - 3)
}

export default function Crossing() {
  const [g, setG] = useState(fresh)
  const [best, setBest] = useSaved('best', 0)
  const { s, C, R } = view(), small = screen.narrow, from = useRef(null)
  const act = f => setG(o => { const n = { ...o }; f(n); return n })
  const step = (dx, dr) => act(n => {
    if (n.state === 'over') return
    n.state = 'play'
    const to = n.rows.find(q => q.i === n.r + dr), x = Math.max(0.5, Math.min(C - 0.5, n.x + dx))
    if (!to || (to.kind === 'walk' && to.bench >= 0 && Math.abs(to.bench + 0.5 - x) < 0.6)) return
    n.x = to.kind === 'canal' ? x : Math.floor(x) + 0.5; n.r += dr; n.far = Math.max(n.far, n.r)
  })
  const go = () => (g.state === 'over' ? setG({ ...fresh(), state: 'play' }) : step(0, 1))
  useInterval(() => act(tick), g.state === 'over' ? null : 25)
  useEffect(() => { if (g.state === 'over' && g.far - 1 > best) setBest(g.far - 1) }, [g.state])
  useKey('up', () => step(0, 1)); useKey('down', () => step(0, -1)); useKey('left', () => step(-1, 0)); useKey('right', () => step(1, 0)); useKey(['space', 'enter'], go)
  const swipe = e => {
    if (e.phase === 'start') from.current = true
    const far = Math.max(Math.abs(e.dx), Math.abs(e.dy))
    if (from.current && far > 26) { from.current = false; Math.abs(e.dx) > Math.abs(e.dy) ? step(Math.sign(e.dx), 0) : step(0, e.dy < 0 ? 1 : -1) }
  }
  const y = r => (R - 1.6 - (r - g.cam)) * s, seen = g.rows.filter(q => q.i > g.cam - 2.5 && q.i < g.cam + R + 1)
  return (
    <Stack w="fill" h={screen.height} clip>
      <Draw w={screen.width} h={screen.height} onDrag={swipe} onPress={go} label="City">
        {seen.map(q => { const c = LINES[q.no], mid = y(q.i) + s / 2
          if (q.kind === 'walk') return <Fragment key={q.i}><Rect x={0} y={y(q.i)} w={C * s} h={s + 1} fill="raised" />{q.bench >= 0 && <Rect x={(q.bench + 0.16) * s} y={mid - s * 0.2} w={s * 0.68} h={s * 0.4} r={s * 0.08} fill="#7fa37a" />}</Fragment>
          const list = cars(q, g.t, C)
          return <Fragment key={q.i}>
            {q.kind === 'canal' ? <Rect x={0} y={y(q.i)} w={C * s} h={s + 1} fill={WATER} /> : <><Line x1={0} x2={C * s} y1={mid} y2={mid} stroke={c} strokeW={s * 0.16} cap="butt" />{[0.12, 0.62].map((f, i) => { const x = C * s * f + (q.no * 37) % 90; return <Circle key={i} cx={x} cy={mid} r={s * 0.13} fill="#ffffff" stroke="text" strokeW={2.5} /> })}</>}
            {list.map((x, i) => q.kind === 'canal' ? <Fragment key={'b' + i}><Rect x={x * s} y={mid - s * 0.36} w={q.len * s} h={s * 0.72} r={s * 0.3} fill="#7a5a3c" /><Rect x={(x + 0.2) * s} y={mid - s * 0.22} w={(q.len - 0.4) * s} h={s * 0.44} r={s * 0.14} fill="#c49a68" /></Fragment>
              : <Fragment key={'c' + i}><Rect x={x * s} y={mid - s * 0.34} w={q.len * s} h={s * 0.68} r={s * 0.16} fill={c} /><Rect x={(x + 0.14) * s} y={mid - s * 0.18} w={(q.len - 0.28) * s} h={s * 0.36} r={s * 0.06} fill="#ffffff" opacity={0.92} /></Fragment>)}
            {q.kind === 'tram' && list[1] > -q.len / 3 && list[1] + q.len * 0.7 < C && <Label x={(list[1] + q.len / 2) * s} y={mid + 1} anchor="center" base="middle" size={s * 0.24} font="grotesk" weight={700} color={q.no === 2 ? '#8a5f00' : c}>{`${q.no + 1}`}</Label>}
          </Fragment> })}
        <Circle cx={g.sx * s} cy={y(g.sr) + s / 2} r={s * 0.25} fill={g.state === 'over' ? 'muted' : 'text'} /><Circle cx={g.sx * s} cy={y(g.sr) + s / 2} r={s * 0.1} fill="#ffffff" />
      </Draw>
      <Row w="hug" x={small ? 14 : 28} y={small ? 14 : 28} gap={14} pad={[18, 10]} bg="text" radius={small ? 26 : 34}>
        <Text size={small ? 34 : 48} weight={700} leading={1} color="surface">{g.far - 1}</Text>
        <Col gap={0}><Text size={13} color="surface">{g.far === 2 ? 'street crossed' : 'streets crossed'}</Text><Text size={13} color="surface" opacity={0.65}>{`Best ${best}`}</Text></Col>
      </Row>
      {g.state !== 'play' && <Col w="fill" h="fill" align="center" justify="center" pad={20}><Col w="hug" bg="surface" radius={8} pad={[30, 24]} gap={12} align="center" shadow={{ y: 8, blur: 30, color: '#00000033' }}>
        <Text size={24} weight={700}>{g.state === 'over' ? g.why : 'Crossing'}</Text><Text size={15} color="muted" align="center" maxW={270}>{g.state === 'over' ? `${g.far - 1} streets. ${g.far - 1 >= best ? 'Nobody here has gone farther.' : ''}` : small ? 'Tap to step forward, swipe to step any other way. Barges carry you.' : 'Arrow keys step. Trams do not stop, barges carry you.'}</Text>
        <Button kind="primary" size="lg" onPress={go}>{g.state === 'over' ? 'Cross again' : 'Set off'}</Button></Col></Col>}
    </Stack>
  )
}
