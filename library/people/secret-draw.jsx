export const page = { title: 'Secret draw', icon: 'gift', about: 'Who gives to whom, drawn fairly and shown to one person at a time', style: {
  dark: false, colors: { bg: '#cfab7c', surface: '#f3e4ca', raised: '#c09a69', line: '#8f6b3e', text: '#2d1c0c', muted: '#5a3f20', accent: '#b01c26', onAccent: '#fff4e2', bad: '#8d1018' },
  fonts: { body: 'type', title: 'type' }, radius: { control: 2, card: 2 }, sizes: { md: 16, sm: 14 } } }
export const samples = { './people': [['Leila', 'Tea, the smoky kind', ''], ['Marek', 'Anything for the bicycle', 'Leila'], ['Aroha', 'Short novels', ''], ['Benoît', 'Mustard. All mustard.', 'Aroha'], ['Sadia', 'Wool socks, size 38', ''], ['Finnegan', 'Puzzles without a picture', 'Sadia'], ['Chipo', 'Ink, dark green', '']].map(([name, wish, not], at) => ({ name, wish, not, at, seen: false })) }
// Hands out receivers one by one, turning back when somebody would be left with themselves or a person they may not have.
const draw = people => {
  const mix = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
  const bars = (a, b) => a.id === b.id || (a.not && a.not === b.name) || (b.not && b.not === a.name), order = mix(people), out = {}, used = new Set()
  let tries = 0
  const go = i => { if (i === order.length) return true; if (tries++ > 6000) return false; for (const b of mix(people)) if (!used.has(b.id) && !bars(order[i], b)) { used.add(b.id); out[order[i].id] = b.id; if (go(i + 1)) return true; used.delete(b.id) } return false }
  return people.length > 1 && go(0) ? out : null
}

