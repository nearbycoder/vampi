export const page = { title: 'Now serving', icon: 'receipt', about: 'The day as a queue with one thing at the counter', style: {
  dark: false, colors: { bg: '#d92a1c', surface: '#fff8ec', raised: '#f3e6cf', line: '#e0cba9', text: '#2a120c', muted: '#80604f', accent: '#d92a1c', onAccent: '#fff8ec' },
  fonts: { body: 'slab', title: 'display' }, sizes: { xs: 12, sm: 14, md: 16, lg: 20, xl: 28 }, radius: { control: 4, card: 4 } } }
const M = 6e4
export const samples = { './tickets': [
  { no: 41, what: 'Reply to the surveyor', state: 'done', day: today(), took: 11 }, { no: 42, what: 'Fix the login page', state: 'done', day: today(), took: 52 }, { no: 43, what: 'Lunch order for Friday', state: 'done', day: today(), took: 6 },
  { no: 44, what: 'Read Marta’s draft', state: 'wait', order: 1, day: today() }, { no: 45, what: 'Call the bank', state: 'wait', order: 2, day: today() }, { no: 46, what: 'Book the train to Leeds', state: 'wait', order: 3, day: today() }, { no: 47, what: 'Water the plants', state: 'wait', order: 4, day: today() }, { no: 48, what: 'Slides for Monday', state: 'wait', order: 5, day: today() }] }
const long = m => m < 60 ? `${Math.max(0, Math.round(m))} min` : `${Math.floor(m / 60)} h ${String(Math.round(m) % 60).padStart(2, '0')}`

