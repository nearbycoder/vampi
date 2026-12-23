export const page = { title: 'Two drum press', icon: 'printer', about: 'Two inks, never quite in register', style: {
  dark: false, colors: { bg: '#eceae4', surface: '#fbf8ef', raised: '#dfdcd3', line: '#c5c1b5', text: '#2d2b3a', muted: '#6a6775', accent: '#ff4c65', onAccent: '#2d2b3a' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 6, card: 2 } } }

const INKS = [['Fluo pink', '#ff4c8b'], ['Blue', '#0b67c2'], ['Yellow', '#ffd400'], ['Green', '#00a267'], ['Orange', '#ff7043'], ['Teal', '#00838a'], ['Violet', '#7c5ab8'], ['Black', '#35323f']]
// Each plate is a list of shapes on 300 by 380. The first list goes on the left drum, the second on the right one.
const c = (x, y, r) => `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`
const PLATES = {
  Coast: [[c(196, 112, 62), 'M0 262C60 226 110 282 170 254S260 220 300 246V380H0Z'], ['M0 214C54 176 92 210 142 190S236 132 300 176V268C230 246 190 292 130 278S40 262 0 290Z', 'M0 330C60 310 100 344 160 326S260 306 300 326V340C240 324 200 352 150 340S50 330 0 346Z', 'M196 30v-14M140 56l-10-10M252 56l10-10']],
  Fruit: [[c(112, 236, 72), c(204, 214, 66), 'M30 300H270V318H30Z'], [c(138, 226, 72), 'M150 160C146 118 160 84 196 60L204 68C176 92 164 124 166 160Z', 'M196 66C226 38 262 48 272 78C240 96 212 92 196 66Z', 'M30 330H270V336H30Z']],
  Vase: [['M104 210C70 250 74 330 118 350H182C226 330 230 250 196 210V186H104Z', c(150, 82, 40), c(78, 124, 30), c(228, 118, 34)], ['M147 90h7v110h-7Z', 'M80 126l64 70 5-5-60-70Z', 'M226 120l-70 72 5 6 72-72Z', c(150, 82, 15), c(78, 124, 11), c(228, 118, 12), 'M86 262H214C216 274 217 286 215 298H85C83 286 84 274 86 262Z']],
  Blocks: [['M30 40H170V180H30Z', 'M150 220A80 80 0 0 0 150 350Z', c(228, 268, 44)], ['M100 110H240V200H100Z', 'M150 220H190V350H150Z', 'M30 220L110 350H30Z', c(222, 74, 30)]],
}
const move = (d, dx, dy) => d.replace(/([MLHVCSAZl hvz])([^A-Za-z]*)/g, (m, k, v) => {
  const n = (v.match(/-?[\d.]+/g) ?? []).map(Number)
  if (/[a-z]/.test(k) || k === 'Z' || k === ' ') return m
  if (k === 'H') return k + n.map(x => x + dx).join(' ')
  if (k === 'V') return k + n.map(y => y + dy).join(' ')
  if (k === 'A') return k + [n[0], n[1], n[2], n[3], n[4], n[5] + dx, n[6] + dy].join(' ')
  return k + n.map((x, i) => x + (i % 2 ? dy : dx)).join(' ')
})
export const samples = { './prints': [
  { no: 1, plate: 'Coast', a: 0, b: 1, dx: 4, dy: -3, day: '2026-12-19' }, { no: 2, plate: 'Coast', a: 4, b: 5, dx: -5, dy: 2, day: '2026-12-19' }, { no: 3, plate: 'Fruit', a: 2, b: 3, dx: 3, dy: 5, day: '2026-12-21' }, { no: 4, plate: 'Vase', a: 0, b: 6, dx: 6, dy: 1, day: '2026-12-22' },
] }
const Sheet2 = ({ p, w, big, ...rest }) => (
  <Draw w={w} h={Math.round(w * 400 / 320)} view={[320, 400]} bg="surface" radius={1} {...rest}>
    {PLATES[p.plate][0].map((d, i) => <Path key={'a' + i} d={move(d, 10, 10)} fill={INKS[p.a][1]} opacity={0.94} />)}
    {PLATES[p.plate][1].map((d, i) => <Path key={'b' + i} d={move(d, 10 + p.dx, 10 + p.dy)} fill={INKS[p.b][1]} stroke={/^M196 30/.test(d) ? INKS[p.b][1] : undefined} strokeW={4} opacity={0.8} />)}
    <Path d="M0 0H320V10H0ZM0 390H320V400H0ZM0 0H10V400H0ZM310 0H320V400H310Z" fill="surface" />
    {big && [[5, 0], [5 + p.dx, p.dy]].map(([x, y], i) => <Path key={i} d={`M${x + 150} ${y + 395}h10m-5 -5v10M${x} ${y + 200}h6m-3 -3v6`} stroke={INKS[i ? p.b : p.a][1]} strokeW={0.8} />)}
  </Draw>
)

