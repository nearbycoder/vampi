export const page = { title: 'Reservations', icon: 'calendar', about: 'The diary by the door', style: {
  dark: false, colors: { bg: '#14403a', surface: '#fbfbf4', raised: '#eaf0ea', line: '#b9d2dd', text: '#13262b', muted: '#56696d', accent: '#c2392b', onAccent: '#ffffff', bad: '#a8321f' },
  fonts: { body: 'sans', title: 'serif' }, radius: { control: 6, card: 4 } } }
export const samples = { './tables': [
  [0, '18:00', 'Hartmann', 2, 'Theatre at eight'], [0, '18:30', 'Okafor', 4, 'High chair'], [0, '19:00', 'Lindqvist', 6, 'Birthday, cake in the fridge'], [0, '19:00', 'Bell', 2, ''], [0, '19:30', 'Moreau', 3, 'No shellfish'], [0, '19:30', 'Tanaka', 2, 'Window'], [0, '20:00', 'Petrov', 5, ''], [0, '20:30', 'Ferrari', 2, ''], [0, '21:00', 'Castellan', 4, 'Coming from the airport'],
  [1, '19:00', 'Weiss', 8, 'Set menu'], [1, '20:00', 'Nair', 2, ''], [2, '19:30', 'Adeyemi', 10, 'Whole back room'], [2, '18:30', 'Sousa', 2, ''], [3, '20:00', 'Kowalski', 4, '']].map(([d, at, name, n, note]) => ({ day: today(d), at, name, n, note })) }
const TIMES = ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'], WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const dow = d => new Date(d + 'T12:00:00Z').getUTCDay()