export default function Draws() {
  const people = useRecords('./people', { sort: 'at' }), small = screen.narrow
  const [pairs, setPairs] = useSaved('pairs', null)
  const [rule, setRule] = useSaved('rule', 'About 15, wrapped, by Friday evening')
  const [who, setWho] = useState(null)
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [edit, setEdit] = useState(null)
  const left = people.filter(p => !p.seen), p = people.get(who), gets = p && pairs ? people.get(pairs[p.id]) : null, e = people.get(edit), W = small ? screen.width - 32 : 560, H = W * .64
  const start = () => { const r = draw(people); if (!r) { app.notify('It cannot be done with so many exceptions'); return } people.forEach(x => people.put(x.id, { seen: false })); setPairs(r); setWho(null); setOpen(false) }
  const add = () => { const n = name.trim(); if (!n) return; if (people.some(x => x.name.toLowerCase() === n.toLowerCase())) { app.notify(`There is a ${n} already. Add a letter.`); return } people.add({ name: n, wish: '', not: '', at: (people.at(-1)?.at ?? 0) + 1, seen: false }); setName('') }
  const envelope = (
    <Stack w={W} h={H} onPress={p ? () => { if (!open) setOpen(true); else { people.put(p.id, { seen: true }); setOpen(false); setWho(null) } } : undefined} label={p ? (open ? 'Close it again' : `Open the envelope for ${p.name}`) : 'A pile of envelopes'}>
      <Draw w={W} h={H} view={[560, 358]}>
        {!p && left.slice(1, 5).map((x, i) => <Rect key={x.id} x={40 + i * 5} y={62 - i * 13} w={480 - i * 10} h={250} r={3} fill={i % 2 ? '#e2cfac' : '#ead9ba'} stroke="#8f6b3e" strokeW={1} />)}
        {open ? <><Path d="M20 150L280 4L540 150V346H20Z" fill="#b8935f" /><Rect x={48} y={22} w={464} h={300} fill="#fffaf0" /><Path d="M20 150V346H540V150L280 296Z" fill="#f3e4ca" stroke="#8f6b3e" strokeW={1.5} /></>
          : <><Rect x={20} y={74} w={520} h={272} r={3} fill="#f3e4ca" stroke="#8f6b3e" strokeW={1.5} /><Path d="M20 76L280 222L540 76" stroke="#8f6b3e" strokeW={1.5} /><Path d="M20 210H540M150 74V346" stroke="#b01c26" strokeW={4} /><Circle cx={150} cy={210} r={28} fill="#b01c26" /><Circle cx={150} cy={210} r={20} stroke="#7d0f17" strokeW={3} /><Path d="M142 201V219M158 201V219M142 210H158" stroke="#7d0f17" strokeW={4} /></>}
      </Draw>
      {open && gets && <Col x={W * .11} y={H * .1} w={W * .78} gap={small ? 2 : 6} align="center"><Text color="muted" size={small ? 14 : 16}>You give to</Text><Text size={small ? 38 : 60} weight={700} leading={1.1} color="accent" lines={1}>{gets.name}</Text><Text size={small ? 14 : 17} align="center" lines={2}>{gets.wish || 'No wish written down'}</Text></Col>}
      {!open && <Col x={W * .33} y={H * .68} w={W * .6} gap={0}><Text size={small ? 26 : 40} weight={700} leading={1.15} lines={1}>{p ? p.name : pairs ? (left.length ? `${left.length} closed` : 'All opened') : 'Not drawn'}</Text><Text size={small ? 13 : 15} color="muted" lines={1}>{p ? 'and nobody else' : rule}</Text></Col>}
    </Stack>)
  const chips = <Row w="fill" gap={8} wrap>{people.map(x => <Row key={x.id} h={44} gap={8} pad={[14, 0]} radius={2} bg={x.id === who ? 'accent' : 'surface'} opacity={pairs && x.seen ? .55 : 1} border="line" onPress={() => { if (!pairs) { setEdit(x.id); return } if (x.seen) { app.notify(`${x.name} has looked already`); return } setOpen(false); setWho(x.id) }} label={pairs ? `Envelope for ${x.name}` : `Change ${x.name}`}><Text weight={700} color={x.id === who ? 'onAccent' : 'text'}>{x.name}</Text>{pairs && x.seen && <Icon name="check" size={16} />}{!pairs && x.not && <Text size="sm" color="muted">not {x.not}</Text>}</Row>)}</Row>
  const Frame = small ? Col : Row
  return (
    <Frame w="fill" minH={screen.height} justify={small ? 'start' : 'center'} align={small ? 'start' : 'center'} gap={small ? 20 : 70} pad={small ? [16, 22] : 48}>
      {small && <Text size={29} weight={700} leading={1.15}>{pairs ? (p ? `Give this to ${p.name}` : left.length ? 'Whose turn is it?' : 'Everybody knows.') : `${people.length} name${people.length === 1 ? '' : 's'} in the hat`}</Text>}
      {envelope}
      <Col w={small ? 'fill' : 400} gap={20}>
        {!small && <Text size={40} weight={700} leading={1.12}>{pairs ? (p ? `Give this to ${p.name}` : left.length ? 'Whose turn is it?' : 'Everybody knows.') : `${people.length} name${people.length === 1 ? '' : 's'} in the hat`}</Text>}
        <Text color="muted" leading={1.5}>{pairs ? (p ? (open ? 'Press the card to put it away, then pass this on.' : 'The others look away. Press the envelope.') : left.length ? 'Press your own name. Each envelope opens once.' : 'Nobody was drawn for themselves or for the person they asked not to have.') : 'Press a name to add a wish, or somebody they should not draw.'}</Text>
        {chips}
        {!pairs ? <><Input w="fill" icon="plus" placeholder="Another name" value={name} onChange={setName} onEnter={add} /><Input w="fill" label="What was agreed" placeholder="What was agreed" value={rule} onChange={setRule} /><Button size="lg" kind="primary" off={people.length < 3} onPress={start}>Draw the names</Button></>
          : <Button kind="outline" h={44} onPress={() => { setPairs(null); setWho(null); setOpen(false) }}>{left.length ? 'Stop, and change the names' : 'Back to the hat'}</Button>}
      </Col>
      {e && !pairs && <Dialog title={e.name} w={420} onClose={() => setEdit(null)} actions={<><Button kind="danger" onPress={() => { people.remove(e.id); setEdit(null) }}>Take out</Button><Button kind="primary" onPress={() => setEdit(null)}>Done</Button></>}>
        <Col w="fill" gap={14}><Field label="Would be glad of"><Input value={e.wish} placeholder="Wool socks" onChange={wish => people.put(e.id, { wish })} /></Field><Field label="Should not draw, or be drawn by"><Select value={e.not} options={[{ value: '', label: 'No exception' }, ...people.filter(x => x.id !== e.id).map(x => x.name)]} onChange={not => people.put(e.id, { not })} /></Field></Col></Dialog>}
    </Frame>)
}
