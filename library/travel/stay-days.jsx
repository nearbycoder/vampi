export const page = { title: 'Stay days', icon: 'calendar', about: 'The 90 days in any 180 rule, counted', style: {
  dark: false, colors: { bg: '#eef0fb', surface: '#ffffff', raised: '#dfe3f7', line: '#c0c7e8', text: '#1a1f4b', muted: '#5b6294', accent: '#3346d3', onAccent: '#ffffff', good: '#1d7a57', warn: '#9a6206', bad: '#c02a4a' },
  fonts: { body: 'sans', title: 'geo' }, radius: { control: 6, card: 6 } } }
export const samples = { './stays': [{ place: 'Lisbon and the coast', from: today(-168), to: today(-147) }, { place: 'Friends in Marseille', from: today(-96), to: today(-83) }, { place: 'Work in Ghent', from: today(-47), to: today(-20) }, { place: 'Walking, Dolomites', from: today(38), to: today(59) }] }
const DAY = 864e5, num = d => Math.round(Date.parse(d) / DAY), day = n => new Date(n * DAY).toISOString().slice(0, 10)
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), nice = d => `${Number(d.slice(8))} ${MONTHS[Number(d.slice(5, 7)) - 1]}`
const good = d => /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d))

export default function Stays() {
  const stays = useRecords('./stays', { sort: 'from' }), small = screen.narrow, T = num(today())
  const [at, setAt] = useState(0)
  const [draft, setDraft] = useState(null)
  const spans = stays.map(s => ({ ...s, a: num(s.from), b: num(s.to) }))
  const inside = n => spans.some(s => n >= s.a && n <= s.b)
  const used = n => { let k = 0; for (let i = n - 179; i <= n; i++) if (inside(i)) k++; return k }
  // The longest stay that could start that day: walk on until a day would be the 91st.
  const stretch = n => { const has = new Set(); for (let i = n - 179; i < n; i++) if (inside(i)) has.add(i); let k = 0; while (k < 90) { has.add(n + k); has.delete(n + k - 180); if (has.size > 90) break; k++ } return k }
  const pick = T + at, left = 90 - used(pick), most = stretch(pick), curve = useMemo(() => Array.from({ length: 46 }, (_, i) => 90 - used(T + i * 5)), [JSON.stringify(stays), T])
  const over = curve.findIndex(v => v < 0), W = small ? screen.width - 40 : Math.min(1080, screen.width - 96), cols = 30, cell = small ? (W - 29 * 2) / 30 : Math.min(17, (W * .5 - 87) / 30), step = cell + (small ? 2 : 3)
  const save = () => { if (!draft.place.trim() || !good(draft.from) || !good(draft.to) || draft.to < draft.from) { app.notify('Write both days as 2027-03-01, the last one not before the first'); return }
    const { id, place, from, to } = draft; stays.put(id ?? `s${now()}`, { place, from, to }); setDraft(null) }
  const H = small ? 140 : 180, y = v => 20 + (H - 44) * (1 - Math.max(0, v) / 90)
  const slide = e => setAt(Math.round(Math.max(0, Math.min(1, e.x / e.w)) * 225))
  return (
    <Col w="fill" align="center" pad={small ? [20, 24] : [48, 40]}>
      <Col w={W} gap={small ? 26 : 34}>
        <Row w="fill" wrap={small} align="start" gap={small ? 24 : 40}>
          <Col grow gap={4} minW={small ? W : 0}>
            <Text color="muted" size={16}>{at ? `On ${nice(day(pick))} you will have` : 'Today you have'}</Text>
            <Row align="end" gap={12}><Text font="title" size={small ? 104 : 150} weight={600} leading={0.86} track={-6} color={left < 0 ? 'bad' : left < 15 ? 'warn' : 'text'}>{left}</Text>
              <Text size={20} weight={500} leading={1.3}>{left < 0 ? 'days, over the limit' : 'days left\nof your 90'}</Text></Row>
            <Text size={16} color="muted" maxW={420}>{most > 0 ? `Arriving then, you could stay ${most} days in one go, to ${nice(day(pick + most - 1))}.` : 'You could not enter on that day.'}</Text>
          </Col>
          <Col w={small ? W : cols * step} gap={10}>
            <Draw w={cols * step} h={6 * (step + 4)} label="The last 180 days">
              {Array.from({ length: 180 }, (_, i) => { const n = pick - 179 + i, on = inside(n); return <Rect key={i} x={(i % cols) * step} y={Math.floor(i / cols) * (step + 4)} w={cell} h={cell} r={2} fill={on ? (n > T ? 'accent/55' : 'accent') : 'raised'} /> })}
            </Draw>
            <Row w="fill"><Text color="muted" size="sm" grow>{nice(day(pick - 179))}</Text><Text size="sm" weight={600} color="accent">{used(pick)} days used</Text><Text grow align="end" color="muted" size="sm">{nice(day(pick))}</Text></Row>
          </Col>
        </Row>
        <Col gap={8}>
          <Row w="fill"><Text weight={600} grow>Drag to a day ahead</Text>{over > 0 && <Text color="bad" weight={500}>Over from about {nice(day(T + over * 5))}</Text>}{at > 0 && <Text color="accent" weight={600} onPress={() => setAt(0)}>  Back to today</Text>}</Row>
          <Draw w={W} h={H} onDrag={slide} onPress={slide} label="Days left over the next months" cursor="ew-resize">
            {[0, 45, 90].map(v => <Fragment key={v}><Line x1={0} x2={W} y1={y(v)} y2={y(v)} stroke="line" strokeW={1} /><Label x={0} y={y(v) - 5} size={11} color="muted">{v}</Label></Fragment>)}
            {spans.filter(s => s.b >= T && s.a < T + 225).map(s => <Rect key={s.id} x={Math.max(0, s.a - T) * W / 225} y={y(90)} w={(Math.min(T + 225, s.b + 1) - Math.max(T, s.a)) * W / 225} h={y(0) - y(90)} fill="accent/12" />)}
            <Poly points={curve.map((v, i) => [i * W / 45, y(v)])} stroke="accent" strokeW={3} />
            {Array.from({ length: 8 }, (_, i) => { const d = new Date(T * DAY), n = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1 + i, 1) / DAY, x = (n - T) * W / 225; return x < W - 24 && <Label key={i} x={x} y={H - 3} size={12} color="muted">{MONTHS[(d.getUTCMonth() + 1 + i) % 12]}</Label> })}
            <Line x1={at * W / 225} x2={at * W / 225} y1={4} y2={y(0)} stroke="text" strokeW={2} /><Circle cx={Math.max(8, at * W / 225)} cy={y(left)} r={8} fill="text" stroke="bg" strokeW={3} />
          </Draw>
        </Col>
        <Col gap={0}>
          {stays.toReversed().map(s => <Row key={s.id} w="fill" minH={48} gap={14} border="line" borders="t" onPress={() => setDraft(s)} label={`Change ${s.place}`} hover={{ bg: 'raised' }}>
            <Text grow weight={600} lines={1} size={15}>{s.place}</Text>{num(s.from) > T && !small && <Badge tone="accent">Planned</Badge>}<Text color="muted">{nice(s.from)} – {nice(s.to)}</Text><Text w={34} align="end" weight={600}>{num(s.to) - num(s.from) + 1}</Text></Row>)}
          {!stays.length && <Text color="muted">No stays yet. The day you arrive and the day you leave both count.</Text>}
          <Row pad={[0, 14]}><Button kind="primary" size="lg" icon="plus" onPress={() => setDraft({ place: '', from: day(pick), to: day(pick + 6) })}>Add a stay</Button></Row>
        </Col>
      </Col>
      {draft && <Dialog title={draft.id ? 'Change stay' : 'New stay'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { stays.remove(draft.id); setDraft(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Field label="Where" value={draft.place} onChange={v => setDraft({ ...draft, place: v })} focus /><Row w="fill" gap={12}><Field grow label="First day" value={draft.from} onChange={v => setDraft({ ...draft, from: v })} /><Field grow label="Last day" value={draft.to} onChange={v => setDraft({ ...draft, to: v })} /></Row></Dialog>}
    </Col>
  )
}
