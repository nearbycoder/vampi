export const page = { title: 'Dog walks', icon: 'paw', about: 'One lead through the week: who walks, and when', style: {
  dark: false, colors: { bg: '#e9e4f0', surface: '#ffffff', raised: '#dad2e6', line: '#c3b8d4', text: '#2c2140', muted: '#665a7d', accent: '#d8352a', onAccent: '#ffffff', bad: '#a8231a' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 99, card: 20 }, sizes: { sm: 14, md: 16, lg: 20 } } }
const TIMES = ['Morning', 'Midday', 'Evening'], DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], day = d => DAY[new Date(d + 'T12:00:00Z').getUTCDay()], TINT = ['#2c2140', '#1f7a6c', '#c26a12', '#3d63c9', '#a13a7c']
const START = ['Jonas', 'Leila', 'Mum'], PLAN = [[2, 1, 0], [2, 1, 0], [0, 1, 1], [2, 0, 1], [2, 1, 0], [0, 2, 1], [1, 0, 2]]
export const samples = { './walks': PLAN.flatMap((p, i) => p.map((w, s) => ({ id: `${today(i - 3)}-${s}`, who: START[w], mins: i < 3 || (i === 3 && s === 0) ? [35, 20, 45, 30, 25, 50][(i * 3 + s) % 6] : 0 }))) }