function Drum({ side, ink, onPick, slim }) {
  const [name, hex] = INKS[ink]
  return (
    <Col w={slim ? undefined : 190} grow={slim} gap={12}>
      <Draw w="fill" h={slim ? 74 : 150} label={`Next ink on ${side}`} onPress={() => onPick((ink + 1) % INKS.length)}>
        {({ w, h }) => <>
          <Rect x={0} y={h * 0.12} w={w} h={h * 0.76} fill={hex} /><Rect x={0} y={h * 0.2} w={w} h={h * 0.1} fill="#ffffff55" /><Rect x={0} y={h * 0.7} w={w} h={h * 0.18} fill="#00000022" />
          <Rect x={0} y={0} w={14} h={h} r={3} fill="text" /><Rect x={w - 14} y={0} w={14} h={h} r={3} fill="text" />
        </>}
      </Draw>
      <Col gap={1}><Text size="sm" color="muted">{side}</Text><Text size="lg" weight={600}>{name}</Text></Col>
      <Grid cols={slim ? 4 : 4} gap={6}>{INKS.map(([n, h], i) => <Col key={n} h={slim ? 34 : 28} radius={14} bg={h} border={i === ink ? 'text' : h} borderW={i === ink ? 3 : 0} label={n} tip={n} onPress={() => onPick(i)} />)}</Grid>
    </Col>
  )
}

export default function TwoDrumPress() {
  const prints = useRecords('./prints', { sort: '-no' })
  const [job, setJob] = useSaved('job', { plate: 'Coast', a: 0, b: 1, dx: 5, dy: -4 })
  const slim = screen.narrow, w = slim ? 270 : 372, set = f => setJob(j => ({ ...j, ...f }))
  const start = useRef([0, 0])
  const shift = e => {
    if (e.phase === 'start') start.current = [job.dx, job.dy]
    const lim = v => Math.max(-14, Math.min(14, Math.round(v * 2) / 2)), k = 320 / e.w
    set({ dx: lim(start.current[0] + e.dx * k), dy: lim(start.current[1] + e.dy * k) })
  }
  const slip = () => Math.round((Math.random() - 0.5) * 6) / 2
  const pull = () => prints.add({ ...job, dx: job.dx + slip(), dy: job.dy + slip(), no: (prints[0]?.no ?? 0) + 1, day: today() })
  const drumA = <Drum side="First drum" ink={job.a} onPick={a => set({ a })} slim={slim} />, drumB = <Drum side="Second drum" ink={job.b} onPick={b => set({ b })} slim={slim} />
  const sheet = (
    <Col w="hug" align="center" gap={12}>
      <Col w="hug" shadow={{ y: 6, blur: 18, color: '#2d2b3a33' }}><Sheet2 p={job} w={w} big label="Drag to shift the second ink" cursor="move" onDrag={shift} /></Col>
      <Text size="sm" color="muted">{`Second ink ${job.dx} across, ${job.dy} down. Drag it.`}</Text>
      <Row w="hug"><Choice value={job.plate} options={Object.keys(PLATES)} onChange={plate => set({ plate })} /></Row>
      <Button kind="primary" size="lg" icon="printer" onPress={pull}>Pull a print</Button>
    </Col>
  )
  return (
    <Col w="fill" minH={screen.height} gap={slim ? 20 : 22} pad={slim ? [16, 18] : [36, 26]}>
      {slim ? <>{sheet}<Row w="fill" gap={18} align="start">{drumA}{drumB}</Row></> : <Row w="fill" justify="center" gap={56} align="center">{drumA}{sheet}{drumB}</Row>}
      <Col gap={10} border="line" borders="t" pad={[14, 0, 0, 0]}>
        <Text size="sm" weight={600}>{`Drying rack, ${prints.length} ${prints.length === 1 ? 'print' : 'prints'}`}</Text>
        {prints.length === 0 && <Text size="sm" color="muted">Nothing hangs here yet. Pull a print and it dries on this rail.</Text>}
        <Scroll dir="x" gap={14}>{prints.map(p => (
          <Row key={p.id} gap={8} w="hug" align="end"><Sheet2 p={p} w={76} label={`Load print ${p.no}`} onPress={() => setJob({ plate: p.plate, a: p.a, b: p.b, dx: p.dx, dy: p.dy })} />
            <Col w={52} gap={2}><Text size="sm" weight={600}>{`No. ${p.no}`}</Text><Text size="xs" color="muted">{p.day.slice(5).replace('-', '/')}</Text><Icon name="close" size={16} color="muted" label={`Remove print ${p.no}`} onPress={() => prints.remove(p.id)} /></Col></Row>
        ))}</Scroll>
      </Col>
    </Col>
  )
}
