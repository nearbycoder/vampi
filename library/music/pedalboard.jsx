export const page = { title: 'Pedalboard', icon: 'sliders', about: 'The order on the floor, and the knobs for every song', style: {
  dark: false, colors: { bg: '#d9c7a8', surface: '#e8dabf', raised: '#ccb78f', line: '#a48d62', text: '#2a2012', muted: '#67553a', accent: '#2a2012', onAccent: '#f3e7cf', bad: '#a8321c' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { md: 15 }, radius: { control: 8, card: 10 } } }
export const samples = {
  './pedals': [['Tuner', '#e9e4d8', [], 200], ['Squash', '#2f6fb7', ['Level', 'Squeeze'], 6], ['Moss Fuzz', '#5c7a3a', ['Fuzz', 'Tone', 'Level'], 4], ['Orange Drive', '#e2702a', ['Drive', 'Tone', 'Level'], 12], ['Slow Leaf', '#7c4f96', ['Rate', 'Depth'], 24], ['Echo Two', '#e7c14a', ['Time', 'Repeat', 'Mix'], 65], ['Cellar', '#33524d', ['Size', 'Mix'], 90]].map(([name, color, knobs, ma], at) => ({ name, color, knobs, ma, at })),
  './songs': [{ name: 'Glasshouse', on: ['s2', 's4', 's6'], set: { s2: [6, 4], s4: [3, 6, 7], s6: [4, 3, 3] } }, { name: 'Old Weather', on: ['s5', 's6', 's7'], set: { s5: [2, 5], s6: [7, 5, 5], s7: [8, 6] } }, { name: 'Second Shift', on: ['s3', 's4'], set: { s3: [8, 5, 6], s4: [6, 7, 6] } }] }
const POWER = 300, PAINT = ['#2f6fb7', '#5c7a3a', '#e2702a', '#7c4f96', '#e7c14a', '#33524d', '#b43a4b', '#e9e4d8'], light = c => parseInt(c.slice(1, 3), 16) * 0.3 + parseInt(c.slice(3, 5), 16) * 0.6 + parseInt(c.slice(5, 7), 16) * 0.1 > 140

function Pedal({ p, w, on, set, onTurn, onStomp, onPick, picked }) {
  const h = w * 1.55, ink = light(p.color) ? '#20180c' : '#fdf6e6', k = p.knobs.length, from = useRef(null)
  const spot = i => [w * (k === 1 ? 0.5 : k === 2 ? [0.3, 0.7][i] : [0.2, 0.8, 0.5][i]), k === 3 && i === 2 ? h * 0.35 : h * 0.19], near = e => p.knobs.map((_, i) => { const [x, y] = spot(i); return [Math.hypot(e.x - x, e.y - y), i] }).sort((a, b) => a[0] - b[0])[0]
  return (
    <Draw w={w} h={h + 14} label={p.name} cursor="pointer" onPress={e => e.y > h * 0.62 ? onStomp() : onPick()} onDrag={e => { if (e.phase === 'start') { const q = near(e); from.current = q && e.y < h * 0.5 ? { i: q[1], v: set[q[1]] ?? 5 } : null } else if (from.current && e.phase === 'move') onTurn(from.current.i, Math.round(Math.max(0, Math.min(10, from.current.v + (e.dx - e.dy) / 12)))) }}>
      <Rect x={3} y={7} w={w - 6} h={h - 2} r={9} fill="#00000038" /><Rect x={2} y={2} w={w - 4} h={h - 4} r={9} fill={p.color} stroke={picked ? '#2a2012' : '#00000030'} strokeW={picked ? 3.5 : 1.5} />
      {p.knobs.map((name, i) => { const [x, y] = spot(i), r = w * (k === 3 ? 0.11 : 0.13), a = (135 + (set[i] ?? 5) * 27) * Math.PI / 180; return <Fragment key={i}><Circle cx={x} cy={y} r={r} fill="#17130c" /><Line x1={x + Math.cos(a) * r * 0.25} y1={y + Math.sin(a) * r * 0.25} x2={x + Math.cos(a) * r * 0.9} y2={y + Math.sin(a) * r * 0.9} stroke="#ffffff" strokeW={2.6} /><Label x={x} y={y + r + 12} anchor="center" size={11} weight={600} color={ink}>{name}</Label></Fragment> })}
      <Circle cx={w / 2} cy={h * 0.585} r={4.5} fill={on ? '#ff3b2f' : '#00000055'} />{on && <Circle cx={w / 2} cy={h * 0.585} r={10} fill="#ff3b2f" opacity={0.3} />}
      <Label x={w / 2} y={h * 0.71} anchor="center" size={Math.min(17, w / p.name.length * 1.55)} weight={800} color={ink}>{p.name}</Label><Circle cx={w / 2} cy={h * 0.86} r={w * 0.115} fill="#d6d8d8" stroke="#7d8182" strokeW={2} /><Circle cx={w / 2} cy={h * 0.86} r={w * 0.07} fill="#eef0f0" />
    </Draw>
  )
}
export default function Pedalboard() {
  const pedals = useRecords('./pedals', { sort: 'at' }), songs = useRecords('./songs'), n = screen.narrow, Box = n ? Col : Row
  const [open, setOpen] = useSaved('song', 's1')
  const [pick, setPick] = useState(null)
  const song = songs.get(open) ?? songs[0], one = pedals.get(pick), i = pedals.findIndex(p => p.id === pick), ma = pedals.reduce((a, p) => a + p.ma, 0)
  const stomp = p => song && songs.put(song.id, { on: song.on.includes(p.id) ? song.on.filter(x => x !== p.id) : [...song.on, p.id] })
  const turn = (p, k, v) => song && songs.put(song.id, { set: { ...song.set, [p.id]: p.knobs.map((_, j) => j === k ? v : song.set[p.id]?.[j] ?? 5) } })
  const move = d => { const o = pedals[i + d]; if (one && o) { pedals.put(one.id, { at: o.at }); pedals.put(o.id, { at: one.at }) } }
  const chain = pedals.filter(p => song?.on.includes(p.id)).map(p => p.name)
  return (
    <Box w="fill" minH={screen.height} gap={n ? 16 : 44} pad={n ? [12, 18] : [40, 40]} align={n ? 'start' : 'center'}>
      <Col w={n ? 'fill' : 736} bg="#2b2823" radius="card" pad={n ? [8, 14] : [28, 36]} gap={n ? 12 : 20} shadow={{ y: 10, blur: 24, color: '#4a371544' }}>
        <Row w="fill" gap={n ? 7 : 16} wrap>
          {pedals.map(p => <Pedal key={p.id} p={p} w={n ? 109 : 158} on={!!song?.on.includes(p.id)} set={song?.set[p.id] ?? []} picked={p.id === pick} onPick={() => setPick(pick === p.id ? null : p.id)} onStomp={() => stomp(p)} onTurn={(k, v) => turn(p, k, v)} />)}
          {!pedals.length && <Text color="#d9c7a8">The board is bare. Add a pedal.</Text>}
        </Row>
      </Col>
      <Col grow={!n} w={n ? 'fill' : undefined} gap={n ? 14 : 22}>
      {song ? <Entry w="fill" label="Song" value={song.name} onChange={name => songs.put(song.id, { name })} size={n ? 30 : 44} weight={800} /> : <Text size={30} weight={800}>No songs yet</Text>}
      <Row w="fill" gap={8} wrap>
        {songs.map(s => <Button key={s.id} kind={s.id === song?.id ? 'primary' : 'plain'} onPress={() => setOpen(s.id)}>{s.name || 'Untitled'}</Button>)}
        <Button icon="plus" label="New song" onPress={() => setOpen(songs.add({ name: 'New song', on: song?.on ?? [], set: song?.set ?? {} }))} />{song && <Button icon="trash" label="Remove song" onPress={() => songs.remove(song.id)} />}
      </Row>
      <Text size={n ? 'md' : 'lg'} weight={600}>{chain.length ? `Guitar, ${chain.join(', ')}, amp` : 'Guitar straight into the amp'}</Text>
      <Text color={ma > POWER ? 'bad' : 'muted'} weight={600}>{ma} of {POWER} mA{ma > POWER ? ', a second supply is needed' : ''}</Text>
      {one ? <Row w="fill" gap={8} pad={14} bg="surface" radius="card" wrap enter="fade">
        <Input w={170} label="Name of the pedal" value={one.name} onChange={v => pedals.put(one.id, { name: v.slice(0, 14) })} /><Input w={210} label="Knobs, up to three" value={one.knobs.join(' ')} onChange={v => pedals.put(one.id, { knobs: v.split(' ').slice(0, 3).filter((x, k) => x || k) })} />
        <Row gap={4}><Input w={70} type="number" label="Current" value={String(one.ma)} onChange={v => pedals.put(one.id, { ma: Math.max(0, Number(v) || 0) })} /><Text color="muted">mA</Text></Row>
        <Row gap={5}>{PAINT.map(c => <Col key={c} w={28} h={28} radius={14} bg={c} border={one.color === c ? 'text' : 'line'} borderW={one.color === c ? 3 : 1} onPress={() => pedals.put(one.id, { color: c })} label={`Paint ${c}`} />)}</Row>
        <Button icon="chevron-left" label="Nearer the guitar" onPress={() => move(-1)} /><Button icon="chevron-right" label="Nearer the amp" onPress={() => move(1)} /><Button icon="trash" label="Remove pedal" onPress={() => { pedals.remove(one.id); setPick(null) }} /></Row>
        : <Col w="fill" gap={14}><Text color="muted">Press a switch to stomp, drag a knob to turn it, press a pedal to move or repaint it.</Text><Button icon="plus" onPress={() => setPick(pedals.add({ name: 'New pedal', color: PAINT[pedals.length % 8], knobs: ['Level'], ma: 10, at: pedals.length ? pedals.at(-1).at + 1 : 0 }))}>Add a pedal</Button></Col>}
      </Col>
    </Box>
  )
}
