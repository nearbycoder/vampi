export const page = { title: 'Typebar', icon: 'keyboard', about: 'Type a page against your own best', style: {
  dark: false, colors: { bg: '#cfd3cb', surface: '#fdfbf3', raised: '#e6e4da', line: '#c3c0b2', text: '#23211d', muted: '#6b685e', accent: '#b3261e', onAccent: '#ffffff', ghost: '#8fa9c4' },
  fonts: { body: 'type', title: 'type' }, radius: { control: 2, card: 2 } } }
export const samples = { './runs': [{ id: 'r1', text: 0, wpm: 41, right: 95, day: '2026-12-18' }, { id: 'r2', text: 2, wpm: 44, right: 97, day: '2026-12-20' }, { id: 'r3', text: 0, wpm: 46, right: 96, day: '2026-12-22' }] }

const PAGES = [
  ['The ferry', 'The ferry leaves at six whether or not anyone is on it. In winter the deck lamps come on before the ropes are off, and the pilot reads the current by the way the ice turns around the last post.'],
  ['Bread', 'A loaf is mostly waiting. You fold the dough, cover it, and go and do something else; by the time you have forgotten about it, it has doubled, and all that is left to you is the heat.'],
  ['A map', 'Every map leaves out more than it shows. The good ones know what to leave out: the bridge is there, the puddle is not, and the path that everyone takes is drawn a little wider than it is.'],
  ['Repair', 'He kept the screws in the order they came out, in a row on a strip of tape, so that when the radio was a table of small parts he could still walk back along the row and find it whole again.'],
  ['Night train', 'Somewhere after the border the train slows for no station. A dog, a lit window, a man folding a chair; then the dark takes up speed again and you are not sure that you were awake for it.'],
]
const wpmOf = (n, ms) => (ms > 0 ? Math.round(n / 5 / (ms / 60000)) : 0)

