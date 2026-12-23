export const page = { title: 'Days away', icon: 'book', about: 'An itinerary that reads like a small book', style: {
  dark: false, colors: { bg: '#fbf8f1', surface: '#ffffff', raised: '#efe9db', line: '#d8cfba', text: '#1a1a1a', muted: '#6f695c', accent: '#1f4fd1', onAccent: '#ffffff', bad: '#b3261e' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { sm: 15, md: 17, lg: 20 }, radius: { control: 2, card: 2 } } }
const D = (n, at, long, what, note = '') => ({ day: today(n), at, long, what, note })
export const samples = {
  './days': [[0, 'Avel to Santa Mora', 'Santa Mora'], [1, 'The old town, slowly', 'Santa Mora'], [2, 'Over the pass', 'Rosenau'], [3, 'Nothing before noon', 'Rosenau'], [4, 'Down to the water', 'Kestrel Bay'], [5, 'Last swim, long train', 'Avel']].map(([n, title, sleep]) => ({ id: today(n), title, sleep })),
  './items': [D(0, '08:20', 25, 'Tram to the harbour station', 'Line 12, leave the keys with Mirel'), D(0, '09:15', 190, 'Train to Santa Mora', 'Coach 4, seats 61 and 62, sit on the left for the sea'), D(0, '13:00', 75, 'Lunch at the covered market', 'The counter at the back, not the front'), D(0, '15:00', 30, 'Room at Pension Orla', 'Second floor, ask for the quiet side'), D(0, '18:30', 90, 'Walk up to the wall for sunset'), D(0, '20:45', 100, 'Table for two, the Ropewalk', 'Booked under Ines'),
    D(1, '10:00', 120, 'Museum of tiles', 'Free until noon'), D(1, '13:30', 60, 'Bakery on Kelter Street'), D(1, '16:00', 150, 'Swim at the rocks'), D(2, '07:50', 160, 'Bus over the pass', 'Only one before midday'), D(2, '11:15', 240, 'Ridge walk to Rosenau', 'Two litres of water each'), D(4, '09:40', 65, 'Ferry to Kestrel Bay'), D(5, '16:05', 310, 'Night train home', 'Berths 63 and 64')] }
const min = t => { const m = String(t).match(/^(\d{1,2}):(\d\d)$/); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null }, clock = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, span = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}`
const WEEK = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '), MONTHS = 'January February March April May June July August September October November December'.split(' ')

export default function Away() {
  const days = useRecords('./days', { sort: 'id' }), items = useRecords('./items', { sort: 'at' }), small = screen.narrow
  const [at, setAt] = useState(null)
  const [edit, setEdit] = useState(null)
  const day = days.get(at) ?? days.find(d => d.id >= today()) ?? days[0], i = days.findIndex(d => d.id === day?.id),
    date = day && new Date(Date.parse(day.id)), mine = day ? items.where({ day: day.id }) : [], t = new Date(now()), minute = t.getHours() * 60 + t.getMinutes()
  const go = d => { const n = days[i + d]; if (n) setAt(n.id) }
  useKey('left', () => go(-1)); useKey('right', () => go(1))
  const more = () => { const last = days.at(-1)?.id ?? today(-1), next = new Date(Date.parse(last) + 864e5).toISOString().slice(0, 10); days.put(next, { title: '', sleep: '' }); setAt(next) }
  const save = () => { const m = min(edit.at); if (!edit.what.trim() || m === null) { app.notify('Say what it is and when it starts, as 09:15'); return } const { id, ...f } = edit; items.put(id ?? `i${now()}`, { ...f, at: clock(m), long: Math.max(0, Number(f.long) || 0) }); setEdit(null) }
  const set = k => v => setEdit({ ...edit, [k]: v })
  if (!day) return <Page title="No days yet" about="A trip is a row of days. Start with one."><Button kind="primary" icon="plus" onPress={more}>First day</Button></Page>
  const strip = <Scroll dir="x" gap={0} h={small ? 70 : 84}>{days.map((d, k) => { const on = d === day, x = new Date(Date.parse(d.id)); return <Col key={d.id} w={small ? 82 : 150} h="fill" pad={[small ? 6 : 14, 12]} gap={0} border={on ? 'accent' : 'line'} borders="t" borderW={on ? 4 : 1} onPress={() => setAt(d.id)} label={`Day ${k + 1}, ${d.title}`}><Text lines={1} weight={on ? 700 : 400} color={on ? 'accent' : 'text'}>{WEEK[x.getUTCDay()].slice(0, 3)} {x.getUTCDate()}</Text>
    {!small && <Text size={13} color="muted" lines={1}>{d.sleep || 'Open'}</Text>}</Col> })}
      <Col w={64} h="fill" justify="center" align="center" onPress={more} label="Add a day"><Icon name="plus" color="muted" /></Col></Scroll>
  return (
    <Col w="fill" minH={screen.height} pad={small ? [20, 18] : [64, 34]} gap={small ? 22 : 34}>
      {strip}
      <Grid cols={small ? 1 : [Math.min(400, screen.width * .32), 'fill']} gap={small ? 18 : 70}>
        <Col key={day.id} gap={small ? 4 : 10} enter="fade">
          <Text font="title" size={small ? 130 : 270} leading={0.82} weight={500} track={small ? -6 : -14} color="accent">{i + 1}</Text>
          <Text color="muted" size={18}>{WEEK[date.getUTCDay()]}, {date.getUTCDate()} {MONTHS[date.getUTCMonth()]}</Text>
          <Entry w="fill" lines={small || day.title.length < 19 ? 1 : 2} font="title" size={small ? 30 : 42} weight={600} label="Title of the day" placeholder="Name this day" value={day.title} onChange={v => days.put(day.id, { title: v })} />
          <Row w="fill" gap={10}><Icon name="bed" size={18} color="muted" />
            <Entry grow size={18} label="Where you sleep" placeholder="Where do you sleep?" value={day.sleep} onChange={v => days.put(day.id, { sleep: v })} />
              {days.length > 1 && i === days.length - 1 && <Button kind="quiet" icon="trash" label="Remove this day" onPress={() => { mine.forEach(x => items.remove(x.id)); days.remove(day.id); setAt(null) }} />}</Row>
        </Col>
        <Col gap={0}>
          {mine.map((x, k) => { const from = min(x.at), prev = mine[k - 1], free = prev ? from - min(prev.at) - prev.long : 0, live = day.id === today() && minute >= from && minute < from + Math.max(15, x.long); return (
            <Col key={x.id} gap={0} enter="fade">
              {free > 20 && <Text italic color="muted" size={16}>{'  '}{span(free)} with nothing planned</Text>}{free < 0 && <Text italic color="bad" size={16}>{'  '}overlaps by {span(-free)}</Text>}
              <Row w="fill" align="start" gap={small ? 14 : 28} pad={[0, 14]} border="line" borders="t" onPress={() => setEdit(x)} label={`Change ${x.what}`} hover={{ bg: 'raised' }}>
                <Text w={small ? 50 : 76} size={small ? 18 : 22} leading={1.3} color={live ? 'accent' : 'text'} weight={live ? 700 : 400}>{x.at}</Text>
                <Col grow gap={2}><Text size={small ? 21 : 26} leading={1.2} weight={600}>{x.what}</Text>
                  {!!x.note && <Text color="muted" size={17} leading={1.4}>{x.note}</Text>}</Col>
                  <Text color="muted" size={16} leading={1.8}>{x.long ? span(x.long) : ''}</Text></Row>
            </Col>) })}
          {!mine.length && <Text italic size={small ? 24 : 32} color="muted" leading={1.3}>An empty day. That can be the plan.</Text>}
          <Row pad={[0, 18]} gap={10}><Button size="lg" kind="outline" icon="plus" onPress={() => setEdit({ day: day.id, at: mine.length ? clock(Math.min(1410, min(mine.at(-1).at) + mine.at(-1).long + 30)) : '09:00', long: 60, what: '', note: '' })}>Add to this day</Button></Row>
        </Col>
      </Grid>
      {edit && <Dialog title={edit.id ? 'Change' : 'Something for this day'} onClose={() => setEdit(null)} actions={<>{edit.id && <Button kind="danger" onPress={() => { items.remove(edit.id); setEdit(null) }}>Delete</Button>}
        <Button kind="primary" onPress={save}>Save</Button></>}>
        <Field label="What" value={edit.what} onChange={set('what')} focus />
          <Row w="fill" gap={12}><Field grow label="Starts" value={edit.at} onChange={set('at')} />
          <Field grow label="Minutes" type="number" value={String(edit.long)} onChange={set('long')} /></Row>
            <Field label="Note" value={edit.note} onChange={set('note')} />
        <Field label="Day"><Row wrap gap={6}>{days.map((d, k) => <Button key={d.id} size="sm" kind={edit.day === d.id ? 'primary' : 'plain'} label={`Day ${k + 1}`} onPress={() => set('day')(d.id)}>{String(k + 1)}</Button>)}</Row></Field></Dialog>}
    </Col>
  )
}
