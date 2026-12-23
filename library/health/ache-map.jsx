export const page = { title: 'Ache map', icon: 'pin', about: 'Mark where it hurts, day by day', style: {
  dark: false, colors: { bg: '#edeae7', surface: '#f8f6f4', raised: '#dedad5', line: '#c6c0ba', text: '#2a2523', muted: '#6a615c', accent: '#d8412f', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'geo' }, radius: { control: 10, card: 14 } } }

const WORDS = ['Ache', 'Sharp', 'Burning', 'Tingling', 'Stiff', 'Throbbing']
export const samples = { './marks': [
  { day: today(), side: 'Back', x: 100, y: 176, level: 5, word: 'Stiff' }, { day: today(), side: 'Front', x: 118, y: 312, level: 3, word: 'Ache' }, { day: today(), side: 'Front', x: 134, y: 92, level: 6, word: 'Sharp' },
  { day: today(-1), side: 'Back', x: 98, y: 178, level: 7, word: 'Stiff' }, { day: today(-1), side: 'Front', x: 134, y: 94, level: 6, word: 'Sharp' }, { day: today(-2), side: 'Back', x: 102, y: 174, level: 7, word: 'Ache' },
  { day: today(-4), side: 'Front', x: 100, y: 34, level: 4, word: 'Throbbing' }, { day: today(-5), side: 'Back', x: 100, y: 180, level: 3, word: 'Ache' }, { day: today(-7), side: 'Front', x: 82, y: 310, level: 5, word: 'Ache' }] }

// Half of an outline, from the neck down one side and back up to the middle; the other half is its mirror.
const HALF = [[109, 58], [112, 70], [134, 80], [147, 104], [152, 140], [160, 176], [168, 214], [172, 236], [164, 246], [157, 230], [150, 200], [141, 168], [134, 124], [129, 160], [133, 200], [135, 236], [130, 280], [124, 312], [127, 346], [119, 396], [124, 418], [108, 422], [106, 396], [108, 346], [107, 312], [104, 262], [100, 226]]
const smooth = p => p.map((q, i) => { if (!i) return `M${q}`; const a = p[i - 2] ?? p[i - 1], b = p[i - 1], d = p[i + 1] ?? q; return `C${b[0] + (q[0] - a[0]) / 6} ${b[1] + (q[1] - a[1]) / 6} ${q[0] - (d[0] - b[0]) / 6} ${q[1] - (d[1] - b[1]) / 6} ${q}` }).join('')
const BODY = smooth([...HALF, ...HALF.slice(0, -1).reverse().map(([x, y]) => [200 - x, y])]) + 'Z'

function Figure({ side, marks, old, chosen, onPress, h }) {
  const s = h / 440
  return (
    <Draw w={200 * s} h={h} label={`${side} of the body`} cursor="pointer" onPress={e => onPress(e.x / s, e.y / s)} view={[200, 440]}>
      <Path d={BODY} fill="surface" stroke="text" strokeW={1.3} />
      <Path d="M100 12C117 12 121 26 119 40C117 53 109 62 100 62C91 62 83 53 81 40C79 26 83 12 100 12Z" fill="surface" stroke="text" strokeW={1.3} />
      {side === 'Back' ? <><Path d="M100 74V204" stroke="line" strokeW={1.2} dash={[2, 5]} /><Path d="M80 96q8 14 4 30M120 96q-8 14 -4 30M86 222q14 8 28 0" stroke="line" strokeW={1.2} /></>
        : <><Path d="M78 82q12 6 20 4M122 82q-12 6 -20 4M84 116q8 6 16 0q8 6 16 0" stroke="line" strokeW={1.2} /><Circle cx={100} cy={182} r={1.8} fill="muted" /></>}
      <Path d="M78 312q5 5 10 0M112 312q5 5 10 0" stroke="line" strokeW={1.2} />
      {old.map(m => <Circle key={m.id} cx={m.x} cy={m.y} r={3 + m.level * 1.4} fill="accent/15" />)}
      {marks.map(m => <Fragment key={m.id}><Circle cx={m.x} cy={m.y} r={3 + m.level * 1.7} fill="accent/45" motion="smooth" /><Circle cx={m.x} cy={m.y} r={3} fill="accent" />
        {m.id === chosen && <Circle cx={m.x} cy={m.y} r={8 + m.level * 1.7} stroke="text" strokeW={1.4} />}</Fragment>)}
      <Label x={100} y={436} anchor="center" size={11} color="muted">{side}</Label>
    </Draw>
  )
}

