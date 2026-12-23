export const page = { title: 'Ranked ballot', icon: 'check', about: 'Number your choices; the count goes round by round', style: {
  dark: false, colors: { bg: '#cfd3e6', surface: '#ffffff', raised: '#e7e9f3', line: '#1a1a22', text: '#1a1a22', muted: '#555868', accent: '#3a3aa8', onAccent: '#ffffff', bad: '#b3261e' },
  fonts: { body: 'sans', title: 'slab' }, radius: { control: 0, card: 0 }, sizes: { md: 15, sm: 14 } } }
const START = ['The old bakery', 'Riverside shed', 'School gym', 'Chapel hall', 'Above the library']
const INKS = ['#3a3aa8', '#d4512f', '#1f8067', '#d9a024', '#8a3f86', '#5b6b7c', '#b23a5e', '#3d7ea6']
const V = '01234 01243 01423 10342 12034 13042 14302 23104 23140 24310 21340 31204 32140 34201 30214 43210 41230 40321 1034 142 3 24 0 132'.split(' ')
export const samples = { './ballots': V.map(v => ({ order: [...v].map(Number) })) }
// Instant run-off: nobody over half? The last one leaves and their ballots move to the next name on them.
const count = (ballots, n) => {
  const rounds = []; let out = []
  for (let k = 0; k < n; k++) {
    const sums = Array(n).fill(0); let spent = 0
    for (const b of ballots) { const c = b.order.find(x => x < n && !out.includes(x)); c === undefined ? spent++ : sums[c]++ }
    const live = sums.map((_, i) => i).filter(i => !out.includes(i)), all = ballots.length - spent, top = [...live].sort((a, b) => sums[b] - sums[a])[0]
    const r = { sums, spent, all, live }; rounds.push(r)
    if (!all) break
    if (sums[top] * 2 > all) { r.win = top; break }
    if (live.every(i => sums[i] === sums[live[0]])) { r.tie = live; break }
    // Level at the bottom: the one who had fewer in an earlier round leaves, else the lower on the paper.
    const low = Math.min(...live.map(i => sums[i])); let last = live.filter(i => sums[i] === low); r.level = last.length > 1
    for (const e of rounds.slice(0, -1).toReversed()) { if (last.length < 2) break; const m = Math.min(...last.map(i => e.sums[i])); last = last.filter(i => e.sums[i] === m) }
    r.out = last.at(-1); out = [...out, r.out]
  }
  return rounds
}

