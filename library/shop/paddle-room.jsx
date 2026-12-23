export const page = { title: 'Paddle Room', icon: 'hammer', about: 'An auction among friends, going once, going twice', style: {
  dark: false, colors: { bg: '#f5f0e3', surface: '#fffdf6', raised: '#e9e0c9', line: '#cfc2a1', text: '#1f1a12', muted: '#6d6149', accent: '#8a1f2b', onAccent: '#fffdf6' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { sm: 14, md: 16, lg: 20 }, radius: { control: 3, card: 3 }, control: { h: 42, touch: 50, pad: 20 } } }
export const samples = {
  './friends': [{ no: 1, name: 'Agnes', ink: '#8a1f2b' }, { no: 2, name: 'Basil', ink: '#1f4e79' }, { no: 3, name: 'Chidi', ink: '#2f6b3f' }, { no: 4, name: 'Dora', ink: '#b8741a' }, { no: 5, name: 'Emil', ink: '#5b3a7d' }],
  './lots': [{ no: 1, name: 'Brass ship’s lamp', from: 'Basil', start: 20, bids: [[1, 20], [3, 25], [1, 30], [4, 35]], sold: true }, { no: 2, name: 'Box of 14 jazz records', from: 'Dora', start: 15, bids: [[5, 15], [2, 20]] }, { no: 3, name: 'Walnut chessboard', from: 'Agnes', start: 30, bids: [] }, { no: 4, name: 'A week in the cabin', from: 'Chidi', start: 80, bids: [] }, { no: 5, name: 'Bread, every Friday in May', from: 'Emil', start: 10, bids: [] }] }
const CALLS = ['', 'Going once', 'Going twice'], step = n => n < 50 ? 5 : n < 200 ? 10 : 25

function Paddle({ f, up, w, onPress }) {
  return (
    <Col w={w} h={w * 1.62} justify={up ? 'start' : 'end'} motion="spring" onPress={onPress} label={`Bid for ${f.name}`}>
      <Draw w={w} h={w * 1.4} view={[100, 140]}>
        <Rect x={42} y={78} w={16} h={60} r={6} fill="#b98f55" /><Path d="M47 84V134" stroke="#8f6a38" strokeW={1.5} />
        <Circle cx={50} cy={48} r={46} fill={f.ink} /><Circle cx={50} cy={48} r={39} stroke="#fffdf6" strokeW={1.4} opacity={0.7} />
        <Label x={50} y={50} anchor="center" base="middle" size={48} weight={700} color="#fffdf6" font="didone">{f.no}</Label>
      </Draw>
    </Col>
  )
}

export default function PaddleRoom() {
  const lots = useRecords('./lots').by('no'), friends = useRecords('./friends').by('no')
  const [at, setAt] = useSaved('lot', null)
  const [call, setCall] = useState(0)
  const [bill, setBill] = useState(false)
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, lot = lots.get(at) ?? lots.find(l => !l.sold) ?? lots[0], top = lot?.bids.at(-1), who = top && friends.find(f => f.no === top[0]), next = lot ? (top ? top[1] + step(top[1]) : lot.start) : 0
  const bid = f => { if (lot.sold || top?.[0] === f.no) return; lots.put(lot.id, { bids: [...lot.bids, [f.no, next]] }); setCall(0) }
  const knock = () => { if (!top) return; if (call < 2) { setCall(call + 1); return } lots.put(lot.id, { sold: true }); setCall(0) }
  const go = l => { setAt(l.id); setCall(0) }, later = lots.find(l => !l.sold && l.id !== lot?.id), sold = lots.filter(l => l.sold && l.bids.length)
  useKey('*', k => { const f = friends.find(x => String(x.no) === k); if (f && lot) bid(f); if (k === 'enter' && lot && !lot.sold) knock() })
  const owes = friends.map(f => { const pays = sold.filter(l => l.bids.at(-1)[0] === f.no).reduce((a, l) => a + l.bids.at(-1)[1], 0), gets = sold.filter(l => l.from === f.name).reduce((a, l) => a + l.bids.at(-1)[1], 0); return { f, pays, gets, net: gets - pays } })
  const save = () => { if (!form.name.trim()) return; setAt(lots.add({ no: Math.max(0, ...lots.map(l => l.no)) + 1, name: form.name.trim(), from: form.from, start: Math.max(1, Math.round(parseFloat(form.start) || 10)), bids: [] })); setCall(0); setForm(null) }
  if (!lot) return <Col w="fill" minH={screen.height} align="center" justify="center" gap={16}><Text font="title" size={34}>No lots yet</Text><Button kind="primary" onPress={() => lots.add({ no: 1, name: 'First lot', from: friends[0]?.name ?? '', start: 10, bids: [] })}>Bring the first</Button></Col>
  const stage = (
    <Col w="fill" align="center" gap={narrow ? 6 : 10}>
      <Text color="muted" size={18} italic>Lot {lot.no}, given by {lot.from}</Text>
      <Text font="title" size={narrow ? 34 : 48} leading={1.1} align="center">{lot.name}</Text>
      <Text font="title" size={narrow ? 116 : 160} leading={1} color={who ? who.ink : 'line'}>€{top ? top[1] : lot.start}</Text>
      <Text size={narrow ? 22 : 28} weight={600} color={lot.sold ? 'accent' : 'text'}>{lot.sold ? (who ? `Sold to ${who.name}` : 'Not sold') : call ? `${CALLS[call]}, to ${who.name}` : who ? `${who.name} leads` : 'Who opens?'}</Text>
      <Row w="fill" justify="center" gap={5} h={30}>{lot.bids.slice(narrow ? -8 : -16).map(([n, v], i) => <Row key={i} w="hug" h={24} pad={[8, 0]} radius={12} bg={friends.find(f => f.no === n)?.ink ?? 'muted'} enter="pop"><Text size={13} weight={600} color="#fffdf6">{v}</Text></Row>)}</Row>
    </Col>
  )
  const pw = narrow ? Math.min(66, 330 / Math.max(1, friends.length)) : Math.min(128, 800 / Math.max(1, friends.length))
  const crowd = (
    <Col w="fill" gap={0} align="center">
      <Row w="fill" justify="center" gap={narrow ? 6 : 26} align="end">{friends.map(f => <Col key={f.id} align="center" gap={2}><Paddle f={f} w={pw} up={top?.[0] === f.no} onPress={() => bid(f)} /><Text weight={600} size={narrow ? 14 : 17} lines={1}>{f.name}</Text></Col>)}</Row>
    </Col>
  )
  const desk = (
    <Row w="fill" justify="center" gap={10} wrap>
      {lot.sold ? <>{later && <Button kind="primary" size="lg" onPress={() => go(later)}>Next, lot {later.no}</Button>}<Button size="lg" onPress={() => lots.put(lot.id, { sold: false })}>Open it again</Button></> : <><Button kind="primary" size="lg" icon="hammer" off={!top} onPress={knock}>{['Going once', 'Going twice', 'Sold'][call]}</Button><Text color="muted" size={17}>next bid €{next}</Text>{top && <Button size="lg" kind="quiet" icon="undo" label="Take back the last bid" onPress={() => { lots.put(lot.id, { bids: lot.bids.slice(0, -1) }); setCall(0) }} />}</>}
    </Row>
  )
  const list = (
    <Row w="fill" gap={0} border="text" borders="t" align="stretch" wrap={narrow}>
      {lots.map(l => <Col key={l.id} grow minW={narrow ? 176 : 0} pad={[narrow ? 0 : 10, 12]} gap={2} border={l.id === lot.id ? 'accent' : 'bg'} borders="t" borderW={4} onPress={() => go(l)} label={`Lot ${l.no}, ${l.name}`}><Text weight={600} size={15} lines={1}>{l.no}. {l.name}</Text><Text size="sm" color="muted">{l.sold ? (l.bids.length ? `€${l.bids.at(-1)[1]} ${friends.find(f => f.no === l.bids.at(-1)[0])?.name ?? ''}` : 'not sold') : l.bids.length ? `at €${l.bids.at(-1)[1]}` : `from €${l.start}`}</Text></Col>)}
      <Row gap={4} pad={[0, 8]}><Button kind="quiet" icon="plus" label="Add a lot" onPress={() => setForm({ name: '', from: friends[0]?.name ?? '', start: '10' })} /><Button kind="outline" icon="receipt" onPress={() => setBill(true)}>Settle</Button></Row>
    </Row>
  )
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 20] : [50, 28]} gap={narrow ? 18 : 20} justify="between">
      {stage}{crowd}{desk}{list}
      {bill && <Dialog title="Who owes what" onClose={() => setBill(false)}>{owes.map(({ f, pays, gets, net }) => <Row key={f.id} w="fill" gap={12} pad={[0, 6]} border="line" borders="b"><Dot size={12} tone={f.ink} /><Col grow gap={0}><Text weight={600}>{f.name}</Text><Text size="sm" color="muted">bought for €{pays}, gave for €{gets}</Text></Col><Text weight={600} size="lg">{net < 0 ? `pays €${-net}` : net > 0 ? `gets €${net}` : 'even'}</Text></Row>)}<Text color="muted">{sold.length} of {lots.length} lots sold, €{sold.reduce((a, l) => a + l.bids.at(-1)[1], 0)} in all.</Text></Dialog>}
      {form && <Dialog title="A new lot" onClose={() => setForm(null)} actions={<Button kind="primary" onPress={save}>Put it up</Button>}><Field label="What is it" value={form.name} onChange={v => setForm({ ...form, name: v })} /><Row w="fill" gap={12} align="end"><Select label="Given by" value={form.from} options={friends.map(f => f.name)} onChange={v => setForm({ ...form, from: v })} /><Input grow type="number" placeholder="Opening price" value={form.start} onChange={v => setForm({ ...form, start: v })} /></Row></Dialog>}
    </Col>
  )
}
