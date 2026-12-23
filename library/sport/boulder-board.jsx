export const page = { title: 'Training board', icon: 'grid', about: 'Set a problem, light it up', style: {
  colors: { bg: '#1c1a17', surface: '#272420', raised: '#332f2a', line: '#4b453d', text: '#f7efe2', muted: '#b3a894', accent: '#ffcf33', onAccent: '#231c00', good: '#38e07b', bad: '#ff5c5c' },
  fonts: { body: 'mono', title: 'mono' }, sizes: { sm: 13, md: 14 }, radius: { control: 4, card: 4 } } }
export const samples = { './problems': [
  { name: 'Left hook', grade: '6C', holds: { d2: 'start', f3: 'start', c5: 'hand', f7: 'hand', d9: 'hand', g11: 'hand', e14: 'top', b1: 'foot' }, sent: '2026-12-14', tries: 4 },
  { name: 'Slow lorry', grade: '7A', holds: { h3: 'start', i4: 'start', f6: 'hand', h8: 'hand', c10: 'hand', e12: 'hand', d14: 'top', g1: 'foot' }, sent: null, tries: 9 },
  { name: 'Warm-up ladder', grade: '6A', holds: { e2: 'start', f4: 'hand', e6: 'hand', g8: 'hand', e10: 'hand', f12: 'hand', e14: 'top' }, sent: '2026-12-21', tries: 1 },
] }
const COLS = [...'abcdefghi'], ROWS = 14, GRADES = ['6A', '6A+', '6B', '6B+', '6C', '6C+', '7A', '7A+', '7B', '7B+', '7C']
const INK = { start: '#38e07b', hand: '#4da3ff', foot: '#ffcf33', top: '#ff5c5c' }, NEXT = { start: 'hand', hand: 'foot', foot: 'top', top: null }
// Every place has its own hold, always the same one.
const shapeOf = (c, r) => { const s = (c * 31 + r * 17 + c * r * 7) % 97, n = 6 + s % 3, turn = s, size = 0.62 + (s % 5) * 0.08; return Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + turn, q = size * (0.75 + ((s * (i + 3)) % 11) / 26); return [Math.cos(a) * q, Math.sin(a) * q * 0.78] }) }

