export const page = { title: 'Sprint Tank', icon: 'layers', about: 'Fill a sprint until it is full, and no further', style: {
  dark: false, colors: { bg: '#dfe7e4', surface: '#f4f8f6', raised: '#cddad5', line: '#9fb3ac', text: '#0f2a2e', muted: '#547075', accent: '#0f5e63', onAccent: '#f4f8f6', bad: '#b3301a' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 8, card: 10 }, control: { h: 36, touch: 44, pad: 14 } } }
export const samples = {
  './people': [{ name: 'Leila', days: 9 }, { name: 'Oskar', days: 10 }, { name: 'Mina', days: 6 }, { name: 'Theo', days: 8 }],
  './stories': [['Pay by bank transfer', 8, 1], ['Receipts by email', 3, 2], ['Remember the last address', 2, 3], ['Refund part of an order', 5, 4], ['Show stock by shop', 5, 0], ['Gift message', 2, 0], ['Order again with one press', 3, 0], ['Weekend delivery', 8, 0], ['Compare two products', 5, 0], ['Clean up old coupons', 1, 0]].map(([name, points, at]) => ({ name, points, at })),
}
const SHADES = ['#0f5e63', '#2b7f7c', '#4f9a90', '#156a86', '#3b8ba3', '#6aa9a0']

export default function SprintTank() {
  const people = useRecords('./people'), stories = useRecords('./stories'), small = screen.narrow
  const [pace, setPace] = useSaved('pace', 0.8), [name, setName] = useState(''), [points, setPoints] = useState(3), [team, setTeam] = useState(false), [who, setWho] = useState('')
  const days = people.reduce((n, p) => n + p.days, 0), room = Math.round(days * pace), inside = stories.by('at').filter(s => s.at), waiting = stories.filter(s => !s.at)
  const sum = inside.reduce((n, s) => n + s.points, 0), over = sum - room
  const H = small ? 420 : Math.max(460, screen.height - 110), top = Math.max(room * 1.25, sum + 2, 10), unit = (H - 20) / top
  const pour = s => stories.put(s.id, { at: (inside.at(-1)?.at ?? 0) + 1 })
  const add = () => { if (name.trim() && !stories.some(s => s.name === name.trim())) stories.add({ name: name.trim(), points, at: 0 }); setName('') }
  const tankW = small ? screen.width - 40 : 460; let y = 0
  const Tank = (
    <Stack w="fill" h={H}>
      <Col x={0} y={0} w="100%" h={H} border="text" borderW={3} borders="lbr" radius={[0, 0, 26, 26]} bg="surface" clip />
      {inside.map((s, i) => {
        const h = s.points * unit; y += h
        return (
          <Row key={s.id} x={6} y={H - 6 - y} w={tankW - 12} h={Math.max(18, h - 2)} pad={[16, 0]} gap={10} bg={y / unit > room ? 'bad' : SHADES[i % 6]} radius={i ? 3 : [3, 3, 20, 20]} motion="spring" onPress={() => stories.put(s.id, { at: 0 })} label={`Take out ${s.name}`}>
            <Text grow lines={1} size={h > 34 ? 17 : 13} weight={500} color="#ffffff">{s.name}</Text><Text size={h > 34 ? 20 : 13} weight={600} color="#ffffff">{s.points}</Text>
          </Row>
        )
      })}
      <Col x={-10} y={H - 6 - room * unit} w={tankW + 20} h={3} bg="text" motion="spring" />
      <Row x={6} y={H - 6 - room * unit - 30} w={tankW - 18} h={26} pad={[10, 0]}><Text weight={600} size={15}>Full at {room}</Text></Row>
    </Stack>
  )
  return (
    <Col w="fill" minH={screen.height} pad={small ? [20, 18] : [48, 40, 40, 40]}>
      <Grid w="fill" cols={small ? 1 : [tankW, 'fill']} gap={small ? 26 : 72} align="start">
        {small ? null : Tank}
        <Col gap={small ? 18 : 24}>
          <Col gap={4}>
            <Text size={small ? 34 : 56} weight={600} leading={1} track={-1} color={over > 0 ? 'bad' : 'text'}>{over > 0 ? `${over} over` : over === 0 ? 'Exactly full' : `Room for ${-over}`}</Text>
            <Row gap={6} onPress={() => setTeam(!team)} label="Who is here" minH={small ? 40 : 28}><Text size={16} color="muted">{people.length} {people.length === 1 ? 'person' : 'people'}, {days} days, {pace.toFixed(1)} points a day</Text><Icon name={team ? 'chevron-up' : 'chevron-down'} size={16} color="muted" /></Row>
          </Col>
          {team && <Col gap={8} pad={16} bg="surface" radius={10} enter="fade">
            {people.map(p => <Row key={p.id} w="fill" gap={8}><Text grow size={15} weight={500}>{p.name}</Text><Text size={14} color="muted">days here</Text><Stepper value={p.days} max={10} onChange={days => people.put(p.id, { days })} /><Button kind="quiet" size="sm" icon="close" label={`Remove ${p.name}`} onPress={() => people.remove(p.id)} /></Row>)}
            <Input placeholder="Add someone" value={who} onChange={setWho} onEnter={() => { if (who.trim() && !people.some(p => p.name === who.trim())) people.add({ name: who.trim(), days: 10 }); setWho('') }} />
            <Row w="fill" gap={12}><Text size={14} color="muted">Points a day</Text><Col grow><Slider label="Pace" value={pace} min={0.3} max={2} step={0.1} onChange={setPace} /></Col></Row>
          </Col>}
          {small && Tank}
          <Col gap={8}>
            <Text size={15} color="muted">Waiting. Press one to pour it in, press it in the tank to take it out.</Text>
            <Row wrap gap={8} w="fill">
              {waiting.map(s => <Row key={s.id} w="hug" h={44} pad={[14, 0]} gap={12} radius={8} bg={s.points <= -over ? 'surface' : undefined} border={s.points <= -over ? 'text' : 'line'} borderW={1.5} onPress={() => pour(s)} hover={{ bg: 'raised' }} label={`Pour in ${s.name}`} enter="pop"><Text size={16} weight={500}>{s.name}</Text><Text size={16} weight={600} color="accent">{s.points}</Text></Row>)}
              {!waiting.length && <Text size={17} weight={500}>Nothing waits.</Text>}
            </Row>
          </Col>
          <Row w="fill" gap={8} wrap={small}>
            <Input grow w={small ? 'fill' : undefined} placeholder="New story" value={name} onChange={setName} onEnter={add} />
            <Choice value={points} options={[1, 2, 3, 5, 8]} onChange={setPoints} />
            <Button kind="primary" onPress={add}>Add</Button>
          </Row>
        </Col>
      </Grid>
    </Col>
  )
}
