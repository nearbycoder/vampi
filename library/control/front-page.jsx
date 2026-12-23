export const page = { title: 'Front page', icon: 'newspaper', about: 'Tomorrow’s page one, story by story, against the press time. Sample stories', style: {
  dark: false, colors: { bg: '#d9d6cf', surface: '#fbfaf5', raised: '#ece9e0', line: '#a9a598', text: '#111110', muted: '#5f5c53', accent: '#b3151b', onAccent: '#ffffff', good: '#2d6a43', warn: '#9a5b00', bad: '#b3151b' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 22, title: 30, hero: 60 }, radius: { control: 0, card: 0 } } }
const st = (head, desk, words, stage, spot, first, reads) => ({ head, desk, words, stage, spot, first, reads })
export const samples = { './stories': [
  st('Council votes to reopen the river baths', 'City', 640, 2, 'lead', 'After eleven years behind a fence the baths at Mill Weir will open in May. The vote went through by a single hand, late on Tuesday, before a full public gallery.', 412),
  st('Trains to the coast stop for ten days', 'City', 380, 1, 'second', 'Work on the viaduct starts on the second of January. Buses will run every twenty minutes.', 655),
  st('The last bell founder in the county', 'Life', 910, 2, 'photo', 'Ida Marsh casts four bells a year, all of them by hand.', 288), st('Rents rise more slowly', 'Money', 420, 2, 'a', 'A tenth of last year’s rise.', 190), st('Storm brings down harbour crane', 'City', 260, 0, 'b', 'Nobody was hurt.', 834), st('Town beat league leaders 2–1', 'Sport', 350, 1, 'c', 'Two goals in the last five minutes.', 520),
  st('School dinners win a prize', 'Life', 300, 2, '', 'Soup made the difference.', 96), st('Bank closes its last branch', 'Money', 480, 1, '', 'The nearest is now twelve miles off.', 341), st('Who will look after the orchard?', 'Comment', 700, 0, '', 'Forty trees, no gardener.', 57)] }
const STAGE = ['Being written', 'Being edited', 'Ready'], TONE = ['bad', 'warn', 'good'], ROOM = { lead: [700, 44], second: [400, 40], photo: [950, 40], a: [450, 30], b: [450, 30], c: [450, 30] }, WHERE = { lead: 'the lead', second: 'second', photo: 'the picture', a: 'left foot', b: 'middle foot', c: 'right foot' }
const DATE = () => { const d = new Date(today(1)); return `${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getUTCDay()]} ${d.getUTCDate()} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getUTCMonth()]} ${d.getUTCFullYear()}` }

