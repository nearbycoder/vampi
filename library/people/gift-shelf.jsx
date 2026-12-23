export const page = { title: 'Gift shelf', icon: 'gift', about: 'Presents from idea to ribbon, within what you meant to spend', style: {
  dark: false, colors: { bg: '#e3ecee', surface: '#f6fafa', raised: '#d2dfe2', line: '#a9bec4', text: '#13303a', muted: '#4c6771', accent: '#0f5b4c', onAccent: '#f2faf7', bad: '#b52f2f', warn: '#95590c' },
  fonts: { body: 'sans', title: 'serif' }, radius: { control: 6, card: 6 }, sizes: { md: 15, sm: 14 } } }
export const samples = { './gifts': [['Ilse', 'Wool blanket', 85, 3, 0], ['Ilse', 'Pear soap', 12, 2, 4], ['Kofi', 'Folding knife', 48, 2, 1], ['Kofi', 'Book on eels', 24, 1, 3], ['Marit', 'Wooden train', 36, 3, 2], ['Marit', 'Red mittens', 18, 0, 0], ['Baba Reza', 'Good tea', 22, 1, 4], ['Baba Reza', 'Framed photo', 40, 0, 1], ['Suda', 'Theatre tickets', 60, 0, 3]].map(([who, what, cost, step, paper]) => ({ who, what, cost, step, paper })) }
const STEPS = ['Idea', 'Bought', 'Wrapped', 'Given'], PAPERS = [['#b3362c', '#f3dcb8'], ['#1d4d5c', '#e8b83e'], ['#d9a62c', '#8b2f2a'], ['#2f6b4a', '#f0e6d2'], ['#d98f86', '#1d4d5c']]

function Box({ g, w, h, on, onPress }) {
  const [a, b] = PAPERS[g.paper % 5], x = 4, y = 24, ww = w - 8, hh = h, mid = x + ww * (.34 + g.what.length % 4 * .1), solid = g.step >= 2
  return (
    <Draw w={w} h={h + 26} onPress={onPress} label={`${g.what} for ${g.who}, ${STEPS[g.step]}`} opacity={g.step === 3 ? 0.42 : 1} cursor="pointer">
      <Rect x={x} y={y} w={ww} h={hh} r={2} fill={solid ? a : g.step === 1 ? '#c9a77a' : 'bg'} stroke={g.step ? undefined : 'muted'} strokeW={1.5} dash={g.step ? undefined : [5, 5]} motion="smooth" />
      {g.step === 1 && <><Rect x={x} y={y + hh * .42} w={ww} h={10} fill="#b48f60" /><Line x1={x} x2={x + ww} y1={y + 14} y2={y + 14} stroke="#ab8656" strokeW={1} /></>}
      {solid && (g.paper % 5 === 1 ? Array.from({ length: Math.floor(ww / 14) }, (_, i) => <Line key={i} x1={x + 7 + i * 14} x2={x + 7 + i * 14} y1={y + 1} y2={y + hh - 1} stroke={b} opacity={0.35} strokeW={2} cap="butt" />)
        : g.paper % 5 === 3 ? Array.from({ length: Math.floor(hh / 14) }, (_, i) => <Line key={i} x1={x + 1} x2={x + ww - 1} y1={y + 8 + i * 14} y2={y + 8 + i * 14} stroke={b} opacity={0.4} strokeW={2} cap="butt" />)
        : Array.from({ length: Math.floor(ww / 18) * Math.floor(hh / 18) }, (_, i) => <Circle key={i} cx={x + 10 + i % Math.floor(ww / 18) * 18 + (Math.floor(i / Math.floor(ww / 18)) % 2 ? 7 : 0)} cy={y + 11 + Math.floor(i / Math.floor(ww / 18)) * 18} r={g.paper % 5 === 4 ? 1.4 : 2.6} fill={b} opacity={0.6} />))}
      {solid && <><Rect x={mid - 5} y={y} w={10} h={hh} fill={b} /><Path d={`M${mid} ${y}C${mid - 34} ${y - 34} ${mid - 36} ${y + 4} ${mid} ${y}C${mid + 34} ${y - 34} ${mid + 36} ${y + 4} ${mid} ${y}Z`} fill={b} /><Circle cx={mid} cy={y - 1} r={4.5} fill={a} stroke={b} strokeW={2} /></>}
      {on && <Rect x={1.5} y={y - 2.5} w={w - 3} h={hh + 4} stroke="text" strokeW={3} r={3} />}
    </Draw>)
}