export default function AcheMap() {
  const marks = useRecords('./marks')
  const [back, setBack] = useState(0)
  const [chosen, setChosen] = useState(null)
  const day = today(-back), shown = marks.where({ day }), one = shown.find(m => m.id === chosen)
  const old = marks.filter(m => m.day < day && m.day >= today(-back - 7))
  const press = side => (x, y) => {
    const near = shown.find(m => m.side === side && Math.hypot(m.x - x, m.y - y) < 12)
    setChosen(near ? near.id : marks.add({ day, side, x: Math.round(x), y: Math.round(y), level: 4, word: 'Ache' }))
  }
  const Flow = screen.narrow ? Col : Row
  const h = screen.narrow ? 380 : Math.min(620, screen.height - 150), week = Array.from({ length: 14 }, (_, i) => 13 - i)
  const total = d => marks.where({ day: d }).reduce((a, m) => a + m.level, 0)
  const figure = side => <Figure side={side} h={h} marks={shown.filter(m => m.side === side)} old={old.filter(m => m.side === side)} chosen={chosen} onPress={press(side)} />
  return (
    <Col w="fill" minH={screen.height} pad={screen.narrow ? [16, 20] : [48, 32]} gap={20}>
      <Flow w="fill" gap={screen.narrow ? 16 : 40} align="start" justify="between">
        <Col w={screen.narrow ? 'fill' : 220} gap={6}>
          <Text size={screen.narrow ? 26 : 34} font="title" weight={600} leading={1.1}>{shown.length ? `${shown.length} ${shown.length === 1 ? 'place' : 'places'} ${back ? (back === 1 ? 'yesterday' : `${back} day${back === 1 ? '' : 's'} ago`) : 'today'}` : 'No marks this day'}</Text>
          <Text color="muted" size="sm">Press the figure to place a mark. Pale rings are the week before.</Text>
        </Col>
        <Row grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} justify="center" gap={screen.narrow ? 0 : 50}>{figure('Front')}{figure('Back')}</Row>
        <Col w={screen.narrow ? 'fill' : 260} gap={14}>
          {one ? <>
            <Row w="fill" align="end"><Text size={64} font="title" weight={500} leading={1} color="accent" grow>{one.level}</Text><Text size="sm" color="muted">of 10, {one.side.toLowerCase()}</Text></Row>
            <Slider label="Strength" min={1} max={10} value={one.level} onChange={level => marks.put(one.id, { level })} />
            <Row w="fill" gap={6} wrap>{WORDS.map(w => <Button key={w} size="sm" kind={one.word === w ? 'primary' : 'outline'} onPress={() => marks.put(one.id, { word: w })}>{w}</Button>)}</Row>
            <Row gap={6}><Button kind="quiet" icon="trash" onPress={() => { marks.remove(one.id); setChosen(null) }}>Remove</Button><Button kind="quiet" onPress={() => setChosen(null)}>Done</Button></Row>
          </> : shown.map(m => (
            <Row key={m.id} w="fill" gap={12} minH={44} border="line" borders="b" onPress={() => setChosen(m.id)} label={`${m.word} ${m.level}`}>
              <Text w={30} size="xl" font="title" color="accent">{m.level}</Text><Text grow weight={500}>{m.word}</Text><Text size="sm" color="muted">{m.side}</Text>
            </Row>))}
        </Col>
      </Flow>
      <Row w="fill" gap={screen.narrow ? 2 : 6} align="end">
        {week.map(b => (
          <Col key={b} grow gap={5} align="center" justify="end" h={76} onPress={() => { setBack(b); setChosen(null) }} label={`${b} day${b === 1 ? '' : 's'} ago`}>
            <Col w={screen.narrow ? 12 : 26} h={3 + Math.min(44, total(today(-b)) * 2.6)} radius={3} bg={b === back ? 'accent' : 'muted/40'} motion="smooth" />
            <Text size={12} weight={b === back ? 700 : 400} color={b === back ? 'text' : 'muted'}>{+today(-b).slice(8)}</Text>
          </Col>))}
      </Row>
    </Col>
  )
}
