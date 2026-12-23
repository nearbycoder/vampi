export const page = { title: 'Stop timetable', icon: 'bus', about: 'The sheet at your stop, with the next one marked', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#eeeeea', line: '#111111', text: '#111111', muted: '#65655f', accent: '#111111', onAccent: '#ffe100', good: '#1c7a45', bad: '#d3231b' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 0, card: 0 } } }
const every = (from, to, m) => Object.fromEntries(Array.from({ length: to - from + 1 }, (_, i) => [from + i, m]))
export const samples = { './stops': [
  { id: 'a', line: '12', stop: 'Kelter Street', to: 'Harbour', walk: 6, week: { 5: [22, 42, 57], ...every(6, 9, [2, 9, 17, 24, 32, 39, 47, 54]), ...every(10, 15, [5, 15, 25, 35, 45, 55]), ...every(16, 18, [2, 9, 17, 24, 32, 39, 47, 54]), 19: [5, 20, 35, 50], 20: [5, 20, 35, 50], 21: [10, 40], 22: [10, 40], 23: [10, 48] }, sat: { ...every(6, 8, [12, 42]), ...every(9, 18, [5, 20, 35, 50]), ...every(19, 23, [10, 40]) }, sun: { ...every(7, 22, [15, 45]), 23: [15] } },
  { id: 'b', line: 'N4', stop: 'Old Exchange', to: 'Kelter Street', walk: 3, week: { 0: [30], 1: [30], 2: [30] }, sat: every(0, 4, [0, 30]), sun: every(0, 4, [0, 30]) },
] }
const DAYS = [{ value: 'week', label: 'Monday to Friday' }, { value: 'sat', label: 'Saturday' }, { value: 'sun', label: 'Sunday' }], two = n => String(n).padStart(2, '0')

export default function Timetable() {
  const stops = useRecords('./stops'), small = screen.narrow, clock = new Date(useNow(5000)), today = ['sun', 'week', 'week', 'week', 'week', 'week', 'sat'][clock.getDay()]
  const [which, setWhich] = useSaved('stop', 'a')
  const [day, setDay] = useState(today)
  const [hour, setHour] = useState(null)
  const [text, setText] = useState('')
  const [draft, setDraft] = useState(null)
  const s = stops.get(which) ?? stops[0], minute = clock.getHours() * 60 + clock.getMinutes()
  if (!s && !draft) return <Page title="No stops yet" about="Copy the sheet at your stop once, then leave the house on time"><Button kind="primary" onPress={() => setDraft({ line: '', stop: '', to: '', walk: 5 })}>Add a stop</Button></Page>
  const times = s?.[day] ?? {}, all = Object.entries(s?.[today] ?? {}).flatMap(([h, l]) => l.map(m => h * 60 + m)).sort((a, b) => a - b), catchable = all.filter(m => m >= minute + s.walk), next = catchable[0], leave = next !== undefined ? next - s.walk - minute : null
  const hours = Array.from({ length: 24 }, (_, i) => (i + 4) % 24).filter(h => times[h]?.length || h === hour), empty = Array.from({ length: 24 }, (_, i) => i).find(h => h > Math.max(...Object.keys(times).map(Number), 4)) ?? 5
  const save = () => { const l = [...new Set(text.split(/[^\d]+/).filter(Boolean).map(Number).filter(m => m < 60))].sort((a, b) => a - b); stops.put(s.id, { [day]: { ...times, [hour]: l } }); setHour(null) }
  const open = h => { setHour(h); setText((times[h] ?? []).map(two).join(' ')) }
  const keep = () => { if (!draft.line.trim() || !draft.stop.trim()) { app.notify('A sheet needs a line and a stop'); return } const id = draft.id ?? `s${now()}`; stops.put(id, { week: {}, sat: {}, sun: {}, ...draft }); setWhich(id); setDraft(null) }
  return (
    <Row w="fill" minH={screen.height} wrap={small} align="stretch">
      {s && <Col w={small ? screen.width : 400} bg="#ffe100" pad={small ? 20 : 40} gap={small ? 18 : 28}>
        <Row w="fill" align="start"><Text size={small ? 88 : 150} weight={700} leading={0.85} track={-6} grow>{s.line}</Text>
          <Button kind="quiet" icon="edit" color="text" label="Change this stop" onPress={() => setDraft(s)} /></Row>
        <Col gap={0}><Text size={small ? 24 : 30} weight={700} leading={1.15}>{s.stop}</Text>
          <Text size={small ? 18 : 22} leading={1.3}>to {s.to || 'the end of the line'}</Text></Col>
        {!small && <Space />}
        <Col gap={2} bg="text" pad={20}>
          <Text color="#ffe100" size={16}>{next === undefined ? 'Nothing more you can catch today' : leave <= 0 ? 'Leave now for' : `Leave in ${leave > 59 ? `${Math.floor(leave / 60)} h ` : ''}${leave % 60} min for`}</Text>
          <Text color="#ffe100" size={68} weight={700} leading={1} track={-2}>{next === undefined ? '– –' : `${two(Math.floor(next / 60))}:${two(next % 60)}`}</Text>
          {catchable.length > 1 && <Text color="#ffe100" size={16}>then {catchable.slice(1, 4).map(m => `${two(Math.floor(m / 60))}:${two(m % 60)}`).join('  ')}</Text>}
        </Col>
        <Row w="fill"><Text grow size={16}>Minutes to walk there</Text>
          <Stepper value={s.walk} min={0} max={45} onChange={walk => stops.put(s.id, { walk })} /></Row>
      </Col>}
      {s && <Col grow w={small ? screen.width : undefined} pad={small ? [20, 24] : [44, 34]} gap={18}>
        <Row w="fill" wrap gap={small ? 16 : 28}>{DAYS.map(d => <Text key={d.value} size={18} weight={d.value === day ? 700 : 400} color={d.value === day ? 'text' : 'muted'} underline={d.value === day} onPress={() => { setDay(d.value); setHour(null) }}>{d.label}</Text>)}</Row>
        <Col gap={0} border="line" borderW={3} borders="t">
          {hours.map(h => <Row key={h} w="fill" minH={small ? 38 : 30} gap={0} border="line" borders="b" bg={h % 2 ? 'bg' : 'raised'} onPress={hour === h ? undefined : () => open(h)} label={`Hour ${h}`}>
            <Text w={small ? 44 : 62} align="center" weight={700} size={19}>{two(h)}</Text>
            {hour === h ? <Row grow gap={8} pad={[0, 4]}><Input grow focus label={`Minutes past ${h}`} placeholder="05 20 35 50" value={text} onChange={setText} onEnter={save} />
              <Button kind="primary" onPress={save}>Keep</Button></Row>
              : <Row grow gap={small ? 4 : 8} wrap>{(times[h] ?? []).map(m => { const v = h * 60 + m, on = day === today && v === next, gone = day === today && v < minute; return <Text key={m} w={small ? 32 : 46} align="center" size={18} weight={on ? 700 : 400} color={on ? '#ffe100' : gone ? 'muted' : 'text'} bg={on ? 'text' : undefined} strike={gone}>{two(m)}</Text> })}</Row>}
          </Row>)}
        </Col>
        <Row gap={8} wrap><Button kind="outline" icon="plus" onPress={() => open(empty)}>Hour {two(empty)}</Button>
          {stops.filter(x => x !== s).map(x => <Button key={x.id} kind="outline" onPress={() => setWhich(x.id)}>{x.line} {x.stop}</Button>)}
          <Button kind="quiet" icon="plus" onPress={() => setDraft({ line: '', stop: '', to: '', walk: 5 })}>Another stop</Button></Row>
      </Col>}
      {draft && <Dialog title={draft.id ? 'Change stop' : 'Add a stop'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { stops.remove(draft.id); setDraft(null) }}>Remove</Button>}
        <Button kind="primary" onPress={keep}>Save</Button></>}>
        <Row w="fill" gap={12}><Field w={90} label="Line" value={draft.line} onChange={v => setDraft({ ...draft, line: v })} />
          <Field grow label="Stop" value={draft.stop} onChange={v => setDraft({ ...draft, stop: v })} /></Row>
            <Field label="Towards" value={draft.to} onChange={v => setDraft({ ...draft, to: v })} /></Dialog>}
    </Row>
  )
}