export default function Shelf() {
  const gifts = useRecords('./gifts'), small = screen.narrow
  const [budget, setBudget] = useSaved('budget', 360)
  const [on, setOn] = useState('s6')
  const [draft, setDraft] = useState(null)
  const people = [...new Set(gifts.map(g => g.who))], g = gifts.get(on), spent = gifts.filter(x => x.step).reduce((a, x) => a + x.cost, 0), all = gifts.reduce((a, x) => a + x.cost, 0)
  const high = c => Math.round(34 + Math.min(1, Math.sqrt(c) / 11) * (small ? 74 : 96)), W = small ? screen.width - 32 : screen.width - 100
  const save = () => { const cost = Number(String(draft.cost).replace(',', '.')); if (!draft.who.trim() || !draft.what.trim() || !(cost >= 0)) { app.notify('Say for whom, what, and about how much'); return } const { id, ...f } = draft; setOn(id ? (gifts.put(id, { ...f, cost }), id) : gifts.add({ ...f, cost })); setDraft(null) }
  const left = budget - all, bw = small ? 104 : 118
  const shelf = who => { const l = gifts.filter(x => x.who === who), top = Math.max(...l.map(x => high(x.cost))); return (
    <Col key={who} gap={0} w="fill">
      <Row gap={8} h={top + 26} align="end" pad={[8, 0]}>{l.map(x => <Box key={x.id} g={x} w={bw} h={high(x.cost)} on={x.id === on} onPress={() => setOn(x.id === on ? null : x.id)} />)}</Row>
      <Col w="fill" h={12} bg="#8d6a45" /><Col w="fill" h={4} bg="#6d5033" />
      <Row w="fill" pad={[8, 10, 8, 0]} align="start"><Text grow font="title" size={21} weight={600}>{who}</Text><Text color="muted">{l.reduce((a, x) => a + x.cost, 0)}</Text></Row>
    </Col>) }
  return (
    <Col w="fill" minH={screen.height} align="center" gap={small ? 20 : 28} pad={[small ? 22 : 36, 0, small ? 24 : 130, 0]}>
      <Row w={W} gap={20} wrap={small} align="end">
        <Col grow gap={8} minW={small ? 340 : 0}><Text font="title" size={small ? 32 : 44} weight={600} leading={1.08}>{left >= 0 ? `${left} left to give` : `${-left} more than you meant`}</Text>
          <Draw w="fill" h={12}>{({ w }) => { const k = w / Math.max(budget, all, 1); return <><Rect x={0} y={0} w={w} h={12} r={6} fill="raised" /><Rect x={0} y={0} w={all * k} h={12} r={6} fill="line" motion="smooth" /><Rect x={0} y={0} w={Math.max(1, spent * k)} h={12} r={6} fill="accent" motion="smooth" />{all > budget && <Rect x={budget * k - 1} y={0} w={3} h={12} fill="bad" />}</> }}</Draw>
          <Text color="muted">{spent} spent, {all - spent} still an idea, {gifts.filter(x => x.step === 1).length} to wrap</Text></Col>
        <Row gap={12}><Text>Budget</Text><Stepper value={budget} step={10} onChange={setBudget} /></Row><Button kind="primary" size="lg" icon="plus" onPress={() => setDraft({ who: g?.who ?? '', what: '', cost: '', step: 0, paper: gifts.length % 5 })}>Add a gift</Button>
      </Row>
      {small ? <Col w={W} gap={14}>{people.map(shelf)}</Col> : <Grid w={W} cols={3} gap={30} align="end">{people.map(shelf)}</Grid>}
      {!gifts.length && <Text size={18}>The shelf is bare. Start with one person.</Text>}
      {g && <Layer place="bottom"><Row w={screen.width} justify="center" bg="text" pad={small ? 16 : [40, 18]}><Row w={W} gap={small ? 12 : 24} wrap={small}>
        <Col grow gap={0} minW={small ? 220 : 0}><Text size={20} weight={600} color="bg" lines={1}>{g.what}</Text><Text color="bg" opacity={0.8}>For {g.who}, {g.cost}</Text></Col>
        <Button kind="outline" color="bg" border="muted" hover={{ opacity: 0.7 }} icon="edit" label="Change gift" onPress={() => setDraft({ ...g, cost: String(g.cost) })} />
        <Row gap={2} w={small ? '100%' : 'hug'}>{STEPS.map((s, i) => <Row key={s} h={44} grow={small} minW={small ? 78 : 0} justify="center" pad={[small ? 0 : 18, 0]} bg={g.step === i ? 'bg' : '#ffffff18'} onPress={() => gifts.put(g.id, { step: i })}><Text weight={600} lines={1} color={g.step === i ? 'text' : 'bg'}>{s}</Text></Row>)}</Row></Row></Row></Layer>}
      {draft && <Dialog title={draft.id ? 'Change gift' : 'A gift'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { gifts.remove(draft.id); setDraft(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Put on the shelf</Button></>}>
        <Row w="fill" gap={12}><Field grow label="For" value={draft.who} onChange={who => setDraft({ ...draft, who })} focus /><Field w={110} label="About" type="number" value={draft.cost} onChange={cost => setDraft({ ...draft, cost })} /></Row><Field label="What" value={draft.what} onChange={what => setDraft({ ...draft, what })} />
        <Field label="Paper"><Row gap={8}>{PAPERS.map(([a, b], i) => <Row key={a} w={52} h={40} radius={4} bg={a} justify="center" border={draft.paper === i ? 'text' : a} borderW={3} onPress={() => setDraft({ ...draft, paper: i })} label={`Paper ${i + 1}`}><Col w={7} h="fill" bg={b} /></Row>)}</Row></Field></Dialog>}
    </Col>)
}
