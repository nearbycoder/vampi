export const page = { title: 'Seventeen', icon: 'sun', about: 'Haiku, with the syllables counted for you', style: {
  dark: false, colors: { bg: '#fcfbf8', surface: '#ffffff', raised: '#f0eee8', line: '#dcd8ce', text: '#191817', muted: '#77726a', accent: '#d7301f', onAccent: '#ffffff' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 20, card: 0 } } }
export const samples = { './haiku': [
  { day: today(-2), lines: ['Frost on the window', 'the neighbour scrapes one small hole', 'and drives off through it'] },
  { day: today(-9), lines: ['Last leaf on the birch', 'the street has an opinion', 'about when it falls'] },
  { day: today(-20), lines: ['Kettle, then silence', 'two cups out of old habit', 'I put one away'] } ] }
const WANT = [5, 7, 5], KNOWN = { every: 2, evening: 2, fire: 1, hour: 1, poem: 2, quiet: 2, being: 2, idea: 3, area: 3, science: 2, people: 2, little: 2, table: 2, chocolate: 2, different: 2, something: 2, somewhere: 2, sometimes: 2, lonely: 2, silence: 2, once: 1, opinion: 3, neighbour: 2 }
const syllables = w => {
  w = w.toLowerCase().replace(/[^a-z]/g, '')
  if (!w) return 0
  if (KNOWN[w]) return KNOWN[w]
  const bare = w.length > 2 ? w.replace(/([aeiouy]l|[^laeiouy])e$/, '$1').replace(/([^aeioutd])ed$/, '$1').replace(/([aeiouy]l|[^laeioucsxzgh])es$/, '$1') : w
  return Math.max(1, bare.match(/[aeiouy]+/g)?.length ?? 1)
}
const total = l => l.split(/\s+/).reduce((n, w) => n + syllables(w), 0)

export default function Seventeen() {
  const kept = useRecords('./haiku').by('-day')
  const [lines, setLines] = useSaved('draft', ['Snow on the mailbox', 'nobody has written yet', ''])
  const [open, setOpen] = useState(null)
  const counts = lines.map(total), right = counts.every((n, i) => n === WANT[i]), sum = counts.reduce((a, b) => a + b, 0)
  const set = (i, v) => setLines(lines.with(i, v))
  const keep = () => { kept.add({ day: today(), lines }); setLines(['', '', '']) }
  const w = screen.width, h = screen.height, base = h * 0.66, r = screen.narrow ? 92 : 150, size = screen.narrow ? 25 : 38, wide = screen.narrow ? w - 48 : 640
  // The sun comes up over the line as the syllables arrive.
  const rise = Math.min(17, sum) / 17, y = base + r - rise * (screen.narrow ? 330 : 400)
  return (
    <Stack w="fill" minH={h} align="center">
      <Draw x={0} y={0} w={w} h={base}><Circle cx={screen.narrow ? w - 110 : w * 0.74} cy={y} r={r} fill={right ? 'accent' : 'accent/80'} motion="spring" /></Draw>
      <Col w={wide} pad={[h * (screen.narrow ? 0.3 : 0.24), 0, 0, 0]} gap={screen.narrow ? 16 : 20}>
        {lines.map((l, i) => (
          <Col key={i} w="fill" gap={4}>
            <Entry value={l} onChange={v => set(i, v)} size={size} weight={500} label={`Line ${i + 1}`} placeholder={['Something you saw today', 'then a turn, or what came next', 'and let it stay there'][i]} />
            <Row gap={7} h={18}>
              {Array.from({ length: Math.max(WANT[i], Math.min(counts[i], 12)) }, (_, k) => <Col key={k} w={9} h={9} radius={5} bg={k < counts[i] ? k < WANT[i] ? 'text' : 'accent' : undefined} border={k < counts[i] ? undefined : 'muted'} motion="spring" />)}
              {counts[i] !== WANT[i] && <Text size={13} color="muted">{counts[i] < WANT[i] ? `${WANT[i] - counts[i]} more` : `${counts[i] - WANT[i]} too many`}</Text>}
            </Row>
          </Col>))}
        <Row gap={10} h={44}><Button size="lg" kind={right ? 'primary' : 'outline'} off={!sum} onPress={keep}>{right ? 'Keep it' : 'Keep it anyway'}</Button><Text size={14} color="muted">{sum} of 17</Text></Row>
      </Col>
      <Col x={0} y={base} w={w} h={1} bg="text" />
      <Scroll x={0} y={base + 1} w={w} h={h - base - 1} dir="x" gap={screen.narrow ? 34 : 64} pad={screen.narrow ? [24, 24] : [280, 40]} align="start">
        {kept.map(k => (
          <Col key={k.id} w={220} gap={3} onPress={() => setOpen(open === k.id ? null : k.id)} label={k.lines[0]}>
            {k.lines.map((l, i) => <Text key={i} size={16} leading={1.4}>{l}</Text>)}
            <Row gap={12} h={32}><Text size={13} color="muted">{k.day}</Text>{open === k.id && <><Text size={13} onPress={() => app.copy(k.lines.join('\n'))}>Copy</Text><Text size={13} color="accent" onPress={() => kept.remove(k.id)}>Remove</Text></>}</Row>
          </Col>))}
        {!kept.length && <Text size={16} color="muted">The ones you keep are laid here, under the horizon.</Text>}
      </Scroll>
    </Stack>
  )
}
