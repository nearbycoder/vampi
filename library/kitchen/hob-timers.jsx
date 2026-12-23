export const page = { title: 'Hob', icon: 'flame', about: 'A timer on every ring', style: {
  dark: true, colors: { bg: '#050506', surface: '#101113', raised: '#1c1d20', line: '#33353a', text: '#f3f4f5', muted: '#8f949c', accent: '#ff3b1f', onAccent: '#ffffff', good: '#6fe0a0' },
  fonts: { body: 'geo', title: 'condensed' }, radius: { control: 10, card: 22 } } }
export const samples = { './rings': [
  { id: 'bl', name: 'Stock', total: 5400, end: now() + 2714e3 }, { id: 'br', name: 'Rice', total: 720, end: now() + 221e3 },
  { id: 'fl', name: 'Pasta', total: 540, left: 540 }, { id: 'oven', name: 'Potatoes', total: 3000, end: now() + 1503e3 }] }

const RINGS = [{ id: 'bl', x: 27, y: 27, r: 17, what: 'Back left' }, { id: 'br', x: 73, y: 27, r: 21, what: 'Back right' }, { id: 'fl', x: 27, y: 73, r: 21, what: 'Front left' }, { id: 'fr', x: 73, y: 73, r: 17, what: 'Front right' }]
const two = n => String(n).padStart(2, '0')
const show = s => { const a = Math.max(0, Math.ceil(s)); return a >= 3600 ? `${Math.floor(a / 3600)}:${two(Math.floor(a / 60) % 60)}:${two(a % 60)}` : `${Math.floor(a / 60)}:${two(a % 60)}` }

