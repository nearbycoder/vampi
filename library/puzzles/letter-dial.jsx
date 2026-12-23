export const page = { title: 'Letter dial', icon: 'clock', about: 'Six letters, one of them in every word', style: {
  dark: false, colors: { bg: '#c9d8c5', surface: '#fbfaf4', raised: '#b6c9b1', line: '#2c4a3b', text: '#1d3429', muted: '#476353', accent: '#c4412d', onAccent: '#fffaf2' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 99, card: 10 } } }

// The first letter sits in the middle and belongs to every word.
const DIALS = [
  { mid: 'g', ring: 'ardne', words: 'aged rang drag gear rage grade raged range anger grand gander ranged danger garden' },
  { mid: 'm', ring: 'strea', words: 'team tame mate meat mast term arms mare same seam tram steam smart tamer teams smear stream master' },
  { mid: 'p', ring: 'lanet', words: 'plan plea leap pale pane pant pelt peat tape nape plate plant panel petal pleat leapt penal planet' },
  { mid: 'v', ring: 'silre', words: 'live evil vile veil vise liver evils lives veils silver sliver livers' },
  { mid: 'c', ring: 'andle', words: 'clad clan cane lace acne aced dance lance clean laced decal lanced candle' },
  { mid: 'o', ring: 'range', words: 'ogre gore gone roan goer groan organ argon goner orange' },
  { mid: 't', ring: 'winer', words: 'went newt tier rite tire tern rent tine twin writ write twine inert winter' },
  { mid: 's', ring: 'catle', words: 'cast seal sale last salt case seat east least slate steal tales stale scale laces caste castle' },
]
const LISTS = DIALS.map(d => d.words.split(' '))