export default function DogWalks() {
  const walks = useRecords('./walks')
  const [people, setPeople] = useSaved('people', START)
  const [dog, setDog] = useSaved('dog', 'Pepper')
  const [on, setOn] = useState(`${today()}-1`)
  const [mins, setMins] = useState(30)
  const [name, setName] = useState('')
  const days = Array.from({ length: 7 }, (_, i) => today(i - 3)), tint = w => TINT[Math.max(0, people.indexOf(w)) % 5], first = s => s.slice(0, 1).toUpperCase()
  const W = screen.narrow ? screen.width - 28 : screen.width - 96, H = screen.narrow ? 470 : Math.min(470, screen.height - 330), padX = screen.narrow ? 40 : 90, padY = screen.narrow ? 34 : 60
  // On a wide page the lead runs down one day and up the next. On a phone it goes left to right, day under day.
  const spot = (i, s) => screen.narrow ? [padX + 24 + s * (W - padX * 2 - 24) / 2, padY + i * (H - padY * 2) / 6] : [padX + i * (W - padX * 2) / 6, padY + s * (H - padY * 2) / 2]
  const order = days.flatMap((d, i) => (i % 2 ? [2, 1, 0] : [0, 1, 2]).map(s => ({ id: `${d}-${s}`, d, s, i, p: spot(i, s) })))
  let lead = `M${order[0].p[0] - (screen.narrow ? 20 : 50)} ${order[0].p[1] - (screen.narrow ? 0 : 40)}L${order[0].p.join(' ')}`
  order.slice(1).forEach((o, k) => { const a = order[k].p, b = o.p;
    if (order[k].i === o.i) lead += `L${b.join(' ')}`; else if (screen.narrow) { const out = o.i % 2 ? 34 : -34; lead += `C${a[0] + out} ${a[1]} ${b[0] + out} ${b[1]} ${b.join(' ')}` } else { const out = o.i % 2 ? 62 : -62; lead += `C${a[0]} ${a[1] + out} ${b[0]} ${b[1] + out} ${b.join(' ')}` } })
  const one = walks.get(on), sd = on.slice(0, 10), ss = +on.slice(11), past = sd <= today(), empty = order.find(o => !walks.get(o.id)?.who && o.d >= today())
  const R = screen.narrow ? 19 : 27, tally = people.map(p => ({ p, n: walks.filter(w => w.who === p && w.id >= days[0]).length, m: walks.filter(w => w.who === p && w.id >= days[0]).reduce((a, w) => a + w.mins, 0) }))
  const give = who => walks.put(on, { who, mins: one?.mins ?? 0 }), swap = () => { const n = people[(people.indexOf(one?.who) + 1) % people.length]; give(n) }
  const add = () => { const n = name.trim(); if (n && !people.includes(n)) { setPeople([...people, n]); give(n) } setName('') }
  const Flow = screen.narrow ? Col : Row
  return (
    <Col w="fill" minH={screen.height} justify="between" gap={16} pad={screen.narrow ? [14, 18] : [48, 32]}>
      <Row w="fill" gap={14} align="end"><Text grow size={screen.narrow ? 30 : 46} weight={600} leading={1.05} track={-1}>{empty ? `Nobody takes ${dog} on ${day(empty.d)} ${TIMES[empty.s].toLowerCase()}` : `Every walk with ${dog} has somebody`}</Text>{!screen.narrow && <Entry w={120} align="end" size={18} value={dog} onChange={setDog} label="Name of the dog" />}</Row>
      <Draw w={W} h={H} label="The week of walks" cursor="pointer" onPress={e => { const o = order.map(o => ({ ...o, q: Math.hypot(o.p[0] - e.x, o.p[1] - e.y) })).sort((a, b) => a.q - b.q)[0];
        if (o.q < 50) { setOn(o.id); setMins(walks.get(o.id)?.mins || 30) } }}>
        {!screen.narrow && TIMES.map((l, s) => <Label key={l} x={0} y={spot(0, s)[1]} base="middle" size={14} color="muted">{l}</Label>)}
        {days.map((d, i) => { const [x, y] = spot(i, 0), t = d === today();
          return screen.narrow ? <Label key={d} x={0} y={y} base="middle" size={15} weight={t ? 700 : 400} color={t ? 'text' : 'muted'}>{day(d)}</Label> : <Label key={d} x={x} y={H - 2} anchor="center" size={17} weight={t ? 700 : 400} color={t ? 'text' : 'muted'}>{t ? 'Today' : day(d)}</Label> })}
        <Path d={lead} stroke="#d8352a" strokeW={screen.narrow ? 7 : 11} />
        <Path d={lead} stroke="#f58a80" strokeW={1.5} dash={[5, 6]} />
        {order.map(o => { const w = walks.get(o.id), [x, y] = o.p, c = w?.who ? tint(w.who) : '#ffffff'
          return (
            <Fragment key={o.id}>
              {o.id === on && <Circle cx={x} cy={y} r={R + 8} fill="#2c214022" stroke="#2c2140" strokeW={2} />}
              <Circle cx={x} cy={y} r={R} fill={w?.mins || !w?.who ? c : '#ffffff'} stroke={w?.who ? c : '#d8352a'} strokeW={w?.who ? 4 : 2} dash={w?.who ? undefined : [4, 4]} />
              <Label x={x} y={y + 1} anchor="center" base="middle" size={screen.narrow ? 16 : 21} weight={700} color={w?.mins ? '#ffffff' : w?.who ? c : '#d8352a'}>{w?.who ? first(w.who) : '?'}</Label>
              {!screen.narrow && !!w?.mins && <Label x={x + R + 9} y={y} base="middle" size={14} color="muted">{`${w.mins} min`}</Label>}
            </Fragment>
          )
        })}
      </Draw>
      <Flow w="fill" gap={screen.narrow ? 14 : 40} align="stretch">
        <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} gap={14} pad={20} radius={20} bg="surface">
          <Row w="fill" gap={10}><Text grow size="lg" weight={600}>{sd === today() ? 'Today' : day(sd)}, {TIMES[ss].toLowerCase()}</Text>{!!one?.mins && <Text color="muted">Walked, {one.mins} minutes</Text>}</Row>
          <Row wrap gap={8}>{people.map(p => <Button key={p} kind={one?.who === p ? 'primary' : 'outline'} onPress={() => give(p)}>{p}</Button>)}{!!one?.who && <Button kind="quiet" onPress={() => walks.remove(on)}>Nobody</Button>}<Input w={150} placeholder="Someone else" value={name} onChange={setName} onEnter={add} /></Row>
          {!!one?.who && past && <Row w="fill" gap={10} wrap><Stepper value={mins} min={5} max={240} step={5} onChange={setMins} /><Text>minutes</Text>
            <Space /><Button kind="primary" onPress={() => walks.put(on, { mins })}>{one.mins ? 'Correct it' : `${one.who} walked`}</Button></Row>}
          {!!one?.who && !past && <Text color="muted" onPress={swap}>Can {one.who} not make it? Tap to pass it on.</Text>}
        </Col>
        <Col w={screen.narrow ? 'fill' : 330} gap={10} justify="center">
          {tally.map(({ p, n, m }) => <Row key={p} w="fill" gap={12}><Col w={14} h={14} radius={7} bg={tint(p)} /><Text grow weight={600}>{p}</Text>
            <Text color="muted">{n} walks, {m} min</Text>{people.length > 1 && !n && <Icon name="trash" size={17} color="muted" label={`Remove ${p}`} onPress={() => setPeople(people.filter(o => o !== p))} />}</Row>)}
        </Col>
      </Flow>
    </Col>
  )
}
