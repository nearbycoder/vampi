export const page = { title: 'Knives', icon: 'utensils', about: 'When each blade last met a stone', style: {
  dark: true, colors: { bg: '#2b1c14', surface: '#3a271c', raised: '#4a3325', line: '#614736', text: '#f7efe6', muted: '#c0a792', accent: '#f2b25c', onAccent: '#2b1c14', bad: '#ff8a66' },
  fonts: { body: 'geo', title: 'slab' }, radius: { control: 6, card: 6 } } }
export const samples = { './knives': [
  { id: 'k1', name: 'Gyuto', make: 'Carbon steel, 240 mm', shape: 'chef', angle: 12, every: 21, log: [{ day: today(-30), grit: '1000, 5000' }, { day: today(-11), grit: '3000' }] }, { id: 'k2', name: 'Santoku', make: 'Stainless, 170 mm', shape: 'santoku', angle: 15, every: 45, log: [{ day: today(-61), grit: '1000' }] },
  { id: 'k3', name: 'Petty', make: 'Carbon steel, 135 mm', shape: 'petty', angle: 12, every: 30, log: [{ day: today(-4), grit: '1000, 5000' }] }, { id: 'k4', name: 'Bread', make: 'Serrated, 260 mm', shape: 'bread', angle: 20, every: 365, log: [{ day: today(-140), grit: 'Ceramic rod' }] },
  { id: 'k5', name: 'Boning', make: 'Stainless, 150 mm', shape: 'boning', angle: 18, every: 60, log: [{ day: today(-52), grit: '1000' }] }] }

// Each blade hangs from its handle, edge to the left, on a field of 100 by 440.
const BLADES = {
  chef: 'M66 150H28C24 240 32 330 66 410Z', santoku: 'M68 170H22V330C24 360 44 384 68 392Z', petty: 'M62 170H44C42 240 46 300 62 336Z',
  bread: 'M66 150H38' + Array.from({ length: 22 }, (_, i) => `L${i % 2 ? 38 : 33} ${160 + i * 11}`).join('') + 'L52 412L66 412Z', boning: 'M62 170H42C44 200 52 240 50 300C50 330 56 350 62 366Z' }
const NAMES = { chef: 'Chef', santoku: 'Santoku', petty: 'Small', bread: 'Serrated', boning: 'Boning' }
const since = k => k.log.length ? Math.round((new Date(today()) - new Date(k.log.at(-1).day)) / 864e5) : 999, keen = k => Math.max(0, 1 - since(k) / k.every)
const told = d => d === 0 ? 'today' : d === 1 ? 'yesterday' : d > 900 ? 'never' : d < 60 ? `${d} days ago` : `${Math.round(d / 30)} months ago`

