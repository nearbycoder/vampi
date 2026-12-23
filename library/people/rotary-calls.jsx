export const page = { title: 'Rotary calls', icon: 'phone-call', about: 'Ten people on the dial, and whose turn it is to ring', style: {
  dark: true, colors: { bg: '#a3241d', surface: '#8a1a15', raised: '#b93a30', line: '#d2665a', text: '#fff3e4', muted: '#f3c6b4', accent: '#fff3e4', onAccent: '#8a1a15', bad: '#ffd9cf' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 24, card: 20 }, sizes: { md: 15, sm: 14 } } }
export const samples = { './people': [['Mum', 7, 9, 'them', '555 0101'], ['Grandpa Otto', 10, 12, 'me', '555 0102'], ['Yewande', 30, 41, 'them', '555 0103'], ['Luca', 30, 12, 'me', '555 0104'], ['Aunt Shirin', 60, 75, 'them', '555 0105'], ['Tariq', 45, 20, 'me', '555 0106'], ['Marguerite', 90, 30, 'them', '555 0107'], ['Old Mr Chen', 14, 13, 'me', '555 0108']].map(([name, every, ago, by, phone], i) => ({ name, every, last: today(-ago), by, phone, hole: i })) }
const since = d => Math.max(0, Math.round((Date.parse(today()) - Date.parse(d)) / 864e5)), EVERY = [[7, 'Weekly'], [14, 'Fortnightly'], [30, 'Monthly'], [60, 'Two months'], [90, 'Quarterly']]
const near = n => EVERY.reduce((a, b) => (Math.abs(b[0] - n) < Math.abs(a[0] - n) ? b : a))[0]

