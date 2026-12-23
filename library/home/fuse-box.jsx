export const page = { title: 'Fuse box', icon: 'plug', about: 'Which breaker is which, before the lights go out', style: {
  dark: true, colors: { bg: '#2a2d30', surface: '#34383c', raised: '#3a3e42', line: '#54595e', text: '#f1f1ec', muted: '#b0b5b8', accent: '#f2c230', onAccent: '#1c1e20', bad: '#e4572e', good: '#5fb574' },
  fonts: { body: 'condensed', title: 'condensed' }, radius: { control: 3, card: 6 }, sizes: { xs: 13, sm: 15, md: 17, lg: 20 } } }
const way = (name, amps, feeds, watts) => ({ name, amps, feeds, watts, on: true })
export const samples = { './ways': [way('Hob', 32, 'Induction hob', 7200), way('Oven', 16, 'Oven', 3200), way('Kitchen sockets', 32, 'Kettle, toaster, fridge, freezer, microwave', 4600), way('Washing', 20, 'Washing machine, dryer', 4200), way('Sockets up', 32, 'Bedrooms, landing, study desk', 1500), way('Sockets down', 32, 'Living room, hall, router', 1800),
  way('Lights up', 6, 'Bedrooms, bathroom, loft', 240), way('Lights down', 6, 'Kitchen, living room, porch', 310), way('Water heater', 20, 'Immersion heater', 3000), way('Shed', 16, 'Shed sockets and light, pond pump', 900)] }
const FEE = '#f7f7f2', DARK = '#1c1e20', isDate = d => d ? Math.round((Date.parse(today()) - Date.parse(d)) / 864e5) : null

function Breaker({ w, h, way: o, lit, dim, sel, onFlip, onPick }) {
  const over = o.watts > o.amps * 230, up = o.on
  return (
    <Draw w={w} h={h} opacity={dim ? 0.32 : 1} cursor="pointer" label={`${o.name}, ${o.amps} amps, ${o.on ? 'on' : 'off'}`} onPress={e => (e.y > h * 0.26 && e.y < h * 0.76 ? onFlip : onPick)()}>
      <Rect x={1} y={0} w={w - 2} h={h} r={3} fill={sel || lit ? 'accent' : FEE} /><Rect x={1} y={h - 5} w={w - 2} h={5} r={2} fill="#c5c5bd" />
      <Circle cx={w / 2} cy={14} r={5} fill="#b9b9b0" /><Line x1={w / 2 - 3} x2={w / 2 + 3} y1={14} y2={14} stroke={DARK} strokeW={1.5} />
      <Label x={w / 2} y={h * 0.22} anchor="center" size={Math.min(20, w * 0.3)} weight={700} color={DARK}>{'B' + o.amps}</Label>
      <Rect x={w * 0.2} y={h * 0.28} w={w * 0.6} h={h * 0.46} r={3} fill="#26292c" />
      <Rect x={w * 0.25} y={up ? h * 0.3 : h * 0.51} w={w * 0.5} h={h * 0.21} r={3} fill={up ? { from: '#5b6167', to: '#33373b' } : { from: '#33373b', to: '#5b6167' }} motion="smooth" />
      <Rect x={w * 0.34} y={up ? h * 0.33 : h * 0.67} w={w * 0.32} h={3} r={1} fill="#ffffff55" motion="smooth" />
      <Label x={w / 2} y={up ? h * 0.66 : h * 0.42} anchor="center" base="middle" size={14} weight={600} color={up ? '#5fd07c' : '#ff7a50'}>{up ? 'ON' : 'OFF'}</Label>
      <Rect x={w * 0.36} y={h * 0.81} w={w * 0.28} h={8} r={1} fill={!up ? '#9a9a92' : over ? '#e4572e' : '#3fa65a'} />
    </Draw>
  )
}

