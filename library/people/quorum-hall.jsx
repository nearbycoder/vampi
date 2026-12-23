export const page = { title: 'Quorum hall', icon: 'bank', about: 'A motion, a hall of seats, and a count that holds' }
export const samples = { './motions': [{ text: 'Raise the yearly fee to 48', rule: 'simple', votes: '110112101011021110121100110112', done: '' }, { text: 'Let the hall on Sundays', rule: 'two', votes: '111111111101111110111021111100', done: 'Carried, 24 to 3' }, { text: 'Change article 6 of the rules', rule: 'all', votes: '111021101120110110210110110000', done: 'Fell, 14 to 4' }] }
// A seat is 0 silent, 1 for, 2 against, 3 abstains.
const RULES = { simple: ['More than half of the votes cast', c => [c.yes, Math.floor((c.yes + c.no) / 2) + 1]], two: ['Two thirds of the votes cast', c => [c.yes, Math.max(1, Math.ceil((c.yes + c.no) * 2 / 3))]], all: ['More than half of all members', c => [c.yes, Math.floor(c.seats / 2) + 1]] }
const INK = ['raised', 'good', 'bad', 'warn'], SAY = ['silent', 'for', 'against', 'abstains']

export default function Hall() {
  const motions = useRecords('./motions'), small = screen.narrow
  const [on, setOn] = useState('s1')
  const [seats, setSeats] = useSaved('seats', 30)
  const [quorum, setQuorum] = useSaved('quorum', 50)
  const [hand, setHand] = useState(1)
  const [text, setText] = useState('')
  const m = motions.get(on) ?? motions[0], votes = Array.from({ length: seats }, (_, i) => Number(m?.votes[i] ?? 0)), n = k => votes.filter(v => v === k).length
  const c = { yes: n(1), no: n(2), out: n(3), seats }, here = c.yes + c.no + c.out, needHere = Math.ceil(seats * quorum / 100), full = here >= needHere, [got, need] = RULES[m?.rule ?? 'simple'][1](c), carried = full && c.yes + c.no > 0 && got >= need
  const W = small ? screen.width - 32 : Math.min(760, screen.width - 420), rows = seats > 60 ? 5 : seats > 26 ? 4 : 3, R = W / 2, gap = R * .62 / rows
  // Seats go to the rows by the length of each row, then are numbered from the left as a speaker sees them.
  const radii = Array.from({ length: rows }, (_, i) => R * .36 + gap * (i + .5)), sum = radii.reduce((a, b) => a + b, 0), each = radii.map(r => Math.floor(seats * r / sum))
  for (let i = rows - 1; each.reduce((a, b) => a + b, 0) < seats; i = (i + rows - 1) % rows) each[i]++
  const spots = radii.flatMap((r, i) => Array.from({ length: each[i] }, (_, k) => ({ r, a: each[i] < 2 ? 270 : 183 + k * 174 / (each[i] - 1) }))).sort((a, b) => a.a - b.a || a.r - b.r)
  const dot = Math.min(gap * .46, Math.min(...radii.map((r, i) => Math.PI * r / Math.max(1, each[i]))) * .46)
  const set = (i, v) => m && !m.done && motions.put(m.id, { votes: votes.map((x, k) => (k === i ? v : x)).join('') })
  const close = () => motions.put(m.id, { done: `${carried ? 'Carried' : 'Fell'}, ${c.yes} to ${c.no}` })
  const add = () => { if (!text.trim()) return; setOn(motions.add({ text: text.trim(), rule: 'simple', votes: '0'.repeat(seats), done: '' })); setText('') }
  const hall = (
    <Stack w={W} h={R + dot + 8}>
      <Draw x={0} y={0} w={W} h={R + dot + 8}>
        {spots.map((s, i) => { const x = R + Math.cos(s.a * Math.PI / 180) * s.r, y = R + Math.sin(s.a * Math.PI / 180) * s.r, v = votes[i]; return <Fragment key={i}><Circle cx={x} cy={y} r={dot} fill={INK[v]} stroke={v ? INK[v] : 'line'} strokeW={1.5} motion="smooth" onPress={() => set(i, v === hand ? 0 : hand)} />{v === 2 && <Line x1={x - dot * .4} x2={x + dot * .4} y1={y} y2={y} stroke="bg" strokeW={2.5} />}{v === 1 && <Path d={`M${x - dot * .4} ${y}H${x + dot * .4}M${x} ${y - dot * .4}V${y + dot * .4}`} stroke="bg" strokeW={2.5} />}</Fragment> })}
      </Draw>
      <Col x={R - R * .34} y={R - R * .3} w={R * .68} align="center" gap={0}><Text size={small ? 46 : 84} weight={600} leading={1} track={-2}>{c.yes}</Text><Text size={small ? 13 : 16} color="muted">for, {c.no} against</Text></Col>
    </Stack>)
  const verdict = m && (
    <Col w="fill" gap={6}><Text size={small ? 26 : 32} weight={600} leading={1.12}>{m.text}</Text>
      <Text size={17} color={m.done ? (m.done[0] === 'C' ? 'good' : 'bad') : !full ? 'warn' : carried ? 'good' : 'bad'} weight={600}>{m.done || (!full ? `Not enough members yet: ${here} of the ${needHere} needed` : carried ? `Carries with ${got}, ${need} needed` : `Falls short: ${got} for, ${need} needed`)}</Text></Col>)
  const bench = m && (
    <Col w="fill" gap={16}>
      {!m.done && <Col w="fill" gap={8}><Text color="muted">Press a seat to mark it</Text><Row w="fill" gap={8}>{[1, 2, 3].map(v => <Row key={v} grow h={44} radius="control" justify="center" gap={8} border={hand === v ? INK[v] : 'line'} borderW={hand === v ? 2 : 1} onPress={() => setHand(v)}><Dot tone={INK[v]} size={10} /><Text weight={500}>{['', 'For', 'Against', 'Abstain'][v]}</Text></Row>)}</Row></Col>}
      <Field label="It carries with"><Select w="fill" value={m.rule} options={Object.entries(RULES).map(([value, [label]]) => ({ value, label }))} onChange={rule => !m.done && motions.put(m.id, { rule })} /></Field>
      <Row w="fill"><Text grow>Members</Text><Stepper value={seats} min={5} max={90} onChange={setSeats} /></Row>
      <Row w="fill"><Text grow>Quorum, percent</Text><Stepper value={quorum} min={0} max={100} step={5} onChange={setQuorum} /></Row>
      <Row w="fill" gap={8}><Button grow size="lg" kind={m.done ? 'plain' : 'primary'} off={!m.done && !full} onPress={() => (m.done ? motions.put(m.id, { done: '' }) : close())}>{m.done ? 'Open the vote again' : 'Close the vote'}</Button><Button size="lg" kind="outline" icon="trash" label="Remove this motion" onPress={() => motions.remove(m.id)} /></Row>
    </Col>)
  const agenda = (
    <Col w="fill" gap={0}>{motions.map((x, i) => <Row key={x.id} w="fill" gap={12} pad={[0, 11]} border="line" borders="t" align="start" onPress={() => setOn(x.id)} label={x.text}><Text w={18} color="muted">{i + 1}</Text><Col grow gap={1}><Text weight={x === m ? 600 : 400}>{x.text}</Text><Text size="sm" color={x.done ? 'muted' : 'accent'}>{x.done || 'Open'}</Text></Col></Row>)}
      <Col h={8} /><Input icon="plus" placeholder="Move that…" value={text} onChange={setText} onEnter={add} /></Col>)
  if (small) return <Col gap={22} pad={[16, 22]}>{verdict}{hall}{bench}{agenda}</Col>
  return <Row w="fill" minH={screen.height} gap={0} align="stretch"><Col grow align="center" justify="center" gap={40} pad={36}><Col w={W} gap={36}>{verdict}{hall}<Row w="fill" gap={24}><Draw grow h={10}>{({ w }) => <><Rect x={0} y={0} w={w} h={10} fill="raised" /><Rect x={0} y={0} w={w * c.yes / seats} h={10} fill="good" motion="smooth" /><Rect x={w - w * c.no / seats} y={0} w={w * c.no / seats} h={10} fill="bad" motion="smooth" /><Rect x={w * Math.min(1, need / seats) - 1} y={0} w={2} h={10} fill="text" /></>}</Draw><Text color="muted">{here} of {seats} have voted</Text></Row></Col></Col>
    <Col w={350} gap={32} pad={[28, 36]} border="line" borders="l">{bench}{agenda}</Col></Row>
}
