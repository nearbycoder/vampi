export const page = { title: 'Long division', icon: 'edit', about: 'Divide, multiply, subtract, bring down', style: {
  dark: false, colors: { bg: '#fdfefe', surface: '#ffffff', raised: '#e3eef8', line: '#bcd6ea', text: '#1a2f6b', muted: '#5f7899', accent: '#1a2f6b', onAccent: '#ffffff', good: '#23804f', bad: '#d5303e' },
  fonts: { body: 'rounded', title: 'hand' }, radius: { control: 8, card: 4 }, sizes: { md: 16 } } }

// All steps of one sum, in the order a pupil writes them down.
const work = (a, b) => {
  const d = [...String(a)].map(Number), steps = []
  let rest = 0, begun = false, row = 1
  d.forEach((x, i) => {
    const part = rest * 10 + x
    if (i > 0 && begun) steps.push({ kind: 'down', col: i, row: row - 1, value: x, part })
    if (!begun && part < b && i < d.length - 1) { rest = part; return }
    begun = true
    const q = Math.floor(part / b), m = q * b
    steps.push({ kind: 'divide', col: i, value: q, part }, { kind: 'times', col: i, row, value: m, q }, { kind: 'minus', col: i, row: row + 1, value: part - m, part, m })
    rest = part - m; row += 2
  })
  return { d, steps, q: Math.floor(a / b), rest: a % b }
}
const HARD = [[2, 9, 100, 999], [3, 12, 100, 999], [6, 12, 1000, 9999], [12, 31, 1000, 9999]]