function Booking({ start, onSave, onClose, onRemove }) {
  const [b, setB] = useState(start), set = k => v => setB({ ...b, [k]: v })
  return (
    <Dialog title={b.id ? 'Change the booking' : `A table at ${b.at}`} onClose={onClose} actions={<>{b.id && <Button kind="danger" onPress={onRemove}>They cancelled</Button>}<Button kind="primary" off={!b.name.trim()} onPress={() => onSave({ ...b, name: b.name.trim() })}>Write it in</Button></>}>
      <Input focus placeholder="Name" value={b.name} onChange={set('name')} /><Row w="fill"><Text grow>How many</Text><Stepper value={b.n} min={1} max={24} onChange={set('n')} /></Row>
      <Grid cols={4} gap={6}>{TIMES.map(t => <Row key={t} h={38} justify="center" radius="control" bg={t === b.at ? 'text' : 'raised'} onPress={() => set('at')(t)}><Text size="sm" weight={600} color={t === b.at ? 'surface' : 'text'}>{t}</Text></Row>)}</Grid>
      <Input placeholder="Anything to know" value={b.note} onChange={set('note')} />
    </Dialog>
  )
}
export default function Book() {
  const all = useRecords('./tables'), small = screen.narrow
  const [ahead, setAhead] = useState(0)
  const [edit, setEdit] = useState(null)
  const [seats, setSeats] = useSaved('seats', 34)
  const day = today(ahead), list = all.where({ day }), covers = l => l.reduce((a, b) => a + b.n, 0), week = Math.floor(ahead / 7) * 7
  // A table is held for two hours, so four half hours count as sitting at once.
  const inside = t => { const i = TIMES.indexOf(t); return covers(list.filter(b => { const k = TIMES.indexOf(b.at); return k <= i && k > i - 4 })) }, worst = Math.max(...TIMES.map(inside)), busy = TIMES.find(t => inside(t) === worst)
  const open = t => setEdit({ day, at: t, name: '', n: 2, note: '' }), rowH = small ? undefined : Math.max(58, (screen.height - 306) / TIMES.length)
  useKey('left', () => setAhead(Math.max(0, ahead - 1))); useKey('right', () => setAhead(ahead + 1))
  return (
    <Col w="fill" minH={screen.height} align="center" pad={small ? 0 : [40, 30]}>
      {edit && <Booking start={edit} onClose={() => setEdit(null)} onRemove={() => { all.remove(edit.id); setEdit(null) }} onSave={b => { b.id ? all.put(b.id, b) : all.add(b); setEdit(null) }} />}
      <Col w="fill" maxW={1080} grow bg="surface" gap={0} radius={small ? 0 : 'card'} shadow={{ y: 14, blur: 40, color: '#00000055' }}>
        <Row w="fill" pad={small ? [14, 16] : [40, 24]} gap={small ? 8 : 24} align="end">
          <Col grow gap={0}><Text size={small ? 28 : 46} font="title" weight={600} leading={1.05} track={-1}>{LONG[dow(day)]}</Text><Text font="title" italic size={small ? 16 : 19} color="muted">{+day.slice(8)} {MONTH[+day.slice(5, 7) - 1]}{ahead === 0 ? ', tonight' : ''}</Text></Col>
          <Col w="hug" align="end" gap={0}><Text size={small ? 28 : 46} font="title" weight={600} leading={1.05}>{covers(list)}</Text><Text size="sm" color={worst > seats ? 'accent' : 'muted'}>{worst > seats ? `${worst - seats} too many at ${busy}` : list.length ? `fullest at ${busy}` : 'covers'}</Text></Col>
        </Row>
        <Row w="fill" pad={[small ? 8 : 36, 0]} gap={2} border="text" borders="b" borderW={2}>
          <Button kind="quiet" size="sm" icon="chevron-left" label="Week before" off={week < 7} onPress={() => setAhead(week - 7)} />
          {Array.from({ length: 7 }, (_, i) => { const d = today(week + i), on = week + i === ahead, n = covers(all.where({ day: d })); return <Col key={d} grow h={50} align="center" justify="center" gap={0} radius={[6, 6, 0, 0]} bg={on ? 'text' : undefined} onPress={() => setAhead(week + i)} label={`${LONG[dow(d)]}, ${n} covers`}><Text size={small ? 11 : 13} lines={1} weight={600} color={on ? 'surface' : 'text'}>{small ? WEEK[dow(d)].slice(0, 2) : WEEK[dow(d)]} {+d.slice(8)}</Text><Text size={11} color={on ? 'surface' : 'muted'}>{n || '–'}</Text></Col> })}
          <Button kind="quiet" size="sm" icon="chevron-right" label="Week after" onPress={() => setAhead(week + 7)} />
        </Row>
        {TIMES.map(t => { const here = list.where({ at: t }), k = inside(t); return (
          <Row key={t} w="fill" h={rowH} minH={52} gap={small ? 10 : 24} pad={[small ? 14 : 40, small ? 5 : 0]} border="line" borders="b">
            <Text w={small ? 44 : 60} size={small ? 15 : 18} font="title" weight={600} color={here.length ? 'text' : 'muted'}>{t}</Text>
            <Col w={2} h="fill" bg="accent" opacity={0.35}><Text> </Text></Col>
            <Row grow gap={small ? 6 : 14} wrap>
              {here.map(b => <Row key={b.id} gap={9} minH={40} pad={[8, 0]} radius="control" hover={{ bg: 'raised' }} onPress={() => setEdit(b)} label={`${b.name}, ${b.n}`} opacity={b.here ? 0.45 : 1}>
                <Text size={small ? 25 : 29} font="hand" weight={700} color="#1b3a8a" leading={1} strike={b.here}>{b.name} {b.n}</Text>{b.note && !small && <Text size="sm" italic color="muted" lines={1} maxW={180}>{b.note}</Text>}{ahead === 0 && <Icon name={b.here ? 'undo' : 'check'} size={16} color="muted" label={b.here ? 'Not here after all' : `${b.name} are here`} onPress={() => all.put(b.id, { here: !b.here })} />}
              </Row>)}
              <Row w={here.length ? 34 : 120} h={40} gap={6} onPress={() => open(t)} label={`Book ${t}`}><Icon name="plus" size={15} color="muted" />{!here.length && <Text size="sm" color="muted">Free</Text>}</Row>
            </Row>
            {!small && <Col w={150} gap={4} align="end"><Draw w={150} h={6}><Rect x={0} y={0} w={150} h={6} r={3} fill="raised" />{k > 0 && <Rect x={0} y={0} w={Math.min(150, k / seats * 150)} h={6} r={3} fill={k > seats ? 'accent' : 'bg'} motion="smooth" />}</Draw><Text size={12} color={k > seats ? 'accent' : 'muted'}>{k} of {seats} seated</Text></Col>}
          </Row>) })}
        <Row w="fill" pad={[small ? 14 : 40, 12]} gap={12}><Text size="sm" color="muted" grow>Tables are held for two hours</Text><Text size="sm">Seats</Text><Stepper value={seats} min={4} max={200} step={2} onChange={setSeats} /></Row>
      </Col>
    </Col>
  )
}