function Ringed({ ring, pot, side, left, on, onPress, beat }) {
  const R = ring.r / 100 * side, D = R * 2 + 24, c = D / 2, live = pot?.end, done = live && left <= 0, share = pot ? Math.max(0, Math.min(1, left / pot.total)) : 0
  return (
    <Stack x={ring.x / 100 * side - c} y={ring.y / 100 * side - c} w={D} h={D} align="center" justify="center" onPress={onPress} label={`${ring.what}${pot ? ', ' + pot.name : ''}`}>
      <Draw x={0} y={0} w={D} h={D}>
        {live && !done && <Circle cx={c} cy={c} r={R} fill="accent" opacity={0.13} />}
        {done && <Circle cx={c} cy={c} r={R} fill="good" opacity={beat ? 0.85 : 0.35} />}
        {[0.86, 0.72, 0.58].map(k => <Circle key={k} cx={c} cy={c} r={R * k} stroke={live && !done ? 'accent' : 'line'} strokeW={live ? 1.4 : 0.8} opacity={live ? 0.35 : 0.7} />)}
        <Circle cx={c} cy={c} r={R} stroke={on ? 'text' : 'line'} strokeW={on ? 2 : 1.5} />
        {share > 0 && <Arc cx={c} cy={c} r={R} from={-90} to={-90 + 359.9 * share} stroke={live ? 'accent' : 'muted'} strokeW={7} />}
      </Draw>
      <Col w="hug" align="center" gap={0} pad={[6, 3]}>
        {pot ? <><Text size={side < 400 ? 30 : 48} font="title" weight={600} leading={1}>{done ? 'Ready' : show(left)}</Text><Text size={side < 400 ? 12 : 14} color={done ? 'text' : 'muted'} lines={1} maxW={R * 1.5}>{pot.name}{!live ? ' · held' : ''}</Text></>
          : <Icon name="plus" color="muted" size={20} />}
      </Col>
    </Stack>
  )
}
export default function Hob() {
  const pots = useRecords('./rings'), time = useNow(500), small = screen.narrow
  const [at, setAt] = useState('br')
  const side = small ? screen.width - 24 : Math.min(640, screen.height - 150)
  const pot = pots.get(at), left = p => !p ? 0 : p.end ? (p.end - time) / 1000 : p.left, beat = Math.floor(time / 500) % 2 === 0
  const add = m => { if (!pot) pots.put(at, { name: 'Pan', total: m * 60, end: now() + m * 60000 }); else { const l = Math.max(0, left(pot)) + m * 60; pots.put(at, { total: Math.max(l, pot.total), ...(pot.end ? { end: now() + l * 1000 } : { left: l }) }) } }
  const hold = () => pot && (pot.end ? pots.put(at, { end: null, left: Math.max(0, left(pot)) }) : pots.put(at, { end: now() + pot.left * 1000 }))
  useKey('space', hold)
  const oven = pots.get('oven'), next = pots.filter(p => p.end && left(p) > 0).sort((a, b) => a.end - b.end), where = at === 'oven' ? 'Oven' : RINGS.find(r => r.id === at).what
  const ovenShare = oven ? Math.max(0, Math.min(1, left(oven) / oven.total)) : 0
  return (
    <Row w="fill" minH={screen.height} wrap={small} align={small ? 'start' : 'center'} justify="center" gap={small ? 20 : 56} pad={small ? 12 : 32}>
      <Col w={side} gap={12}>
        <Stack w={side} h={side} radius="card" bg={{ from: '#17181b', to: '#0a0a0c', angle: 150 }} border="line">
          <Draw x={0} y={0} w={side} h={side}><Line x1={side / 2} y1={side * 0.45} x2={side / 2} y2={side * 0.55} stroke="line" /><Line x1={side * 0.45} y1={side / 2} x2={side * 0.55} y2={side / 2} stroke="line" /></Draw>
          {RINGS.map(r => <Ringed key={r.id} ring={r} pot={pots.get(r.id)} left={left(pots.get(r.id))} side={side} on={at === r.id} beat={beat} onPress={() => setAt(r.id)} />)}
        </Stack>
        <Stack w="fill" h={64} radius={16} bg="surface" border={at === 'oven' ? 'text' : 'line'} clip onPress={() => setAt('oven')} label="Oven" justify="center">
          <Row h={64} x={0} y={0} w={side * ovenShare} bg={{ from: '#5a1a08', to: '#c23a12', angle: 90 }}><Text> </Text></Row>
          <Row w="fill" pad={[20, 0]} gap={12}><Icon name="flame" color="text" /><Text grow lines={1}>{oven ? `Oven · ${oven.name}` : 'Oven is free'}</Text><Text size={30} font="title" weight={600}>{oven ? (oven.end && left(oven) <= 0 ? 'Ready' : show(left(oven))) : ''}</Text></Row>
        </Stack>
      </Col>
      <Col w={small ? 'fill' : 340} gap={18} pad={small ? [0, 4, 30, 4] : 0}>
        <Text color="muted" size="sm">{where}</Text>
        {pot ? <Entry value={pot.name} label="What is cooking" size={34} weight={600} onChange={v => pots.put(at, { name: v })} /> : <Text size={34} weight={600}>Nothing on</Text>}
        <Grid cols={3} gap={8}>{[1, 3, 5, 10, 20, 45].map(m => <Row key={m} h={62} justify="center" radius="control" bg="raised" hover={{ bg: 'line' }} onPress={() => add(m)} label={`Add ${m} minute${m === 1 ? '' : 's'}`}><Text size={26} font="title" weight={600}>+{m}</Text></Row>)}</Grid>
        {pot && <Row w="fill" gap={8}><Row grow><Button wide size="lg" kind="primary" icon={pot.end ? 'pause' : 'play'} onPress={hold}>{pot.end ? 'Hold' : 'Start'}</Button></Row><Button size="lg" icon="refresh" label="From the top" onPress={() => pots.put(at, pot.end ? { end: now() + pot.total * 1000 } : { left: pot.total })} /><Button size="lg" icon="close" label="Take off" onPress={() => pots.remove(at)} /></Row>}
        <Col gap={0} border="line" borders="t" pad={[14, 0, 0, 0]}>
          <Text size="sm" color="muted">{next.length ? 'Next to finish' : 'No timers running'}</Text>
          {next.map((p, i) => <Row key={p.id} w="fill" h={40} onPress={() => setAt(p.id)}><Text grow lines={1} size={i ? 'md' : 'lg'}>{p.name}</Text><Text font="title" size={i ? 20 : 26} weight={600} color={i ? 'muted' : 'accent'}>{show(left(p))}</Text></Row>)}
        </Col>
      </Col>
    </Row>
  )
}
