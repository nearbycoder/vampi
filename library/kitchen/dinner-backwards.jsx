export const page = { title: 'Dinner at eight', icon: 'clock', about: 'Work back from the moment it is on the table' }
export const samples = { './dishes': [
  { name: 'Leg of lamb', steps: [['Out of the fridge', 60], ['Roast', 80], ['Rest', 25]], early: 5 }, { name: 'Roast potatoes', steps: [['Parboil', 20], ['Roast', 55]], early: 0 }, { name: 'Braised fennel', steps: [['Slice', 10], ['Braise', 40]], early: 30 },
  { name: 'Green beans', steps: [['Boil', 6]], early: 2 }, { name: 'Anchovy sauce', steps: [['Pound', 12], ['Warm', 5]], early: 45 }, { name: 'Lemon tart', steps: [['Bake', 35], ['Cool', 90]], early: 60 }] }

const clock = m => `${String(Math.floor(((m % 1440) + 1440) % 1440 / 60)).padStart(2, '0')}:${String(((m % 60) + 60) % 60).padStart(2, '0')}`
const long = d => d.steps.reduce((a, s) => a + s[1], 0)
const read = t => t.split(',').map(p => p.trim().match(/^(.*?)\s*(\d+)$/)).filter(Boolean).map(m => [m[1] || 'Cook', Math.min(1440, +m[2])])