export default function Board() {
  const problems = useRecords('./problems')
  const [id, setId] = useSaved('problem', 's2')
  const [query, setQuery] = useState('All')
  const small = screen.narrow, p = problems.get(id) ?? problems[0], holds = p?.holds ?? {}, W = small ? screen.width - 28 : 500, cell = (W - 30) / 9, H = cell * (small ? 1.05 : 0.95) * ROWS + 30, ch = (H - 30) / ROWS
  const X = c => 30 + (c + 0.5) * cell, Y = r => (ROWS - r + 0.5) * ch, kinds = Object.values(holds), count = k => kinds.filter(x => x === k).length
  const press = e => { if (!p) return; const c = Math.floor((e.x / e.w * W - 30) / cell), r = ROWS - Math.floor(e.y / e.h * H / ch); if (c < 0 || c > 8 || r < 1 || r > ROWS) return
    const k = COLS[c] + r, next = { ...holds }, to = holds[k] ? NEXT[holds[k]] : r <= 4 && count('start') < 2 ? 'start' : r === ROWS ? 'top' : 'hand'; if (to) next[k] = to; else delete next[k]; problems.put(p.id, { holds: next, sent: null }) }
  const say = !kinds.length ? 'Tap holds to set it.' : !count('start') ? 'It has no start yet.' : count('start') > 2 ? 'Two starting holds at most.' : !count('top') ? 'It has no top yet.' : `${count('hand') + count('start') + count('top')} hand holds, ${count('foot')} for feet only`
  const list = problems.filter(q => query === 'All' || (query === 'Sent') === !!q.sent).sort((a, b) => GRADES.indexOf(a.grade) - GRADES.indexOf(b.grade))
  const board = (
    <Draw w={W} h={H} radius={4} label="Board" cursor="pointer" onPress={press}>
      <Rect x={0} y={0} w={W} h={H} fill="surface" /><Rect x={30} y={0} w={W - 30} h={H - 30} fill="#c9a06a" />
      {[1, 2, 3].map(i => <Line key={i} x1={30} x2={W} y1={(H - 30) * i / 4} y2={(H - 30) * i / 4} stroke="#a67f4c" strokeW={2} />)}
      {Array.from({ length: ROWS }, (_, i) => <Label key={i} x={15} y={Y(i + 1)} anchor="center" base="middle" size={12} color="muted">{i + 1}</Label>)}
      {COLS.map((c, i) => <Label key={c} x={X(i)} y={H - 15} anchor="center" base="middle" size={12} color="muted">{c.toUpperCase()}</Label>)}
      {COLS.flatMap((c, i) => Array.from({ length: ROWS }, (_, j) => { const r = j + 1, k = c + r, on = holds[k], x = X(i), y = Y(r), s = cell * 0.36; return <Fragment key={k}>
        {on && <Circle cx={x} cy={y} r={cell * 0.45} fill={`${INK[on]}55`} stroke={INK[on]} strokeW={3.5} />}
        <Poly closed points={shapeOf(i, r).map(([a, b]) => [+(x + a * s).toFixed(1), +(y + b * s).toFixed(1)])} fill={on ? '#fff7e6' : (i + r) % 3 ? '#38332c' : '#6b4f33'} />
      </Fragment> }))}
    </Draw>
  )
  const side = (
    <Col grow={!small} gap={small ? 18 : 26}>
      {p && <Col gap={8}>
        <Row w="fill" gap={12} align="center"><Entry grow value={p.name} onChange={name => problems.put(p.id, { name })} label="Name of the problem" size={small ? 26 : 38} weight={700} h={small ? 42 : 56} /><Select value={p.grade} options={GRADES} onChange={grade => problems.put(p.id, { grade })} label="Grade" /></Row>
        <Text color="muted">{say}</Text>
        <Row gap={16} w="fill" wrap>{Object.entries(INK).map(([k, c]) => <Row key={k} gap={6}><Col w={12} h={12} radius={6} border={c} borderW={3} /><Text size="sm">{k}</Text></Row>)}</Row>
      </Col>}
      {p && <Row w="fill" gap={8} wrap><Button kind="primary" icon="check" onPress={() => problems.put(p.id, { sent: today(), tries: p.tries + 1 })}>{p.sent ? 'Sent again' : 'Sent it'}</Button><Button onPress={() => problems.put(p.id, { tries: p.tries + 1 })}>{`Fell off, try ${p.tries + 1}`}</Button><Button kind="quiet" icon="trash" onPress={() => problems.remove(p.id)}>Remove</Button></Row>}
      <Col gap={0}>
        <Row w="fill" gap={8} pad={[0, 0, 10, 0]}><Row grow><Choice value={query} options={['All', 'Sent', 'Project']} onChange={setQuery} /></Row><Button icon="plus" off={problems.length > 40} onPress={() => setId(problems.add({ name: 'New problem', grade: '6B', holds: {}, sent: null, tries: 0 }))}>Set one</Button></Row>
        {list.map(q => <Row key={q.id} w="fill" h={48} gap={12} border="line" borders="t" onPress={() => setId(q.id)} label={q.name}><Text w={40} weight={700} color={q.id === p?.id ? 'accent' : 'text'}>{q.grade}</Text><Text grow lines={1} color={q.id === p?.id ? 'accent' : 'text'}>{q.name}</Text><Text size="sm" color={q.sent ? 'good' : 'muted'}>{q.sent ? `sent, ${q.tries} ${q.tries === 1 ? 'try' : 'tries'}` : `${q.tries} tries`}</Text></Row>)}
        {!list.length && <Text color="muted">None here yet.</Text>}
      </Col>
    </Col>
  )
  return small ? <Col gap={22} pad={14}>{board}{side}</Col> : <Row w="fill" minH={screen.height} align="center" justify="center" gap={56} pad={[56, 30]}>{board}{side}</Row>
}
