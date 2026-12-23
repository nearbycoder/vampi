export const page = { title: 'Week spread', icon: 'book', about: 'A paper diary, one week to an opening', style: {
  dark: false, colors: { bg: '#3b3431', surface: '#fbf6ea', raised: '#efe7d5', line: '#cdd5dc', text: '#24262b', muted: '#7a7466', accent: '#a32035', onAccent: '#ffffff' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 13, md: 16, lg: 18 }, radius: { control: 2, card: 2 } } }
export const samples = { './lines': [
  { day: today(-2), at: 540, what: 'Hand in the grant report', done: true }, { day: today(-2), at: 1140, what: 'Choir, last one this year', done: true }, { day: today(-1), at: 610, what: 'Physio', done: true }, { day: today(-1), at: null, what: 'Post the parcels' },
  { day: today(), at: 570, what: 'Call with Mirjam about the lease' }, { day: today(), at: 780, what: 'Lunch, Café Orlo' }, { day: today(), at: null, what: 'Order the goose' }, { day: today(1), at: 960, what: 'Shops close early' }, { day: today(1), at: 1110, what: 'Everyone to ours' }, { day: today(2), at: 780, what: 'Lunch at my parents’' }, { day: today(3), at: 660, what: 'Long walk, reservoir loop' }] }
const MONTHS = 'January February March April May June July August September October November December'.split(' '), DAYS = 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split(' ')
const add = (d, k) => new Date(Date.parse(d) + k * 864e5).toISOString().slice(0, 10), mon = d => add(d, -((new Date(Date.parse(d)).getUTCDay() + 6) % 7))
// The week belongs to the year its Thursday falls in.
const weekNo = m => { const t = add(m, 3); return Math.floor((Date.parse(t) - Date.UTC(+t.slice(0, 4), 0, 1)) / 6048e5) + 1 }
const clock = v => `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`
const read = t => { const m = t.trim().match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?\s+(.+)$/i), h = m && (m[3] ? +m[1] % 12 + (/pm/i.test(m[3]) ? 12 : 0) : +m[1]); return m && (m[2] || m[3]) && h < 24 && +(m[2] ?? 0) < 60 ? { at: h * 60 + +(m[2] ?? 0), what: m[4] } : { at: null, what: t.trim() } }

export default function WeekSpread() {
  const n = screen.narrow, lines = useRecords('./lines'), day0 = today()
  const [start, setStart] = useState(mon(day0))
  const [words, setWords] = useState({})
  const end = add(start, 6), here = start === mon(day0), go = k => { setStart(k ? add(start, k * 7) : mon(day0)); setWords({}) }
  useKey('left', () => go(-1)); useKey('right', () => go(1))
  const room = n ? 0 : Math.floor((screen.height - 142) / 3), ROW = n ? 38 : 29
  const write = day => { const t = (words[day] ?? '').trim(); if (t) lines.add({ day, ...read(t), done: false }); setWords({ ...words, [day]: '' }) }
  const Day = ({ i, high, fits }) => {
    const day = add(start, i), list = lines.where({ day }).sort((a, b) => (a.at ?? 2000) - (b.at ?? 2000)), now = day === day0, blank = Math.max(0, fits - list.length - 1)
    return (
      <Row w="fill" h={high} minH={n ? 64 : undefined} align="start" gap={n ? 12 : 18} clip>
        <Col w={n ? 58 : 62} gap={0} pad={[4, 0, 0, 0]}><Text size={n ? 34 : 42} font="didone" leading={1} color={now ? 'accent' : i === 6 ? 'accent' : 'text'}>{+day.slice(8)}</Text><Text size="xs" color={now ? 'accent' : 'muted'}>{DAYS[i].slice(0, 3)}{now && !n ? ', now' : ''}</Text></Col>
        <Col grow gap={0}>
          {list.map(l => (
            <Row key={l.id} w="fill" minH={ROW} gap={10} border="line" borders="b">
              <Text w={42} align="end" size="sm" color="muted">{l.at === null ? '' : clock(l.at)}</Text>
              <Text grow lines={n ? undefined : 1} italic strike={!!l.done} color={l.done ? 'muted' : 'text'} onPress={() => lines.put(l.id, { done: !l.done })} label={`${l.done ? 'Not done' : 'Done'}: ${l.what}`}>{l.what}</Text>
              <Icon name="close" size={14} color="muted" label={`Remove ${l.what}`} onPress={() => lines.remove(l.id)} />
            </Row>))}
          <Row w="fill" h={ROW} gap={10} border="line" borders="b"><Space w={42} /><Entry grow h={ROW - 2} label={`Write on ${DAYS[i]}`} placeholder={now && !list.length ? '9:30 Dentist' : ''} value={words[day] ?? ''} onChange={t => setWords({ ...words, [day]: t })} onEnter={() => write(day)} /></Row>
          {Array.from({ length: n ? 0 : blank }, (_, k) => <Col key={k} w="fill" h={ROW} border="line" borders="b" />)}
        </Col>
      </Row>)
  }
  const [, M] = start.split('-').map(Number), [Y2, M2] = end.split('-').map(Number), fits = Math.floor(room / ROW), small = Math.floor((room - 8) / 2)
  const head = left => (
    <Row w="fill" h={n ? 64 : 58} gap={8} border="text" borders="b">
      {(left || n) && <Text grow size={n ? 23 : 27} font="didone" lines={1}>{M === M2 ? MONTHS[M - 1] : `${MONTHS[M - 1].slice(0, 3)}, ${MONTHS[M2 - 1]}`} {Y2}</Text>}
      {(!left || n) && <><Text grow={!n} color="muted" italic>Week {weekNo(start)}</Text><Button kind="quiet" icon="arrow-left" label="Week before" onPress={() => go(-1)} />{!here && !n && <Button kind="quiet" onPress={() => go(0)}>This week</Button>}<Button kind="quiet" icon="arrow-right" label="Next week" onPress={() => go(1)} /></>}
    </Row>)
  if (n) return <Col w="fill" minH={screen.height} pad={8}><Col w="fill" grow bg="surface" radius={3} pad={[4, 16, 24, 16]} gap={20}>{head(true)}{DAYS.map((_, i) => <Day key={i} i={i} fits={1} />)}</Col></Col>
  return (
    <Stack w="fill" h={screen.height}>
      <Row w="fill" h={screen.height} pad={[28, 20]} align="stretch">
        <Col grow h="fill" bg={{ from: '#fbf6ea', to: '#ece3d0', angle: 90 }} radius={[5, 0, 0, 5]} pad={[10, 36, 10, 44]} gap={8}>{head(true)}{[0, 1, 2].map(i => <Day key={i} i={i} high={room} fits={fits} />)}</Col>
        <Col grow h="fill" bg={{ from: '#e6dcc6', via: '#fbf6ea', to: '#fbf6ea', angle: 90 }} radius={[0, 5, 5, 0]} pad={[10, 44, 10, 40]} gap={8}>{head(false)}{[3, 4].map(i => <Day key={i} i={i} high={room} fits={fits} />)}{[5, 6].map(i => <Day key={i} i={i} high={small} fits={Math.floor(small / ROW)} />)}</Col>
      </Row>
      <Draw x={screen.width / 2 - 9} y={0} w={18} h={96} label="Go to this week" onPress={() => go(0)}><Path d="M0 0H18V96L9 84L0 96Z" fill="accent" /></Draw>
    </Stack>
  )
}