export default function FuseBox() {
  const ways = useRecords('./ways')
  const [main, setMain] = useSaved('main', true)
  const [tested, setTested] = useSaved('tested', today(-214))
  const [q, setQ] = useState('')
  const [id, setId] = useState('s3')
  const word = q.trim().toLowerCase(), found = o => word && `${o.name} ${o.feeds}`.toLowerCase().includes(word), hits = ways.filter(found)
  const one = ways.get(id), set = v => ways.put(one.id, v), per = screen.narrow ? 5 : 12, load = main ? ways.filter(o => o.on).reduce((a, o) => a + o.watts, 0) : 0
  const bw = screen.narrow ? (screen.width - 56) / 5 : 70, bh = screen.narrow ? 170 : 226, days = isDate(tested), rails = []
  for (let i = 0; i < Math.max(1, ways.length); i += per) rails.push(ways.slice(i, i + per))
  const add = () => setId(ways.add(way('Spare', 16, '', 0)))
  return (
    <Col w="fill" minH={screen.height} align="center" gap={screen.narrow ? 18 : 28} pad={screen.narrow ? [14, 18] : [40, 40]}>
      <Row w="fill" maxW={1100} gap={12} h={58} pad={[16, 0]} bg="raised" radius={4}><Icon name="search" size={22} color="accent" /><Entry grow size={screen.narrow ? 20 : 24} value={q} onChange={setQ} placeholder="What stopped working?" label="What stopped working?" />{q !== '' && <Button kind="quiet" onPress={() => setQ('')}>Done</Button>}</Row>
      {word !== '' && <Text size={24} weight={600} color={hits.length ? 'accent' : 'muted'}>{hits.length ? `Look at ${hits.map(h => `${ways.findIndex(o => o.id === h.id) + 1}, ${h.name}`).join(' or ')}` : 'Nothing in this box feeds that'}</Text>}
      <Col w="fill" maxW={1100} bg="#d3d4ce" radius={8} pad={screen.narrow ? 14 : 28} gap={screen.narrow ? 16 : 24} shadow={{ y: 20, blur: 44, color: '#00000077' }}>
        {rails.map((rail, r) => (
          <Col key={r} w="fill" gap={8}>
            <Row w="fill" gap={0} pad={screen.narrow ? 0 : [14, 14]} bg={screen.narrow ? undefined : '#8e918c'} radius={4} align="start">
              {rail.map(o => <Breaker key={o.id} w={bw} h={bh} way={o} lit={found(o)} dim={word !== '' && !found(o)} sel={o.id === id} onFlip={() => ways.put(o.id, { on: !o.on })} onPick={() => setId(o.id)} />)}
              {!screen.narrow && ways.length < 12 && <Stack w={bw} h={bh} align="center" justify="center" border="#6d706b" borderW={1.5} radius={3} onPress={add} label="Add a breaker"><Icon name="plus" size={24} color={DARK} /></Stack>}<Space />
              {!screen.narrow && r === 0 && <Stack w={110} h={bh} radius={3} bg={main ? '#c43a20' : '#6b2114'} align="center" justify="center" onPress={() => setMain(!main)} label={`Main switch, ${main ? 'on' : 'off'}`} motion="smooth"><Col w="hug" align="center" gap={4}><Text color="#ffffff" weight={700} size={22}>MAIN</Text><Text color="#ffffff" size={34} weight={700}>{main ? 'ON' : 'OFF'}</Text></Col></Stack>}
            </Row>
            <Row w="fill" gap={0} pad={screen.narrow ? 0 : [14, 0]} align="start">{rail.map(o => <Col key={o.id} w={bw} align="center" onPress={() => setId(o.id)}><Text size={screen.narrow ? 13 : 15} leading={1.15} weight={600} color={DARK} align="center" maxW={bw - 6}>{o.name}</Text></Col>)}</Row>
          </Col>
        ))}
        {screen.narrow && <Row w="fill" gap={8}><Button wide kind="danger" bg={main ? '#c43a20' : '#6b2114'} color="#ffffff" onPress={() => setMain(!main)}>Main {main ? 'on' : 'off'}</Button><Button icon="plus" onPress={add}>Breaker</Button></Row>}
      </Col>
      <Grid w="fill" maxW={1100} cols={screen.narrow ? 1 : ['fill', 330]} gap={[60, 24]}>
        {one ? <Col gap={8}>
          <Row w="fill" gap={12}><Entry grow size={30} weight={600} value={one.name} onChange={name => set({ name })} label="Name of the breaker" /><Button kind="quiet" icon="trash" label="Remove breaker" onPress={() => ways.remove(one.id)} /></Row>
          <Input value={one.feeds} onChange={feeds => set({ feeds })} placeholder="Everything that goes dark with it" label="What it feeds" />
          <Row w="fill" gap={20} wrap><Row gap={8}><Text color="muted">Amps</Text><Select value={one.amps} w={92} options={[6, 10, 13, 16, 20, 25, 32, 40, 50, 63].map(value => ({ value, label: String(value) }))} onChange={amps => set({ amps })} /></Row><Row gap={8}><Text color="muted">Watts at once</Text><Stepper value={one.watts} min={0} step={100} onChange={watts => set({ watts })} /></Row></Row>
          <Text color={one.watts > one.amps * 230 ? 'bad' : 'muted'}>{one.watts > one.amps * 230 ? `Too much: it trips above ${one.amps * 230} W` : `${one.amps * 230 - one.watts} W to spare before it trips`}</Text>
        </Col> : <Text color="muted">Tap a breaker to say what it feeds.</Text>}
        <Col gap={8}><Text size={30} weight={600}>{(load / 1000).toFixed(1)} kW if all of it runs</Text><Text color={days > 182 ? 'accent' : 'muted'}>{days < 1 ? 'Safety switch tested today.' : `Safety switch tested ${days} ${days === 1 ? 'day' : 'days'} ago${days > 182 ? '. Time to press its test button again.' : '.'}`}</Text>{days > 0 && <Button icon="check" onPress={() => setTested(today())}>Tested it now</Button>}</Col>
      </Grid>
    </Col>
  )
}