export default function LongDivision() {
  const [sum, setSum] = useSaved('sum', [952, 7])
  const [at, setAt] = useSaved('step', 4)
  const [text, setText] = useState('')
  const [slip, setSlip] = useState(0)
  const [hard, setHard] = useSaved('hard', 0)
  const [done, setDone] = useSaved('done', 6)
  const [a, b] = sum, { d, steps, q, rest } = work(a, b), s = steps[at], over = !s
  const G = screen.narrow ? 38 : 46, W = screen.width, cols = Math.ceil(W / G), left = screen.narrow ? 3 : Math.max(4, Math.floor(cols * 0.16)), head = 3, H = Math.max(screen.height, G * (head + steps.length + 5))
  const next = () => { const [l, h, m, n] = HARD[hard], r = (x, y) => x + Math.floor(Math.random() * (y - x + 1)); setSum([r(m, n), r(l, h)]); setAt(0); setText(''); setSlip(0) }
  const enter = v => {
    if (over) return
    if (s.kind === 'down' || Number(v) === s.value && v !== '') { setAt(at + 1); setText(''); setSlip(0); if (at + 1 === steps.length) setDone(done + 1) }
    else if (v.length >= String(s.value).length) { setSlip(slip + 1); setText('') } else setText(v)
  }
  const digit = n => enter(text + n)
  for (const n of '0123456789') useKey(n, () => digit(n))
  useKey('enter', () => s?.kind === 'down' && enter('')); useKey('space', () => s?.kind === 'down' && enter(''))
  const ask = over ? `${a} ÷ ${b} = ${q}${rest ? `, ${rest} left over` : ''}` : { divide: `How many times does ${b} go into ${s.part}?`, times: `${s.q} × ${b} is`, minus: `${s.part} take away ${s.m} is`, down: `Bring down the ${s.value}. Now you have ${s.part}.` }[s.kind]
  const hint = s && slip > 0 && { divide: s.value ? `${s.value} × ${b} = ${s.value * b}, and one more ${b} would be too many` : `${s.part} is smaller than ${b}, so it goes 0 times`, times: `Add ${b} up ${s.q} times`, minus: `Count on from ${s.m} to ${s.part}` }[s.kind]
  // Figures stand in the squares, one in each, with the last under the digit in use.
  const put = (v, col, row, key, ink = 'text') => [...String(v)].map((c, i, l) => <Label key={key + i} x={(left + col - l.length + 1 + i + 0.5) * G} y={(head + row + 0.55) * G} anchor="center" base="middle" font="hand" weight={700} size={G * 0.92} color={ink}>{c}</Label>)
  const rows = steps.slice(0, at)
  return (
    <Stack w="fill" h={H}>
      <Draw x={0} y={0} w={W} h={H} label={`${a} divided by ${b}`}>
        {Array.from({ length: cols + 1 }, (_, i) => <Line key={'c' + i} x1={i * G} x2={i * G} y1={0} y2={H} stroke="line" strokeW={0.8} />)}
        {Array.from({ length: Math.ceil(H / G) }, (_, i) => <Line key={'r' + i} x1={0} x2={W} y1={i * G} y2={i * G} stroke="line" strokeW={0.8} />)}
        {put(b, -2, 0, 'b')}{put(a, d.length - 1, 0, 'a')}
        <Path d={`M${(left - 0.75) * G} ${(head + 1) * G}Q${(left - 0.3) * G} ${(head + 0.5) * G} ${(left - 0.45) * G} ${head * G}H${(left + d.length + 0.3) * G}`} stroke="text" strokeW={3} />
        {rows.map((x, i) => x.kind === 'divide' ? put(x.value, x.col, -1, 'q' + i) : x.kind === 'times' ? <Fragment key={i}>{put(x.value, x.col, x.row, 't' + i)}<Line x1={(left + x.col - String(x.value).length + 0.1) * G} x2={(left + x.col - String(x.value).length + 0.6) * G} y1={(head + x.row + 0.55) * G} y2={(head + x.row + 0.55) * G} stroke="bad" strokeW={3} /></Fragment>
          : x.kind === 'minus' ? <Fragment key={i}><Line x1={(left + x.col - String(x.m).length + 0.7) * G} x2={(left + x.col + 1) * G} y1={(head + x.row) * G} y2={(head + x.row) * G} stroke="text" strokeW={2.4} />{put(x.value, x.col, x.row, 'm' + i)}</Fragment> : put(x.value, x.col, x.row, 'd' + i, 'good'))}
        {s && s.kind !== 'down' && Array.from({ length: String(s.value).length }, (_, i) => { const n = String(s.value).length, r = s.kind === 'divide' ? -1 : s.row; return <Rect key={'n' + i} x={(left + s.col - n + 1 + i) * G + 3} y={(head + r) * G + 3} w={G - 6} h={G - 6} r={4} fill={slip ? '#d5303e22' : '#ffd84d66'} stroke={slip ? 'bad' : '#e0ae00'} strokeW={2} /> })}
        {text ? put(text, s.col - String(s.value).length + text.length, s.kind === 'divide' ? -1 : s.row, 'typed') : null}
      </Draw>
      <Col x={screen.narrow ? 12 : Math.max((left + d.length + 3) * G, W - 470)} y={screen.narrow ? H - 330 : G * 2} w={screen.narrow ? W - 24 : 390} gap={14} pad={screen.narrow ? 14 : 24} bg="surface" border="line" borderW={1.5} radius={14} shadow={{ y: 6, blur: 22, color: '#1a2f6b22' }}>
        <Text size={screen.narrow ? 20 : 28} weight={800} leading={1.2} color={over ? 'good' : 'text'}>{ask}</Text>
        {hint && <Text color="bad">{hint}.</Text>}
        {over ? <Text color="muted">Check it: {q} × {b}{rest ? ` + ${rest}` : ''} = {a}. {done} sums finished.</Text> : null}
        {over ? <Button kind="primary" size="lg" onPress={next}>Another sum</Button> : s.kind === 'down' ? <Button kind="primary" size="lg" icon="arrow-down" onPress={() => enter('')}>Bring it down</Button>
          : <Grid cols={5} gap={6}>{[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => <Row key={n} w="fill" h={screen.narrow ? 44 : 54} justify="center" bg="raised" radius={10} hover={{ bg: 'line' }} onPress={() => digit(String(n))} label={String(n)}><Text size={22} weight={800}>{n}</Text></Row>)}</Grid>}
        <Row w="fill" gap={8} wrap><Select w={190} value={hard} options={[{ value: 0, label: 'Tables, 3 digits' }, { value: 1, label: 'Up to 12, 3 digits' }, { value: 2, label: 'Up to 12, 4 digits' }, { value: 3, label: 'Two-digit divisors' }]} onChange={setHard} /><Button icon="refresh" onPress={next}>New</Button></Row>
      </Col>
    </Stack>
  )
}