export default function Typebar() {
  const runs = useRecords('./runs')
  const [at, setAt] = useSaved('page', 0)
  const [typed, setTyped] = useState('')
  const [from, setFrom] = useState(null)
  const [wrong, setWrong] = useState(0)
  const [end, setEnd] = useState(null)
  const time = useNow(from && !end ? 100 : 60000)
  const [title, text] = PAGES[at], small = screen.narrow
  const best = Math.max(0, ...runs.map(r => r.wpm)), here = runs.filter(r => r.text === at), mark = Math.max(0, ...here.map(r => r.wpm)) || best || 40
  const spent = from ? (end ?? Math.max(time, now())) - from : 0, right = [...typed].filter((c, i) => c === text[i]).length
  const ghost = from ? Math.min(text.length, Math.floor(spent / 60000 * mark * 5)) : 0
  const speed = wpmOf(right, spent), clean = typed.length + wrong ? Math.max(0, Math.round((1 - wrong / Math.max(typed.length, wrong + 1)) * 100)) : 100
  const type = v => {
    if (end) return
    v = v.slice(0, text.length)
    if (!from && v) setFrom(now())
    if (v.length > typed.length) setWrong(w => w + [...v].filter((c, i) => i >= typed.length && c !== text[i]).length)
    setTyped(v)
    if (v.length === text.length) {
      const ms = now() - (from ?? now())
      setEnd(now())
      if (ms > 2000) runs.add({ text: at, wpm: wpmOf([...v].filter((c, i) => c === text[i]).length, ms), right: clean, day: today() })
    }
  }
  const load = i => { setAt(i); setTyped(''); setFrom(null); setWrong(0); setEnd(null) }
  useKey('escape', () => load(at))
  // Lines are broken here, so that each can carry its marks: right, wrong, the ghost, and where the next stroke falls.
  const wide = small ? 29 : 44, size = small ? 19 : 30, lines = []
  let line = { from: 0, text: '' }
  for (const word of text.split(' ')) { if ((line.text + word).length > wide) { lines.push(line); line = { from: line.from + line.text.length, text: '' } } line.text += word + ' ' }
  lines.push({ ...line, text: line.text.trimEnd() })
  const Typed = ({ l }) => (
    <Text size={size} leading={1.75}>
      {[...l.text].map((c, i) => { const k = l.from + i, done = k < typed.length, ok = typed[k] === c
        return <Text key={i} color={!done ? (k === typed.length ? 'surface' : 'muted') : ok ? 'text' : 'accent'} bg={k === typed.length && !end ? 'text' : k === ghost && !end && from ? 'ghost/60' : done && !ok ? 'accent/15' : undefined} underline={done && !ok}>{done && !ok && c === ' ' ? '_' : c}</Text> })}
    </Text>
  )
  const ahead = typed.length - ghost, say = end ? (speed > mark ? `${speed - mark} faster than your mark` : `${mark - speed} short of your mark`) : !from ? 'The clock starts with the first key' : ahead >= 0 ? `${ahead} letter${ahead === 1 ? '' : 's'} ahead of your mark` : `${-ahead} letter${(-ahead) === 1 ? '' : 's'} behind your mark`
  const Ruler = () => (
    <Draw w="fill" h={34} label="How far you are">
      {({ w }) => <><Path d={Array.from({ length: 41 }, (_, i) => `M${1 + i * (w - 2) / 40} 0v${i % 10 === 0 ? 14 : i % 5 === 0 ? 10 : 6}`).join('')} stroke="muted" strokeW={1} /><Path d={`M${ghost / text.length * w - 6} 32l6-12l6 12z`} fill="ghost" /><Path d={`M${typed.length / text.length * w - 7} 32l7-15l7 15z`} fill="accent" /></>}
    </Draw>
  )
  const Dial = ({ n, v }) => <Col gap={0}><Text size={small ? 34 : 54} weight={700} leading={1}>{v}</Text><Text size={14} color="muted">{n}</Text></Col>
  return (
    <Col w="fill" minH={screen.height} align="center" pad={small ? [0, 0] : [40, 0]}>
      <Col w="fill" maxW={980} minH={screen.height} bg="surface" pad={small ? [20, 22] : [84, 44]} gap={small ? 18 : 26} shadow={{ y: 0, blur: 30, color: '#00000022' }}>
        <Row w="fill" gap={small ? 24 : 48} align="end"><Dial n="words a minute" v={speed} /><Dial n="clean" v={`${clean}%`} />{!small && <Col grow align="end"><Text size={15} color="muted" align="right">{say}</Text><Text size={15} color="muted">{`Best of all ${best}`}</Text></Col>}</Row>
        <Ruler />
        <Text size={small ? 20 : 26} weight={700} underline>{title}</Text>
        <Col w="fill" gap={0}>{lines.map(l => <Typed key={l.from} l={l} />)}</Col>
        {small && <Text size={15} color="muted">{say}</Text>}
        {end ? <Row gap={10}><Button kind="primary" onPress={() => load((at + 1) % PAGES.length)}>Next page</Button><Button onPress={() => load(at)}>Once more</Button></Row>
          : <Entry w="fill" h={46} focus value={typed} onChange={type} label="Type here" placeholder="Type here" size={17} border="line" borderW={1} pad={[12, 0]} bg="raised" color="text" />}
        <Space />
        {!small && runs.length > 1 && <Draw w="fill" h={90} label="Your runs so far">{({ w }) => { const l = runs.slice(-24), top = Math.max(...l.map(r => r.wpm), 1); return l.map((r, i) => <Fragment key={r.id}><Line x1={8 + i * (w - 16) / 24} x2={8 + i * (w - 16) / 24} y1={88} y2={88 - r.wpm / top * 60} stroke={i === l.length - 1 ? 'accent' : 'text'} strokeW={i === l.length - 1 ? 5 : 3} cap="butt" />{(i === l.length - 1 || r.wpm === top) && <Label x={8 + i * (w - 16) / 24} y={82 - r.wpm / top * 60} anchor={i ? 'center' : 'start'} size={13} font="type" color="muted">{r.wpm}</Label>}</Fragment>) }}</Draw>}
        <Row w="fill" gap={8} wrap>{PAGES.map((p, i) => <Row key={p[0]} pad={[10, 8]} border={i === at ? 'text' : 'line'} onPress={() => load(i)}><Text size={14} color={i === at ? 'text' : 'muted'}>{`${p[0]} ${Math.max(0, ...runs.filter(r => r.text === i).map(r => r.wpm)) || ''}`.trim()}</Text></Row>)}</Row>
      </Col>
    </Col>
  )
}
