export const page = { title: 'Flap board', icon: 'plane', about: 'Today’s departures on a split-flap board', style: {
  dark: true, colors: { bg: '#17181a', surface: '#202225', raised: '#2b2e32', line: '#3a3e43', text: '#f3efe2', muted: '#9a9c9c', accent: '#f2b632', onAccent: '#1a1608', good: '#8fc79a', warn: '#f2b632', bad: '#f07f5f' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 15, md: 16, lg: 19 }, radius: { control: 3, card: 4 } } }
export const samples = { './runs': [
  { time: '08:55', to: 'Rosenau', code: 'RB 31', gate: '4', late: 0, day: today() }, { time: '09:50', to: 'Port Avel', code: 'NL 204', gate: 'B12', late: 0, day: today() },
  { time: '10:15', to: 'Lindqvist', code: 'IC 88', gate: '7', late: 12, day: today() }, { time: '11:40', to: 'Santa Mora', code: 'NL 610', gate: 'C03', late: 0, day: today() },
  { time: '13:05', to: 'Kestrel Bay', code: 'FERRY', gate: '2', late: 0, day: today() }, { time: '16:20', to: 'Halvorsund', code: 'NL 118', gate: '', late: 45, day: today() },
  { time: '19:32', to: 'Old Harbour', code: 'BUS 9', gate: 'F', late: 0, day: today() }, { time: '07:10', to: 'Marienfels', code: 'IC 40', gate: '1', late: 0, day: today(1) },
] }
const CHARS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:'
const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
const clock = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

function Flaps({ text, n, tick, row, w, h, color = 'text' }) {
  return (
    <Row gap={2}>
      {Array.from({ length: n }, (_, i) => {
        const goal = CHARS.indexOf((text.toUpperCase()[i] ?? ' ')), left = Math.max(0, row * 2 + i + 6 - tick)
        const c = CHARS[((Math.max(0, goal) - left) % CHARS.length + CHARS.length) % CHARS.length]
        return (
          <Stack key={i} w={w} h={h} radius={3} bg={{ from: '#303338', to: '#24272b' }} align="center" justify="center">
            <Text size={h * 0.68} weight={600} leading={1} color={color}>{c}</Text>
            <Col x={0} y={h / 2} w={w} h={1} bg="#101112" />
          </Stack>
        )
      })}
    </Row>
  )
}

