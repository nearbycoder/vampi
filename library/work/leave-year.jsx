export const page = { title: 'Leave Year', icon: 'umbrella', about: 'Everybody\'s holidays on one sheet of the year', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f1f3f5', line: '#e3e6ea', text: '#15181d', muted: '#69717d', accent: '#0050d8', onAccent: '#ffffff', bad: '#9c1c1c' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 6, card: 10 } } }
const Y = +today().slice(0, 4) + (today().slice(5) > '10-31' ? 1 : 0), on = (m, d) => `${Y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
export const samples = {
  './people': [{ id: 'p1', name: 'Greta', ink: '#0050d8', days: 28 }, { id: 'p2', name: 'Anton', ink: '#f25c1f', days: 25 }, { id: 'p3', name: 'Wanjiru', ink: '#0a9a6a', days: 25 }, { id: 'p4', name: 'Paolo', ink: '#f4b400', days: 30 }],
  './leaves': [['p1', on(2, 16), on(2, 20)], ['p1', on(7, 13), on(7, 31)], ['p2', on(4, 7), on(4, 17)], ['p2', on(7, 27), on(8, 7)], ['p3', on(1, 2), on(1, 9)], ['p3', on(10, 5), on(10, 16)], ['p4', on(5, 25), on(5, 29)], ['p4', on(8, 3), on(8, 21)]].map(([who, from, to]) => ({ who, from, to })),
}
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), INKS = ['#c2185b', '#00838f', '#6d4c41', '#546e7a'], wd = d => new Date(Date.parse(d)).getUTCDay(), nice = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`
const work = (a, b) => { let n = 0; for (let t = Date.parse(a); t <= Date.parse(b); t += 864e5) { const w = new Date(t).getUTCDay(); if (w && w < 6) n++ } return n }

export default function LeaveYear() {
  const people = useRecords('./people'), leaves = useRecords('./leaves'), small = screen.narrow
  const [me, setMe] = useSaved('me', 'p1'), [from, setFrom] = useState(null), [sel, setSel] = useState(null), [name, setName] = useState(''), [adding, setAdding] = useState(false)
  const p = people.get(me) ?? people[0], one = leaves.get(sel), W = Math.min(screen.width, 1300) - (small ? 24 : 96)
  // A month is a row on a wide screen and a column on a phone.
  const left = small ? 22 : 46, top = small ? 20 : 26, cw = small ? (W - left) / 12 : (W - left) / 31, ch = small ? 21 : Math.max(36, (screen.height - 270) / 12), H = top + (small ? 31 : 12) * ch
  const box = (m, d) => small ? { x: left + (m - 1) * cw, y: top + (d - 1) * ch } : { x: left + (d - 1) * cw, y: top + (m - 1) * ch }, long = m => new Date(Date.UTC(Y, m, 0)).getUTCDate()
  const off = d => leaves.filter(l => l.from <= d && d <= l.to), used = q => leaves.filter(l => l.who === q.id).reduce((n, l) => n + work(l.from, l.to), 0)
  const press = e => {
    const a = Math.floor((e.x - left) / cw) + 1, b = Math.floor((e.y - top) / ch) + 1, m = small ? a : b, d = small ? b : a
    if (m < 1 || m > 12 || d < 1 || d > long(m) || !p) return
    const day = on(m, d), hit = off(day).find(l => l.who === p.id)
    if (from) { const [f, t] = [from, day].sort(); if (!leaves.some(l => l.who === p.id && l.from <= t && l.to >= f)) leaves.add({ who: p.id, from: f, to: t }); setFrom(null) }
    else if (hit) setSel(hit.id === sel ? null : hit.id); else { setFrom(day); setSel(null) }
  }
  let worst = { n: 0 }; for (let m = 1; m <= 12; m++) for (let d = 1; d <= long(m); d++) { const n = off(on(m, d)).length; if (n > worst.n) worst = { n, d: on(m, d) } }
  const add = () => { if (name.trim() && !people.some(q => q.name === name.trim())) setMe(people.add({ name: name.trim(), days: 25, ink: INKS[people.length % 4] })); setName(''); setAdding(false) }
  return (
    <Col w="fill" minH={screen.height} align="center" pad={small ? [12, 16] : [48, 32]} gap={small ? 12 : 18}>
      <Row w={W} gap={small ? 8 : 24} align="end" wrap={small}>
        {!small && <Text size={64} weight={700} leading={0.9} track={-2}>{Y}</Text>}
        <Row grow gap={small ? 6 : 10} wrap minW={small ? W : 300}>{people.map(q => <Row key={q.id} h={small ? 40 : 38} pad={[14, 0]} gap={9} radius={20} bg={q.id === p?.id ? q.ink : 'raised'} onPress={() => { setMe(q.id); setFrom(null); setSel(null) }} label={q.name}><Text size={15} weight={600} color={q.id === p?.id ? (q.ink === '#f4b400' ? '#15181d' : '#fff') : 'text'}>{q.name}</Text><Text size={15} color={q.id === p?.id ? (q.ink === '#f4b400' ? '#15181d' : '#fff') : 'muted'}>{q.days - used(q)}</Text></Row>)}<Button kind="quiet" icon="plus" label="Add a person" onPress={() => setAdding(true)} /></Row>
      </Row>
      <Draw w={W} h={H} onPress={press} label={`The year ${Y}`} cursor="pointer">
        {MON.map((m, i) => small ? <Label key={m} x={left + (i + 0.5) * cw} y={13} anchor="center" size={11} weight={600} color="muted">{m}</Label> : <Label key={m} x={0} y={top + (i + 0.5) * ch} base="middle" size={15} weight={600} color="text">{m}</Label>)}
        {Array.from({ length: 31 }, (_, i) => small ? (i % 5 === 4 || !i) && <Label key={i} x={left - 6} y={top + (i + 0.5) * ch} anchor="end" base="middle" size={11} color="muted">{i + 1}</Label> : <Label key={i} x={left + (i + 0.5) * cw} y={15} anchor="center" size={12} color="muted">{i + 1}</Label>)}
        {MON.flatMap((_, i) => Array.from({ length: long(i + 1) }, (_, k) => {
          const day = on(i + 1, k + 1), b = box(i + 1, k + 1), w = wd(day), list = off(day), start = from === day, n = list.length
          return (
            <Fragment key={day}>
              <Rect x={b.x + 1} y={b.y + 1} w={cw - 2} h={ch - 2} r={2} fill={start ? 'text' : w && w < 6 ? 'raised' : 'bg'} stroke={day === today() ? 'text' : w && w < 6 ? undefined : 'line'} strokeW={day === today() ? 2 : 1} />
              {list.map((l, j) => <Rect key={l.id} x={b.x + (small ? 1 + j * (cw - 2) / n : 0)} y={b.y + (small ? 0 : 1 + j * (ch - 2) / n)} w={small ? (cw - 2) / n : cw} h={small ? ch : (ch - 2) / n} fill={people.get(l.who)?.ink ?? 'muted'} opacity={(!w || w > 5 ? 0.45 : 1) * (sel && sel !== l.id ? 0.35 : 1)} />)}
            </Fragment>
          )
        }))}
      </Draw>
      <Row w={W} minH={44} gap={12} wrap={small}>
        {one ? <><Text size={17} weight={600} grow>{nice(one.from)} to {nice(one.to)}, {work(one.from, one.to)} working days</Text><Button kind="danger" onPress={() => { leaves.remove(one.id); setSel(null) }}>Take it back</Button></>
          : from ? <><Text size={17} weight={600} grow>From {nice(from)}. Now press the last day.</Text><Button onPress={() => setFrom(null)}>Cancel</Button></>
            : p ? <><Text size={16} color="muted" grow>{p.name} has {p.days - used(p)} of {p.days} days left. Press a first day, then a last.{worst.n > 1 && !small ? ` At most ${worst.n} are away at once, first on ${nice(worst.d)}.` : ''}</Text>{!small && <Stepper value={p.days} min={0} max={60} onChange={days => people.put(p.id, { days })} />}</> : <Text color="muted">Add someone to begin.</Text>}
      </Row>
      {adding && <Dialog title="Who joins the sheet?" onClose={() => setAdding(false)} actions={<Button kind="primary" onPress={add}>Add</Button>}><Input focus placeholder="Name" value={name} onChange={setName} onEnter={add} /></Dialog>}
    </Col>
  )
}
