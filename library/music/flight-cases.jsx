export const page = { title: 'Flight cases', icon: 'truck', about: 'Pack the van case by case and leave nothing behind', style: {
  dark: true, colors: { bg: '#17181a', surface: '#222427', raised: '#2e3135', line: '#4b5056', text: '#eceef0', muted: '#a2a8af', accent: '#f4d000', onAccent: '#17181a', bad: '#ff6f5e', good: '#7fd08a' },
  fonts: { body: 'condensed', title: 'display' }, sizes: { xs: 13, sm: 15, md: 17, lg: 20 }, radius: { control: 3, card: 4 } } }
// Sizes in centimetres on the floor of the van, weights in kilos.
export const samples = { './cases': [['Drums 1', 90, 60, 38, 1], ['Drums 2', 80, 60, 29, 1], ['Hardware', 110, 40, 44, 1], ['Bass cab', 65, 60, 41, 1], ['Bass head', 55, 45, 14, 0], ['Guitar amp', 60, 40, 23, 0], ['Guitars', 110, 40, 27, 0], ['Keys', 130, 45, 31, 0], ['Pedals', 60, 40, 12, 0], ['Mics and DI', 50, 40, 16, 0], ['Cables', 60, 40, 24, 0], ['Merch', 60, 50, 22, 0]].map(([name, l, w, kg, state], at) => ({ name, l, w, kg, inside: !!state, at })) }
const VAN = { l: 300, w: 170, kg: 600 }

// Lays the cases on the floor in the order they went in: along the back wall first, then the next row.
const pack = list => { const out = []; let x = 0, y = 0, deep = 0, layer = 0
  for (const c of list) { const [a, b] = c.l > VAN.w ? [c.w, c.l] : [c.l, c.w]; if (y + a > VAN.w) { x += deep; y = 0; deep = 0 } if (x + b > VAN.l) { layer++; x = 0; y = 0; deep = 0 } out.push({ c, x, y, w: b, h: a, layer }); y += a; deep = Math.max(deep, b) }
  return out }
