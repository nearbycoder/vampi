export const page = { title: 'House sitter', icon: 'house', about: 'Everything the person who looks after the house has to know' }
const job = (what, how, at, every, room) => ({ what, how, at, every, room })
export const samples = {
  './jobs': [job('Feed Olive', 'One tin in the morning, a handful of dry food at night. The bowl on the left is hers.', 8, 1, 'Kitchen'), job('Water the tomatoes', 'Two cans, on the roots. Not on the leaves.', 8, 1, 'Garden'), job('Turn the parcel key', 'The post comes before eleven. Put it on the stairs.', 11, 2, 'Hall'), job('Let the blinds down', 'Only the south side. The left one sticks, pull it slowly.', 13, 1, 'Living room'), job('Feed Olive again', 'She waits by the door from six.', 18, 1, 'Kitchen'), job('Put the grey bin out', 'Down by the gate, handle to the road.', 20, 7, 'Garden'), job('Lock the back door', 'Lift the handle first, then turn twice.', 22, 1, 'Hall')],
  './facts': [{ name: 'Wifi', value: 'larkfield / green-otter-51', hide: true }, { name: 'Alarm', value: '4 7 1 9, then the star', hide: true }, { name: 'Vet', value: 'Dr Amin, 020 7946 0113', hide: false }, { name: 'Water main', value: 'Under the sink, turn it to the right', hide: false }, { name: 'Next door', value: 'Bea has a key, 020 7946 0188', hide: false }] }
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], dayNo = d => Math.round(Date.parse(d) / 864e5), name = d => DAY[new Date(d + 'T12:00:00Z').getUTCDay()]

