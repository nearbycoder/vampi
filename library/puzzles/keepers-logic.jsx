export const page = { title: 'Who keeps the light', icon: 'table', about: 'Logic grids: read the clues, cross out the rest', style: {
  dark: false, colors: { bg: '#eef3ef', surface: '#ffffff', raised: '#dbe6de', line: '#9db3a5', text: '#163127', muted: '#54705f', accent: '#e0467c', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 4, card: 4 } } }

// `sol` gives, for each name, the place and the third thing that belong to it.
const CASES = [
  { title: 'Four lighthouses', heads: ['Keeper', 'Light', 'Built'], a: ['Agnes', 'Bruno', 'Clara', 'Dunn'], b: ['North Rock', 'Gull Point', 'Old Mole', 'Saltness'], c: ['1881', '1894', '1907', '1922'], sol: [[2, 2], [3, 0], [0, 3], [1, 1]],
    clues: ['Clara’s light was the last to be built.', 'Saltness is older than the light Dunn keeps.', 'Agnes keeps neither Gull Point nor the light of 1894.', 'Old Mole was built thirteen years after Dunn’s light.', 'Bruno keeps the oldest of the four.', 'Dunn has never worked at North Rock.'] },
  { title: 'The night train', heads: ['Traveller', 'Berth', 'Gets off at'], a: ['Farah', 'George', 'Hana', 'Ivo'], b: ['Berth 1', 'Berth 2', 'Berth 3', 'Berth 4'], c: ['Basel', 'Milan', 'Nice', 'Turin'], sol: [[1, 3], [3, 0], [0, 2], [2, 1]],
    clues: ['George’s berth is next to the one going to Milan.', 'Ivo gets off in Italy.', 'Berth 4 is free from Basel onwards.', 'Hana has the lowest berth number.', 'Neither Farah nor George is going to Nice.', 'Farah sleeps next to Hana.'] },
  { title: 'Market morning', heads: ['Seller', 'Stall', 'Sold out at'], a: ['Mira', 'Nils', 'Odile', 'Pavel'], b: ['Bread', 'Cheese', 'Flowers', 'Honey'], c: ['9:00', '10:00', '11:00', '12:00'], sol: [[2, 1], [0, 0], [3, 3], [1, 2]],
    clues: ['The bread was gone first, and Nils went home.', 'Mira sold out an hour before the cheese did.', 'Odile sells neither cheese nor flowers.', 'Pavel was still trading at half past ten, and does not sell honey.', 'Honey was the last to go.'] },
  { title: 'Four recitals', heads: ['Player', 'Instrument', 'Night'], a: ['Rosa', 'Stefan', 'Tove', 'Umar'], b: ['Cello', 'Flute', 'Harp', 'Oboe'], c: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], sol: [[3, 2], [2, 0], [0, 3], [1, 1]],
    clues: ['The harp was heard the night before the flute.', 'Rosa played later than Umar and earlier than Tove.', 'Tove does not play a wind instrument.', 'The oboe was not heard on Monday or Thursday.', 'Stefan opened the week.'] },
]
// Pairs of lists that share a block: names with places, names with thirds, thirds with places.
const BLOCKS = [[0, 1], [0, 2], [2, 1]]
const truth = (s, k, r, c) => k === 0 ? s.sol[r][0] === c : k === 1 ? s.sol[r][1] === c : s.sol.find(p => p[1] === r)[0] === c
const id = (k, r, c) => k * 16 + r * 4 + c, blank = Array(48).fill(0)