export default function NowServing() {
  const n = screen.narrow, tickets = useRecords('./tickets')
  const [since, setSince] = useSaved('since', now() - 14 * M)
  const [what, setWhat] = useState('')
  const t = useNow(10000), wait = tickets.where({ state: 'wait' }).by('order'), at = wait[0], rest = wait.slice(1), done = tickets.filter(x => x.state === 'done' && x.day === today()), top = Math.max(0, ...tickets.map(x => x.no)), last = Math.max(0, ...wait.map(x => x.order))
  // Numbers go up to 99 and begin again, as on a roll.
  const take = () => { if (!what.trim()) return; if (!at) setSince(now()); tickets.add({ no: top % 99 + 1, what: what.trim(), state: 'wait', order: last + 1, day: today() }); setWhat('') }
  const serve = () => { if (at) tickets.put(at.id, { state: 'done', day: today(), took: Math.max(1, Math.round((now() - since) / M)) }); setSince(now()) }, later = () => { if (rest.length) { tickets.put(at.id, { order: last + 1 }); setSince(now()) } }, call = x => { tickets.put(x.id, { order: at.order - 1 }); setSince(now()) }
  useKey('enter', () => { if (!what.trim()) serve() })
  const paper = (x, i) => (
    <Col key={x.id} w={n ? 'fill' : 176} gap={0} onPress={() => call(x)} label={`Call ${x.what} next`} motion="smooth" enter="rise">
      {n ? <Row w="fill" h={64} bg="surface" gap={16} pad={[14, 0]}><Text font="display" size={34} color="accent" leading={1.1} w={46}>{String(x.no).padStart(2, '0')}</Text><Text grow lines={2} weight={600}>{x.what}</Text><Icon name="close" size={16} color="muted" label={`Tear up ${x.what}`} onPress={() => tickets.remove(x.id)} /></Row>
        : <Col w={176} h={196} bg="surface" pad={16} gap={6} shadow={{ y: 6, blur: 14, color: '#5c0d0655' }}><Row w="fill"><Text grow size="xs" color="muted" upper track={1.5}>{i === 0 ? 'Next' : `${i + 1} ahead of it`}</Text><Icon name="close" size={15} color="muted" label={`Tear up ${x.what}`} onPress={() => tickets.remove(x.id)} /></Row><Text font="display" size={66} color="accent" leading={1.12}>{String(x.no).padStart(2, '0')}</Text><Text weight={600} lines={2} leading={1.25}>{x.what}</Text></Col>}
      <Draw w={n ? 'fill' : 176} h={8}>{({ w }) => <Path d={`M0 0H${w}V2${Array.from({ length: Math.floor(w / 11) + 1 }, (_, k) => `L${w - k * 11 - 5.5} 8L${Math.max(0, w - (k + 1) * 11)} 2`).join('')}Z`} fill="surface" />}</Draw>
    </Col>)
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Draw w="fill" h={n ? 22 : 34}>{({ w, h }) => Array.from({ length: Math.ceil(w / h) }, (_, i) => <Rect key={i} x={i * h} y={0} w={h} h={h} fill={i % 2 ? '#fff8ec' : '#a81b10'} />)}</Draw>
      <Row w="fill" pad={n ? [16, 18] : [56, 30]} gap={n ? 0 : 56} align="center" wrap={n}>
        <Stack w={n ? screen.width - 32 : 400} h={n ? 200 : 300} bg="#1d0b07" radius={10} border="#7d1209" borderW={n ? 5 : 8} align="center" justify="center">
          <Text y={n ? 14 : 24} x={0} w={n ? screen.width - 42 : 384} align="center" upper track={4} size={n ? 14 : 17} weight={700} color="#ffd9b0">{at ? 'Now serving' : 'Counter open'}</Text>
          <Text font="display" size={n ? 118 : 186} leading={1.1} color="#ff5a3c" track={4} x={0} w={n ? screen.width - 42 : 384} y={n ? 40 : 58} align="center">{at ? String(at.no).padStart(2, '0') : '––'}</Text>
        </Stack>
        <Col grow minW={n ? 300 : undefined} gap={n ? 12 : 18} pad={n ? [16, 0, 0, 0] : 0} color="#fff8ec">
          <Text size={n ? 32 : 54} weight={700} leading={1.08} color="#fff8ec">{at?.what ?? 'Nobody is waiting'}</Text>
          <Text size="lg" color="#ffd9c9">{at ? `At the counter for ${long((t - since) / M)}, ${rest.length} waiting` : 'Give the first thing a number.'}</Text>
          {at && <Row gap={10}><Button size="lg" h={52} bg="#fff8ec" color="#d92a1c" border="#fff8ec" onPress={serve}><Text size="lg" weight={700}>Next please</Text></Button>{rest.length > 0 && <Button size="lg" h={52} kind="outline" color="#fff8ec" border="#ffb3a5" onPress={later}>To the back</Button>}<Button size="lg" h={52} kind="outline" color="#fff8ec" border="#ffb3a5" icon="trash" label="Tear it up" onPress={() => { tickets.remove(at.id); setSince(now()) }} /></Row>}
        </Col>
      </Row>
      <Col w="fill" gap={0} pad={n ? [16, 0] : [56, 0]}>
        <Input w={n ? '100%' : 420} h={48} placeholder="Take a number for…" value={what} onChange={setWhat} onEnter={take} end={<Text weight={700} color={what.trim() ? 'accent' : 'muted'} onPress={take} label="Take a number">No. {String(top % 99 + 1).padStart(2, '0')}</Text>} />
        <Space h={n ? 12 : 22} />
        {n ? <Col gap={4}>{rest.map(paper)}</Col> : <Scroll dir="x" w="fill" gap={14} pad={[0, 0, 26, 0]} align="start">{rest.map(paper)}</Scroll>}
      </Col>
      <Space />
      <Row w="fill" bg="surface" pad={n ? [16, 14] : [56, 14]} gap={n ? 6 : 22} wrap><Text weight={700}>{done.length} served today</Text>{done.length > 0 && <Text color="muted">{long(done.reduce((a, x) => a + x.took, 0))} in all, {long(done.reduce((a, x) => a + x.took, 0) / done.length)} each</Text>}{!n && <Space />}{done.length > 0 && <Text color="muted" underline onPress={() => { const x = done.at(-1); tickets.put(x.id, { state: 'wait', order: (at?.order ?? 1) - 1 }) }}>Call {String(done.at(-1).no).padStart(2, '0')} back</Text>}</Row>
    </Col>
  )
}