export default function FlightCases() {
  const cases = useRecords('./cases', { sort: 'at' }), n = screen.narrow, Box = n ? Col : Row
  const [stage, setStage] = useSaved('stage', 'Load in')
  const [open, setOpen] = useState(null)
  const [name, setName] = useState('')
  const inside = cases.filter(c => c.inside), left = cases.filter(c => !c.inside), kg = inside.reduce((a, c) => a + c.kg, 0), floor = pack(inside), over = kg > VAN.kg, layers = Math.max(0, ...floor.map(f => f.layer)) + 1
  const put = c => cases.put(c.id, { inside: !c.inside, at: Math.max(0, ...cases.map(x => x.at)) + 1 })
  const add = () => { if (name.trim()) { setOpen(cases.add({ name: name.trim(), l: 60, w: 40, kg: 15, inside: false, at: cases.length ? cases.at(-1).at + 1 : 0 })); setName('') } }
  const one = cases.get(open)
  const Case = ({ c }) => (
    <Stack w="fill" h={n ? 88 : 104} bg={{ from: '#2b2d30', to: '#1f2123' }} border="#8b9299" borderW={3} radius="card" onPress={() => put(c)} label={`${c.inside ? 'Take out' : 'Load'} ${c.name}`} motion="smooth" hover={{ border: '#ffffff' }}>
      <Row w="fill" h="fill" pad={[14, 0]} gap={8}><Col grow gap={0}><Text upper font="title" size={n ? 19 : 23} leading={1.1} lines={2} color="#dfe3e6">{c.name}</Text><Text size="sm" color="muted">{c.kg} kg</Text></Col>
        <Col h="fill" justify="end" pad={[0, 8]}><Icon name="edit" size={15} color="muted" label={`Change ${c.name}`} onPress={() => setOpen(c.id)} /></Col></Row>
    </Stack>)
  return (
    <Box w="fill" minH={screen.height} gap={0} align="stretch">
      <Col grow={!n} pad={n ? [14, 18] : [44, 36]} gap={18}>
        <Row w="fill" gap={12} align="end"><Col grow gap={2}><Text font="title" size={n ? 38 : 60} upper leading={1}>{left.length ? `${left.length} on the ground` : cases.length ? 'All aboard' : 'No cases'}</Text><Text color="muted">{left.length ? 'Press a case when it goes into the van' : cases.length ? 'Shut the doors' : 'Name the first one below'}</Text></Col>
          <Button onPress={() => { cases.forEach(c => cases.put(c.id, { inside: false })); setStage(stage === 'Load in' ? 'Load out' : 'Load in') }}>{stage === 'Load in' ? 'Start load out' : 'Start load in'}</Button></Row>
        <Grid cols={n ? 2 : 3} gap={n ? 8 : 12}>{left.map(c => <Case key={c.id} c={c} />)}</Grid>
        {one && <Row w="fill" gap={8} pad={12} bg="surface" wrap enter="fade"><Input w={n ? 150 : 190} label="Name" value={one.name} onChange={v => cases.put(one.id, { name: v })} />
          {[['l', 'cm long'], ['w', 'cm wide'], ['kg', 'kg']].map(([k, l]) => <Row key={k} gap={5}><Input w={66} type="number" label={l} value={String(one[k])} onChange={v => cases.put(one.id, { [k]: Math.max(1, Math.min(170, Number(v) || 1)) })} /><Text size="sm" color="muted">{l}</Text></Row>)}
          <Button size="sm" kind="primary" onPress={() => setOpen(null)}>Done</Button><Button size="sm" icon="trash" label="Remove case" onPress={() => { cases.remove(one.id); setOpen(null) }} /></Row>}
        {!n && <Space />}<Row w="fill" gap={8}><Input w={n ? 240 : 280} placeholder="Name a new case" value={name} onChange={setName} onEnter={add} /><Button kind="primary" icon="plus" onPress={add}>Add</Button></Row>
      </Col>
      <Col w={n ? 'fill' : 440} bg="surface" pad={n ? [14, 20] : [36, 36]} gap={16} align="stretch">
        <Row w="fill" align="end"><Col grow gap={0}><Text color="muted">{stage}</Text><Text font="title" size={34} leading={1.1} color={over ? 'bad' : 'text'}>{kg} kg</Text></Col><Text color={over ? 'bad' : 'muted'}>{over ? `${kg - VAN.kg} kg too heavy` : `room for ${VAN.kg - kg} kg`}</Text></Row>
        <Draw w="fill" h={n ? 540 : 560} label="Floor of the van" cursor="pointer" onPress={e => { const s = Math.min((e.w - 24) / VAN.w, (e.h - 60) / VAN.l), x = (e.x - (e.w - VAN.w * s) / 2) / s, y = (e.y - 44) / s, hit = floor.findLast(f => x >= f.y && x < f.y + f.h && y >= f.x && y < f.x + f.w); if (hit) put(hit.c) }}>
          {({ w, h }) => { const s = Math.min((w - 24) / VAN.w, (h - 60) / VAN.l), x0 = (w - VAN.w * s) / 2, y0 = 44; return <>
            <Path d={`M${x0 - 9} ${y0 + VAN.l * s + 9}V${y0 - 10}Q${x0} ${y0 - 34} ${x0 + 40} ${y0 - 38}H${x0 + VAN.w * s - 40}Q${x0 + VAN.w * s} ${y0 - 34} ${x0 + VAN.w * s + 9} ${y0 - 10}V${y0 + VAN.l * s + 9}`} stroke="#8b9299" strokeW={4} fill="#17181a" />
            <Label x={w / 2} y={y0 - 14} anchor="center" size={14} color="muted">Cab</Label><Rect x={x0} y={y0} w={VAN.w * s} h={VAN.l * s} fill="#2a2620" />
            {[1, 2, 3, 4, 5].map(i => <Line key={i} x1={x0 + i * VAN.w * s / 6} x2={x0 + i * VAN.w * s / 6} y1={y0} y2={y0 + VAN.l * s} stroke="#3a342b" strokeW={1} />)}
            {floor.map(f => { const o = f.layer * 5, x = x0 + f.y * s + o, y = y0 + f.x * s - o, on = f.c.id === inside.at(-1)?.id; return <Fragment key={f.c.id}><Rect x={x + 1.5} y={y + 1.5} w={f.h * s - 3} h={f.w * s - 3} r={3} fill={f.layer ? '#3a3e43' : '#2b2d30'} stroke={on ? 'accent' : '#8b9299'} strokeW={2} /><Label x={x + f.h * s / 2} y={y + f.w * s / 2} anchor="center" base="middle" size={14} weight={600} color={on ? 'accent' : 'text'}>{f.c.name}</Label></Fragment> })}
          </> }}
        </Draw>
        <Text size="sm" color="muted">{inside.length ? `${inside.length} inside${layers > 1 ? ', stacked two high' : ''}. Press one to take it out again.` : 'The van is empty.'}</Text>
      </Col>
    </Box>
  )
}