function Blade({ k, w, h, on, onPress }) {
  const v = keen(k), d = BLADES[k.shape] ?? BLADES.chef
  return (
    <Col w={w} align="center" gap={0} onPress={onPress} label={`${k.name}, sharpened ${told(since(k))}`} hover={{ opacity: 0.9 }}>
      <Draw w={w} h={h} view={[100, 440]}>
        <Path d={d} fill="#000000" opacity={0.35} />
        <Path d={d} fill={{ from: '#fbfcfd', via: '#c3cad0', to: '#8d979f', angle: 90 }} />
        <Path d={d} stroke={v < 0.12 ? 'bad' : v < 0.4 ? 'accent' : '#ffffff'} strokeW={on ? 2.4 : 1.2} />
        <Rect x={40} y={134} w={28} h={18} fill="#a6aeb4" />
        <Rect x={41} y={4} w={27} h={134} r={9} fill={on ? { from: '#c98645', to: '#8d5423', angle: 90 } : { from: '#6f4a31', to: '#3f2818', angle: 90 }} />
        {[28, 72, 116].map(y => <Circle key={y} cx={54} cy={y} r={3.4} fill="#d8c3a2" />)}
      </Draw>
    </Col>
  )
}
function Angle({ deg }) {
  const a = deg * 3 * Math.PI / 180 // drawn three times as steep, so that a degree can be seen
  return <Draw w={150} h={64} label={`${deg} degrees`}><Line x1={4} x2={146} y1={56} y2={56} stroke="line" strokeW={6} /><Line x1={14} y1={52} x2={14 + Math.cos(a) * 120} y2={Math.max(4, 52 - Math.sin(a) * 60)} stroke="#d5dbe0" strokeW={5} /></Draw>
}
export default function Rack() {
  const knives = useRecords('./knives'), small = screen.narrow
  const [at, setAt] = useState('k2')
  const [grit, setGrit] = useState('1000')
  const k = knives.get(at) ?? knives[0], due = knives.filter(x => keen(x) < 0.12), put = f => knives.put(k.id, f)
  const w = small ? Math.max(66, (screen.width - 20) / Math.max(5, knives.length)) : 130, h = small ? 300 : 440
  const fresh = () => setAt(knives.add({ name: 'New knife', make: '', shape: 'chef', angle: 15, every: 30, log: [] }))
  return (
    <Col w="fill" minH={screen.height} gap={0} bg={{ from: '#35231a', to: '#21150e' }}>
      <Row w="fill" pad={small ? [16, 16] : [56, 26]} gap={16}><Text size={small ? 24 : 34} font="title" weight={600} leading={1.1} grow>{due.length ? `${due.map(x => x.name).join(' and ')} ${due.length > 1 ? 'are' : 'is'} due` : 'All sharp'}</Text>{knives.length < 9 && <Button icon="plus" kind="outline" onPress={fresh}>Knife</Button>}</Row>
      <Stack w="fill" h={h + 10}>
        <Col x={small ? 0 : 56} y={small ? 26 : 40} w={screen.width - (small ? 0 : 112)} h={small ? 44 : 62} radius={small ? 0 : 6} bg={{ from: '#1c1c1e', via: '#3a3b3f', to: '#141416' }} shadow={{ y: 8, blur: 16, color: '#00000088' }}><Text> </Text></Col>
        <Scroll dir="x" w="fill" pad={[small ? 8 : 90, 0]} gap={small ? 0 : 40}>{knives.map(x => <Blade key={x.id} k={x} w={w} h={h} on={x.id === k?.id} onPress={() => setAt(x.id)} />)}</Scroll>
      </Stack>
      {!k ? <Empty icon="utensils" title="A bare strip" /> : (
        <Grid cols={small ? 1 : [330, 'fill', 300]} gap={small ? 22 : 56} pad={small ? [16, 20] : [56, 24]}>
          <Col gap={6}>
            <Entry label="Knife" value={k.name} size={32} font="title" weight={600} onChange={name => put({ name })} /><Entry label="Steel and length" placeholder="Steel and length" value={k.make} color="muted" onChange={make => put({ make })} />
            <Space h={6} />
            <Row gap={6} w="fill" wrap>{Object.keys(BLADES).map(s => <Row key={s} h={34} pad={[10, 0]} radius="control" bg={s === k.shape ? 'accent' : 'surface'} onPress={() => put({ shape: s })}><Text size="sm" weight={600} color={s === k.shape ? 'onAccent' : 'text'}>{NAMES[s]}</Text></Row>)}</Row>
          </Col>
          <Col gap={12}>
            <Row w="fill" gap={12} align="end"><Text size={small ? 34 : 44} weight={600} leading={1} color={keen(k) < 0.12 ? 'bad' : 'text'} grow>{told(since(k))}</Text></Row>
            <Progress value={keen(k)} h={5} color={keen(k) < 0.12 ? 'bad' : 'accent'} />
            <Row w="fill" gap={10}><Text color="muted" grow>Back to the stone every</Text><Text w={64} align="end">{k.every} days</Text><Button size="sm" kind="quiet" icon="minus" label="More often" off={k.every <= 7} onPress={() => put({ every: Math.max(7, k.every - 7) })} /><Button size="sm" kind="quiet" icon="plus" label="Less often" onPress={() => put({ every: k.every + 7 })} /></Row>
            <Row w="fill" gap={8}><Input grow placeholder="Grits used" value={grit} onChange={setGrit} /><Button kind="primary" size="lg" onPress={() => put({ log: [...k.log.filter(l => l.day !== today()), { day: today(), grit: grit.trim() || 'Strop' }] })}>Sharpened today</Button></Row>
          </Col>
          <Col gap={8}>
            <Row w="fill" align="end" gap={8}><Angle deg={k.angle} /><Col grow gap={0} align="end"><Text size={28} weight={600} leading={1}>{k.angle}°</Text><Text size="sm" color="muted">a side</Text></Col></Row>
            <Slider value={k.angle} min={8} max={25} onChange={angle => put({ angle })} label="Angle" />
            {[...k.log].reverse().slice(0, 3).map(l => <Row key={l.day} w="fill" gap={10}><Text grow lines={1}>{l.grit}</Text><Text color="muted" size="sm">{l.day.slice(8)}.{l.day.slice(5, 7)}.</Text></Row>)}
            <Row><Button kind="quiet" size="sm" icon="trash" onPress={() => knives.remove(k.id)}>Take off the rack</Button></Row>
          </Col>
        </Grid>)}
    </Col>
  )
}