export default function Ballot() {
  const ballots = useRecords('./ballots'), small = screen.narrow
  const [names, setNames] = useSaved('names', START)
  const [ask, setAsk] = useSaved('ask', 'Where should the reading club meet?')
  const [mine, setMine] = useState([])
  const [edit, setEdit] = useState(false)
  const rounds = useMemo(() => count(ballots, names.length), [ballots.length, names.length, JSON.stringify(ballots)]), end = rounds.at(-1), first = rounds[0]
  const mark = i => setMine(mine.includes(i) ? mine.filter(x => x !== i) : [...mine, i])
  const cast = () => { ballots.add({ order: mine }); setMine([]) }
  const strike = i => { for (const b of ballots) ballots.put(b.id, { order: b.order.filter(x => x !== i).map(x => (x > i ? x - 1 : x)) }); setNames(names.filter((_, k) => k !== i)); setMine([]) }
  const paper = (
    <Col w={small ? 'fill' : 400} bg="surface" pad={small ? 18 : 28} gap={16} border="line" borderW={2}>
      <Row w="fill" gap={8}><Text grow font="title" size={20} weight={700}>Ballot paper {ballots.length + 1}</Text><Button size="sm" kind="quiet" icon={edit ? 'check' : 'edit'} label={edit ? 'Done' : 'Change the question'} onPress={() => setEdit(!edit)} /></Row>
      {edit ? <Input lines={2} value={ask} onChange={setAsk} label="Question" /> : <Text font="title" size={26} weight={700} leading={1.15}>{ask}</Text>}
      <Text color="muted">Press the boxes in the order you like them. Stop whenever you do not mind.</Text>
      <Col w="fill" gap={0} border="line" borders="t" borderW={2}>
        {names.map((n, i) => { const k = mine.indexOf(i); return (
          <Row key={i} w="fill" h={58} gap={14} border="line" borders="b" onPress={edit ? undefined : () => mark(i)} label={edit ? undefined : `${n}${k < 0 ? '' : `, choice ${k + 1}`}`}>
            {edit ? <><Entry grow value={n} label={`Name ${i + 1}`} size={18} weight={600} onChange={v => setNames(names.map((x, q) => (q === i ? v : x)))} /><Button size="sm" kind="quiet" icon="trash" label={`Remove ${n}`} off={names.length < 3} onPress={() => strike(i)} /></> : <Text grow size={18} weight={600} lines={1}>{n}</Text>}
            {!edit && <Stack w={42} h={42} border="line" borderW={2} align="center" justify="center" bg={k < 0 ? 'surface' : 'raised'}><Text font="hand" size={36} weight={700} color="accent" leading={1}>{k < 0 ? ' ' : String(k + 1)}</Text></Stack>}
          </Row>) })}
      </Col>
      {edit ? <Button icon="plus" off={names.length >= 8} onPress={() => setNames([...names, `Choice ${names.length + 1}`])}>Add a name</Button>
        : <Row w="fill" gap={8}><Button grow size="lg" kind="primary" off={!mine.length} onPress={cast}>Drop it in the box</Button><Button size="lg" kind="outline" icon="undo" label="Undo the last ballot" off={!ballots.length} onPress={() => ballots.remove(ballots.at(-1).id)} /></Row>}
    </Col>)
  const W = small ? screen.width - 32 : Math.min(640, screen.width - 400 - 150)
  const result = (
    <Col w={W} gap={small ? 18 : 26}>
      <Col gap={2}><Text font="title" size={small ? 36 : 54} weight={700} leading={1.02} color={end?.win !== undefined ? INKS[end.win] : 'text'}>{!ballots.length ? 'The box is empty' : end.win !== undefined ? names[end.win] : 'A dead heat'}</Text>
        <Text size={17}>{!ballots.length ? 'Drop in a ballot to begin.' : end.win !== undefined ? `wins ${rounds.length > 1 ? `in round ${rounds.length}` : 'at once'}, with ${end.sums[end.win]} of ${end.all} papers still in play` : `between ${end.tie?.map(i => names[i]).join(' and ') ?? 'nobody'}. Talk it over, or draw lots.`}</Text></Col>
      {rounds.map((r, k) => { let x = 0; const unit = W / Math.max(1, ballots.length); return (
        <Col key={k} w="fill" gap={6}>
          <Stack w={W} h={56}>
            <Draw x={0} y={0} w={W} h={56}>{names.map((n, i) => { const w = r.sums[i] * unit, at = x; x += w; return w > 0 && <Rect key={i} x={at} y={4} w={Math.max(1, w - 3)} h={48} fill={INKS[i]} opacity={r.out === i ? 0.5 : 1} motion="smooth" /> })}
              {r.spent > 0 && <Rect x={x} y={5} w={r.spent * unit - 1} h={46} stroke="muted" strokeW={1} dash={[3, 4]} />}<Line x1={r.all * unit / 2} x2={r.all * unit / 2} y1={0} y2={56} stroke="text" strokeW={2.5} cap="butt" />
              {(() => { let at = 0; return names.map((n, i) => { const w = r.sums[i] * unit, a = at; at += w; return w > 16 && <Label key={i} x={a + 9} y={29} base="middle" size={19} weight={700} color={i === 3 ? 'text' : '#ffffff'}>{r.sums[i]}</Label> }) })()}</Draw>
          </Stack>
          <Text>{r.win !== undefined ? `Round ${k + 1}. Over half, which ends it.` : r.out !== undefined ? <>Round {k + 1}. <Text weight={700}>{names[r.out]}</Text> leaves{r.level ? ', level at the bottom but weaker before' : ''}. {r.sums[r.out] ? `${r.sums[r.out]} papers move on.` : ''}</> : `Round ${k + 1}.`}</Text>
        </Col>) })}
      <Row wrap gap={14}>{names.map((n, i) => <Row key={i} gap={7}><Col w={14} h={14} bg={INKS[i]} /><Text>{n}, {first?.sums[i] ?? 0} first</Text></Row>)}</Row>
      <Text color="muted" size="sm">The black line marks half of the papers still in play. A dashed box holds papers with no names left on them.</Text>
    </Col>)
  const Frame = small ? Col : Row
  return <Frame w="fill" minH={screen.height} justify={small ? 'start' : 'center'} align={small ? 'start' : 'center'} gap={small ? 26 : 70} pad={small ? [16, 18] : 36}>{paper}{result}</Frame>
}