export default function LetterDial() {
  const [at, setAt] = useSaved('dial', 0)
  const [found, setFound] = useSaved('found', {})
  const [turn, setTurn] = useSaved('turn', 0)
  const [pick, setPick] = useState([])
  const [say, setSay] = useState('')
  const d = DIALS[at], list = LISTS[at], got = found[at] ?? [], done = got.length === list.length, letters = [d.mid, ...Array.from({ length: 5 }, (_, i) => d.ring[(i + turn) % 5])], word = pick.map(i => letters[i]).join('')
  const points = LISTS.reduce((a, l, i) => a + (found[i] ?? []).reduce((s, w) => s + (w.length - 3) * (w.length - 3), 0), 0)
  const tap = i => { setSay(''); setPick(pick.at(-1) === i ? pick.slice(0, -1) : pick.includes(i) ? pick : [...pick, i]) }
  const enter = () => {
    if (word.length < 4) setSay(word ? 'Four letters or more' : '')
    else if (!word.includes(d.mid)) setSay(`Every word needs ${d.mid.toUpperCase()}`)
    else if (got.includes(word)) setSay(`${word} is already down`)
    else if (!list.includes(word)) setSay(`${word} is not on this sheet`)
    else { setFound({ ...found, [at]: [...got, word] }); setSay(word.length === 6 ? 'All six letters' : got.length + 1 === list.length ? 'Every word found' : '') }
    setPick([])
  }
  const hint = () => { const w = list.find(x => !got.includes(x)); if (w) setSay(`One starts ${w.slice(0, 2)} and has ${w.length} letters`) }
  const go = n => { setAt(n); setPick([]); setSay(''); setTurn(0) }
  useKey('enter', enter); useKey('escape', () => setPick([])); useKey('space', () => { setTurn((turn + 1) % 5); setPick([]) })
  useKey('*', k => { const i = letters.findIndex((l, q) => l === k && !pick.includes(q)); if (i >= 0) { setSay(''); setPick([...pick, i]) } if (k === 'backspace') setPick(pick.slice(0, -1)) })
  const small = screen.narrow, size = small ? Math.min(330, screen.width - 40) : Math.min(screen.height - 60, screen.width * 0.52), c = size / 2, R = size * 0.315, r = size * 0.115
  const spot = i => i ? [c + Math.sin((i - 1) * Math.PI * 0.4) * R, c - Math.cos((i - 1) * Math.PI * 0.4) * R] : [c, c]
  const press = e => { const i = letters.findIndex((_, k) => Math.hypot(spot(k)[0] - e.x, spot(k)[1] - e.y) < r * 1.15); if (i >= 0) tap(i) }
  const dial = (
    <Draw w={size} h={size} label="Dial" cursor="pointer" onPress={press}>
      <Circle cx={c} cy={c + size * 0.012} r={c - size * 0.015} fill="#7f9a80" /><Circle cx={c} cy={c} r={c - size * 0.02} fill={{ from: '#2f6148', to: '#17382a', angle: 150 }} />
      <Circle cx={c} cy={c} r={c * 0.9} fill={{ from: '#ffffff', to: '#e9e8dd', angle: 150 }} />
      {Array.from({ length: 60 }, (_, i) => { const a = i * Math.PI / 30, long = i % 12 === 0; return <Line key={i} x1={c + Math.sin(a) * c * 0.86} y1={c - Math.cos(a) * c * 0.86} x2={c + Math.sin(a) * c * (long ? 0.79 : 0.83)} y2={c - Math.cos(a) * c * (long ? 0.79 : 0.83)} stroke={i < got.length / list.length * 60 ? 'accent' : 'line'} strokeW={long ? 4 : 1.8} cap="butt" /> })}
      {pick.length > 1 && <Poly points={pick.map(spot)} stroke="accent" strokeW={size * 0.014} />}
      {letters.map((l, i) => { const [x, y] = spot(i), on = pick.includes(i); return <Fragment key={i}><Circle cx={x} cy={y} r={i ? r : r * 1.12} fill={on ? 'accent' : i ? '#ffffff' : '#1f4a38'} stroke={on ? 'accent' : '#1f4a38'} strokeW={i ? 3 : 0} motion="smooth" /><Label x={x} y={y + r * 0.04} anchor="center" base="middle" size={r * 1.15} weight={600} color={on || !i ? '#ffffff' : 'text'}>{l.toUpperCase()}</Label></Fragment> })}
    </Draw>
  )
  const line = <Row w="fill" minH={small ? 46 : 62} border="line" borders="b" borderW={2}><Text grow size={small ? 28 : 40} weight={500} track={2} upper={!!word} leading={1.1} color={word ? 'text' : 'muted'}>{word || (small ? 'Pick letters' : 'Pick letters or type')}</Text></Row>
  const tools = <Row w="fill" gap={8}><Button grow size="lg" kind="primary" onPress={enter}>Enter</Button><Button size="lg" kind="outline" icon="refresh" label="Turn the ring" onPress={() => { setTurn((turn + 1) % 5); setPick([]) }} /><Button size="lg" kind="outline" onPress={() => { setPick([]); setSay('') }}>Clear</Button><Button size="lg" kind="outline" onPress={hint}>Hint</Button></Row>
  const sheet = (
    <Col w="fill" gap={small ? 14 : 18}>
      {[4, 5, 6].map(n => { const l = list.filter(w => w.length === n), have = l.filter(w => got.includes(w)); return (
        <Col key={n} w="fill" gap={8}>
          <Row w="fill"><Text size={15} weight={600} grow>{['', '', '', '', 'Four', 'Five', 'Six'][n]} letters</Text><Text size={15} color="muted">{have.length} of {l.length}</Text></Row>
          <Row w="fill" gap={small ? 7 : 8} wrap>{l.map(w => { const on = got.includes(w); return <Row key={w} h={32} minW={n * 14 + 14} justify="center" pad={[9, 0]} radius={16} bg={on ? 'surface' : undefined} border={on ? 'surface' : '#8ba68a'} label={on ? w : `${n} letters missing`} enter={on ? 'pop' : undefined}>{on ? <Text size={16} weight={500}>{w}</Text> : <Row gap={5}>{[...w].map((_, k) => <Col key={k} w={5} h={5} radius={3} bg="#7f9a80" />)}</Row>}</Row> })}</Row>
        </Col>) })}
    </Col>
  )
  const picker = <Row gap={6} wrap>{DIALS.map((x, i) => { const k = (found[i] ?? []).length / LISTS[i].length; return <Stack key={i} w={44} h={44} align="center" justify="center" onPress={() => go(i)} label={`Dial ${i + 1}`}><Draw x={0} y={0} w={44} h={44}><Circle cx={22} cy={22} r={19} fill={i === at ? '#1f4a38' : 'surface'} /><Circle cx={22} cy={22} r={19} stroke="#8ba68a" strokeW={3} />{k > 0 && <Arc cx={22} cy={22} r={19} from={-90} to={-90 + 359.9 * k} stroke="accent" strokeW={3} />}</Draw><Text size={17} weight={600} color={i === at ? '#ffffff' : 'text'}>{x.mid.toUpperCase()}</Text></Stack> })}</Row>
  return small ? (
    <Col w="fill" minH={screen.height} align="center" gap={12} pad={[18, 16]}>{dial}{line}<Text w="fill" size={15} color="muted">{say || `${got.length} of ${list.length} words, ${points} points in all`}</Text>{tools}{sheet}{picker}</Col>
  ) : (
    <Row w="fill" minH={screen.height} gap={52} pad={[40, 30]} justify="center">
      {dial}
      <Col grow maxW={480} gap={22}>{line}<Text size={17} color="muted" leading={1.3}>{say || (done ? 'Every word found. Try another dial.' : `Every word uses the middle letter, each letter once.`)}</Text>{tools}{sheet}<Row w="fill" gap={14} align="center">{picker}</Row><Text size={15} color="muted">{points} points over all dials</Text></Col>
    </Row>
  )
}
