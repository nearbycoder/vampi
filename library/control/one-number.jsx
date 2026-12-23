export const page = { title: 'One number', icon: 'hash', about: 'A single number, big enough to read across a room, with its days behind it. The past in it is made up' }
const PAST = [22, 27, 25, 30, 33, 19, 21, 29, 26, 34, 32, 37, 24, 23, 31, 34, 28, 36, 41, 39, 22, 25, 38, 44, 40, 47, 43, 29, 33, 46, 49, 45, 52, 48, 35, 37, 51, 55, 50, 58, 54, 42]
export const samples = { './days': PAST.map((value, i) => ({ day: today(i + 1 - PAST.length), value })) }
const iso = back => today(-back), NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export default function OneNumber() {
  const n = screen.narrow, days = useRecords('./days')
  const [name, setName] = useSaved('name', 'Orders packed today'), [goal, setGoal] = useSaved('goal', 50), [step, setStep] = useSaved('step', 1)
  const [at, setAt] = useState(null) // the day a finger rests on
  const [typed, setTyped] = useState(null)
  const day = iso(at ?? 0), of = d => days.find(q => q.day === d), value = of(day)?.value ?? (at === null ? 0 : null), SPAN = n ? 21 : 42
  const set = v => { const old = of(day), next = Math.max(0, Math.min(99999, Math.round(v))); if (old) days.put(old.id, { value: next }); else days.add({ day, value: next }) }
  useKey('up', () => set((value ?? 0) + step)); useKey('down', () => set((value ?? 0) - step)); useKey('left', () => setAt(Math.min(SPAN - 1, (at ?? 0) + 1))); useKey('right', () => setAt(at > 1 ? at - 1 : null))
  const text = (value ?? 0).toLocaleString('en-US'), size = Math.min(n ? 230 : 460, (screen.width - (n ? 28 : 90)) / (text.length * 0.6), screen.height * (n ? 0.4 : 0.6))
  const same = [1, 2, 3, 4].map(k => of(iso((at ?? 0) + k * 7))?.value).filter(v => v !== undefined), usual = same.length ? same.reduce((a, b) => a + b, 0) / same.length : null, weekday = NAMES[new Date(`${day}T12:00:00`).getDay()]
  const keep = () => { const v = Number(String(typed).replace(/[ ,]/g, '')); if (typed !== '' && Number.isFinite(v)) set(v); setTyped(null) }
  const compare = usual === null ? 'No such weekday to compare with yet.' : value === null ? `Nothing was written down that ${weekday}.` : `A usual ${weekday} ends at ${Math.round(usual)}.`
  const strip = ({ w, h }) => {
    const top = Math.max(goal, ...days.slice(-SPAN).map(q => q.value), 1) * 1.06, each = w / SPAN, base = h - 22, Y = v => base - v / top * (base - 6)
    return (<>{Array.from({ length: SPAN }, (_, i) => { const back = SPAN - 1 - i, v = of(iso(back))?.value, on = back === (at ?? 0); return <Fragment key={i}>{v === undefined ? <Rect x={i * each + 1} y={base - 1.5} w={each - 4} h={1.5} fill={on ? 'accent' : 'line'} /> : <Rect x={i * each + 1} y={Y(v)} w={each - 4} h={base - Y(v)} r={1.5} fill={on ? 'accent' : v >= goal ? 'text' : 'muted'} opacity={on || v >= goal ? 1 : 0.55} motion="smooth" />}{new Date(`${iso(back)}T12:00:00`).getDay() === 1 && <Label x={i * each + 1} y={h - 4} size={12} color="muted">{Number(iso(back).slice(8))}</Label>}</Fragment> })}
      <Line x1={0} x2={w} y1={Y(goal)} y2={Y(goal)} stroke="accent" strokeW={1.2} dash={[2, 4]} motion="smooth" /></>)
  }
  const pick = e => { const back = SPAN - 1 - Math.max(0, Math.min(SPAN - 1, Math.floor(e.x / e.w * SPAN))); setAt(back ? back : null) }
  return (
    <Col w="fill" minH={screen.height} pad={n ? [14, 20] : [45, 34]} justify="between" gap={16}>
      <Row w="fill" gap={12}><Entry grow label="What is counted" value={name} onChange={setName} size={n ? 20 : 26} weight={500} /><Text color="muted" size={n ? 'md' : 'lg'}>{at === null ? 'Today' : `${weekday} ${Number(day.slice(8))}`}</Text></Row>
      <Col w="fill" gap={n ? 10 : 0} align="center">
        {typed === null ? <Text size={size} weight={600} leading={1} track={-size * 0.045} color={value === null ? 'muted' : value >= goal ? 'accent' : 'text'} onPress={() => setTyped(String(value ?? ''))} label={`${text}. Press to type a number`}>{value === null ? '0' : text}</Text>
          : <Entry focus w="fill" align="center" type="number" label="The number" value={typed} onChange={setTyped} onEnter={keep} size={size} weight={600} />}
        <Text size={n ? 18 : 24} align="center" leading={1.35}>{value >= goal ? `${(value - goal).toLocaleString('en-US')} past the mark.` : `${(goal - (value ?? 0)).toLocaleString('en-US')} to go.`} <Text color="muted">{compare}</Text></Text>
      </Col>
      <Draw w="fill" h={n ? 100 : 120} label="The days before. Drag to look at one" onPress={pick} onDrag={pick} cursor="pointer">{strip}</Draw>
      <Row w="fill" gap={n ? 10 : 14} wrap={n}>
        <Button icon="minus" label="Less" size="lg" onPress={() => set((value ?? 0) - step)} /><Button icon="plus" label="More" kind="primary" size="lg" onPress={() => set((value ?? 0) + step)} /><Choice value={step} options={[{ value: 1, label: '1' }, { value: 10, label: '10' }, { value: 100, label: '100' }]} onChange={setStep} />
        {n ? <Col w="100%" h={1} /> : <Space />}<Text color="muted">Mark</Text><Stepper value={goal} min={step} max={99999} step={step} onChange={setGoal} />{at !== null && <Button kind="quiet" onPress={() => setAt(null)}>Back to today</Button>}
      </Row>
    </Col>
  )
}
