export const page = { title: 'Stretch cards', icon: 'move', about: 'Eight cards, half a minute each', style: {
  dark: false, colors: { bg: '#e3a72c', surface: '#fbf3df', raised: '#f3d58c', line: '#a87613', text: '#1d1a12', muted: '#5e4a17', accent: '#1d1a12', onAccent: '#fbf3df' },
  fonts: { body: 'grotesk', title: 'condensed' }, sizes: { sm: 14, md: 16, lg: 19 }, radius: { control: 99, card: 22 } } }

const LEGS = [[[100, 150], [90, 196], [86, 240]], [[100, 150], [112, 196], [116, 240]]], BODY = [[100, 86], [100, 150]]
const CARDS = [
  { id: 'reach', name: 'Reach', how: 'Both hands to the ceiling, shoulders low', head: [100, 62], limbs: [BODY, [[100, 94], [64, 70], [76, 20]], [[100, 94], [136, 70], [124, 20]], ...LEGS] },
  { id: 'side', name: 'Lean', how: 'Over to one side, then the other', head: [135, 63], limbs: [[[122, 84], [112, 114], [100, 150]], [[120, 88], [104, 48], [146, 26]], [[121, 88], [90, 106], [102, 138]], ...LEGS] },
  { id: 'fold', name: 'Fold', how: 'Hang forward, knees soft', head: [152, 192], limbs: [[[98, 132], [126, 138], [142, 170]], [[140, 166], [138, 202], [128, 234]], [[98, 132], [92, 186], [96, 240]], [[98, 132], [104, 186], [108, 240]]] },
  { id: 'lunge', name: 'Lunge', how: 'One long step, back leg straight', head: [94, 68], limbs: [[[94, 92], [92, 156]], [[94, 98], [112, 128], [134, 160]], [[92, 156], [142, 172], [142, 240]], [[92, 156], [60, 200], [20, 238]]] },
  { id: 'chest', name: 'Open', how: 'Hands behind, chest forward', head: [110, 60], limbs: [[[104, 84], [98, 150]], [[103, 92], [72, 108], [66, 146]], [[103, 92], [78, 112], [74, 148]], ...LEGS] },
  { id: 'twist', name: 'Twist', how: 'Seated, turn and hold the chair', head: [104, 72], seat: true, limbs: [[[102, 96], [96, 162]], [[102, 104], [126, 128], [142, 158]], [[102, 104], [74, 118], [64, 146]], [[96, 162], [146, 164], [148, 240]]] },
  { id: 'calf', name: 'Press', how: 'Against the wall, heel on the floor', head: [122, 66], wall: true, limbs: [[[114, 90], [92, 152]], [[113, 96], [146, 106], [172, 90]], [[92, 152], [126, 188], [122, 240]], [[92, 152], [64, 194], [32, 238]]] },
  { id: 'quad', name: 'Hold', how: 'Heel to the seat, one hand out for balance', head: [104, 62], limbs: [[[102, 86], [100, 150]], [[102, 94], [80, 126], [58, 172]], [[102, 94], [134, 108], [164, 98]], [[100, 150], [102, 196], [100, 240]], [[100, 150], [94, 200], [56, 178]]] }]
export const samples = { './done': [[1, 8], [2, 5], [3, 8], [5, 6], [6, 8]].map(([ago, n]) => ({ id: today(-ago), n })) }

function Pose({ card, size, flip }) {
  const m = ([x, y]) => [flip ? 200 - x : x, y]
  return (
    <Draw w={size} h={size * 1.27} view={[200, 254]} label={card.how}>
      <Line x1={6} x2={194} y1={248} y2={248} stroke="text" strokeW={3} />
      {card.wall && <Line x1={m([182, 0])[0]} x2={m([182, 0])[0]} y1={40} y2={248} stroke="text" strokeW={3} />}
      {card.seat && [[[54, 172], [118, 172]], [[56, 108], [56, 246]], [[116, 172], [116, 246]]].map((p, i) => <Poly key={i} points={p.map(m)} stroke="#c0392b" strokeW={5} />)}
      {card.limbs.map((p, i) => <Poly key={i} points={p.map(m)} stroke="text" strokeW={i ? 13 : 17} />)}
      <Circle cx={m(card.head)[0]} cy={card.head[1]} r={16} fill="text" />
    </Draw>
  )
}

