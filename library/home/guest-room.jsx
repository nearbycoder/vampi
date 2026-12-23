export const page = { title: 'Guest room', icon: 'bed', about: 'Who sleeps here, and until when', style: {
  dark: false, colors: { bg: '#f7f3ee', surface: '#ffffff', raised: '#ebe3da', line: '#d9cec2', text: '#23272e', muted: '#6b6a6c', accent: '#a3513b', onAccent: '#fff8f2', good: '#4f7256', bad: '#a92c2c' },
  fonts: { body: 'sans', title: 'didone' }, radius: { control: 999, card: 2 } } }
export const samples = { './stays': [
  { who: 'Aunt Ruth', from: today(3), nights: 4, people: 1, note: 'Arrives 16:40, no feathers', tone: 0 }, { who: 'Sam and Priya', from: today(8), nights: 3, people: 2, note: 'Bringing the cot', tone: 1 },
  { who: 'Mikkel', from: today(17), nights: 2, people: 1, note: 'Late train, key in the box', tone: 2 }, { who: 'Mum', from: today(-9), nights: 5, people: 1, note: '', tone: 3 }] }
const TONES = ['#a3513b', '#4f6f8f', '#7c8a4c', '#8a5a7d'], MON = 'January February March April May June July August September October November December'.split(' '), DAY = 864e5
const READY = ['Fresh sheets', 'Two towels each', 'Clear the wardrobe', 'Wi-Fi note on the desk', 'Water and a glass']
const num = d => Math.round(Date.parse(d) / DAY), iso = n => new Date(n * DAY).toISOString().slice(0, 10), say = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`

export default function GuestRoom() {
  const stays = useRecords('./stays', { sort: 'from' })
  const [shift, setShift] = useState(0)
  const [done, setDone] = useSaved('ready', {})
  const [pick, setPick] = useState(null)
  const [form, setForm] = useState(null)
  const t = num(today()), base = new Date(Date.UTC(+today().slice(0, 4), +today().slice(5, 7) - 1 + shift, 1)), y = base.getUTCFullYear(), m = base.getUTCMonth()
  const first = Math.floor(base.getTime() / DAY), lead = (base.getUTCDay() + 6) % 7, rows = Math.ceil((lead + new Date(Date.UTC(y, m + 1, 0)).getUTCDate()) / 7), start = first - lead
  const end = s => num(s.from) + s.nights, at = n => stays.find(s => n >= num(s.from) && n < end(s)), next = stays.find(s => end(s) > t), here = next && num(next.from) <= t, wait = next ? num(next.from) - t : 0
  const list = next ? done[next.id] ?? [] : [], tick = k => setDone({ ...done, [next.id]: list.includes(k) ? list.filter(x => x !== k) : [...list, k] })
  const tap = n => { const s = at(n); if (s) return setForm({ ...s }); if (pick === null || n <= pick || stays.some(o => num(o.from) > pick && num(o.from) < n)) return setPick(n); setForm({ who: '', from: iso(pick), nights: n - pick, people: 1, note: '', tone: stays.length % 4 }); setPick(null) }
  const clash = form && stays.find(o => o.id !== form.id && num(o.from) < num(form.from) + form.nights && end(o) > num(form.from))
  const save = () => { if (!form.who.trim() || clash) return; const { id, ...s } = form; if (id) stays.put(id, s); else stays.add({ ...s, who: s.who.trim() }); setForm(null) }
  const CH = screen.narrow ? 58 : Math.min(98, (screen.height - 210) / rows)
  const month = (
    <Col grow={!screen.narrow} w="fill" gap={12}>
      <Row w="fill" gap={8}><Text font="didone" size={26} grow>{MON[m]} {y}</Text><Button icon="chevron-left" kind="quiet" label="Month before" onPress={() => setShift(shift - 1)} /><Button icon="chevron-right" kind="quiet" label="Month after" onPress={() => setShift(shift + 1)} /></Row>
      <Grid cols={7} gap={0}>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => <Text key={d} size="sm" color="muted">{d}</Text>)}</Grid>
      <Draw w="fill" h={rows * CH} label={`${MON[m]}, night by night`} cursor="pointer" onPress={e => tap(start + Math.min(6, Math.floor(e.x / e.w * 7)) + 7 * Math.min(rows - 1, Math.floor(e.y / e.h * rows)))}>
        {({ w }) => {
          const c = w / 7
          return (
            <>
              {Array.from({ length: rows * 7 }, (_, i) => { const n = start + i, x = i % 7 * c, y0 = Math.floor(i / 7) * CH, inside = new Date(n * DAY).getUTCMonth() === m
                return <Fragment key={i}>{n === pick && <Rect x={x + 1} y={y0 + 2} w={c - 4} h={CH - 4} fill="raised" />}{i % 7 === 0 && <Line x1={0} x2={w} y1={y0 + 0.5} y2={y0 + 0.5} stroke="line" strokeW={1} />}{n === t && <Circle cx={x + 10} cy={y0 + 16} r={13} fill="text" />}<Label x={x + 10} y={y0 + 16} anchor="center" base="middle" size={14} color={n === t ? 'bg' : 'text'} opacity={inside ? 1 : 0.35}>{new Date(n * DAY).getUTCDate()}</Label></Fragment> })}
              {stays.flatMap(s => Array.from({ length: rows }, (_, r) => {
                const a = Math.max(num(s.from), start + r * 7), b = Math.min(end(s), start + r * 7 + 7); if (b < a || (b === a && b !== end(s)) || a >= start + r * 7 + 7) return null
                const x1 = (a - start - r * 7 + (a === num(s.from) ? 0.5 : 0)) * c, x2 = Math.min(w, (b - start - r * 7 + (b === end(s) ? 0.38 : 0)) * c), top = r * CH + CH - (screen.narrow ? 28 : 44), high = screen.narrow ? 22 : 34
                return x2 > x1 && <Fragment key={s.id + r}><Rect x={x1} y={top} w={x2 - x1} h={high} r={3} fill={TONES[s.tone]} opacity={end(s) <= t ? 0.45 : 1} />{x2 - x1 > 60 && <Label x={x1 + 10} y={top + high / 2} base="middle" size={screen.narrow ? 12 : 15} weight={500} color={end(s) <= t ? 'text' : '#fff8f2'}>{s.who.slice(0, Math.floor((x2 - x1) / 9))}</Label>}</Fragment>
              }))}
            </>
          )
        }}
      </Draw>
      <Text size="sm" color="muted">{pick === null ? 'Tap the night somebody arrives, then the day they leave.' : `Arriving ${say(iso(pick))}. Now tap the day they leave.`}</Text>
    </Col>
  )
  const Flow = screen.narrow ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} gap={screen.narrow ? 30 : 64} align="start" pad={screen.narrow ? [18, 26] : [56, 48]}>
      <Col w={screen.narrow ? 'fill' : 330} gap={26}>
        {next ? <>
          <Col gap={8}><Text color="accent" weight={500}>{here ? 'Staying now' : wait === 1 ? 'Tomorrow' : `In ${wait} days`}</Text>
            <Text font="didone" italic size={screen.narrow ? 46 : 62} leading={1}>{next.who}</Text><Text size="lg">{say(next.from)} to {say(iso(end(next)))}, {next.nights} {next.nights === 1 ? 'night' : 'nights'}</Text>{next.note && <Text color="muted">{next.note}</Text>}</Col>
          <Col w="fill" gap={0}>{READY.map(k => <Row key={k} w="fill" h={42} gap={12} border="line" borders="b" onPress={() => tick(k)} label={k}><Icon name={list.includes(k) ? 'check' : 'bed'} size={16} color={list.includes(k) ? 'good' : 'line'} /><Text grow color={list.includes(k) ? 'muted' : 'text'} strike={list.includes(k)}>{k}</Text></Row>)}</Col>
          <Text size="sm" color="muted">{list.length === READY.length ? 'The room is ready.' : `${READY.length - list.length} ${READY.length - list.length === 1 ? 'thing' : 'things'} left to do`}</Text>
        </> : <><Text font="didone" italic size={56} leading={1}>Nobody</Text><Text color="muted">The room is yours. Tap a night to give it away.</Text></>}
      </Col>
      {month}
      {form && (
        <Dialog title={form.id ? form.who : 'Somebody is coming'} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="danger" onPress={() => { stays.remove(form.id); setForm(null) }}>Cancel the stay</Button>}<Space /><Button kind="primary" off={!!clash || !form.who.trim()} onPress={save}>Save</Button></>}>
          <Field label="Who" value={form.who} onChange={who => setForm({ ...form, who })} placeholder="Name in the book" />
          <Row w="fill"><Text grow>From {say(form.from)}</Text><Button size="sm" icon="chevron-left" label="A day earlier" onPress={() => setForm({ ...form, from: iso(num(form.from) - 1) })} /><Button size="sm" icon="chevron-right" label="A day later" onPress={() => setForm({ ...form, from: iso(num(form.from) + 1) })} /></Row>
          <Row w="fill"><Text grow>Nights</Text><Stepper value={form.nights} min={1} max={60} onChange={nights => setForm({ ...form, nights })} /></Row>
          <Field label="Good to know" value={form.note} onChange={note => setForm({ ...form, note })} placeholder="Train, allergies, cot" />
          {clash && <Text color="bad">{clash.who} has the room until {say(iso(end(clash)))}.</Text>}
        </Dialog>
      )}
    </Flow>
  )
}
