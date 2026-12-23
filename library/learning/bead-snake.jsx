export const page = { title: 'Bead snake', icon: 'puzzle', about: 'Turn a coloured snake of beads into golden tens', style: {
  dark: false, colors: { bg: '#fbfaf7', surface: '#f1eee6', raised: '#e9e4d8', line: '#d8d1c0', text: '#2b2620', muted: '#7d7464', accent: '#b98a16', onAccent: '#ffffff', bad: '#c03a2b' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 12, card: 20 }, sizes: { md: 16 } } }

// The colours of the bead stair as they are used in Montessori schools.
const INK = { 1: '#d3222a', 2: '#1f8f4d', 3: '#ef7fa7', 4: '#f2c21b', 5: '#6fb7dc', 6: '#8a6bb1', 7: '#fbfaf7', 8: '#7b4a2a', 9: '#1d3f8f', 10: '#d9a62a' }
const NAME = { 1: 'red', 2: 'green', 3: 'pink', 4: 'yellow', 5: 'light blue', 6: 'lilac', 7: 'white', 8: 'brown', 9: 'dark blue', 10: 'gold' }
const MORE = [[7, 5, 8, 6, 9, 3, 2], [4, 9, 6, 6, 8, 7], [8, 8, 5, 9, 3, 7, 6], [2, 9, 9, 5, 5, 8, 4]]

// The snake lies in bends across the table; `spot` gives the place of the nth bead.
function lay(bars, w, step) {
  const per = Math.floor((w - step * 2.4) / step), out = []
  let n = 0
  for (const b of bars) { const beads = []; for (let i = 0; i < b.n; i++, n++) { const row = Math.floor(n / per), at = n % per, x = step * 1.7 + (row % 2 ? per - 1 - at : at) * step; beads.push([x, step * 1.7 + row * step * 2.5]) } out.push({ ...b, beads }) }
  return { out, rows: Math.ceil(n / per) }
}

export default function BeadSnake() {
  const [bars, setBars] = useSaved('snake', [7, 5, 8, 6, 9, 3, 2].map((n, i) => ({ id: i, n })))
  const [start, setStart] = useSaved('start', [7, 5, 8, 6, 9, 3, 2])
  const [guess, setGuess] = useState('')
  const [round, setRound] = useSaved('round', 0)
  const [own, setOwn] = useState([])
  const w = Math.min(820, screen.width - (screen.narrow ? 24 : 112)), step = screen.narrow ? 22 : 46, total = bars.reduce((s, b) => s + b.n, 0)
  const { out, rows } = lay(bars, w, step), i = bars.findIndex(b => b.n < 10), a = bars[i], b = bars[i + 1], sum = a && b ? a.n + b.n : 0, done = i < 0 || !b
  const put = l => { setBars(l.map((n, k) => ({ id: k, n }))); setStart(l); setGuess('') }
  const right = Number(guess) === sum
  const swap = () => {
    if (!right) return
    const id = Math.max(...bars.map(x => x.id)) + 1, made = sum > 10 ? [{ id, n: 10 }, { id: id + 1, n: sum - 10 }] : [{ id, n: sum }]
    setBars([...bars.slice(0, i), ...made, ...bars.slice(i + 2)]); setGuess('')
  }
  const tens = bars.filter(x => x.n === 10).length, rest = total - tens * 10
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" gap={24} pad={screen.narrow ? [12, 20] : [56, 36]}>
      <Row w={w} align="end" gap={16}>
        <Col grow gap={2}><Text size={screen.narrow ? 24 : 34} weight={800} leading={1.15}>{done ? `The snake is worth ${total}` : `${a.n} and ${b.n} make how many?`}</Text>
          <Text color="muted">{done ? `${tens} golden tens${rest ? ` and ${rest} left over` : ', nothing left over'}. ${start.join(' + ')} = ${total}` : `The ${NAME[a.n]} bar and the ${NAME[b.n]} bar. Ten of them become one gold bar.`}</Text></Col>
        {done && <Button size="lg" kind="primary" onPress={() => { put(MORE[(round + 1) % MORE.length]); setRound(round + 1) }}>New snake</Button>}
      </Row>
      <Draw w={w} h={Math.max(rows, 2) * step * 2.5 + step * 1.4} label={`A snake of ${bars.map(x => x.n).join(', ')}`} bg="surface" radius={26}>
        <Poly points={out.flatMap(x => x.beads)} stroke="#b9ad95" strokeW={2.5} />
        {out.map((x, k) => { const on = !done && (k === i || k === i + 1); return <Fragment key={x.id}>
          {on && x.beads.map(([cx, cy], j) => <Circle key={'h' + j} cx={cx} cy={cy} r={step * 0.62} fill="#ffffff" />)}
          {x.beads.map(([cx, cy], j) => <Circle key={j} cx={cx} cy={cy} r={step * 0.44} fill={INK[x.n]} stroke={x.n === 7 ? '#8f8674' : '#00000022'} strokeW={1.2} motion="smooth" />)}
          {x.beads.map(([cx, cy], j) => <Circle key={'g' + j} cx={cx - step * 0.13} cy={cy - step * 0.14} r={step * 0.09} fill="#ffffff" opacity={0.75} />)}
          <Label x={x.beads[Math.floor((x.n - 1) / 2)][0]} y={x.beads[Math.floor((x.n - 1) / 2)][1] + step * 1.12} anchor="center" size={screen.narrow ? 13 : 16} weight={700} color={on ? 'text' : 'muted'}>{x.n}</Label>
        </Fragment> })}
      </Draw>
      {done ? <Row gap={10} wrap justify="center" w={w}>
        {own.map((n, k) => <Row key={k} w={40} h={40} radius={20} justify="center" bg={INK[n]} border="line"><Text weight={800} color={[7, 4].includes(n) ? '#2b2620' : '#ffffff'}>{n}</Text></Row>)}
        <Text color="muted">{own.length ? '' : 'Or build your own snake:'}</Text>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => own.length < 8 && <Button key={n} label={`Add ${n}`} onPress={() => setOwn([...own, n])}>{n}</Button>)}
        {own.length > 1 && <Button kind="primary" onPress={() => { put(own); setOwn([]) }}>Lay it out</Button>}
      </Row> : <Row gap={screen.narrow ? 8 : 12} wrap justify="center" w={w}>
        {Array.from({ length: 17 }, (_, k) => k + 2).map(n => <Row key={n} w={screen.narrow ? 38 : 46} h={screen.narrow ? 42 : 50} radius={12} justify="center" bg={Number(guess) === n ? (n === sum ? 'accent' : 'bad') : 'raised'} onPress={() => setGuess(String(n))} label={String(n)}><Text size="lg" weight={800} color={Number(guess) === n ? '#ffffff' : 'text'}>{n}</Text></Row>)}
        <Button size="lg" kind="primary" off={!right} onPress={swap}>{!right ? guess ? 'Count once more' : 'Choose the sum' : sum > 10 ? `Lay down 10 and ${sum - 10}` : `Lay down ${sum}`}</Button>
      </Row>}
    </Col>
  )
}
