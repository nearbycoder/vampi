export const page = { title: 'Vanishing pages', icon: 'cloud', about: 'Morning pages that sink into the fog as you write', style: {
  dark: false, colors: { bg: '#dfe6ea', surface: '#f2f5f6', raised: '#cfd9de', line: '#a9b8bf', text: '#24323a', muted: '#5c6d76', accent: '#d9694a', onAccent: '#ffffff' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 24, card: 18 } } }
const GOAL = 750
export const samples = { './mornings': [
  { id: today(), text: 'Awake before the alarm again. The street is that colour it has before it decides. I had meant to write about the job but what is actually in my head is the sound the fridge makes. ', at: 0 },
  { id: today(-1), text: 'Slept badly and am not going to make a thing of it. I keep starting sentences with I. The list for today is short and I dislike all of it, which probably means it is the right list. ' + 'Coffee helps. '.repeat(4), at: 0, words: 752 }, { id: today(-2), text: 'Dreamt of the old staff room. Nobody had told them it was closed.', at: 0, words: 768 }, { id: today(-4), text: 'Rain on the skylight, and no wish to be anywhere else.', at: 0, words: 431 } ] }
const count = t => t.split(/\s+/).filter(Boolean).length
const sentences = t => t.match(/[^.!?\n]+[.!?\n]*\s*/g) ?? []

export default function VanishingPages() {
  const days = useRecords('./mornings').by('-id')
  const [line, setLine] = useState('')
  const [read, setRead] = useState(null)
  const day = days.get(today()), gone = day?.text ?? '', words = count(gone) + count(line), part = Math.min(1, words / GOAL), fog = sentences(gone).slice(-4), old = read && days.get(read)
  // A finished sentence leaves the pen and starts to sink.
  const write = v => { if (/[.!?]\s$|\n/.test(v)) { const text = gone + v.replaceAll('\n', ' ').trimStart().replace(/\s*$/, ' '); days.put(today(), { text, at: 0, words: count(text) }); setLine('') } else setLine(v) }
  const W = screen.width, H = screen.height, sky = H * (screen.narrow ? 0.3 : 0.36), size = screen.narrow ? 23 : 32, r = screen.narrow ? 44 : 70, wide = Math.min(780, W - 44), sy = sky + r - part * (sky + r * 0.2)
  const week = Array.from({ length: 7 }, (_, i) => ({ id: today(i - 6), n: i === 6 ? words : days.get(today(i - 6))?.words ?? count(days.get(today(i - 6))?.text ?? '') }))
  if (old) return (
    <Col w="fill" minH={H} align="center" pad={screen.narrow ? [22, 28] : [40, 70]} gap={26}>
      <Row w={wide} gap={10}><Text grow size={17} color="muted">{old.id}, {count(old.text)} words</Text><Button icon="copy" label="Copy" onPress={() => app.copy(old.text)} /><Button icon="trash" label="Let it go" onPress={() => { days.remove(old.id); setRead(null) }} /><Button onPress={() => setRead(null)}>Close</Button></Row>
      <Text w={wide} size={screen.narrow ? 19 : 23} leading={1.65}>{old.text}</Text>
    </Col>)
  return (
    <Stack w="fill" h={H} clip>
      <Draw x={0} y={0} w={W} h={H}>
        <Rect x={0} y={0} w={W} h={H} fill={{ from: '#bccbd4', via: '#e6e4df', to: '#dfe6ea' }} />
        <Circle cx={W * 0.72} cy={sy} r={r * 2.1} fill="#ffe2c933" /><Circle cx={W * 0.72} cy={sy} r={r} fill={{ from: '#f6b27a', to: '#e98363' }} motion="smooth" />
        <Path d={`M0 ${sky}C${W * 0.2} ${sky - 34} ${W * 0.4} ${sky + 24} ${W * 0.62} ${sky - 6}S${W * 0.9} ${sky - 22} ${W} ${sky + 8}V${H}H0Z`} fill={{ from: '#c9d4d9', to: '#dfe6ea' }} />
        <Path d={`M0 ${sky + 56}C${W * 0.25} ${sky + 22} ${W * 0.5} ${sky + 84} ${W} ${sky + 40}V${H}H0Z`} fill={{ from: '#d6dfe3', to: '#e8edef' }} />
      </Draw>
      <Col x={0} y={0} w={W} h={H} align="center" justify="between" pad={screen.narrow ? [22, 18] : [40, 34]}>
        <Row w="fill" gap={14} align="start">
          <Col grow gap={0}><Text size={screen.narrow ? 42 : 62} weight={300} leading={1}>{words}</Text><Text size={16} color="muted">{words >= GOAL ? 'Three pages. You may look now.' : `of ${GOAL} words, then the fog lifts`}</Text></Col>
          <Button bg="surface" border="surface" icon={words >= GOAL ? 'eye' : 'eye-off'} off={words < GOAL} onPress={() => setRead(today())}>Read</Button>
        </Row>
        <Col w={wide} gap={screen.narrow ? 10 : 14} pad={[sky * 0.3, 0, 0, 0]}>
          <Col w="fill" h={screen.narrow ? 150 : 176} justify="end" clip gap={4}>{fog.map((s, i) => <Text key={gone.length - (fog.length - i)} size={size * 0.8} leading={1.3} lines={1} opacity={[0.1, 0.18, 0.32, 0.55][i + 4 - fog.length]}>{s.trim()}</Text>)}</Col>
          <Entry focus lines={screen.narrow ? 4 : 3} size={size} value={line} onChange={write} onEnter={() => line.trim() && write(line + '\n')} label="This sentence" placeholder={gone ? 'And then' : 'Start with anything. It will be gone in a moment.'} />
        </Col>
        <Row w="fill" gap={screen.narrow ? 6 : 12} justify="center">
          {week.map(d => { const full = d.n >= GOAL; return <Col key={d.id} align="center" gap={5} onPress={() => d.n && (full || d.id !== today()) && setRead(d.id)} label={`${d.id}, ${d.n} words`} pad={[4, 4]}><Draw w={30} h={30}><Circle cx={15} cy={15} r={12} stroke="line" strokeW={2} fill={full ? 'accent' : undefined} />{!full && d.n > 0 && <Arc cx={15} cy={15} r={12} from={-90} to={-90 + 360 * d.n / GOAL} stroke="accent" strokeW={3} />}</Draw><Text size={13} color="muted">{+d.id.slice(8)}</Text></Col> })}
        </Row>
      </Col>
    </Stack>
  )
}
