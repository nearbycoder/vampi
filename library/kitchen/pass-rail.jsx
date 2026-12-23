export const page = { title: 'The pass', icon: 'receipt', about: 'Tickets on the rail, plates called away', style: {
  dark: false, colors: { bg: '#b9bec1', surface: '#fdfdfb', raised: '#e4e7e8', line: '#8d9599', text: '#17191a', muted: '#565e62', accent: '#d2261b', onAccent: '#ffffff', good: '#1f7a45', warn: '#e8a412' },
  fonts: { body: 'type', title: 'condensed' }, radius: { control: 3, card: 0 } } }
const ago = m => now() - m * 60000
export const samples = { './tickets': [
  { id: 't1', table: '12', covers: 4, at: ago(19), lines: [{ q: 2, n: 'Ribeye', note: 'one rare, one med', ok: true }, { q: 1, n: 'Hake', ok: false }, { q: 1, n: 'Gnocchi', ok: true }, { q: 2, n: 'Chips', ok: true }] },
  { id: 't2', table: '4', covers: 2, at: ago(12), lines: [{ q: 1, n: 'Duck leg', ok: false }, { q: 1, n: 'Gnocchi', note: 'no butter', ok: false }, { q: 1, n: 'Greens', ok: true }] },
  { id: 't3', table: '9', covers: 3, at: ago(7), lines: [{ q: 3, n: 'Hake', ok: false }, { q: 1, n: 'Chips', ok: false }] },
  { id: 't4', table: 'Bar 2', covers: 1, at: ago(3), lines: [{ q: 1, n: 'Ribeye', note: 'blue', ok: false }, { q: 1, n: 'Greens', ok: false }] }] }
const MENU = ['Ribeye', 'Hake', 'Duck leg', 'Gnocchi', 'Beetroot tart', 'Chips', 'Greens', 'Leaf salad']