export default function Board() {
  const runs = useRecords('./runs')
  const [day, setDay] = useState(0)
  const [tick, setTick] = useState(99)
  const [edit, setEdit] = useState(null)
  const at = new Date(useNow(10000)), minute = at.getHours() * 60 + at.getMinutes(), small = screen.narrow
  useInterval(() => setTick(t => t + 1), tick < 60 ? 45 : null)
  const list = runs.where({ day: today(day) }).by('time')
  const status = r => {
    const left = mins(r.time) + r.late - minute
    if (day === 0 && left < 0) return ['Departed', 'muted']
    if (day === 0 && left <= 10) return ['Last call', 'bad']
    if (day === 0 && left <= 30) return ['Boarding', 'good']
    return r.late ? [`Exp ${clock(mins(r.time) + r.late)}`, 'accent'] : ['On time', 'text']
  }
  const turn = d => { setDay(d); setTick(0) }
  const save = () => {
    const { id, ...f } = edit
    if (!f.to.trim() || !/^\d\d?:\d\d$/.test(f.time)) { app.notify('A departure needs a place and a time such as 09:05'); return }
    runs.put(id ?? `r${now()}`, { ...f, time: f.time.padStart(5, '0'), late: Number(f.late) || 0 })
    setEdit(null); setTick(0)
  }
  const next = day === 0 && list.find(r => mins(r.time) + r.late >= minute), wait = next && mins(next.time) + next.late - minute
  const set = k => v => setEdit({ ...edit, [k]: v })
  const W = small ? (screen.width - 24 - 12) / 18 - 2 : Math.min(27, (screen.width - 80 - 96) / 38 - 2), H = small ? 34 : Math.max(46, Math.min(60, (screen.height - 280) / 8))
  const heads = [['Time', 5], ['To', 13], ['Service', 7], ['Gate', 3], ['Remarks', 9]]
  return (
    <Col w="fill" minH={screen.height} pad={small ? [12, 20] : [40, 34]} gap={small ? 16 : 22} align={small ? undefined : 'center'}>
      <Row w={small ? 'fill' : (W + 2) * 37 + 88} align="end" wrap={small} gap={small ? 12 : 24}>
        <Col gap={2} grow minW={small ? screen.width - 24 : 0}>
          <Text size={small ? 38 : 58} weight={600} leading={0.95} color="accent">Departures</Text>
          <Text size="lg" color="muted">{next ? `${next.to} leaves in ${wait > 59 ? `${Math.floor(wait / 60)} h ` : ''}${wait % 60} min` : day ? `${list.length} booked for tomorrow` : 'Nothing more today'}</Text>
        </Col>
        <Row gap={8}>
          <Choice value={day} options={[{ value: 0, label: 'Today' }, { value: 1, label: 'Tomorrow' }]} onChange={turn} />
          <Button kind="primary" icon="plus" onPress={() => setEdit({ time: '', to: '', code: '', gate: '', late: 0, day: today(day) })}>Add</Button>
        </Row>
      </Row>
      <Col w={small ? 'fill' : 'hug'} gap={small ? 14 : 8}>
        {!small && <Row gap={22}>{heads.map(([t, n]) => <Text key={t} w={n * (W + 2) - 2} size="sm" color="muted">{t}</Text>)}</Row>}
        {list.map((r, i) => {
          const [say, tone] = status(r), f = { tick, row: i, w: W, h: H, color: say === 'Departed' ? 'muted' : 'text' }
          return small ? (
            <Col key={r.id} gap={5} onPress={() => setEdit(r)} label={`Change ${r.to}`}>
              <Row gap={8}><Flaps {...f} text={r.time} n={5} /><Flaps {...f} text={r.to} n={13} /></Row>
              <Row w="fill" gap={12}><Text color="muted" grow>{[r.code, r.gate && `Gate ${r.gate}`].filter(Boolean).join('  ·  ')}</Text><Text color={tone} weight={600}>{say}</Text></Row>
            </Col>
          ) : (
            <Row key={r.id} gap={22} onPress={() => setEdit(r)} label={`Change ${r.to}`} hover={{ opacity: 0.85 }}>
              <Flaps {...f} text={r.time} n={5} /><Flaps {...f} text={r.to} n={13} /><Flaps {...f} text={r.code} n={7} />
              <Flaps {...f} text={r.gate} n={3} color={say === 'Departed' ? 'muted' : 'accent'} /><Flaps {...f} text={say} n={9} color={tone} />
            </Row>
          )
        })}
        {!list.length && <Empty icon="plane" title="The board is clear">Add a flight, train, bus or ferry and it takes its place by time.</Empty>}
      </Col>
      {edit && (
        <Dialog title={edit.id ? edit.to || 'Departure' : 'New departure'} onClose={() => setEdit(null)} actions={<>
          {edit.id && <Button kind="danger" icon="trash" onPress={() => { runs.remove(edit.id); setEdit(null) }}>Remove</Button>}
          <Button kind="primary" onPress={save}>Put on the board</Button></>}>
          <Field label="To" value={edit.to} onChange={set('to')} placeholder="Port Avel" focus />
          <Row w="fill" gap={12}><Field grow label="Time" value={edit.time} onChange={set('time')} placeholder="09:50" /><Field grow label="Service" value={edit.code} onChange={set('code')} placeholder="NL 204" /></Row>
          <Row w="fill" gap={12}><Field grow label="Gate or platform" value={edit.gate} onChange={set('gate')} /><Field grow label="Minutes late" type="number" value={String(edit.late)} onChange={set('late')} /></Row>
        </Dialog>
      )}
    </Col>
  )
}
