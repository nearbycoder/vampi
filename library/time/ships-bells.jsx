export const page = { title: 'Ship’s bells', icon: 'bell', about: 'The day in seven watches, struck every half hour, with a log', style: {
  dark: true, colors: { bg: '#0d2230', surface: '#12303f', raised: '#1b4152', line: '#2d5a6b', text: '#f3ead3', muted: '#9db4b8', accent: '#e2a93b', onAccent: '#1b1405' },
  fonts: { body: 'sans', title: 'slab' }, sizes: { xs: 12, sm: 13, md: 15, lg: 19, xl: 28 }, radius: { control: 3, card: 3 } } }
// Four hours to a watch, but two dog watches of two, so nobody stands the same one every day.
const WATCHES = [['Middle watch', 0, 4], ['Morning watch', 4, 8], ['Forenoon watch', 8, 12], ['Afternoon watch', 12, 16], ['First dog watch', 16, 18], ['Last dog watch', 18, 20], ['First watch', 20, 24]]
export const samples = { './log': [{ day: today(), at: 7.6, words: 'Wind north-west, frost on the rail. Coffee.' }, { day: today(), at: 8.4, words: 'Both reports sent off' }, { day: today(), at: 9.1, words: 'Post in, nothing urgent' }, { day: today(-1), at: 14.2, words: 'Snow showers until three' }, { day: today(-1), at: 21.5, words: 'All quiet, lamps out early' }],
  './hands': [{ id: '2', who: 'Ines' }, { id: '3', who: 'Marek' }, { id: '6', who: 'Ines' }] }