function Ticket({ t, time, onLine, onAway }) {
  const mins = Math.floor((time - t.at) / 60000), hot = mins >= 18 ? 'accent' : mins >= 10 ? 'warn' : 'text', ready = t.lines.every(l => l.ok), w = screen.narrow ? 270 : 244, teeth = 22
  return (
    <Col w={w} gap={0} enter="slide" motion="smooth">
      <Col w={w} bg="surface" gap={0} shadow={{ y: 6, blur: 14, color: '#2a30332e' }} pad={[8, 0, 6, 0]}>
        <Row w="fill" pad={[16, 8]} align="end"><Text size={44} font="title" weight={700} leading={0.9} grow lines={1}>{t.table}</Text>
          <Col align="end" w="hug" gap={0}><Text size={26} font="title" weight={600} color={hot === 'warn' ? '#8a5c00' : hot} leading={1}>{mins}′</Text><Text size="xs" color="muted">{t.covers} {t.covers === 1 ? 'cover' : 'covers'}</Text></Col></Row>
        <Col h={4} bg={hot} />
        <Col pad={[8, 8]} gap={0}>{t.lines.map((l, i) => (
          <Row key={i} w="fill" minH={40} pad={[8, 5]} gap={10} align="start" hover={{ bg: 'raised' }} onPress={() => onLine(i)} label={`${l.q} ${l.n}`}>
            <Text size={17} weight={700} w={18} color={l.ok ? 'line' : 'text'}>{l.q}</Text>
            <Col grow gap={0}><Text size={17} weight={700} strike={l.ok} color={l.ok ? 'line' : 'text'}>{l.n}</Text>{l.note && !l.ok && <Text size="sm" color="accent">{l.note}</Text>}</Col>
          </Row>))}</Col>
        <Row w="fill" pad={[10, 16, 8, 16]}><Button wide kind={ready ? 'primary' : 'outline'} {...(ready ? { bg: 'good', color: '#ffffff' } : {})} onPress={onAway}>{ready ? 'Call away' : `${t.lines.filter(l => !l.ok).length} to come`}</Button></Row>
      </Col>
      <Draw w={w} h={9}><Poly closed fill="surface" points={[[0, 0], ...Array.from({ length: teeth + 1 }, (_, i) => [i * w / teeth, i % 2 ? 9 : 1]), [w, 0]]} /></Draw>
    </Col>
  )
}
function NewTicket({ onAdd, onClose }) {
  const [table, setTable] = useState('')
  const [covers, setCovers] = useState(2)
  const [lines, setLines] = useState([])
  const [note, setNote] = useState('')
  const put = n => setLines(lines.some(l => l.n === n && !l.note) ? lines.map(l => l.n === n && !l.note ? { ...l, q: l.q + 1 } : l) : [...lines, { q: 1, n, ok: false }])
  const tell = () => { if (lines.length && note.trim()) { setLines(lines.map((l, i) => i === lines.length - 1 ? { ...l, note: note.trim() } : l)); setNote('') } }
  return (
    <Dialog title="New ticket" w={480} onClose={onClose} actions={<Button kind="primary" off={!table.trim() || !lines.length} onPress={() => onAdd({ table: table.trim(), covers, lines, at: now() })}>Hang it</Button>}>
      <Row w="fill" gap={12}><Input grow placeholder="Table" value={table} onChange={setTable} focus /><Text>Covers</Text><Stepper value={covers} min={1} max={20} onChange={setCovers} /></Row>
      <Grid cols={2} gap={6}>{MENU.map(m => <Button key={m} wide onPress={() => put(m)}>{m}</Button>)}</Grid>
      <Col gap={2}>{lines.map((l, i) => <Row key={i} w="fill" h={30}><Text grow lines={1}>{l.q} {l.n}{l.note ? `, ${l.note}` : ''}</Text><Icon name="close" size={16} label="Take off" onPress={() => setLines(lines.filter((_, k) => k !== i))} /></Row>)}</Col>
      {lines.length > 0 && <Input placeholder={`A note for the ${lines.at(-1).n.toLowerCase()}`} value={note} onChange={setNote} onEnter={tell} end={<Icon name="plus" size={16} label="Add the note" onPress={tell} />} />}
    </Dialog>
  )
}
export default function Pass() {
  const all = useRecords('./tickets', { sort: 'at' }), time = useNow(10000)
  const [adding, setAdding] = useState(false)
  const up = all.filter(t => !t.away), gone = all.filter(t => t.away).sort((a, b) => b.away - a.away), small = screen.narrow, pad = small ? 14 : 36
  const day = {}; for (const t of up) for (const l of t.lines) if (!l.ok) day[l.n] = (day[l.n] ?? 0) + l.q
  const tick = (t, i) => all.put(t.id, { lines: t.lines.map((l, k) => k === i ? { ...l, ok: !l.ok } : l) })
  const took = gone.length ? Math.round(gone.reduce((a, t) => a + (t.away - t.at), 0) / gone.length / 60000) : 0
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      {adding && <NewTicket onClose={() => setAdding(false)} onAdd={t => { all.add(t); setAdding(false) }} />}
      <Row w="fill" pad={[pad, small ? 14 : 22]} gap={12}><Text size={small ? 32 : 40} font="title" weight={700} upper leading={1} grow>{up.length ? `${up.length} on the rail` : 'Rail is clear'}</Text><Button kind="primary" icon="plus" onPress={() => setAdding(true)}>Ticket</Button></Row>
      <Col w="fill" h={34} bg={{ from: '#f4f6f7', via: '#a4abaf', to: '#737b80' }} shadow={{ y: 5, blur: 9, color: '#23282a55' }}><Text> </Text></Col>
      <Scroll dir="x" w="fill" gap={small ? 14 : 20} pad={[0, pad, 24, pad]} align="start">
        {up.map(t => <Ticket key={t.id} t={t} time={time} onLine={i => tick(t, i)} onAway={() => all.put(t.id, t.lines.every(l => l.ok) ? { away: now() } : { lines: t.lines.map(l => ({ ...l, ok: true })) })} />)}
        {!up.length && <Col h={220} justify="center"><Text size="lg" color="muted">Nothing to cook. Wipe down.</Text></Col>}
      </Scroll>
      <Space />
      <Row w="fill" bg="text" color="surface" pad={[pad, 18]} gap={small ? 18 : 40} wrap>
        <Text size={22} font="title" weight={600} color="line" upper>All day</Text>
        {Object.entries(day).sort((a, b) => b[1] - a[1]).map(([n, q]) => <Row key={n} gap={8} align="end"><Text size={34} font="title" weight={700} color="surface" leading={0.9}>{q}</Text><Text color="surface">{n}</Text></Row>)}
        {!Object.keys(day).length && <Text color="surface">Every plate is up</Text>}
      </Row>
      <Row w="fill" bg="raised" pad={[pad, 10]} gap={14} wrap minH={48}>
        <Text size="sm" color="muted">{gone.length ? `${gone.length} away, ${took} min each` : 'Nothing away yet'}</Text>
        {gone.slice(0, 4).map(t => <Button key={t.id} size="sm" kind="quiet" icon="undo" onPress={() => all.put(t.id, { away: null })}>{t.table}</Button>)}
        {gone.length > 0 && <><Space /><Button size="sm" kind="quiet" onPress={() => gone.forEach(t => all.remove(t.id))}>Clear service</Button></>}
      </Row>
    </Col>
  )
}
