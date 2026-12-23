export const page = { title: 'Shape code', icon: 'lock', about: 'Break a hidden code of four forms', style: {
  dark: false, colors: { bg: '#efe8d8', surface: '#f8f3e7', raised: '#e0d6c0', line: '#17171a', text: '#17171a', muted: '#6b655a', accent: '#d5301f', onAccent: '#fff8ee' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 0, card: 0 } } }
export const samples = { './codes': [{ won: true, tries: 6 }, { won: true, tries: 5 }, { won: false, tries: 8 }, { won: true, tries: 7 }] }

const RED = '#d5301f', BLUE = '#1d4ea2', YELLOW = '#eeb111', BLACK = '#17171a'
const NAMES = ['Circle', 'Square', 'Triangle', 'Arch', 'Cross', 'Ring'], TRIES = 8
const draw = () => Array.from({ length: 4 }, () => Math.floor(Math.random() * 6))
const FIRST = { code: [2, 0, 5, 1], rows: [], end: '' }

// x, y is the middle of the form and s half its height.
function Form({ n, x, y, s }) {
  switch (n) {
    case 0: return <Circle cx={x} cy={y} r={s} fill={RED} />
    case 1: return <Rect x={x - s * 0.9} y={y - s * 0.9} w={s * 1.8} h={s * 1.8} fill={BLUE} />
    case 2: return <Poly points={[[x, y - s], [x + s * 1.1, y + s * 0.9], [x - s * 1.1, y + s * 0.9]]} closed fill={YELLOW} />
    case 3: return <Path d={`M${x - s} ${y + s * 0.8}V${y}A${s} ${s} 0 0 1 ${x + s} ${y}V${y + s * 0.8}H${x + s * 0.4}V${y}A${s * 0.4} ${s * 0.4} 0 0 0 ${x - s * 0.4} ${y}V${y + s * 0.8}Z`} fill={BLACK} />
    case 4: return <Path d={`M${x - s * 0.32} ${y - s}h${s * 0.64}v${s * 0.68}h${s * 0.68}v${s * 0.64}h${-s * 0.68}v${s * 0.68}h${-s * 0.64}v${-s * 0.68}h${-s * 0.68}v${-s * 0.64}h${s * 0.68}Z`} fill={RED} />
    case 5: return <Circle cx={x} cy={y} r={s * 0.74} stroke={BLUE} strokeW={s * 0.5} />
  }
  return null
}
const mark = (code, guess) => {
  const exact = guess.filter((g, i) => g === code[i]).length
  const shared = NAMES.reduce((a, _, n) => a + Math.min(code.filter(c => c === n).length, guess.filter(g => g === n).length), 0)
  return [exact, shared - exact]
}

