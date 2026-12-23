export const page = { title: 'Walking bus', icon: 'walk', about: 'Children walk to school together: stops, times, who is in the line and who stayed at home', style: {
  dark: false, colors: { bg: '#d8f03a', surface: '#f6fcd3', raised: '#c3da26', line: '#7f9010', text: '#15180a', muted: '#4a5412', accent: '#15180a', onAccent: '#e4f86a', bad: '#a3210c' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 20, card: 12 }, sizes: { md: 16, sm: 14 } } }
export const samples = { './stops': [['Fountain', 0], ['Mill Corner', 6], ['Bakery', 11], ['Low Bridge', 17], ['Orchard Gate', 22], ['School', 30]].map(([name, min]) => ({ name, min })),
  './kids': [['Ebo', 0, 'in'], ['Lieke', 0, 'in'], ['Samir', 0, 'home'], ['Nanami', 1, 'in'], ['Bo', 1, ''], ['Tiril', 1, ''], ['Joaquín', 2, ''], ['Ada', 2, ''], ['Hassan', 3, ''], ['Mila', 3, ''], ['Rafferty', 4, ''], ['Wen', 4, ''], ['Ottilie', 4, '']].map(([name, s, state]) => ({ name, stop: `s${s + 1}`, state })) }
const show = m => `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`, INK = '#15180a', LIME = '#d8f03a'

