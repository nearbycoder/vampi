export const page = { title: 'Out of a thousand', icon: 'users', about: 'What a positive test really tells', style: {
  dark: false, colors: { bg: '#cdeae0', surface: '#e2f4ed', raised: '#b4dccf', line: '#93c4b4', text: '#10254a', muted: '#446069', accent: '#10254a', onAccent: '#e2f4ed' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34, hero: 76 }, radius: { control: 999, card: 0 } } }
export const samples = { './tests': [{ name: 'Screening, no symptoms', p: 1, sens: 90, spec: 91 }, { name: 'Same test, with symptoms', p: 30, sens: 90, spec: 91 }, { name: 'Quick swab in winter', p: 8, sens: 75, spec: 99.5 }] }

const CORAL = '#f2553d', NAVY = '#10254a'
const dots = l => l.map(([x, y, r]) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`).join('') || 'M0 0'
const near = v => v < 1.95 ? +v.toFixed(1) : Math.round(v), pct = v => +v.toFixed(v < 1 ? 2 : 1)

export default function OutOfAThousand() {
  const n = screen.narrow, tests = useRecords('./tests')
  const [t, setT] = useSaved('test', { p: 1, sens: 90, spec: 91 })
  const [only, setOnly] = useState(false)
  const [name, setName] = useState('')
  const p = t.p / 100, sens = t.sens / 100, spec = t.spec / 100, set = k => v => setT({ ...t, [k]: v })
  // The sentence uses exact shares; the dots are whole people.
  const hit = p * sens, alarm = (1 - p) * (1 - spec), ppv = hit + alarm ? hit / (hit + alarm) : 0, missed = p * (1 - sens), clear = (1 - p) * spec, left = missed + clear ? missed / (missed + clear) : 0
  const ill = Math.round(1000 * p), TP = Math.round(ill * sens), FP = Math.round((1000 - ill) * (1 - spec)), plus = TP + FP
  const high = n ? 560 : screen.height
  const crowd = ({ w, h }) => {
    // Everyone: ill first, then false alarms, then the rest. Only the positive: the same people, larger.
    const total = only ? Math.max(1, plus) : 1000, m = n ? 16 : 40, W = w - m * 2, H = h - m * 2
    let cell = Math.sqrt(W * H / total)
    while (Math.floor(W / cell) * Math.floor(H / cell) < total) cell *= 0.995
    cell = Math.min(cell, only ? 64 : 99)
    const cols = Math.floor(W / cell), r = +(cell * (only ? 0.4 : 0.36)).toFixed(2), rows = Math.ceil(total / cols), y0 = only ? m : m + (H - rows * cell) / 2, at = i => [m + (i % cols + 0.5) * cell, y0 + (Math.floor(i / cols) + 0.5) * cell, r]
    const run = (a, b) => Array.from({ length: b - a }, (_, i) => at(a + i))
    if (only) return <><Path d={dots(run(0, TP))} fill={CORAL} /><Path d={dots(run(TP, plus))} fill={NAVY} /></>
    return <><Path d={dots(run(plus + ill - TP, 1000))} fill="raised" /><Path d={dots(run(0, TP))} fill={CORAL} /><Path d={dots(run(TP, ill).map(([x, y, q]) => [x, y, +(q - 1.2).toFixed(2)]))} stroke={CORAL} strokeW={2.4} /><Path d={dots(run(ill, ill + FP))} fill={NAVY} /></>
  }
  const again = () => setT({ ...t, p: Math.max(0.1, Math.min(99.9, +(ppv * 100).toFixed(1))) })
  const keep = () => { if (name.trim()) tests.add({ name: name.trim(), ...t }); setName('') }
  const Key = ({ ink, ring, count, children }) => <Row gap={10} minH={26}><Col w={14} h={14} radius={7} bg={ring ? undefined : ink} border={ring ? ink : undefined} borderW={ring ? 2.4 : 0} /><Text w={36} weight={700}>{count}</Text><Text>{children}</Text></Row>
  const Dial = ({ k, min, max, step, children }) => <Col w="fill" gap={4}><Row w="fill"><Text grow>{children}</Text><Text weight={700}>{pct(t[k])} %</Text></Row><Slider label={children} min={min} max={max} step={step} value={t[k]} onChange={set(k)} /></Col>
  return (
    <Row w="fill" minH={screen.height} gap={0} align="start" wrap={n}>
      <Col grow={!n} w={n ? '100%' : undefined} pad={n ? [20, 26] : [48, 38]} gap={n ? 20 : 22}>
        <Text size={n ? 42 : 60} weight={800} leading={1.02} track={n ? -1 : -2.2}>Of 100 who test positive, <Text color={CORAL}>{near(ppv * 100)}</Text> {near(ppv * 100) === 1 ? 'is' : 'are'} ill.</Text>
        <Text size="lg" color="muted" leading={1.4} maxW={560}>{ppv < 0.5 ? 'Most alarms come from the healthy, because there are so many more of them.' : 'The illness is common enough here for an alarm to mean something.'} Of 1000 who test negative, {near(left * 1000)} {near(left * 1000) === 1 ? 'is' : 'are'} ill all the same.</Text>
        <Row w="fill" gap={n ? 0 : 30} align="start" wrap={n}>
          <Col grow minW={250} gap={2}><Key ink={CORAL} count={TP}>ill, and found</Key><Key ink={CORAL} ring count={ill - TP}>ill, and missed</Key></Col>
          <Col grow minW={250} gap={2}><Key ink={NAVY} count={FP}>healthy, false alarm</Key><Key ink="raised" count={1000 - ill - FP}>healthy, and cleared</Key></Col>
        </Row>
        <Col w="fill" gap={12}><Dial k="p" min={0.1} max={60} step={0.1}>Ill before the test</Dial><Dial k="sens" min={50} max={100} step={0.5}>Of the ill, the test finds</Dial><Dial k="spec" min={50} max={100} step={0.5}>Of the healthy, it clears</Dial></Col>
        <Row gap={8} wrap><Button kind="primary" onPress={() => setOnly(!only)}>{only ? 'Show all 1000' : `Show the ${plus} positive`}</Button><Button kind="outline" tip="Holds when the second test errs for other reasons than the first" onPress={again}>Positive a second time</Button></Row>
        <Col w="fill" gap={0} border="line" borders="t">
          {tests.map(q => <Row key={q.id} w="fill" minH={36} gap={12} border="line" borders="b" onPress={() => setT({ p: q.p, sens: q.sens, spec: q.spec })}><Text grow lines={1}>{q.name}</Text><Text size="sm" color="muted">{pct(q.p)} · {pct(q.sens)} · {pct(q.spec)}</Text><Icon name="trash" size={14} color="muted" label="Remove" onPress={() => tests.remove(q.id)} /></Row>)}
          <Row w="fill" pad={[10, 0, 0, 0]}><Input placeholder="Name this test to keep it" value={name} onChange={setName} onEnter={keep} end={<Icon name="plus" size={16} label="Keep" onPress={keep} />} /></Row>
        </Col>
      </Col>
      <Draw w={n ? '100%' : Math.min(620, screen.width * 0.47)} h={high} label="A thousand people" bg="surface">{crowd}</Draw>
    </Row>
  )
}
