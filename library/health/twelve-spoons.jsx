export const page = { title: 'Twelve spoons', icon: 'utensils', about: 'Spend a day\'s energy one spoon at a time', style: {
  dark: false, colors: { bg: '#e2e4e1', surface: '#f2f3f1', raised: '#d3d6d2', line: '#b3b8b3', text: '#23282a', muted: '#5d6668', accent: '#2f4d57', onAccent: '#f2f3f1', bad: '#a8452e' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { sm: 13, md: 15, lg: 18 }, radius: { control: 8, card: 10 } } }

export const samples = {
  './acts': [['Shower', 1], ['Make breakfast', 1], ['School run', 2], ['Two hours of work', 3], ['Groceries', 3], ['Phone call', 1], ['Cook dinner', 2], ['See a friend', 3], ['Rest an hour', -1], ['Doctor, there and back', 4]].map(([name, cost], order) => ({ name, cost, order })),
  './spent': [{ day: today(), name: 'Shower', cost: 1, at: 1 }, { day: today(), name: 'Make breakfast', cost: 1, at: 2 }, { day: today(), name: 'School run', cost: 2, at: 3 }, { day: today(-1), name: 'All of it', cost: 13, at: 1 }, { day: today(-2), name: 'All of it', cost: 10, at: 1 }, { day: today(-3), name: 'All of it', cost: 14, at: 1 }, { day: today(-4), name: 'All of it', cost: 6, at: 1 }, { day: today(-5), name: 'All of it', cost: 9, at: 1 }, { day: today(-6), name: 'All of it', cost: 11, at: 1 }],
}

function Spoon({ w, h, used, extra }) {
  const c = w / 2, b = w * 0.36, top = 6 + b * 1.35
  return (
    <Draw w={w} h={h}>
      {!used && <Path d={`M${c + 3} ${top + b * 1.2}L${c + 7} ${h - 5}`} stroke="#23282a22" strokeW={w * 0.17} />}
      <Path d={`M${c} ${6}C${c + b * 1.15} ${6} ${c + b * 1.1} ${top + b * 0.7} ${c + w * 0.075} ${top + b * 1.45}L${c + w * 0.055} ${h * 0.7}L${c + w * 0.115} ${h - 12}Q${c} ${h - 2} ${c - w * 0.115} ${h - 12}L${c - w * 0.055} ${h * 0.7}L${c - w * 0.075} ${top + b * 1.45}C${c - b * 1.1} ${top + b * 0.7} ${c - b * 1.15} ${6} ${c} ${6}Z`}
        fill={used ? undefined : { from: '#fdfefe', via: '#aeb7b9', to: '#e9edee', angle: 115 }} stroke={extra ? 'bad' : used ? 'line' : '#6f7a7d'} strokeW={used ? 1.5 : 1.2} dash={used ? [3, 4] : undefined} />
      {!used && <Path d={`M${c - b * 0.5} ${top - b * 0.5}C${c - b * 0.45} ${top - b * 1} ${c - b * 0.1} ${top - b * 1.15} ${c + b * 0.2} ${top - b * 1.1}`} stroke="#ffffff" strokeW={3} />}
    </Draw>
  )
}

export default function TwelveSpoons() {
  const acts = useRecords('./acts').by('order'), spent = useRecords('./spent')
  const [have, setHave] = useSaved('have', 12)
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, sumOf = d => spent.where({ day: d }).reduce((a, s) => a + s.cost, 0), list = spent.where({ day: today() }).by('at'), used = sumOf(today()), left = have - used
  const spend = a => spent.add({ day: today(), name: a.name, cost: a.cost, at: (list.at(-1)?.at ?? 0) + 1 })
  const save = () => { if (!form.name.trim()) return; const { id, ...f } = form; if (id) acts.put(id, f); else acts.add({ ...f, order: (acts.at(-1)?.order ?? 0) + 1 }); setForm(null) }
  const W = screen.width - (narrow ? 32 : 112), per = narrow ? 6 : Math.max(12, have), w = Math.floor(Math.min(96, W / per)), h = narrow ? 170 : 300, week = Array.from({ length: 7 }, (_, i) => sumOf(today(i - 6)))
  const rows = narrow ? Array.from({ length: Math.ceil(have / 6) }, (_, r) => r) : [0], Flow = narrow ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 20] : [56, 34]} gap={narrow ? 18 : 24}>
      <Row w="fill" align="end" gap={16}>
        <Text size={narrow ? 26 : 38} weight={600} leading={1.1} grow>{left > 1 ? `${left} spoons left for today` : left === 1 ? 'One spoon left for today' : left === 0 ? 'The drawer is empty' : `${-left} borrowed from tomorrow`}</Text>
        <Row w="hug" gap={8}>{!narrow && <Text color="muted">In the drawer</Text>}<Stepper value={have} min={4} max={18} onChange={setHave} /></Row>
      </Row>
      <Col w="fill" bg={{ from: '#c9cdc9', to: '#dcdfdb', angle: 180 }} radius={14} pad={narrow ? [0, 10] : [12, 18]} gap={narrow ? 4 : 0} align="center" border="line">
        {rows.map(r => <Row key={r} w="hug" gap={0}>{Array.from({ length: narrow ? Math.min(6, have - r * 6) : have }, (_, i) => { const k = r * 6 * (narrow ? 1 : 0) + i; return <Spoon key={k} w={w} h={h} used={k >= left} /> })}</Row>)}
      </Col>
      <Flow w="fill" gap={narrow ? 20 : 50} align="start">
        <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={10}>
          <Text color="muted">What does the day ask for?</Text>
          <Row w="fill" gap={8} wrap>
            {acts.map(a => (
              <Row key={a.id} h={48} gap={10} pad={[14, 0]} radius="control" bg={a.cost > left ? undefined : 'surface'} border={a.cost < 0 ? 'accent' : 'line'} hover={{ border: 'text' }} onPress={() => spend(a)} label={`${a.name}, ${a.cost}`}>
                <Text weight={500}>{a.name}</Text><Text weight={700} color={a.cost < 0 ? 'accent' : a.cost > left ? 'bad' : 'muted'}>{a.cost < 0 ? `+${-a.cost}` : a.cost}</Text>
              </Row>))}
            <Button kind="outline" icon="plus" h={48} label="Something else" onPress={() => setForm({ name: '', cost: 2 })} /><Menu icon="edit" label="Change the list" items={acts.map(a => ({ label: a.name, onPress: () => setForm({ ...a }) }))} />
          </Row>
        </Col>
        <Col w={narrow ? 'fill' : 330} gap={14}>
          <Col w="fill" gap={0}>
            {list.map(s => <Row key={s.id} w="fill" gap={8} minH={40} border="line" borders="b"><Text grow>{s.name}</Text><Text weight={700}>{s.cost < 0 ? `+${-s.cost}` : s.cost}</Text><Button size="sm" kind="quiet" icon="undo" label={`Take back ${s.name}`} onPress={() => spent.remove(s.id)} /></Row>)}
            {!list.length && <Text color="muted">Nothing spent yet.</Text>}
          </Col>
          <Draw w="fill" h={84} label="Spoons used in the last week">{({ w: B }) => { const y = v => 64 - v / 20 * 60; return <>
            {week.map((v, i) => <Rect key={i} x={i * B / 7 + 3} y={y(Math.max(0, v))} w={B / 7 - 6} h={64 - y(Math.max(0, v))} r={2} fill={v > have ? 'bad' : i === 6 ? 'accent' : 'muted'} motion="smooth" />)}
            <Line x1={0} x2={B} y1={y(have)} y2={y(have)} stroke="text" strokeW={1.4} dash={[4, 4]} />
            {week.map((_, i) => <Label key={'l' + i} x={(i + 0.5) * B / 7} y={80} anchor="center" size={12} color="muted">{'SMTWTFS'[new Date(today(i - 6) + 'T12:00:00Z').getUTCDay()]}</Label>)}</> }}</Draw>
        </Col>
      </Flow>
      {form && <Dialog title={form.id ? form.name : 'Something else'} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="danger" onPress={() => { acts.remove(form.id); setForm(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Field label="What" value={form.name} onChange={name => setForm({ ...form, name })} />
        <Row w="fill"><Text grow>{form.cost < 0 ? `Gives back ${-form.cost}` : `Takes ${form.cost}`}</Text><Stepper value={form.cost} min={-4} max={9} onChange={cost => setForm({ ...form, cost })} /></Row>
      </Dialog>}
    </Col>
  )
}