export default function FrontPage() {
  const n = screen.narrow, stories = useRecords('./stories')
  const [left, setLeft] = useState(97 * 60)
  const [pick, setPick] = useState(null)
  const [tick, setTick] = useState(0)
  const [head, setHead] = useState('')
  useInterval(() => { setLeft(v => Math.max(0, v - 1)); setTick(k => k + 1) }, 1000)
  const at = spot => stories.find(s => s.spot === spot), who = stories.get(pick), read = s => Math.max(3, Math.round(s.reads * (1 + 0.12 * Math.sin(tick / 7 + s.reads)))), hot = Math.max(...stories.map(read), 1)
  const place = spot => { const here = at(spot); if (!who) { if (here) setPick(here.id); return } if (here && here.id === who.id) { setPick(null); return } if (here) stories.put(here.id, { spot: who.spot }); stories.put(who.id, { spot }); setPick(null) }
  const add = () => { if (!head.trim()) return; setPick(stories.add(st(head.trim(), 'City', 200, 0, '', 'No words yet.', 20))); setHead('') }
  const faults = Object.keys(ROOM).flatMap(k => { const s = at(k); return !s ? [`Nothing in ${WHERE[k]}`] : s.stage < 2 ? [`${s.head}: ${STAGE[s.stage].toLowerCase()}`] : s.words > ROOM[k][0] ? [`${s.head}: ${s.words - ROOM[k][0]} words too long`] : [] })
  const Spot = ({ id, size, h, lines = 3, words }) => { const s = at(id), on = who && s?.id === who.id; return (
    <Col w="fill" h={h} gap={6} pad={n ? 6 : 10} border={on ? 'accent' : who ? 'accent/50' : 'line/0'} borderW={2} onPress={() => place(id)} label={s ? s.head : `Empty: ${WHERE[id]}`} hover={{ bg: 'raised' }} clip>
      {s ? <><Row gap={6}><Col w={7} h={7} radius={4} bg={TONE[s.stage]} /><Text size={12} color="muted">{s.desk}</Text></Row><Text font="didone" weight={700} size={size} leading={1.04} lines={lines}>{s.head}</Text>{words && <Text size={n ? 12 : 14} leading={1.4} lines={words}>{s.first}</Text>}</> : <Text color="muted" italic>Empty</Text>}
    </Col>) }
  const W = n ? screen.width - 24 : 620
  return (
    <Row w="fill" minH={screen.height} wrap={n} justify="center" align="start" gap={n ? 20 : 48} pad={n ? 12 : [32, 26]}>
      <Col w={W} bg="surface" pad={n ? 10 : [24, 18]} gap={n ? 6 : 8} shadow={{ y: 8, blur: 26, color: '#00000030' }}>
        <Col w="fill" align="center" gap={2} border="text" borders="b" borderW={3} pad={[0, 0, 6, 0]}><Text font="didone" weight={900} size={n ? 34 : 54} leading={1.1} track={-1}>The Weir Courier</Text><Row w="fill" border="text" borders="t" pad={[5, 0, 0, 0]}><Text grow size={12}>{DATE()}</Text><Text size={12}>No. 14,208</Text></Row></Col>
        <Row w="fill" align="stretch" gap={n ? 4 : 10}>
          <Col grow={2}><Spot id="lead" size={n ? 24 : 40} words={5} h={n ? 210 : 268} lines={4} /></Col><Col w={1} h="fill" bg="line" /><Col grow={1}><Spot id="second" size={n ? 15 : 22} words={n ? 5 : 6} h={n ? 210 : 268} lines={5} /></Col>
        </Row>
        <Row w="fill" gap={n ? 6 : 12} border="line" borders="tb" pad={[0, n ? 6 : 8]} align="stretch">
          <Draw grow={2} h={n ? 110 : 160} bg="#8c8a82" label="Picture">{({ w, h }) => <><Rect x={0} y={0} w={w} h={h} fill={{ from: '#b9b6ab', to: '#5d5a52' }} />{[0.27, 0.5, 0.74].map((x, i) => { const k = h * [0.5, 0.72, 0.42][i], X = w * x, B = h * 0.9; return <Path key={i} d={`M${X - k * 0.52} ${B}Q${X - k * 0.3} ${B - k * 0.3} ${X - k * 0.26} ${B - k * 0.68}Q${X} ${B - k * 1.12} ${X + k * 0.26} ${B - k * 0.68}Q${X + k * 0.3} ${B - k * 0.3} ${X + k * 0.52} ${B}Z`} fill={['#2f2d29', '#171614', '#403e38'][i]} /> })}</>}</Draw>
          <Col grow={1.3}><Spot id="photo" size={n ? 16 : 24} words={n ? 2 : 3} lines={4} /></Col>
        </Row>
        <Row w="fill" align="stretch" gap={n ? 2 : 8}>{['a', 'b', 'c'].map((k, i) => <Fragment key={k}>{i > 0 && <Col w={1} h="fill" bg="line" />}<Col grow><Spot id={k} size={n ? 14 : 19} words={2} h={n ? 128 : 152} /></Col></Fragment>)}</Row>
      </Col>
      <Col w={n ? '100%' : 400} gap={20}>
        <Row w="fill" align="end" border="text" borders="b" pad={[0, 0, 12, 0]}><Text font="didone" size={56} leading={1} grow color={left < 1800 ? 'accent' : 'text'}>{Math.floor(left / 3600)}:{String(Math.floor(left / 60) % 60).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</Text><Text color="muted">to press</Text></Row>
        {who && <Col w="fill" gap={8} bg="surface" pad={14} enter="fade"><Entry w="fill" lines={2} label="Headline" font="didone" weight={700} size={20} value={who.head} onChange={h => stories.put(who.id, { head: h })} /><Row w="fill" gap={8}><Text grow color={who.spot && who.head.length > ROOM[who.spot][1] + 6 ? 'accent' : 'muted'}>{who.head.length} letter{who.head.length === 1 ? '' : 's'}, {who.words} words</Text><Button size="sm" icon="scissors" onPress={() => stories.put(who.id, { words: Math.max(50, who.words - 50) })}>Cut 50</Button></Row>
          <Row w="fill" gap={8}><Button size="sm" kind="primary" off={who.stage > 1} onPress={() => stories.put(who.id, { stage: who.stage + 1 })}>{who.stage > 1 ? 'Ready' : `To: ${STAGE[who.stage + 1].toLowerCase()}`}</Button>{who.spot ? <Button size="sm" kind="outline" onPress={() => stories.put(who.id, { spot: '' })}>Take off the page</Button> : <Button size="sm" kind="outline" icon="trash" onPress={() => { stories.remove(who.id); setPick(null) }}>Kill it</Button>}</Row></Col>}
        <Col w="fill" gap={0}><Row w="fill" pad={[0, 4]}><Text grow weight={600}>{who ? 'Now press a place on the page' : 'The list'}</Text><Text size="sm" color="muted">readers now, online</Text></Row>
          {[...stories].sort((a, b) => b.reads - a.reads).map(s => <Row key={s.id} w="fill" minH={n ? 44 : 36} gap={9} border="line" borders="t" bg={s.id === pick ? 'surface' : undefined} onPress={() => setPick(s.id === pick ? null : s.id)} label={s.head}><Col w={8} h={8} radius={4} bg={TONE[s.stage]} /><Text grow lines={1} color={s.spot ? 'muted' : 'text'}>{s.head}</Text><Row w={60} justify="end"><Col w={Math.max(2, read(s) / hot * 60)} h={7} bg="text" motion="smooth" /></Row><Text w={32} align="end" size="sm">{read(s)}</Text></Row>)}
          <Row w="fill" gap={8} pad={[10, 0, 0, 0]}><Input grow placeholder="A new headline" value={head} onChange={setHead} onEnter={add} /><Button h={n ? 44 : 36} onPress={add}>Add</Button></Row></Col>
        <Col w="fill" gap={4}><Text weight={600}>{faults.length ? 'Before it can go' : 'The page can go to press.'}</Text>{faults.map(f => <Text key={f} size="sm" color="accent">{f}</Text>)}</Col>
      </Col>
    </Row>
  )
}