export default function StretchCards() {
  const done = useRecords('./done')
  const [sec, setSec] = useSaved('sec', 30)
  const [out, setOut] = useSaved('out', [])
  const [at, setAt] = useState(0)
  const [on, setOn] = useState(false)
  const [t, setT] = useState(0)
  const deck = CARDS.filter(c => !out.includes(c.id)), end = at >= deck.length, card = deck[Math.min(at, deck.length - 1)], narrow = screen.narrow
  const next = () => { const n = at + 1; setT(0); setAt(n); done.put(today(), { n: Math.max(done.get(today())?.n ?? 0, n) }); if (n >= deck.length) setOn(false) }
  useInterval(() => (t + 0.1 >= sec ? next() : setT(t + 0.1)), on && !end ? 100 : null)
  const again = () => { setAt(0); setT(0); setOn(false) }, toggle = () => (end ? again() : setOn(!on))
  useKey('space', toggle); useKey('right', () => !end && next()); useKey('left', () => { setAt(Math.max(0, at - 1)); setT(0) })
  const W = narrow ? screen.width - 56 : 420, H = narrow ? 540 : Math.min(640, screen.height - 130), left = Math.ceil(sec - t), Flow = narrow ? Col : Row, week = Array.from({ length: 7 }, (_, i) => done.get(today(i - 6))?.n ?? 0)
  const swap = id => { const o = out.includes(id) ? out.filter(x => x !== id) : deck.length > 1 ? [...out, id] : out; setOut(o); again() }
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={narrow ? 26 : 90} pad={narrow ? [16, 20] : [50, 34]}>
      <Stack w={W + (narrow ? 24 : 60)} h={H + 20}>
        {deck.slice(at + 1, at + 4).reverse().map((c, i, l) => { const k = l.length - i; return <Col key={c.id} x={k * (narrow ? 8 : 20)} y={k * 7} w={W} h={H} radius="card" bg={k % 2 ? 'raised' : 'surface'} border="text" borderW={2} motion="spring" align="end" justify="end" pad={10} /> })}
        <Col key={end ? 'end' : card.id} x={0} y={0} w={W} h={H} radius="card" bg="surface" border="text" borderW={2} pad={narrow ? 18 : 26} justify="between" align="center" onPress={toggle} label={on ? 'Pause' : 'Start'} enter="slide">
          {end ? <><Col /><Col align="center" gap={6}><Text font="title" size={92} weight={600} leading={1}>{deck.length}</Text><Text size="lg" align="center">cards, about {Math.max(1, Math.round(deck.length * sec / 60))} minutes</Text></Col><Text color="muted">Press to deal again</Text></> : <>
            <Row w="fill" align="start"><Col grow><Text font="title" size={narrow ? 44 : 60} weight={700} leading={1} upper>{card.name}</Text><Text size={narrow ? 14 : 16} maxW={250}>{card.how}</Text></Col><Text font="title" size={narrow ? 44 : 60} weight={300} leading={1}>{left}</Text></Row>
            <Pose card={card} size={Math.min(W * 0.72, (H - 190) / 1.27)} flip={t > sec / 2} />
            <Row w="fill" h={10} radius={5} border="text" borderW={2} clip><Col w={`${Math.min(100, t / sec * 100)}%`} h={10} bg="text" /></Row></>}
        </Col>
      </Stack>
      <Col w={narrow ? 'fill' : 380} gap={narrow ? 20 : 34}>
        <Row w="fill" gap={8}><Button size="lg" kind="primary" icon={end ? 'refresh' : on ? 'pause' : 'play'} onPress={toggle}>{end ? 'Deal again' : on ? 'Pause' : 'Start'}</Button>{!end && <Button size="lg" kind="outline" iconEnd="chevron-right" onPress={next}>Next card</Button>}</Row>
        <Grid cols={4} gap={8}>{CARDS.map(c => { const has = !out.includes(c.id), here = !end && c.id === card.id; return (
          <Col key={c.id} w="fill" align="center" pad={[4, 8]} gap={4} radius={12} bg={has ? 'surface' : undefined} border={here ? 'text' : 'line'} borderW={here ? 3 : 1} opacity={has ? 1 : 0.55} onPress={() => swap(c.id)} label={`${has ? 'Leave out' : 'Put back'} ${c.name}`}><Pose card={c} size={narrow ? 52 : 58} /><Text size={12} weight={600}>{c.name}</Text></Col>) })}</Grid>
        <Row w="fill" gap={12}><Text grow>Seconds a card</Text><Stepper value={sec} min={10} max={90} step={5} onChange={v => { setSec(v); setT(0) }} /></Row>
        <Row w="fill" gap={6}>{week.map((n, i) => <Col key={i} grow gap={4} align="center"><Col w="fill" h={36} justify="end" border="text" borderW={1.5} radius={6} clip><Col w="fill" h={Math.min(36, n / 8 * 36)} bg="text" /></Col><Text size={12} weight={i === 6 ? 700 : 400}>{'SMTWTFS'[new Date(today(i - 6) + 'T12:00:00Z').getUTCDay()]}</Text></Col>)}</Row>
      </Col>
    </Flow>
  )
}
