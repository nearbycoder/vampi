export const page = { title: 'Take a number', icon: 'users', about: 'A waiting room with tickets, three counters and one big screen', style: {
  dark: false, colors: { bg: '#0b6b4f', surface: '#0f7d5d', raised: '#17906c', line: '#3aa886', text: '#ffffff', muted: '#bfe5d6', accent: '#ffffff', onAccent: '#0b4a38', good: '#c9f27a', warn: '#ffe08a', bad: '#ffb7a3' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 13, sm: 15, md: 17, lg: 20, xl: 26, title: 36, hero: 160 }, radius: { control: 14, card: 22 }, control: { h: 44, touch: 48, pad: 18 } } }
const KINDS = [['A', 'Passports', 'book', 6], ['B', 'Moving house', 'house', 9], ['C', 'Something else', 'help', 4]], t = (code, ago) => ({ code, ago })
export const samples = { './tickets': [t('A41', 14), t('C12', 11), t('A42', 9), t('B07', 6), t('A43', 5), t('C13', 2)] }
const FIRST = [{ code: 'B06', since: 0, on: true }, { code: 'A40', since: 0, on: true }, { code: '', since: 0, on: true }]

export default function TakeANumber() {
  const n = screen.narrow, tickets = useRecords('./tickets')
  const [counters, setCounters] = useSaved('counters', FIRST)
  const [nums, setNums] = useSaved('numbers', { A: 43, B: 7, C: 13 })
  const [last, setLast] = useState({ code: 'B06', at: 1 })
  const [mine, setMine] = useState(null)
  const [done, setDone] = useSaved('done', 38)
  const time = useNow(1000), start = useRef(time), line = [...tickets], minutes = q => q.at ? Math.max(0, Math.floor((time - q.at) / 60000)) : q.ago + Math.floor((time - start.current) / 60000)
  const open = Math.max(1, counters.filter(c => c.on).length), waitFor = i => Math.round(line.slice(0, i).reduce((a, q) => a + KINDS.find(k => k[0] === q.code[0])[3], 0) / open)
  const take = id => { const no = nums[id] % 99 + 1, code = id + String(no).padStart(2, '0'); setNums({ ...nums, [id]: no }); tickets.add({ code, ago: 0, at: time }); setMine(code) }
  const call = i => { const next = line[0], had = counters[i].code; if (had) setDone(done + 1); setCounters(counters.map((c, k) => k === i ? { ...c, code: next?.code ?? '', since: time } : c)); if (next) { tickets.remove(next.id); setLast({ code: next.code, at: i + 1 }); if (mine === next.code) app.notify(`${next.code}, please come to counter ${i + 1}`) } }
  const spot = line.findIndex(q => q.code === mine)
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="stretch" gap={0}>
      <Col grow={!n} w={n ? '100%' : undefined} pad={n ? [18, 22] : [48, 40]} gap={n ? 20 : 30} justify="between">
        <Row w="fill" align="end" gap={n ? 16 : 40} wrap={n}>
          <Text size={n ? 150 : 250} weight={600} leading={0.82} track={-8}>{last.code}</Text>
          <Col gap={0} pad={[0, 0, n ? 0 : 6, 0]}><Text size={n ? 22 : 30} color="muted">to counter</Text><Text size={n ? 60 : 96} weight={600} leading={0.95}>{last.at}</Text></Col>
        </Row>
        <Grid cols={n ? 1 : 3} gap={12}>{counters.map((c, i) => (
          <Col key={i} pad={[18, 16]} gap={10} radius={22} bg={c.on ? 'surface' : 'bg'} border={c.on ? 'surface' : 'line'} borderW={2}>
            <Row w="fill"><Text grow color="muted">Counter {i + 1}</Text><Switch checked={c.on} label={`Counter ${i + 1} open`} onChange={on => setCounters(counters.map((q, k) => k === i ? { ...q, on, code: on ? q.code : '' } : q))} /></Row>
            <Text size={46} weight={600} leading={1}>{c.on ? c.code || 'Free' : 'Closed'}</Text>
            <Button wide kind="primary" off={!c.on || (!line.length && !c.code)} onPress={() => call(i)}>{line.length ? `Call ${line[0].code}` : 'Done'}</Button>
          </Col>))}</Grid>
        <Col w="fill" gap={10}>
          <Row w="fill"><Text grow color="muted">{line.length ? `${line.length} waiting` : 'Nobody is waiting'}</Text><Text color="muted">{done} served today</Text></Row>
          <Row w="fill" gap={8} wrap>{line.slice(0, 14).map((q, i) => <Col key={q.id} pad={[14, 8]} radius={12} gap={0} bg={q.code === mine ? 'text' : 'raised'} enter="pop" motion="spring"><Text weight={600} size={20} leading={1.2} color={q.code === mine ? 'onAccent' : 'text'}>{q.code}</Text><Text size="xs" color={q.code === mine ? 'onAccent' : minutes(q) > 12 ? 'warn' : 'muted'}>{minutes(q)} min</Text></Col>)}</Row>
        </Col>
      </Col>
      <Col w={n ? '100%' : 400} bg="#f6f4ec" pad={n ? [18, 26] : [36, 40]} gap={18} justify="center">
        <Text size={30} weight={600} leading={1.15} color="#0b4a38">What brings you here?</Text>
        {KINDS.map(([id, name, icon, mins]) => (
          <Row key={id} w="fill" h={n ? 84 : 104} gap={18} pad={[22, 0]} radius={22} bg="#0b6b4f" hover={{ bg: '#0f7d5d' }} press={{ opacity: 0.8 }} onPress={() => take(id)} label={`Take a ticket for ${name}`}>
            <Icon name={icon} size={34} /><Col grow gap={0}><Text size={24} weight={600} leading={1.2}>{name}</Text><Text size="sm" color="muted">about {mins} minutes at the counter</Text></Col>
          </Row>))}
        {spot >= 0 ? (
          <Row w="fill" gap={0} enter="rise" align="stretch"><Col grow bg="#ffffff" pad={[22, 18]} gap={2} radius={[14, 0, 0, 14]}><Text size="sm" color="#51685f">Your number</Text><Text size={56} weight={600} leading={1} color="#0b4a38">{mine}</Text></Col><Col w={2} h="fill" bg="#f6f4ec" /><Col w={150} bg="#ffffff" pad={[18, 18]} gap={2} radius={[0, 14, 14, 0]} justify="between"><Text size="sm" color="#51685f">{spot ? `${spot} before you` : 'You are next'}</Text><Text size={26} weight={600} color="#0b4a38">{waitFor(spot)} min</Text><Text size="sm" color="#a5311b" underline onPress={() => { tickets.remove(line[spot].id); setMine(null) }}>Give it back</Text></Col></Row>
        ) : <Text color="#51685f">{mine ? `${mine} has been called.` : `A ticket taken now waits about ${waitFor(line.length)} minutes.`}</Text>}
      </Col>
    </Row>
  )
}