export default function HouseSitter() {
  const jobs = useRecords('./jobs'), facts = useRecords('./facts')
  const [trip, setTrip] = useSaved('trip', { from: today(-2), days: 9 })
  const [done, setDone] = useSaved('done', {})
  const [open, setOpen] = useState({})
  const [form, setForm] = useState(null)
  const [off, setOff] = useState(0)
  const t = useNow(60000), hour = new Date(t).getHours(), date = today(off), n = dayNo(date) - dayNo(trip.from), left = trip.days - 1 - n, away = n >= 0 && left >= 0
  const list = away ? [...jobs].filter(j => n % j.every === 0).sort((a, b) => a.at - b.at) : [], key = j => `${date} ${j.id}`, isDone = j => !!done[key(j)], next = list.find(j => !isDone(j))
  const flip = j => setDone({ ...Object.fromEntries(Object.entries(done).filter(([k]) => k.slice(0, 10) > today(-15))), [key(j)]: !isDone(j) }), set = v => setForm({ ...form, ...v })
  const save = () => { const { id, type, ...f } = form; if (!(f.what ?? f.name).trim()) return; const to = type === 'job' ? jobs : facts; if (id) to.put(id, f); else to.add(f); setForm(null) }
  const Flow = screen.narrow ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={screen.narrow ? [16, 20] : [64, 48]} gap={screen.narrow ? 24 : 40}>
      <Row w="fill" gap={10}>
        <Button kind="quiet" icon="chevron-left" label="The day before" onPress={() => setOff(off - 1)} /><Text weight={600} onPress={() => setOff(0)}>{off ? name(date) : `Today, ${name(date)}`}</Text><Button kind="quiet" icon="chevron-right" label="The day after" onPress={() => setOff(off + 1)} /><Space />
        {!screen.narrow && <Text color="muted">{!away ? 'Nobody is away' : left ? `Home again in ${left} ${left === 1 ? 'day' : 'days'}` : 'Home again tomorrow'}</Text>}<Button size="sm" icon="calendar" label="Change the days away" onPress={() => setForm({ type: 'trip', ...trip })} />
      </Row>
      <Flow w="fill" gap={screen.narrow ? 36 : 90} align="start">
        <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} gap={0}>
          <Col gap={10} pad={[0, 0, 28, 0]}>
            <Text size={screen.narrow ? 36 : 58} weight={600} leading={1.04} track={-1.4}>{!away ? 'The house can wait' : next ? next.what : 'All done for the day'}</Text>
            {next && <Text size="lg" color="muted" leading={1.45} maxW={560}>{next.room}, {next.at < hour && !off ? 'it was due at' : 'at'} {next.at} o’clock. {next.how}</Text>}
            {next && <Row pad={[0, 8]}><Button size="lg" kind="primary" icon="check" onPress={() => flip(next)}>Done</Button></Row>}
          </Col>
          {list.map(j => (
            <Row key={j.id} w="fill" gap={screen.narrow ? 12 : 22} minH={52} border="line" borders="t">
              <Text w={58} size="lg" color={isDone(j) ? 'muted' : 'text'}>{j.at}:00</Text>
              <Row grow onPress={() => flip(j)} label={j.what}><Text grow weight={600} strike={isDone(j)} color={isDone(j) ? 'muted' : 'text'}>{j.what}</Text>{isDone(j) && <Icon name="check" size={18} color="good" />}</Row>
              {!screen.narrow && <Text color="muted">{j.room}</Text>}<Button size="sm" kind="quiet" icon="edit" label={`Change ${j.what}`} onPress={() => setForm({ type: 'job', ...j })} />
            </Row>
          ))}
          {away && !list.length && <Text color="muted">Nothing to do on this day.</Text>}
          <Row pad={[0, 14]}><Button icon="plus" onPress={() => setForm({ type: 'job', what: '', how: '', at: 9, every: 1, room: 'Kitchen' })}>Job</Button></Row>
        </Col>
        <Col w={screen.narrow ? 'fill' : 330} gap={0}>
          {facts.map(f => (
            <Col key={f.id} w="fill" gap={3} pad={[0, 13]} border="line" borders="b">
              <Row w="fill" gap={4}><Text grow size="sm" color="muted">{f.name}</Text><Button size="sm" kind="quiet" icon="edit" label={`Change ${f.name}`} onPress={() => setForm({ type: 'fact', ...f })} /></Row>
              <Row w="fill" gap={8} onPress={() => setOpen({ ...open, [f.id]: !open[f.id] })} label={`Show ${f.name}`}><Text grow size="lg" weight={600} leading={1.3}>{f.hide && !open[f.id] ? '•••• ••••' : f.value}</Text>{f.hide && <Icon name={open[f.id] ? 'eye-off' : 'eye'} size={18} color="muted" />}</Row>
            </Col>
          ))}
          <Row pad={[0, 14]}><Button icon="plus" onPress={() => setForm({ type: 'fact', name: '', value: '', hide: false })}>Fact</Button></Row>
        </Col>
      </Flow>
      {form && (
        <Dialog title={{ trip: 'Days away', job: 'A job', fact: 'Good to know' }[form.type]} onClose={() => setForm(null)} actions={form.type === 'trip' ? <Button kind="primary" onPress={() => { setTrip({ from: form.from, days: form.days }); setForm(null) }}>Save</Button>
          : <>{form.id && <Button kind="danger" onPress={() => { (form.type === 'job' ? jobs : facts).remove(form.id); setForm(null) }}>Remove</Button>}<Space /><Button kind="primary" onPress={save}>Save</Button></>}>
          {form.type === 'trip' && <><Row w="fill"><Button onPress={() => set({ from: today() })}>Leaving today</Button><Space /><Text>from {name(form.from)}</Text></Row><Row w="fill"><Text grow>Days away</Text><Stepper value={form.days} min={1} max={60} onChange={days => set({ days })} /></Row></>}
          {form.type === 'job' && <><Field label="What" value={form.what} onChange={what => set({ what })} /><Field label="How" lines={3} value={form.how} onChange={how => set({ how })} /><Field label="Where" value={form.room} onChange={room => set({ room })} />
            <Row w="fill"><Text grow>At</Text><Stepper value={form.at} min={0} max={23} onChange={at => set({ at })} /></Row><Row w="fill"><Text grow>Every how many days</Text><Stepper value={form.every} min={1} max={14} onChange={every => set({ every })} /></Row></>}
          {form.type === 'fact' && <><Field label="What" value={form.name} onChange={v => set({ name: v })} /><Field label="The answer" value={form.value} onChange={value => set({ value })} /><Row w="fill"><Text grow>Keep it covered</Text><Switch checked={form.hide} label="Keep it covered" onChange={hide => set({ hide })} /></Row></>}
        </Dialog>
      )}
    </Col>
  )
}