export default function KeepersLogic() {
  const [at, setAt] = useSaved('case', 0)
  const [marks, setMarks] = useSaved('marks', {})
  const [struck, setStruck] = useSaved('struck', {})
  const [checked, setChecked] = useState(false)
  const solved = useRecords('./solved')
  const s = CASES[at], m = marks[at] ?? blank, used = struck[at] ?? [], lists = [s.a, s.b, s.c], yes = m.filter(v => v === 2).length
  const right = l => l.every((v, i) => (v === 2) === truth(s, Math.floor(i / 16), Math.floor(i / 4) % 4, i % 4)), done = right(m)
  // A dot rules out the rest of its row and column in the block; taking it away brings back only those crosses.
  const press = (k, r, c) => {
    if (done) return
    const i = id(k, r, c), v = (m[i] + 1) % 3, next = [...m]
    next[i] = v
    if (v === 2) for (let q = 0; q < 4; q++) { if (q !== c) next[id(k, r, q)] = 1; if (q !== r) next[id(k, q, c)] = 1 }
    if (m[i] === 2) for (let q = 0; q < 4; q++) for (const [y, x] of [[r, q], [q, c]]) { const j = id(k, y, x); if (j !== i && next[j] === 1 && ![0, 1, 2, 3].some(z => next[id(k, y, z)] === 2 || next[id(k, z, x)] === 2)) next[j] = 0 }
    setMarks({ ...marks, [at]: next }); setChecked(false)
    if (right(next) && !solved.some(x => x.case === at)) solved.add({ case: at, day: today() })
  }
  const go = n => { setAt(n); setChecked(false) }
  const small = screen.narrow, side = small ? 86 : 124, head = small ? 84 : 112, c = small ? Math.floor((screen.width - 16 - side) / 8) : Math.min(62, Math.floor((screen.height - 90 - head) / 8), Math.floor((screen.width - 480 - side) / 8)), W = side + c * 8, H = head + c * 8
  const wrongs = checked ? m.reduce((a, v, i) => { const t = truth(s, Math.floor(i / 16), Math.floor(i / 4) % 4, i % 4); return a + ((v === 2 && !t) || (v === 1 && t) ? 1 : 0) }, 0) : 0
  const place = k => [side + (k === 1 ? c * 4 : 0), head + (k === 2 ? c * 4 : 0)]
  const tap = e => { for (let k = 0; k < 3; k++) { const [x, y] = place(k), a = Math.floor((e.x - x) / c), b = Math.floor((e.y - y) / c); if (a >= 0 && b >= 0 && a < 4 && b < 4) press(k, b, a) } }
  const rows = [...s.a, ...s.c], cols = [...s.b, ...s.c], fs = small ? 12.5 : 15
  const grid = (
    <Draw w={W + 2} h={H + 2} label="Logic grid" cursor="pointer" onPress={tap}>
      {[0, 1].map(k => <Rect key={k} x={side + k * c * 4} y={0} w={c * 4} h={head - 1} fill={k ? '#f7d3df' : '#cfe6d8'} />)}{[0, 1].map(k => <Rect key={'r' + k} x={0} y={head + k * c * 4} w={side - 1} h={c * 4} fill={k ? '#f7d3df' : '#fbe7b4'} />)}
      {cols.map((t, i) => { const w = t.split(' '), x = side + (i + 0.5) * c; return w.map((p, j) => <Label key={i + '.' + j} x={x} y={head - 12 - (w.length - 1 - j) * (fs + 3)} anchor="center" size={fs} weight={500}>{p.length * fs * 0.6 > c ? p.slice(0, 3) : p}</Label>) })}
      {rows.map((t, i) => <Label key={'l' + i} x={side - 10} y={head + (i + 0.5) * c} anchor="end" base="middle" size={fs} weight={500}>{t}</Label>)}
      {[0, 1, 2].map(k => { const [x, y] = place(k); return (
        <Fragment key={k}>
          <Rect x={x} y={y} w={c * 4} h={c * 4} fill="surface" />
          {Array.from({ length: 16 }, (_, i) => { const r = Math.floor(i / 4), q = i % 4, v = m[k * 16 + i], X = x + (q + 0.5) * c, Y = y + (r + 0.5) * c, bad = checked && ((v === 2 && !truth(s, k, r, q)) || (v === 1 && truth(s, k, r, q))); return <Fragment key={i}>{bad && <Rect x={X - c / 2} y={Y - c / 2} w={c} h={c} fill="#ffd7a8" />}{v === 2 && <Circle cx={X} cy={Y} r={c * 0.3} fill="accent" />}{v === 1 && <Path d={`M${X - c * 0.13} ${Y - c * 0.13}L${X + c * 0.13} ${Y + c * 0.13}M${X + c * 0.13} ${Y - c * 0.13}L${X - c * 0.13} ${Y + c * 0.13}`} stroke="#7c9486" strokeW={2} />}</Fragment> })}
          {[0, 1, 2, 3, 4].map(q => <Fragment key={'g' + q}><Line x1={x + q * c} x2={x + q * c} y1={y} y2={y + c * 4} stroke={q % 4 ? 'line' : 'text'} strokeW={q % 4 ? 1 : 2} /><Line y1={y + q * c} y2={y + q * c} x1={x} x2={x + c * 4} stroke={q % 4 ? 'line' : 'text'} strokeW={q % 4 ? 1 : 2} /></Fragment>)}
        </Fragment>) })}
      {!small && <Label x={side + c * 6} y={head + c * 6 - 8} anchor="center" base="middle" size={c * 1.2} weight={600} color={done ? 'accent' : 'raised'}>{done ? 'Solved' : `${yes}/12`}</Label>}
    </Draw>
  )
  const clues = (
    <Col w="fill">
      {s.clues.map((t, i) => { const off = used.includes(i); return <Row key={i} w="fill" align="start" gap={14} pad={[0, small ? 11 : 12]} border="line" borders="t" onPress={() => setStruck({ ...struck, [at]: off ? used.filter(x => x !== i) : [...used, i] })} label={`Clue ${i + 1}`}><Text size={16} w={18} weight={600} color={off ? 'muted' : 'accent'}>{i + 1}</Text><Text grow size={16} leading={1.4} color={off ? '#7c9486' : 'text'} strike={off}>{t}</Text></Row> })}
    </Col>
  )
  const answer = done && <Col w="fill" gap={6} pad={16} radius={4} bg="#f7d3df">{s.a.map((n, i) => <Row key={n} w="fill" gap={10}><Text w={80} weight={600} size={15}>{n}</Text><Text grow size={15}>{s.b[s.sol[i][0]]}</Text><Text size={15}>{s.c[s.sol[i][1]]}</Text></Row>)}</Col>
  const tools = <Row w="fill" gap={8} wrap>{done ? <Button size="lg" kind="primary" onPress={() => go((at + 1) % CASES.length)}>Next case</Button> : <Button size="lg" kind="plain" onPress={() => setChecked(true)}>{checked ? (wrongs ? `${wrongs} wrong` : 'All right so far') : 'Check marks'}</Button>}<Button size="lg" kind="quiet" onPress={() => { setMarks({ ...marks, [at]: blank }); setStruck({ ...struck, [at]: [] }); setChecked(false) }}>Start again</Button></Row>
  const tabs = <Row gap={small ? 6 : 8} wrap>{CASES.map((x, i) => <Row key={x.title} h={40} pad={[13, 0]} radius={4} gap={7} bg={i === at ? 'text' : 'raised'} color={i === at ? 'surface' : 'text'} onPress={() => go(i)} label={x.title}>{solved.some(q => q.case === i) && <Icon name="check" size={14} />}<Text size={14} weight={500}>{small ? i + 1 : x.title}</Text></Row>)}</Row>
  return small ? (
    <Col w="fill" minH={screen.height} gap={14} pad={[8, 16]} align="center"><Row w="fill" pad={[8, 0]}><Text grow size={24} weight={600} track={-0.5}>{s.title}</Text><Text size={15} color="muted">{yes} of 12</Text></Row>{grid}<Col w="fill" pad={[8, 0]} gap={14}>{answer}{clues}{tools}{tabs}</Col></Col>
  ) : (
    <Row w="fill" minH={screen.height} gap={50} pad={[44, 34]} align="start">
      <Col grow gap={22}><Text size={44} weight={600} track={-1.5} leading={1.05}>{s.title}</Text>{answer || <Text size={16} color="muted" leading={1.5}>Match every {s.heads[0].toLowerCase()} with one of each. Press once for a cross, again for a dot. Strike a clue when you are through with it.</Text>}{clues}{tools}</Col>
      <Col gap={26} align="end">{grid}{tabs}</Col>
    </Row>
  )
}
