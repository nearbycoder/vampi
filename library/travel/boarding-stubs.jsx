export const page = { title: 'Boarding stubs', icon: 'credit-card', about: 'A stack of passes; tear off the used ones', style: {
  dark: false, colors: { bg: '#dfe3e6', surface: '#ffffff', raised: '#eef0f2', line: '#c3cace', text: '#15202b', muted: '#586672', accent: '#15202b', onAccent: '#ffffff', good: '#2c7a55', warn: '#a86a12', bad: '#b3372c' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 10, card: 18 } } }
export const samples = { './passes': [
  { from: 'AVL', to: 'SMO', fromCity: 'Avel', toCity: 'Santa Mora', line: 'Northline', code: 'NL 610', day: today(3), time: '11:40', gate: 'C03', seat: '14A', group: '2', ink: 0 },
  { from: 'SMO', to: 'KES', fromCity: 'Santa Mora', toCity: 'Kestrel Bay', line: 'Coast Ferries', code: 'CF 7', day: today(6), time: '09:15', gate: '2', seat: 'Deck', group: 'B', ink: 1 },
  { from: 'KES', to: 'HVS', fromCity: 'Kestrel Bay', toCity: 'Halvorsund', line: 'Meridian Rail', code: 'MR 88', day: today(11), time: '22:05', gate: '7', seat: '61', group: 'Berth', ink: 2 },
  { from: 'HVS', to: 'AVL', fromCity: 'Halvorsund', toCity: 'Avel', line: 'Northline', code: 'NL 118', day: today(14), time: '16:20', gate: '', seat: '3F', group: '1', ink: 0 },
  { from: 'AVL', to: 'LQT', fromCity: 'Avel', toCity: 'Lindqvist', line: 'Skylark', code: 'SK 41', day: today(-20), time: '07:05', gate: 'A9', seat: '22C', group: '4', ink: 3, used: true },
] }
const INKS = [['#0f4c5c', '#e8f1f2'], ['#d9482b', '#fff3ec'], ['#2d2a55', '#eeecfb'], ['#e2a72e', '#2a1f05']]
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const nice = d => `${Number(d.slice(8))} ${MONTHS[Number(d.slice(5, 7)) - 1]}`
const bars = (text, w, h) => { let x = 0, seed = [...text].reduce((a, c) => (a * 33 + c.charCodeAt(0)) % 99991, 7), d = ''
  while (x < w - 6) { seed = (seed * 137 + 59) % 99991; const b = 1 + seed % 4; d += `M${x} 0h${b}v${h}h${-b}Z`; x += b + 1.5 + seed % 3 } return d }

function Fact({ name, children, ink, big }) {
  return <Col w="hug" gap={1}><Text size={12} color={ink} opacity={0.75}>{name}</Text><Text size={big ? 26 : 17} weight={600} color={ink} leading={1.15}>{children || '–'}</Text></Col>
}

function Pass({ p, w, onTear }) {
  const [bg, ink] = INKS[p.ink % 4], small = screen.narrow, torn = p.used
  return (
    <Col w={w} gap={torn ? 22 : 0} motion="spring" enter="rise">
      <Col w={w} bg={bg} radius={[20, 20, 6, 6]} pad={small ? 20 : 30} gap={small ? 20 : 28} opacity={torn ? 0.55 : 1}>
        <Row w="fill"><Text grow weight={600} color={ink}>{p.line}</Text><Text color={ink} weight={500}>{p.code}</Text></Row>
        <Row w="fill" gap={12}>
          <Col gap={0}><Text size={small ? 54 : 84} weight={600} leading={0.95} color={ink} track={-2}>{p.from}</Text><Text color={ink}>{p.fromCity}</Text></Col>
          <Draw grow h={30}>{({ w: n }) => <><Line x1={4} y1={15} x2={n - 14} y2={15} stroke={ink} strokeW={2} dash={[1, 7]} /><Path d={`M${n - 13} 8l8 7l-8 7`} stroke={ink} strokeW={2} /></>}</Draw>
          <Col gap={0} align="end"><Text size={small ? 54 : 84} weight={600} leading={0.95} color={ink} track={-2}>{p.to}</Text><Text color={ink}>{p.toCity}</Text></Col>
        </Row>
        <Row w="fill" justify="between" align="start"><Fact name="Date" ink={ink}>{nice(p.day)}</Fact><Fact name="Leaves" ink={ink}>{p.time}</Fact><Fact name="Gate" ink={ink}>{p.gate}</Fact><Fact name="Group" ink={ink}>{p.group}</Fact></Row>
      </Col>
      <Draw w={w} h={2}><Line x1={16} y1={1} x2={w - 16} y2={1} stroke={torn ? 'bg' : ink} strokeW={2} dash={[2, 7]} /></Draw>
      <Row w={w} bg="surface" radius={[6, 6, 20, 20]} pad={small ? 20 : [30, 24]} gap={24} opacity={torn ? 0.75 : 1}>
        <Fact name="Seat" big ink="text">{p.seat}</Fact>
        <Draw grow h={56} label="Barcode">{({ w: n }) => <Path d={bars(p.code + p.day + p.seat, n, 56)} fill="text" />}</Draw>
        <Button kind={torn ? 'outline' : 'primary'} icon={torn ? 'undo' : 'scissors'} label={torn ? 'Put back' : 'Tear off'} onPress={onTear}>{small ? undefined : torn ? 'Put back' : 'Tear off'}</Button>
      </Row>
    </Col>
  )
}

