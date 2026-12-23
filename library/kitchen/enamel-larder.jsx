export const page = { title: 'Larder', icon: 'store', about: 'Drag a tin to say how full it is', style: {
  dark: false, colors: { bg: '#cfdde6', surface: '#fcfdfb', raised: '#e9eff2', line: '#aebfcb', text: '#132a5c', muted: '#4b5f86', accent: '#1d3f94', onAccent: '#ffffff', bad: '#c2331f' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 6, card: 10 }, sizes: { md: 16, sm: 14 } } }
export const samples = { './tins': [
  { name: 'Flour', full: 0.8, holds: 2000, unit: 'g' }, { name: 'Sugar', full: 0.55, holds: 1500, unit: 'g' }, { name: 'Rice', full: 0.15, holds: 2000, unit: 'g' }, { name: 'Oats', full: 0.65, holds: 1000, unit: 'g' }, { name: 'Coffee', full: 0.1, holds: 500, unit: 'g' },
  { name: 'Red lentils', full: 0.45, holds: 1000, unit: 'g' }, { name: 'Pasta', full: 0.9, holds: 1500, unit: 'g' }, { name: 'Salt', full: 0.7, holds: 750, unit: 'g' }, { name: 'Olive oil', full: 0.35, holds: 1000, unit: 'ml' }, { name: 'Tea', full: 0.5, holds: 250, unit: 'g' }] }

const LOW = 0.2
const say = t => { const n = Math.round(t.full * t.holds / 10) * 10; return n >= 1000 ? `${+(n / 1000).toFixed(2)} ${t.unit === 'g' ? 'kg' : 'l'}` : `${n} ${t.unit}` }

function Tin({ t, on, w, onSet, onPress }) {
  const h = w * 1.22, top = 44, body = h - top - 6, low = t.full <= LOW, slot = body - 60, words = t.name.toUpperCase().split(' '), long = Math.max(...words.map(x => x.length)), size = Math.min(26, (w - 62) / long * 1.42)
  const level = e => onSet(Math.round(Math.max(0, Math.min(1, 1 - (e.y - top - 30) / slot)) * 20) / 20)
  return (
    <Draw w={w} h={h} label={`${t.name}, ${say(t)}`} cursor="ns-resize" onDrag={e => { if (e.phase !== 'start') level(e) }} onPress={onPress}>
      <Rect x={w / 2 - 13} y={5} w={26} h={12} r={6} fill="accent" />
      <Path d={`M10 ${top - 6}Q12 17 34 16H${w - 34}Q${w - 12} 17 ${w - 10} ${top - 6}Z`} fill="surface" stroke="accent" strokeW={2} />
      <Rect x={5} y={top - 8} w={w - 10} h={9} r={4} fill="accent" />
      <Rect x={9} y={top} w={w - 18} h={body} r={8} fill={{ from: '#ffffff', via: '#fbfdfc', to: '#dde7ec', angle: 100 }} stroke={on ? 'accent' : 'line'} strokeW={on ? 3 : 1} />
      <Rect x={9} y={top + body - 9} w={w - 18} h={9} r={4} fill="accent" />
      <Rect x={w - 34} y={top + 26} w={12} h={slot + 8} r={6} fill="raised" stroke="line" strokeW={1} />
      <Rect x={w - 32} y={top + 28 + (slot + 4) * (1 - t.full)} w={8} h={Math.max(6, (slot + 4) * t.full)} r={4} fill={low ? 'bad' : 'accent'} motion="smooth" />
      {words.map((x, i) => <Label key={i} x={(w - 26) / 2 + 2} y={top + body / 2 - 4 + (i - (words.length - 1) / 2) * size * 1.05} anchor="center" base="middle" size={size} weight={700} color="text" track={1}>{x}</Label>)}
      <Label x={(w - 26) / 2 + 2} y={top + body - 24} anchor="center" size={13} color={low ? 'bad' : 'muted'}>{say(t)}</Label>
    </Draw>
  )
}
export default function Larder() {
  const tins = useRecords('./tins'), small = screen.narrow
  const [at, setAt] = useState(null)
  const [name, setName] = useState('')
  const t = tins.get(at), per = small ? 2 : 5, w = small ? (screen.width - 48) / 2 : 176, low = tins.filter(x => x.full <= LOW)
  const rows = Array.from({ length: Math.ceil(tins.length / per) }, (_, i) => tins.slice(i * per, i * per + per))
  const add = () => { if (name.trim()) { tins.add({ name: name.trim(), full: 1, holds: 1000, unit: 'g' }); setName('') } }
  return (
    <Col w="fill" minH={screen.height} align="center" gap={small ? 18 : 26} pad={small ? [16, 22] : [40, 30]}>
      <Row w="fill" maxW={1010} gap={14} wrap={small} align="center">
        <Row bg="accent" pad={[18, 9]} radius="control" border="surface" borderW={3} shadow={{ y: 2, blur: 5, color: '#132a5c44' }}><Text size={26} weight={700} color="onAccent" track={2} upper>Larder</Text></Row>
        <Text grow minW={small ? 340 : 0} color={low.length ? 'bad' : 'muted'} weight={600}>{low.length ? `Running out: ${low.map(x => x.name.toLowerCase()).join(', ')}` : 'Everything is in'}</Text>
        {low.length > 0 && <Button icon="copy" onPress={() => app.copy(low.map(x => `${x.name} ${x.holds} ${x.unit}`).join('\n'))}>Copy the list</Button>}
        <Input w={small ? 180 : 170} placeholder="Another tin" value={name} onChange={setName} onEnter={add} end={<Icon name="plus" size={18} label="Add the tin" onPress={add} />} />
      </Row>
      <Col w="fill" maxW={1010} gap={small ? 14 : 24}>
        {rows.map((r, i) => (
          <Col key={i} gap={0}>
            <Row w="fill" gap={small ? 16 : 32} align="end">{r.map(x => <Tin key={x.id} t={x} w={w} on={x.id === at} onPress={() => setAt(x.id === at ? null : x.id)} onSet={full => tins.put(x.id, { full })} />)}</Row>
            <Col h={12} bg={{ from: '#ffffff', to: '#dbe5ea' }} radius={2} shadow={{ y: 6, blur: 10, color: '#132a5c2e' }}><Text> </Text></Col>
          </Col>))}
        {!tins.length && <Empty icon="store" title="Bare shelves">Name a tin above to begin.</Empty>}
      </Col>
      {t && (
        <Layer place="bottom">
          <Row wrap={small} w={small ? screen.width : 'hug'} gap={14} pad={16} bg="surface" border="accent" borderW={2} radius={small ? 0 : 'card'} shadow="card" enter="rise">
            <Input w={150} label="Name" value={t.name} onChange={v => tins.put(t.id, { name: v })} />
            <Text>holds</Text><Input w={92} label="Holds" type="number" value={String(t.holds)} onChange={v => tins.put(t.id, { holds: Math.max(0, parseFloat(v) || 0) })} />
            <Choice value={t.unit} options={['g', 'ml']} onChange={unit => tins.put(t.id, { unit })} />
            <Button kind="primary" onPress={() => { tins.put(t.id, { full: 1 }); setAt(null) }}>Filled up</Button>
            <Button kind="danger" icon="trash" label="Remove the tin" onPress={() => { tins.remove(t.id); setAt(null) }} />
            <Button kind="quiet" icon="close" label="Close" onPress={() => setAt(null)} />
          </Row>
        </Layer>)}
    </Col>
  )
}
