export const page = { title: 'Mending', icon: 'sprout', about: 'The path back after an operation', style: {
  dark: false, colors: { bg: '#efe4d0', surface: '#f9f2e4', raised: '#e2d3b8', line: '#cdb893', text: '#3b2c1a', muted: '#7a6243', accent: '#3f6b4e', onAccent: '#f9f2e4' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { sm: 14, md: 15 }, radius: { control: 20, card: 10 } } }

const FEEL = ['A hard day', 'Slow', 'Steady', 'Better', 'A good day']
const NOTES = ['Home at noon. Slept.', 'Sat up for lunch', '', 'Walked to the kitchen and back', 'Round the block with Jon', '', 'Less stiff in the morning', '', 'Slept through', 'Stairs without the rail', '']
export const samples = {
  './days': [0, 1, 1, 2, 3, 2, 3, 1, 3, 4, 3].map((feel, i) => ({ id: String(i + 1), feel, note: NOTES[i] })),
  './marks': [{ day: 5, what: 'First walk outside' }, { day: 14, what: 'Stitches out' }, { day: 21, what: 'Review with the surgeon' }, { day: 28, what: 'Back at the desk, half days' }, { day: 42, what: 'Swimming again' }],
}

export default function Mending() {
  const days = useRecords('./days'), marks = useRecords('./marks').by('day')
  const [from, setFrom] = useSaved('from', today(-11))
  const [length, setLength] = useSaved('length', 42)
  const [what, setWhat] = useState('')
  const [setup, setSetup] = useState(false)
  const here = Math.max(1, Math.min(length, Math.round((new Date(today() + 'T12:00:00Z') - new Date(from + 'T12:00:00Z')) / 864e5) + 1))
  const [at, setAt] = useState(null)
  const day = Math.min(at ?? here, length), one = days.get(String(day)), per = screen.narrow ? 6 : 12, rows = Math.ceil(length / per)
  const h = rows * (screen.narrow ? 62 : 100), next = marks.find(m => m.day >= here), mark = marks.find(m => m.day === day)
  const spot = (d, w) => { const r = Math.floor((d - 1) / per), k = (d - 1) % per, gap = (w - 90) / (per - 1); return [45 + gap * (r % 2 ? per - 1 - k : k), h / rows * (r + 0.5) + Math.sin(d * 1.3) * (screen.narrow ? 4 : 9)] }
  const path = (a, b, w) => { let s = ''; for (let d = a; d <= b; d++) { const [x, y] = spot(d, w); if (d === a) { s = `M${x} ${y}`; continue } const [p, q] = spot(d - 1, w), turn = (d - 1) % per === 0, out = turn ? (Math.floor((d - 2) / per) % 2 ? -44 : 44) : 0; s += turn ? `C${p + out} ${q} ${x + out} ${y} ${x} ${y}` : `C${(p + x) / 2} ${q} ${(p + x) / 2} ${y} ${x} ${y}` } return s }
  const press = e => { let best = here, far = 1e9; for (let d = 1; d <= length; d++) { const [x, y] = spot(d, e.w), f = Math.hypot(x - e.x, y - e.y); if (f < far) { far = f; best = d } } setAt(best) }
  const Flow = screen.narrow ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={screen.narrow ? [16, 22] : [60, 40]} gap={screen.narrow ? 18 : 24} justify="between">
      <Row w="fill" align="end" gap={12}>
        <Text size={screen.narrow ? 52 : 88} weight={400} leading={0.9} grow>Day {here}</Text>
        <Col align="end" gap={2} maxW={screen.narrow ? 150 : 300}><Text color="muted" align="right">{next ? (next.day === here ? 'Today' : `In ${next.day - here} ${next.day - here === 1 ? 'day' : 'days'}`) : `of ${length}`}</Text>{next && <Text weight={600} align="right">{next.what}</Text>}</Col>
        <Button kind="quiet" icon="settings" label="First day and length" onPress={() => setSetup(true)} />
      </Row>
      <Draw w="fill" h={h} onPress={press} label="Path of days" cursor="pointer">
        {({ w }) => <>
          <Path d={path(1, length, w)} stroke="surface" strokeW={screen.narrow ? 20 : 30} />
          <Path d={path(1, length, w)} stroke="line" strokeW={1.5} dash={[1, 7]} />
          {here > 1 && <Path d={path(1, here, w)} stroke="accent" strokeW={3} />}
          {Array.from({ length }, (_, i) => {
            const d = i + 1, [x, y] = spot(d, w), had = days.get(String(d)), m = marks.find(k => k.day === d), big = screen.narrow ? 12 : 15
            return <Fragment key={d}>
              {d === day && <Circle cx={x} cy={y} r={big + 7} stroke="text" strokeW={1.6} fill="bg" />}
              {d <= here ? <Circle cx={x} cy={y} r={had ? 6 + had.feel * (screen.narrow ? 1.6 : 2.4) : 6} fill={had ? 'accent' : 'bg'} stroke="accent" strokeW={2} motion="smooth" /> : <Circle cx={x} cy={y} r={m ? 7 : 3.5} fill={m ? 'bg' : 'muted'} stroke={m ? 'text' : undefined} strokeW={2} />}
              {m && !screen.narrow && <Label x={x} y={y + 38} anchor="center" size={12} italic color="text">{m.what}</Label>}
              {(m || d === here) && <Label x={x} y={y - (screen.narrow ? 20 : 26)} anchor="center" size={12} weight={600} color="muted">{d}</Label>}
            </Fragment>
          })}
        </>}
      </Draw>
      <Flow w="fill" gap={screen.narrow ? 12 : 40} align="start" border="line" borders="t" pad={[18, 0, 0, 0]}>
        <Col w={screen.narrow ? 'fill' : 230} gap={2}><Text size={26}>Day {day}</Text><Text italic color="muted">{mark ? mark.what : day > here ? 'Still ahead' : one ? FEEL[one.feel] : 'How was it?'}</Text></Col>
        {day <= here ? <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} gap={12}>
          <Row gap={6} wrap>{FEEL.map((f, i) => <Button key={f} size="sm" kind={one?.feel === i ? 'primary' : 'outline'} onPress={() => days.put(String(day), { feel: i })}>{f}</Button>)}</Row>
          <Row w="fill" border="muted" borders="b" minH={40}><Entry grow label="A line about this day" placeholder="A line about this day" value={one?.note ?? ''} onChange={note => days.put(String(day), { feel: one?.feel ?? 2, note })} /></Row>
        </Col> : mark ? <Button kind="outline" icon="close" onPress={() => marks.remove(mark.id)}>Remove this milestone</Button>
          : <Row grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} gap={8}><Input grow placeholder={`What happens on day ${day}`} value={what} onChange={setWhat} /><Button kind="primary" h={screen.narrow ? 44 : 36} onPress={() => { if (what.trim()) { marks.add({ day, what: what.trim() }); setWhat('') } }}>Set milestone</Button></Row>}
      </Flow>
      {setup && <Dialog title="First day and length" onClose={() => setSetup(false)} actions={<Button kind="primary" onPress={() => setSetup(false)}>Done</Button>}>
        <Row w="fill"><Text grow>Today is day</Text><Stepper value={here} min={1} max={length} onChange={v => { setFrom(today(1 - v)); setAt(null) }} /></Row>
        <Row w="fill"><Text grow>Weeks on the path</Text><Stepper value={length / 7} min={2} max={12} onChange={v => { setLength(v * 7); setAt(null) }} /></Row>
      </Dialog>}
    </Col>
  )
}