export default function Stubs() {
  const passes = useRecords('./passes', { sort: 'day' })
  const [open, setOpen] = useState(null)
  const [draft, setDraft] = useState(null)
  const small = screen.narrow, order = [...passes.filter(p => !p.used), ...passes.filter(p => p.used).toReversed()]
  const top = passes.get(open) ?? order[0]
  const set = k => v => setDraft({ ...draft, [k]: v })
  const save = () => {
    if (!draft.from || !draft.to || !draft.day) { app.notify('Say where from, where to and the date'); return }
    const { id, ...f } = draft
    f.from = f.from.toUpperCase().slice(0, 3); f.to = f.to.toUpperCase().slice(0, 3)
    setOpen(id ? (passes.put(id, f), id) : passes.add({ ...f, ink: passes.length % 4 })); setDraft(null)
  }
  const left = top && Math.round((Date.parse(top.day) - Date.parse(today())) / 864e5)
  return (
    <Col w="fill" minH={screen.height} align="center" justify={small ? 'start' : 'center'} pad={small ? 16 : 40}>
      <Grid maxW={1080} cols={small || !top ? 1 : ['fill', 320]} gap={small ? 24 : 56} align="center">
        {top && (
          <Col gap={18}>
            <Row w="fill"><Text size={small ? 26 : 34} weight={600} grow leading={1.1}>{top.used ? `Travelled ${nice(top.day)}` : left > 1 ? `${left} days to go` : left === 1 ? 'Tomorrow' : left === 0 ? 'Today' : 'This one has left'}</Text>
              <Button kind="quiet" icon="edit" label="Edit pass" onPress={() => setDraft(top)} /></Row>
            <Pass key={top.id} p={top} w={small ? screen.width - 32 : 660} onTear={() => passes.put(top.id, { used: !top.used })} />
          </Col>
        )}
        <Col gap={0}>
          {order.map((p, i) => (
            <Row key={p.id} w="fill" h={i === order.length - 1 ? 76 : 64} align="start" pad={[18, 15]} gap={12} bg={p.used ? 'line' : INKS[p.ink % 4][0]} radius={i === order.length - 1 ? 14 : [14, 14, 0, 0]} opacity={p === top ? 1 : 0.88}
              onPress={() => setOpen(p.id)} motion="smooth" label={`${p.fromCity} to ${p.toCity}`} hover={{ opacity: 1 }}>
              <Text weight={600} size={17} grow color={p.used ? 'muted' : INKS[p.ink % 4][1]}>{p.from} – {p.to}</Text>
              <Text color={p.used ? 'muted' : INKS[p.ink % 4][1]}>{nice(p.day)}</Text>
              {p === top && <Icon name="eye" size={18} color={p.used ? 'muted' : INKS[p.ink % 4][1]} />}
            </Row>
          ))}
          {!order.length && <Empty icon="plane" title="No passes yet">Copy the details of your first ticket here.</Empty>}
          <Col h={16} /><Button wide size="lg" kind="outline" icon="plus" onPress={() => setDraft({ from: '', to: '', fromCity: '', toCity: '', line: '', code: '', day: today(7), time: '', gate: '', seat: '', group: '' })}>Add a pass</Button>
        </Col>
      </Grid>
      {draft && (
        <Sheet title={draft.id ? 'Edit pass' : 'New pass'} onClose={() => setDraft(null)}>
          {[['from', 'From, three letters', 'fromCity', 'City'], ['to', 'To, three letters', 'toCity', 'City'], ['line', 'Company', 'code', 'Service'], ['day', 'Date', 'time', 'Leaves'], ['gate', 'Gate', 'seat', 'Seat']].map(([a, la, b, lb]) => (
            <Row key={a} w="fill" gap={12} align="end"><Field grow label={la} value={draft[a]} onChange={set(a)} /><Field grow label={lb} value={draft[b]} onChange={set(b)} /></Row>))}
          <Row w="fill" gap={8}><Button kind="primary" size="lg" grow onPress={save}>Save pass</Button>{draft.id && <Button kind="danger" size="lg" icon="trash" label="Delete pass" onPress={() => { passes.remove(draft.id); setDraft(null) }} />}</Row>
        </Sheet>
      )}
    </Col>
  )
}
