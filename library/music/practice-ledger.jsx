export const page = { title: 'Practice ledger', icon: 'book', about: 'Minutes at the instrument, tallied by hand', style: {
  dark: false, colors: { bg: '#e3ebdc', surface: '#eef3e8', raised: '#d3dfca', line: '#a9bf9e', text: '#16301f', muted: '#516a55', accent: '#16502f', onAccent: '#f2f7ec', bad: '#b0382a' },
  fonts: { body: 'slab', title: 'slab' }, sizes: { sm: 14, md: 16, lg: 19 }, radius: { control: 2, card: 0 } } }
export const samples = {
  './pieces': [{ id: 'p1', title: 'Gigue in D minor', from: 56, now: 84, goal: 104 }, { id: 'p2', title: 'Etude no. 4', from: 60, now: 72, goal: 132 }, { id: 'p3', title: 'Scales in thirds', from: 72, now: 96, goal: 100 }],
  './log': [[today(), 'p3', 20], [today(-1), 'p1', 40], [today(-1), 'p2', 30], [today(-2), 'p1', 50], [today(-2), 'p3', 15], [today(-3), 'p2', 30], [today(-4), 'p1', 80], [today(-4), 'p2', 20], [today(-5), 'p3', 25], [today(-7), 'p2', 45], [today(-8), 'p1', 35]].map(([day, piece, min]) => ({ day, piece, min })) }
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], nameOf = d => DAYS[new Date(d + 'T12:00:00Z').getUTCDay()]
const long = m => m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}` : `${m} min`

// One stroke for every five minutes, the fifth across the other four, as a clerk would.
function Tally({ min, faint }) {
  const n = Math.round(min / 5)
  return (
    <Draw w="fill" h={34}>
      {({ w }) => {
        const gap = Math.min(9, (w - 6) / Math.max(1, Math.ceil(n / 5)) / 6.6), ink = faint ? 'muted' : 'text'
        return Array.from({ length: n }, (_, i) => {
          const g = Math.floor(i / 5), k = i % 5, x = 5 + g * gap * 6.4 + k * gap, lean = ((i * 7) % 5 - 2) * 0.6
          return k === 4 ? <Line key={i} x1={x - gap * 4.7} y1={25 + lean} x2={x - gap * 0.3} y2={9 - lean} stroke={ink} strokeW={2.2} /> : <Line key={i} x1={x + lean} y1={6 + lean} x2={x - lean * 0.6} y2={28 - lean} stroke={ink} strokeW={2.2} />
        })
      }}
    </Draw>
  )
}
function Tempo({ piece, onNow }) {
  const at = v => Math.max(0, Math.min(1, (v - piece.from) / Math.max(1, piece.goal - piece.from)))
  return (
    <Draw w="fill" h={40} label={`Tempo of ${piece.title}`} cursor="pointer" onDrag={e => onNow(Math.round(piece.from + Math.max(0, Math.min(1, (e.x - 10) / (e.w - 20))) * (piece.goal - piece.from)))}>
      {({ w }) => { const x = v => 10 + at(v) * (w - 20), steps = Math.max(1, Math.round((piece.goal - piece.from) / 4)); return (
        <>
          {Array.from({ length: steps + 1 }, (_, i) => <Line key={i} x1={10 + i * (w - 20) / steps} x2={10 + i * (w - 20) / steps} y1={i % 5 ? 12 : 7} y2={18} stroke="muted" strokeW={1} />)}
          <Line x1={10} x2={w - 10} y1={18} y2={18} stroke="muted" strokeW={1} /><Line x1={10} x2={x(piece.now)} y1={18} y2={18} stroke="accent" strokeW={5} cap="butt" />
          <Path d={`M${x(piece.now)} 20l-7 11h14Z`} fill="accent" strokeW={0} />
          <Label x={2} y={39} size={12} color="muted">{piece.from}</Label><Label x={w - 2} y={39} size={12} anchor="end" color="muted">{piece.goal}</Label>
        </>) }}
    </Draw>
  )
}
export default function PracticeLedger() {
  const pieces = useRecords('./pieces'), log = useRecords('./log'), n = screen.narrow, Box = n ? Col : Row
  const [chosen, setChosen] = useSaved('piece', 'p1')
  const [since, setSince] = useSaved('since', null)
  const [title, setTitle] = useState('')
  const [goal, setGoal] = useState('100')
  const t = useNow(1000), piece = pieces.get(chosen) ?? pieces[0]
  const sum = day => log.filter(l => l.day === day).reduce((a, l) => a + l.min, 0), week = [6, 5, 4, 3, 2, 1, 0].map(i => today(-i)), total = week.reduce((a, d) => a + sum(d), 0)
  let streak = 0; for (let i = sum(today()) ? 0 : 1; sum(today(-i)); i++) streak++
  const book = min => { if (piece && min > 0) log.add({ day: today(), piece: piece.id, min }) }
  const ring = () => { if (since) { book(Math.max(1, Math.round((t - since) / 60000))); setSince(null) } else setSince(t) }
  const gone = since ? Math.floor((t - since) / 1000) : 0
  const add = () => { if (!title.trim()) return; const to = Number(goal) || 100; setChosen(pieces.add({ title: title.trim(), from: Math.round(to / 2), now: Math.round(to / 2), goal: to })); setTitle('') }
  return (
    <Box w="fill" minH={screen.height} gap={0} align="stretch">
      <Col grow={!n} pad={n ? [18, 24] : [52, 44]} gap={n ? 18 : 26}>
        <Row w="fill" align="end" gap={16}>
          <Col grow gap={0}><Text color="muted">The last seven days</Text><Text size={n ? 48 : 72} weight={600} leading={1.05}>{long(total)}</Text></Col>
          <Col align="end" gap={0}><Text size={n ? 28 : 36} weight={600} leading={1.1}>{streak}</Text><Text color="muted">{streak === 1 ? 'day running' : 'days running'}</Text></Col>
        </Row>
        <Col w="fill" gap={0} border="text" borders="tb" borderW={2}>
          {week.map((d, i) => (
            <Row key={d} w="fill" gap={n ? 10 : 20} h={n ? 50 : 66} border="line" borders={i < 6 ? 'b' : 't'} borderW={i < 6 ? 1 : 0}>
              <Text w={n ? 88 : 112} weight={d === today() ? 700 : 400}>{d === today() ? 'Today' : nameOf(d)}</Text>
              <Col grow><Tally min={sum(d)} faint={d !== today()} /></Col>
              <Text w={62} align="right" color={sum(d) ? 'text' : 'muted'}>{sum(d) ? long(sum(d)) : 'none'}</Text>
            </Row>
          ))}
        </Col>
        <Row w="fill" gap={8}>
          <Text grow color="muted" size="sm">Each stroke is five minutes.</Text>
          {log.length > 0 && <Button kind="quiet" size="sm" icon="undo" onPress={() => log.remove(log.by('day').at(-1).id)}>Strike the last entry</Button>}
        </Row>
      </Col>
      <Col w={n ? 'fill' : 450} bg="surface" border="line" borders={n ? 't' : 'l'} pad={n ? [18, 24] : [36, 44]} gap={24}>
        <Col w="fill" gap={12} pad={18} bg={since ? 'accent' : 'raised'} color={since ? 'onAccent' : 'text'} motion="smooth">
          <Row w="fill" gap={10}><Text grow lines={1} size="lg" weight={600}>{piece ? piece.title : 'Add a piece first'}</Text><Text size={34} weight={600} leading={1}>{Math.floor(gone / 60)}:{String(gone % 60).padStart(2, '0')}</Text></Row>
          <Row w="fill" gap={8}>
            <Button grow kind={since ? 'plain' : 'primary'} icon={since ? 'stop' : 'play'} off={!piece} onPress={ring}>{since ? 'Stop and enter' : 'Start practising'}</Button>
            {!since && [5, 15, 30].map(m => <Button key={m} kind="outline" off={!piece} label={`Enter ${m} minutes`} onPress={() => book(m)}>+{m}</Button>)}
          </Row>
        </Col>
        <Col w="fill" gap={0}>
          {pieces.length > 120 && <Text color="muted">The first 120 of {pieces.length}</Text>}{pieces.slice(0, 120).map(p => (
            <Col key={p.id} w="fill" gap={4} pad={[0, 14]} border="line" borders="b">
              <Row w="fill" gap={10} onPress={() => setChosen(p.id)} label={`Practise ${p.title}`}>
                <Stack w={14} h={14} radius={7} border="text" borderW={1.5} align="center" justify="center">{p.id === piece?.id && <Col w={8} h={8} radius={4} bg="text" />}</Stack>
                <Text grow lines={1} weight={600}>{p.title}</Text><Text>{p.now} of {p.goal} bpm</Text>
                <Icon name="trash" size={15} color="muted" label={`Remove ${p.title}`} onPress={() => pieces.remove(p.id)} />
              </Row>
              <Tempo piece={p} onNow={now => pieces.put(p.id, { now })} />
              <Text size="sm" color="muted">{long(log.filter(l => l.piece === p.id).reduce((a, l) => a + l.min, 0))} in all{p.now >= p.goal ? ', at tempo' : ''}</Text>
            </Col>
          ))}
        </Col>
        <Row w="fill" gap={8}><Input grow placeholder="A new piece" value={title} onChange={setTitle} onEnter={add} /><Input w={70} label="Goal, bpm" type="number" value={goal} onChange={setGoal} onEnter={add} /><Button kind="primary" icon="plus" label="Add piece" onPress={add} /></Row>
      </Col>
    </Box>
  )
}