const show = h => { const m = Math.floor(h * 60 + 0.001); return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` }, WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight']
// Bells at a half hour. The last dog begins again at one and ends on eight.
const bells = h => { const k = Math.round(h * 2) % 48; if (k === 0) return 8; if (k > 36 && k < 40) return k - 36; return ((k - 1) % 8) + 1 }

export default function ShipsBells() {
  const n = screen.narrow, log = useRecords('./log'), hands = useRecords('./hands'), t = useNow(5000), D = new Date(t), h = D.getHours() + D.getMinutes() / 60 + D.getSeconds() / 3600
  const [back, setBack] = useState(0)
  const [pick, setPick] = useState(null)
  const [words, setWords] = useState('')
  const [hand, setHand] = useState(null)
  const here = WATCHES.findIndex(w => h >= w[1] && h < w[2]), sel = pick ?? here, [name, a, b] = WATCHES[sel], day = today(-back), struck = Math.floor(h * 2) / 2, k = bells(struck), next = struck + 0.5, wait = Math.max(1, Math.ceil((next - h) * 60))
  const list = log.filter(x => x.day === day && x.at >= a && x.at < b).sort((x, y) => x.at - y.at), who = hands.get(String(sel))?.who
  // A bell that strikes while the page is open is told in words.
  const last = useRef(struck); useEffect(() => { if (last.current !== struck) { last.current = struck; app.notify(`${WORDS[k]} ${k === 1 ? 'bell' : 'bells'}, ${WATCHES[here][0].toLowerCase()}`) } }, [struck])
  const add = () => { if (words.trim()) { const live = back === 0 && sel === here; log.add({ day, at: live ? h : a, words: words.trim() }); setWords('') } }
  const S = n ? 230 : 400, brass = { from: '#f6d27a', via: '#d19a2f', to: '#7f5512', angle: 115 }
  const bell = <Draw w={S} h={S} view={[100, 100]} label={`${WORDS[k]} bells`}>
    <Path d="M34 6H66V11H34Z" fill="#8a6a35" /><Path d="M50 9V16" stroke="#c4933a" strokeW={5} cap="round" /><Path d="M41 22C41 13 59 13 59 22Z" fill={brass} />
    <Path d="M50 18C67 18 69 31 70 45C71 60 75 69 85 75V80H15V75C25 69 29 60 30 45C31 31 33 18 50 18Z" fill={brass} /><Path d="M41 24C36 30 36 44 35 54C34 62 31 69 27 73" stroke="#fff0c0" strokeW={2.2} cap="round" opacity={0.7} />
    <Path d="M31.5 38H68.5M29 54H71" stroke="#6d480e" strokeW={0.9} opacity={0.8} /><Path d="M15 75H85" stroke="#6d480e" strokeW={1} /><Rect x={14} y={78} w={72} h={4} r={2} fill="#b98328" />
    <Path d="M50 80V86" stroke="#4a4034" strokeW={2.4} /><Circle cx={50} cy={87} r={4.4} fill="#5b5043" /><Path d="M50 91V99" stroke="#f3ead3" strokeW={1.7} dash={[1.6, 1]} /></Draw>
  // Strokes are struck in pairs, and drawn in pairs.
  const strokes = (m, size) => <Row gap={size * 0.9}>{Array.from({ length: Math.ceil(m / 2) }, (_, i) => <Row key={i} gap={size * 0.3}>{Array.from({ length: i * 2 + 1 < m ? 2 : 1 }, (_, j) => <Col key={j} w={size} h={size} radius={size / 2} bg="accent" />)}</Row>)}</Row>
  const strip = ({ w, h: H }) => { const x = q => q / 24 * w; return <>{WATCHES.map((q, i) => <Fragment key={q[0]}><Rect x={x(q[1]) + 1.5} y={0} w={x(q[2] - q[1]) - 3} h={H - 26} fill={i === sel ? 'raised' : 'surface'} /><Label x={x(q[1]) + 2} y={H - 6} size={13} color={i === sel ? 'accent' : 'muted'}>{q[1]}</Label>{!n && <Label x={x(q[1]) + 13} y={24} size={14} weight={600} color={i === sel ? 'text' : 'muted'}>{q[2] - q[1] < 4 ? (i === 4 ? 'First dog' : 'Last dog') : q[0].replace(' watch', '')}</Label>}{!n && hands.get(String(i)) && <Label x={x(q[1]) + 13} y={44} size={13} color="accent">{hands.get(String(i)).who.slice(0, 11)}</Label>}</Fragment>)}
    {log.map(l => l.day === day && <Circle key={l.id} cx={x(l.at)} cy={H - 38} r={n ? 3 : 4} fill="text" />)}{back === 0 && <><Line x1={x(h)} x2={x(h)} y1={-2} y2={H - 26} stroke="accent" strokeW={2.5} /></>}</> }
  const press = e => { const q = e.x / e.w * 24, i = WATCHES.findIndex(w => q >= w[1] && q < w[2]); if (i >= 0) { setPick(i === here ? null : i); setHand(null) } }
  const rope = <Draw w="fill" h={9}>{({ w }) => <><Rect x={0} y={1} w={w} h={7} fill="#c9b182" /><Path d={Array.from({ length: Math.ceil(w / 9) + 1 }, (_, i) => `M${i * 9 - 5} 8L${i * 9 + 4} 1`).join('')} stroke="#6f5a34" strokeW={1.6} /></>}</Draw>
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" pad={n ? [18, 14] : [56, 26]} gap={n ? 10 : 64} wrap={n} align="center" justify={n ? 'center' : 'start'}>
        {bell}
        <Col grow minW={n ? 340 : undefined} gap={n ? 8 : 14}>
          <Text font="slab" size={n ? 42 : 84} weight={700} leading={1.05} track={-1}>{WORDS[k]} {k === 1 ? 'bell' : 'bells'}</Text>
          {strokes(k, n ? 14 : 22)}
          <Text size="lg" color="muted">{show(h)}, {WATCHES[here][0].toLowerCase()}. {WORDS[bells(next)]} at {show(next)}, in {wait} min.</Text>
        </Col>
      </Row>
      {rope}
      <Col w="fill" pad={n ? [18, 16] : [56, 24]} gap={n ? 16 : 22}>
        <Draw w="fill" h={n ? 74 : 92} label="Watches: press one" cursor="pointer" onPress={press}>{strip}</Draw>
        <Row w="fill" gap={n ? 14 : 56} align="start" wrap={n}>
          <Col w={n ? '100%' : 330} gap={10}><Row w="fill" gap={4}><Text grow font="slab" size={22} weight={700}>{name}</Text><Button kind="quiet" size="sm" icon="chevron-left" label="Day before" onPress={() => setBack(back + 1)} /><Button kind="quiet" size="sm" icon="chevron-right" label="Next day" off={back === 0} onPress={() => setBack(back - 1)} /></Row><Text color="muted">{show(a)} to {b === 24 ? '24:00' : show(b)}, {back === 0 ? 'today' : back === 1 ? 'yesterday' : `${back} days ago`}</Text>
            {hand === null ? <Row gap={8} onPress={() => setHand(who ?? '')} label="Who has this watch"><Icon name="user" size={17} color="accent" /><Text color="accent">{who ? `${who} has it` : 'Nobody has it'}</Text></Row> : <Input w="fill" focus label="Who has this watch" placeholder="Who has it" value={hand} onChange={setHand} onEnter={() => { hand.trim() ? hands.put(String(sel), { who: hand.trim() }) : hands.remove(String(sel)); setHand(null) }} />}</Col>
          <Col grow={!n} w={n ? '100%' : undefined} gap={0}>{list.map(x => <Row key={x.id} w="fill" minH={42} gap={16} border="line" borders="b"><Text w={48} weight={600} color="accent">{show(x.at)}</Text><Text grow>{x.words}</Text><Icon name="close" size={15} color="muted" label="Strike it from the log" onPress={() => log.remove(x.id)} /></Row>)}
            <Row w="fill" h={48} gap={16}><Text w={48} color="muted">{back === 0 && sel === here ? show(h) : show(a)}</Text><Entry grow size={15} label="Log" placeholder="Into the log" value={words} onChange={setWords} onEnter={add} /><Icon name="plus" size={18} label="Add to the log" color={words.trim() ? 'accent' : 'muted'} onPress={add} /></Row></Col>
        </Row>
      </Col>
    </Col>
  )
}