export default function ShapeCode() {
  const [game, setGame] = useSaved('game', FIRST)
  const [guess, setGuess] = useState([null, null, null, null])
  const [slot, setSlot] = useState(0)
  const codes = useRecords('./codes')
  const { code, rows, end } = game, won = codes.filter(c => c.won), full = guess.every(g => g !== null)
  const pick = n => { if (end) return; setGuess(guess.with(slot, n)); const next = [1, 2, 3, 4].map(d => (slot + d) % 4).find(i => guess[i] === null && i !== slot); setSlot(next ?? (slot + 1) % 4) }
  const again = () => { setGame({ code: draw(), rows: [], end: '' }); setGuess([null, null, null, null]); setSlot(0) }
  const go = () => {
    if (!full || end) return
    const next = [...rows, guess], over = guess.every((g, i) => g === code[i]) ? 'won' : next.length === TRIES ? 'lost' : ''
    if (over) codes.add({ won: over === 'won', tries: next.length })
    setGame({ ...game, rows: next, end: over }); setGuess([null, null, null, null]); setSlot(0)
  }
  useKey('enter', go)
  useKey('*', k => { if (/^[1-6]$/.test(k)) pick(Number(k) - 1) })
  const small = screen.narrow, Flow = small ? Col : Row, W = small ? screen.width : Math.round(screen.width * 0.46), H = small ? 250 : screen.height
  const shown = end ? code : guess, spots = small ? [0, 1, 2, 3].map(i => [W * (i + 0.5) / 4, 150]) : [[W * 0.27, H * 0.36], [W * 0.71, H * 0.36], [W * 0.27, H * 0.74], [W * 0.71, H * 0.74]], s = small ? 32 : Math.min(W * 0.16, H * 0.13)
  const poster = (
    <Draw w={W} h={H} label="Your four forms" cursor="pointer" onPress={e => { const i = spots.findIndex(([x, y]) => Math.abs(e.x - x) < s * 1.4 && Math.abs(e.y - y) < s * 1.4); if (i >= 0 && !end) { setSlot(i); if (guess[i] !== null && i === slot) setGuess(guess.with(i, null)) } }}>
      <Rect x={0} y={0} w={W} h={H} fill={end === 'won' ? YELLOW : '#e3d8bf'} motion="smooth" />
      <Circle cx={W * 0.98} cy={small ? 8 : H * 0.02} r={small ? 74 : W * 0.3} fill={end === 'won' ? RED : '#d8cbad'} motion="smooth" />
      <Rect x={0} y={small ? 0 : H * 0.93} w={W} h={small ? 8 : H * 0.07} fill={BLACK} />
      <Label x={small ? 20 : W * 0.08} y={small ? 62 : H * 0.14} size={small ? 38 : 64} weight={700} color={BLACK} track={-1}>{end === 'won' ? `Broken in ${rows.length}` : end ? 'It was this' : `Try ${rows.length + 1} of ${TRIES}`}</Label>
      {spots.map(([x, y], i) => (
        <Fragment key={i}>
          {!end && <Rect x={x - s * 1.35} y={y - s * 1.35} w={s * 2.7} h={s * 2.7} stroke={BLACK} strokeW={slot === i ? 4 : 1.2} fill={shown[i] === null ? undefined : '#f8f3e7'} />}
          {shown[i] !== null ? <Form n={shown[i]} x={x} y={y} s={s} /> : <Circle cx={x} cy={y} r={slot === i ? 7 : 3} fill={BLACK} />}
        </Fragment>
      ))}
    </Draw>
  )
  const palette = (
    <Row w="fill" gap={small ? 6 : 10}>
      {NAMES.map((n, i) => <Stack key={n} grow h={small ? 56 : 76} bg="surface" border="line" borderW={1.5} align="center" justify="center" onPress={() => pick(i)} label={n} hover={{ bg: 'raised' }}><Draw w={small ? 36 : 48} h={small ? 36 : 48}><Form n={i} x={small ? 18 : 24} y={small ? 18 : 24} s={small ? 14 : 19} /></Draw></Stack>)}
    </Row>
  )
  const rowH = small ? 42 : Math.min(58, (screen.height - 330) / TRIES)
  const history = (
    <Col w="fill" border="line" borders="t" borderW={1.5}>
      {Array.from({ length: TRIES }, (_, r) => {
        const g = rows[r], m = g && mark(code, g)
        return (
          <Row key={r} w="fill" h={rowH} border={r < rows.length ? 'line' : 'raised'} borders="b" gap={12}>
            <Text w={22} size={15} weight={600} color={g ? 'text' : 'muted'}>{r + 1}</Text>
            <Draw w={small ? 170 : 220} h={rowH - 4}>{g ? g.map((n, i) => <Form key={i} n={n} x={(small ? 42 : 55) * (i + 0.5)} y={(rowH - 4) / 2} s={rowH * 0.3} />) : [0, 1, 2, 3].map(i => <Circle key={i} cx={(small ? 42 : 55) * (i + 0.5)} cy={(rowH - 4) / 2} r={2} fill="#b5aa92" />)}</Draw>
            <Space />
            {m && <Row gap={5} label={`${m[0]} in place, ${m[1]} elsewhere`}>{Array.from({ length: 4 }, (_, i) => <Col key={i} w={14} h={14} radius={7} bg={i < m[0] ? 'text' : undefined} border={i < m[0] + m[1] ? 'text' : 'raised'} borderW={2.5} />)}</Row>}
          </Row>
        )
      })}
    </Col>
  )
  return (
    <Flow w="fill" minH={screen.height} align="start">
      {poster}
      <Col grow={!small} w={small ? 'fill' : undefined} gap={small ? 12 : 22} pad={small ? [14, 14, 24, 14] : [44, 34]}>
        {palette}
        <Row w="fill" gap={12}>
          {end ? <Button size="lg" kind="primary" onPress={again}>Set a new code</Button> : <Button size="lg" kind="primary" off={!full} onPress={go}>Check the code</Button>}
          <Text grow size={14} color="muted" leading={1.35}>{won.length} of {codes.length} broken{won.length ? `, ${(won.reduce((a, c) => a + c.tries, 0) / won.length).toFixed(1)} tries on average` : ''}</Text>
        </Row>
        {history}
        <Row w="fill" gap={18} wrap>{[['text', 'right form, right place'], [undefined, 'right form, other place']].map(([bg, l]) => <Row key={l} gap={8}><Col w={14} h={14} radius={7} bg={bg} border="text" borderW={2.5} /><Text size={14}>{l}</Text></Row>)}</Row>
      </Col>
    </Flow>
  )
}
