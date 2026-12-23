export const page = { title: 'Lectern', icon: 'mic', about: 'A speech in large letters, kept to its time', style: {
  dark: true, colors: { bg: '#000000', surface: '#111111', raised: '#1f1f1f', line: '#3a3a3a', text: '#ffffff', muted: '#a3a3a3', accent: '#7dff9b', onAccent: '#000000', bad: '#ff6a55' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 24, card: 10 } } }
const SPEECH = `Good evening. I was asked to speak for two minutes, and to be cheerful.
Forty years ago this hall was a tram shed. Some of you drove the trams.
You will remember the cold. You will remember the noise. I am told you also remember the tea, and I am told it is better not to ask.

When the line closed, the council had two plans. One was a car park. The other was also a car park.
And then a woman called Edith Marsh stood up in this very room, with a list.
There were three hundred names on that list. She had walked to every door herself.

So tonight is not about a building. It is about walking to every door.
There is a list by the exit. It has no names on it yet.
Please, on your way home, be the first.`
const parse = text => text.split(/\n\s*\n/).filter(p => p.trim()).flatMap((p, part) => (p.replaceAll('\n', ' ').match(/[^.!?]+[.!?”"]*\s*/g) ?? [p]).map(t => ({ t: t.trim(), part })).filter(x => x.t))
const clock = s => `${s < 0 ? '−' : ''}${Math.floor(Math.abs(s) / 60)}:${String(Math.floor(Math.abs(s)) % 60).padStart(2, '0')}`

export default function Lectern() {
  const [text, setText] = useSaved('text', SPEECH)
  const [pace, setPace] = useSaved('pace', 120)
  const [goal, setGoal] = useSaved('minutes', 2)
  const [i, setI] = useState(0)
  const [spent, setSpent] = useState(0)
  const [on, setOn] = useState(false)
  const [edit, setEdit] = useState(false)
  const all = parse(text)
  let end = 0
  // A second to breathe after each sentence, two and a half after a part.
  const lines = all.map((l, k) => { const from = end; end += l.t.split(/\s+/).length / pace * 60 + (all[k + 1] && all[k + 1].part !== l.part ? 2.5 : 1); return { ...l, from, to: end } })
  const at = Math.min(i, Math.max(0, lines.length - 1)), line = lines[at], late = spent - (line?.from ?? 0), left = goal * 60 - spent, plan = end - goal * 60
  useInterval(() => setSpent(s => s + 0.25), on ? 250 : null)
  const go = by => { setI(Math.max(0, Math.min(lines.length - 1, at + by))); if (by > 0 && !on && !spent) setOn(true) }
  const again = () => { setI(0); setSpent(0); setOn(false) }
  useKey(['space', 'right', 'down'], () => !edit && go(1)); useKey(['left', 'up'], () => !edit && go(-1))
  const n = line?.t.length ?? 0, size = screen.narrow ? (n > 110 ? 30 : n > 60 ? 38 : 48) : (n > 130 ? 50 : n > 70 ? 64 : 84)
  if (edit) return (
    <Col w="fill" minH={screen.height} align="center" pad={screen.narrow ? [16, 20] : [40, 40]} gap={20}>
      <Row w="fill" maxW={860} gap={16} wrap><Text grow minW={200} size={24} weight={600}>{clock(end)} at this pace{Math.abs(plan) < 10 ? '' : plan > 0 ? `, ${clock(plan)} too long` : `, ${clock(-plan)} to spare`}</Text><Button kind="primary" onPress={() => { setEdit(false); again() }}>To the lectern</Button></Row>
      <Row w="fill" maxW={860} gap={22} wrap><Row gap={10}><Text color="muted">Words a minute</Text><Stepper min={70} max={200} step={5} value={pace} onChange={setPace} /></Row><Row gap={10}><Text color="muted">Minutes allowed</Text><Stepper min={1} max={60} value={goal} onChange={setGoal} /></Row></Row>
      <Col w="fill" maxW={860}><Input lines={screen.narrow ? 18 : 20} size={18} value={text} onChange={setText} label="Speech" placeholder="An empty line begins a new part." /></Col>
    </Col>)
  return (
    <Col w="fill" h={screen.height} justify="between" pad={screen.narrow ? [18, 18] : [56, 32]}>
      <Row w="fill" gap={screen.narrow ? 14 : 26}>
        <Text mono size={screen.narrow ? 44 : 64} weight={500} leading={1} color={left < 0 ? 'bad' : 'text'}>{clock(left)}</Text>
        <Text grow size={screen.narrow ? 14 : 17} color={Math.abs(late) < 6 || !spent ? 'muted' : late > 0 ? 'bad' : 'accent'}>{!spent ? `${clock(end)} as written` : Math.abs(late) < 6 ? 'On time' : late > 0 ? `${Math.round(late)} s behind` : `${Math.round(-late)} s ahead`}</Text>
        <Button icon={on ? 'pause' : 'play'} label={on ? 'Pause' : 'Start'} onPress={() => setOn(!on)} /><Button icon="undo" label="From the top" onPress={again} /><Button icon="edit" label="Edit the speech" onPress={() => { setOn(false); setEdit(true) }} />
      </Row>
      <Col w="fill" h={screen.height - (screen.narrow ? 230 : 260)} gap={screen.narrow ? 18 : 30} justify="center" onPress={() => go(1)} label="Next sentence" clip>
        {!!lines[at - 1] && <Text size={size * 0.5} leading={1.25} color="#5c5c5c" lines={2}>{lines[at - 1].t}</Text>}
        <Text key={at} size={size} weight={600} leading={1.16} track={-1}>{line?.t ?? 'No speech yet.'}</Text>
        {!!lines[at + 1] && <Text size={size * 0.5} leading={1.25} color="#8a8a8a" lines={3}>{lines[at + 1].part !== line.part ? <Text color="accent">Pause. </Text> : ''}{lines[at + 1].t}</Text>}
      </Col>
      <Draw w="fill" h={34} label="The whole speech. Press to jump" onPress={e => { const k = lines.findIndex(l => e.x / e.w * end < l.to); if (k >= 0) { setI(k); setSpent(lines[k].from) } }}>{({ w }) => (
        <>
          {lines.map((l, k) => <Rect key={k} x={l.from / end * w + (k && lines[k - 1].part !== l.part ? 5 : 1)} y={8} w={Math.max(2, (l.to - l.from) / end * w - 3)} h={18} r={3} fill={k === at ? 'accent' : k < at ? '#4d4d4d' : '#262626'} motion="smooth" />)}
          {end > 0 && spent > 0 && <Line x1={Math.min(w - 1, spent / end * w)} x2={Math.min(w - 1, spent / end * w)} y1={0} y2={34} stroke="text" strokeW={2} />}
        </>)}</Draw>
    </Col>
  )
}