export default function Rotary() {
  const people = useRecords('./people'), small = screen.narrow
  const [on, setOn] = useState(null)
  const [turn, setTurn] = useState(0)
  const [draft, setDraft] = useState(null)
  useInterval(() => setTurn(t => Math.max(0, t - 14)), turn > 0 ? 24 : null)
  const D = small ? screen.width - 24 : Math.min(660, screen.height - 70), C = D / 2, r = D * .083, ringR = D * .355
  const inHole = i => people.find(p => p.hole === i), late = p => since(p.last) - p.every
  const order = [...people].sort((a, b) => late(b) / b.every - late(a) / a.every), p = people.get(on) ?? order[0]
  // Holes run as on a real dial: 1 at the upper right, then against the clock to 0.
  const place = i => { const a = (-52 - i * 28.5 + turn) * Math.PI / 180; return [C + Math.cos(a) * ringR, C + Math.sin(a) * ringR] }
  const talk = by => { people.put(p.id, { last: today(), by }); setTurn(90 + p.hole * 28) }
  const save = () => { if (!draft.name.trim()) { app.notify('Who is it?'); return } const { id, ...f } = draft; setOn(id ? (people.put(id, f), id) : people.add(f)); setDraft(null) }
  const whose = q => (q.by === 'me' ? 'Their turn' : 'Your turn'), n = p ? since(p.last) : 0, due = order.filter(q => late(q) >= 0)
  return (
    <Row w="fill" minH={screen.height} wrap={small} justify="center" align={small ? 'start' : 'center'} gap={small ? 22 : 64} pad={small ? [12, 14] : 34}>
      <Stack w={D} h={D}>
        <Draw x={0} y={0} w={D} h={D} label="Dial">
          <Circle cx={C} cy={C} r={C - 2} fill="#1b1716" /><Circle cx={C} cy={C} r={C - 12} stroke="#ffffff" strokeW={1} opacity={0.14} />
          {Array.from({ length: 10 }, (_, i) => { const [x, y] = place(i), q = inHole(i), l = q ? late(q) : 0; return <Fragment key={i}><Circle cx={x} cy={y} r={r + 3} fill="#000000" /><Circle cx={x} cy={y} r={r} fill={!q ? '#3a3230' : l >= 0 ? '#ffcf4a' : '#f6ead6'} />{q && l < 0 && <Arc cx={x} cy={y} r={r - 4} from={-90} to={-90 + Math.max(4, 359 * since(q.last) / q.every)} stroke="#a3241d" strokeW={4} cap="butt" />}{q === p && <Circle cx={x} cy={y} r={r + 7} stroke="#fff3e4" strokeW={3} />}</Fragment> })}
          <Path d={`M${C + ringR * .93} ${C + ringR * .52}Q${C + ringR * 1.12} ${C + ringR * .5} ${C + C * .93} ${C + ringR * .82}L${C + C * .86} ${C + ringR * .95}Q${C + ringR} ${C + ringR * .72} ${C + ringR * .9} ${C + ringR * .66}Z`} fill="#c9c3bb" />
          <Circle cx={C} cy={C} r={D * .235} fill="#f6ead6" /><Circle cx={C} cy={C} r={D * .22} stroke="#a3241d" strokeW={1.5} />
        </Draw>
        {Array.from({ length: 10 }, (_, i) => { const [x, y] = place(i), q = inHole(i), s = r * 2; return (
          <Col key={i} x={x - r} y={y - r} w={s} h={s} radius={r} align="center" justify="center" gap={0} onPress={() => (q ? setOn(q.id) : setDraft({ name: '', every: 30, last: today(), by: 'me', phone: '', hole: i }))} label={q ? `${q.name}, ${since(q.last)} days ago` : `Empty hole ${i + 1}`}>
            {q ? <><Text size={small ? 11 : q.name.split(' ').at(-1).length > 7 ? 13 : 16} weight={700} color="#1b1716" lines={1} leading={1.2} maxW={s - 6}>{q.name.split(' ').at(-1)}</Text><Text size={small ? 13 : 20} weight={600} color="#1b1716" leading={1.1}>{since(q.last)}</Text></> : <Icon name="plus" size={18} color="#b7aaa4" />}</Col>) })}
        <Col x={C - D * .2} y={C - D * .2} w={D * .4} h={D * .4} align="center" justify="center" gap={2}>{p ? <><Text color="#6b1712" weight={600} size={small ? 13 : 16}>{whose(p)}</Text><Text color="#1b1716" size={small ? 22 : 32} weight={700} align="center" leading={1.05}>{p.name}</Text><Text color="#6b1712" size={small ? 13 : 16}>{p.phone}</Text></> : <Text color="#1b1716" align="center">Press a hole to put someone in it</Text>}</Col>
      </Stack>
      <Col w={small ? 'fill' : 380} gap={small ? 18 : 26}>
        {p && <Col gap={6} w="fill"><Text size={small ? 32 : 44} weight={600} leading={1.05}>{n === 0 ? 'You spoke today' : late(p) > 0 ? `${late(p)} days late` : late(p) === 0 ? 'Due today' : `Good for ${-late(p)} more days`}</Text>
          <Text color="muted" size={16}>{p.by === 'me' ? `You rang last${n ? `, ${n} days ago` : ''}, so ${p.name.split(' ').at(-1)} owes you one.` : `${p.name} rang last${n ? `, ${n} days ago` : ''}. This one is yours.`}</Text></Col>}
        {p && <Row gap={8} wrap><Button kind="primary" size="lg" icon="phone-call" onPress={() => talk('me')}>I rang</Button><Button kind="outline" size="lg" onPress={() => talk('them')}>They rang</Button><Button kind="quiet" size="lg" icon="edit" label={`Change ${p.name}`} onPress={() => setDraft(p)} /></Row>}
        <Col w="fill" gap={0}><Text weight={600}>{due.length ? `${due.length} to ring` : 'Nobody is waiting'}</Text>
          {order.slice(0, 6).map(q => <Row key={q.id} w="fill" minH={44} gap={10} border="line" borders="b" onPress={() => setOn(q.id)} label={q.name} hover={{ bg: 'surface' }}><Text grow weight={q === p ? 700 : 400} lines={1}>{q.name}</Text><Text color="muted">{whose(q)}</Text><Text w={64} align="end" weight={600} color={late(q) >= 0 ? '#ffcf4a' : 'muted'}>{late(q) > 0 ? `+${late(q)}` : late(q) === 0 ? 'today' : `in ${-late(q)}`}</Text></Row>)}</Col>
      </Col>
      {draft && <Dialog title={draft.id ? 'Change' : 'Put someone on the dial'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { people.remove(draft.id); setDraft(null) }}>Take off</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Row w="fill" gap={12}><Field grow label="Name" value={draft.name} onChange={name => setDraft({ ...draft, name })} focus /><Field w={130} label="Number" value={draft.phone} onChange={phone => setDraft({ ...draft, phone })} /></Row>
        <Field label="Speak at least"><Row wrap gap={6}>{EVERY.map(([d, t]) => <Button key={d} kind={near(draft.every) === d ? 'primary' : 'outline'} onPress={() => setDraft({ ...draft, every: d })}>{t}</Button>)}</Row></Field></Dialog>}
    </Row>)
}