export default function Bus() {
  const stops = useRecords('./stops', { sort: 'min' }), kids = useRecords('./kids'), small = screen.narrow
  const [leg, setLeg] = useSaved('leg', 1)
  const [start, setStart] = useSaved('start', 460)
  const [adults, setAdults] = useSaved('adults', 2)
  const [plan, setPlan] = useState(false)
  const [name, setName] = useState('')
  const [where, setWhere] = useState('s1')
  const end = stops.length - 1, at = Math.min(leg, end), here = stops[at], line1 = kids.filter(k => k.state === 'in'), due = here && at < end ? kids.filter(k => k.stop === here.id && !k.state) : [], need = Math.max(1, Math.ceil(kids.filter(k => k.state !== 'home').length / 6)), short = need - adults
  const next = () => { if (due.length) { app.notify(`Where ${due.length > 1 ? 'are' : 'is'} ${due.map(k => k.name).join(' and ')}? Press the name.`); return } if (at === end - 1 && line1.length) app.notify(`${line1.length} children arrive. Count them at the gate.`); setLeg(at + 1) }
  const again = () => { kids.forEach(k => kids.put(k.id, { state: '' })); setLeg(0) }
  const add = () => { if (!name.trim()) return; kids.add({ name: name.trim(), stop: stops.get(where) ? where : stops[0]?.id, state: '' }); setName('') }
  const chip = k => <Row key={k.id} w="hug" h={small ? 42 : 46} gap={6} pad={[small ? 13 : 18, 0]} radius={23} bg={k.state === 'in' ? INK : k.state === 'home' ? undefined : 'surface'} border={k.state === 'home' ? 'line' : k.state === 'in' ? INK : 'surface'} onPress={() => kids.put(k.id, { state: { '': 'in', in: 'home', home: '' }[k.state] ?? '' })} label={`${k.name}, ${{ in: 'in the line', home: 'at home' }[k.state] ?? 'expected'}`}>{k.state === 'in' && <Icon name="check" size={15} stroke={3} color={LIME} />}<Text weight={600} color={k.state === 'in' ? LIME : k.state === 'home' ? 'muted' : INK} strike={k.state === 'home'}>{k.name}</Text></Row>
  const W = screen.width - 80, cw = W / Math.max(1, stops.length), lines = s => { let n = 0, x = 999; kids.filter(k => k.stop === s.id).forEach(k => { const w = 34 + k.name.length * 10 + (k.state === 'in' ? 21 : 0); if (x + w > screen.width - 92) { n++; x = 0 } x += w }); return n }, rows = stops.map(s => Math.max(70, 52 + lines(s) * 48)), H = rows.reduce((a, b) => a + b, 0), ys = rows.map((_, i) => rows.slice(0, i).reduce((a, b) => a + b, 0) + 24)
  const say = s => <Fragment><Text size={small ? 19 : 22} weight={700} leading={1.2}>{show(start + s.min)}</Text><Text weight={s === here ? 700 : 400} lines={1}>{s.name}</Text></Fragment>
  const sign = i => (i < at ? LIME : i === at ? '#ffffff' : INK)
  return (
    <Col w="fill" minH={screen.height} gap={small ? 16 : 30} pad={small ? [16, 18] : [40, 34]}>
      <Row w="fill" align="start" gap={16}><Col grow gap={2}><Text size={small ? 31 : 60} weight={700} leading={1.05} track={small ? -.6 : -1.6}>{!here ? 'Where does it start?' : at === end ? `${line1.length} at school` : at === 0 && !line1.length ? `Off at ${show(start)}` : `${line1.length} in the line`}</Text>
        <Text size={small ? 16 : 19} color={short > 0 ? 'bad' : 'text'} leading={1.35}>{short > 0 ? `${adults} grown-ups are not enough for ${kids.filter(k => k.state !== 'home').length} children. Find ${short} more.` : at === end ? 'Everybody has been handed over.' : due.length ? `At ${here?.name}: waiting for ${due.map(k => k.name).join(' and ')}` : here ? `${here.name} is complete` : ''}</Text></Col>
        <Button kind="outline" h={small ? 44 : 40} icon="settings" label="Route and children" onPress={() => setPlan(true)} /></Row>
      {small ? <Stack w={screen.width - 32} h={H}>
        <Draw w={52} h={H}><Rect x={0} y={0} w={44} h={H} r={22} fill={INK} /><Line x1={22} y1={ys[0]} x2={22} y2={ys[end] ?? 24} stroke="#aeb4a0" strokeW={5} dash={[14, 9]} />{at > 0 && <Line x1={22} y1={ys[0]} x2={22} y2={ys[at]} stroke={LIME} strokeW={5} />}{stops.map((s, i) => <Circle key={s.id} cx={22} cy={ys[i]} r={i === at ? 13 : 9} fill={sign(i)} stroke={i === at ? LIME : '#aeb4a0'} strokeW={4} />)}</Draw>
        {stops.map((s, i) => <Col key={s.id} x={60} y={ys[i] - 14} w={screen.width - 92} gap={6}><Row gap={9} align="end">{say(s)}</Row><Row gap={6} wrap>{kids.filter(k => k.stop === s.id).map(chip)}</Row></Col>)}</Stack>
        : <Col w="fill" grow justify="center" gap={18}><Row gap={0} align="end">{stops.map(s => <Col key={s.id} w={cw} align="center" gap={0}>{say(s)}</Col>)}</Row>
          <Draw w={W} h={104}><Rect x={0} y={0} w={W} h={104} r={52} fill={INK} /><Line x1={cw / 2} y1={52} x2={W - cw / 2} y2={52} stroke="#aeb4a0" strokeW={9} dash={[30, 16]} />{at > 0 && <Line x1={cw / 2} y1={52} x2={cw * (at + .5)} y2={52} stroke={LIME} strokeW={9} />}{stops.map((s, i) => <Circle key={s.id} cx={cw * (i + .5)} cy={52} r={i === at ? 30 : 17} fill={sign(i)} stroke={i === at ? LIME : '#aeb4a0'} strokeW={6} />)}</Draw>
          <Row gap={0} align="start">{stops.map((s, i) => <Col key={s.id} w={cw} align="center" gap={7}>{kids.filter(k => k.stop === s.id).map(chip)}{i === end && <Text color="muted" align="center" size="sm">{kids.filter(k => k.state === 'home').length} at home today</Text>}</Col>)}</Row></Col>}
      {small && <Space />}
      <Row w="fill" gap={10} wrap>{at < end ? <Button size="lg" h={52} kind="primary" iconEnd="arrow-right" onPress={next}>{stops[at + 1] ? `On to ${stops[at + 1].name}` : 'Walk on'}</Button> : <Button size="lg" h={52} kind="primary" onPress={again}>Ready for tomorrow</Button>}{at > 0 && <Button size="lg" h={52} kind="outline" icon="arrow-left" label="One stop back" onPress={() => setLeg(at - 1)} />}<Space /><Row gap={10}><Text>Grown-ups</Text><Stepper value={adults} min={1} max={12} onChange={setAdults} /></Row></Row>
      {plan && <Dialog title="Route and children" w={540} onClose={() => setPlan(false)} actions={<Button kind="primary" onPress={() => setPlan(false)}>Done</Button>}>
        <Col w="fill" gap={14}><Row w="fill" gap={10}><Text grow>Leaves at {show(start)}</Text><Button icon="minus" label="Earlier" onPress={() => setStart(Math.max(360, start - 5))} /><Button icon="plus" label="Later" onPress={() => setStart(Math.min(600, start + 5))} /></Row>
          {stops.map((s, i) => <Row key={s.id} w="fill" gap={8}><Input grow value={s.name} placeholder="Stop" onChange={v => stops.put(s.id, { name: v })} /><Stepper value={s.min} min={0} max={90} onChange={v => stops.put(s.id, { min: v })} /><Button kind="quiet" icon="trash" label={`Remove ${s.name}`} off={stops.length < 3 || kids.some(k => k.stop === s.id)} onPress={() => stops.remove(s.id)} /></Row>)}
          <Button icon="plus" onPress={() => stops.add({ name: 'New stop', min: Math.max(0, (stops[end]?.min ?? 5) - 2) })}>Another stop</Button>
          <Row w="fill" gap={8}><Input grow placeholder="A child" value={name} onChange={setName} onEnter={add} /><Select value={where} options={stops.slice(0, -1).map(s => ({ value: s.id, label: s.name }))} onChange={setWhere} /><Button icon="plus" label="Add the child" onPress={add} /></Row>
          <Row gap={6} wrap>{kids.map(k => <Button key={k.id} size="sm" iconEnd="close" label={`${k.name} no longer comes`} onPress={() => kids.remove(k.id)}>{k.name}</Button>)}</Row></Col></Dialog>}
    </Col>)
}