function Bar({ d, serve, first, wide, ink, on, onPress, onShift }) {
  const was = useRef(0), total = long(d), span = serve - first, x = m => (m - first) / span * wide, from = serve - d.early - total
  const drag = e => { if (e.phase === 'start') was.current = d.early; else onShift(Math.max(0, Math.min(240, Math.round((was.current - e.dx / wide * span) / 5) * 5))) }
  let t = from
  return (
    <Row x={x(from)} y={9} w={Math.max(8, x(from + total) - x(from))} h={34} radius={7} clip gap={2} border={on ? 'text' : undefined} borderW={1.5} onPress={onPress} onDrag={drag} cursor="ew-resize" label={`${d.name}, from ${clock(from)}`} motion="smooth">
      {d.steps.map(([n, m], i) => { t += m; const w = m / span * wide; return <Row key={i} w={Math.max(2, w - 2)} h={34} pad={w > 46 ? [9, 0] : 0} bg={`${ink}/${[95, 60, 38, 25][Math.min(3, d.steps.length > 1 && i === d.steps.length - 1 && /rest|cool/i.test(n) ? 3 : i)]}`}>{w > 46 && <Text size={12} weight={500} lines={1}>{n}</Text>}</Row> })}
    </Row>
  )
}
export default function Dinner() {
  const dishes = useRecords('./dishes'), { chart } = useStyle(), small = screen.narrow
  const [serve, setServe] = useSaved('serve', 1200)
  const [done, setDone] = useSaved('done', [])
  const [at, setAt] = useState(null)
  const [name, setName] = useState('')
  const [plan, setPlan] = useState('')
  const d = new Date(useNow(20000)), time = d.getHours() * 60 + d.getMinutes()
  const first = Math.floor((Math.min(serve - 60, ...dishes.map(x => serve - x.early - long(x))) - 5) / 30) * 30
  const gutter = small ? 0 : 170, wide = Math.min(1080, screen.width - (small ? 32 : 64)) - gutter, x = m => (m - first) / (serve - first) * wide
  const every = (serve - first) / (small ? 4 : 9) > 30 ? 60 : 30, ticks = []; for (let m = Math.ceil(first / every) * every; m < serve; m += every) ticks.push(m)
  const todo = dishes.flatMap(x => { let t = serve - x.early - long(x); return x.steps.map(([n, m]) => { const s = { key: x.id + n, t, what: n, dish: x.name, id: x.id }; t += m; return s }) }).sort((a, b) => a.t - b.t)
  const next = todo.find(s => !done.includes(s.key)), add = () => { const steps = read(plan); if (name.trim() && steps.length) { dishes.add({ name: name.trim(), steps, early: 0 }); setName(''); setPlan('') } }
  const one = dishes.get(at)
  return (
    <Page maxW={1080} gap={small ? 20 : 26}>
      <Row w="fill" gap={12} align="end" wrap={small}>
        <Col grow gap={2} minW={small ? 240 : 0}><Text color="muted">{next ? `Next, ${clock(next.t)}` : 'All done'}</Text><Text size={small ? 28 : 40} weight={600} leading={1.1}>{next ? `${next.what}: ${next.dish.toLowerCase()}` : 'Sit down'}</Text></Col>
        <Row gap={4}><Button kind="quiet" icon="minus" label="Earlier" onPress={() => setServe(Math.max(360, serve - 15))} /><Col w={92} align="center" gap={0}><Text size={30} weight={600} leading={1.1}>{clock(serve)}</Text><Text size="xs" color="muted">on the table</Text></Col><Button kind="quiet" icon="plus" label="Later" onPress={() => setServe(Math.min(1425, serve + 15))} /></Row>
      </Row>
      <Col gap={0} border="line" borders="tb">
        {dishes.map((x1, i) => { const bar = <Stack w={wide} h={52}><Draw x={0} y={0} w={wide} h={52}>{ticks.map(m => <Line key={m} x1={x(m)} x2={x(m)} y1={0} y2={52} stroke="line" strokeW={1} />)}{time > first && time < serve && <Line x1={x(time)} x2={x(time)} y1={0} y2={52} stroke="accent" strokeW={2} />}</Draw><Bar d={x1} serve={serve} first={first} wide={wide} ink={chart[(i + 1) % chart.length]} on={at === x1.id} onPress={() => setAt(at === x1.id ? null : x1.id)} onShift={early => dishes.put(x1.id, { early })} /></Stack>
          return small ? <Col key={x1.id} gap={0} pad={[0, 6, 0, 0]}><Text size="sm" weight={500}>{x1.name}</Text>{bar}</Col> : <Row key={x1.id} w="fill" gap={0}><Text w={gutter} weight={500} lines={1}>{x1.name}</Text>{bar}</Row> })}
        {!dishes.length && <Empty icon="pot" title="Nothing on the stove">Name a dish below, with its steps and minutes.</Empty>}
        <Row gap={0} h={28}><Col w={gutter} h={1}> </Col><Draw w={wide} h={28}>{ticks.map(m => <Label key={m} x={x(m)} y={19} anchor={x(m) < 20 ? 'start' : 'center'} size={12} color="muted">{clock(m)}</Label>)}</Draw></Row>
      </Col>
      {one && <Row w="fill" gap={12} wrap enter="fade"><Text grow minW={200}>{one.name} is ready {one.early ? `${one.early} minutes before` : 'just in time'}. Drag its bar to move it.</Text><Button kind="danger" icon="trash" onPress={() => { dishes.remove(at); setAt(null) }}>Take it off the menu</Button></Row>}
      <Grid cols={small ? 1 : ['fill', 330]} gap={small ? 24 : 48}>
        <Grid cols={small ? 1 : 2} gap={[28, 0]}>{todo.map(s => { const ok = done.includes(s.key); return <Row key={s.key} w="fill" h={small ? 44 : 38} gap={12} opacity={ok ? 0.45 : 1} onPress={() => setDone(ok ? done.filter(k => k !== s.key) : [...done, s.key])} label={`${s.what} ${s.dish}`}><Stack w={18} h={18} radius={9} border={ok ? 'good' : 'muted'} borderW={1.5} bg={ok ? 'good' : undefined} align="center" justify="center">{ok && <Icon name="check" size={12} color="bg" />}</Stack><Text w={44} color={!ok && s.t < time ? 'bad' : 'muted'}>{clock(s.t)}</Text><Text grow lines={1}>{s.what}, {s.dish.toLowerCase()}</Text></Row> })}</Grid>
        <Col gap={10}><Input placeholder="Another dish" value={name} onChange={setName} /><Input placeholder="Chop 10, roast 40, rest 5" value={plan} onChange={setPlan} onEnter={add} /><Row gap={8}><Button icon="plus" off={!name.trim() || !read(plan).length} onPress={add}>Add to dinner</Button>{done.length > 0 && <Button kind="quiet" onPress={() => setDone([])}>Untick all</Button>}</Row></Col>
      </Grid>
    </Page>
  )
}
