export const page = { title: 'Line-up', icon: 'shirt', about: 'Pick eleven and drag them into shape', style: {
  dark: false, colors: { bg: '#f3f1e8', surface: '#ffffff', raised: '#e5e2d3', line: '#cfcab6', text: '#17211a', muted: '#5f6a60', accent: '#1f7a45', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'condensed' }, radius: { control: 3, card: 3 } } }
export const samples = { './squad': [
  [1, 'Okafor', 50, 92], [2, 'Reid', 85, 72], [4, 'Lindqvist', 62, 77], [5, 'Marchetti', 38, 77], [3, 'Dale', 15, 72], [8, 'Hughes', 70, 48], [6, 'Sato', 50, 57], [10, 'Novak', 30, 48],
  [7, 'Adeyemi', 82, 24], [9, 'Costa', 50, 16], [11, 'Byrne', 18, 24], [12, 'Pavlov'], [14, 'Mensah'], [16, 'Ferrer'], [19, 'Quinn'],
].map(([no, name, x, y]) => ({ id: 'p' + no, no, name, x: x ?? null, y: y ?? null })) }
const SHAPES = { '4-3-3': [4, 3, 3], '4-4-2': [4, 4, 2], '3-5-2': [3, 5, 2], '4-2-3-1': [4, 2, 3, 1], '5-3-2': [5, 3, 2] }
const spots = lines => [[50, 92], ...lines.flatMap((n, i) => Array.from({ length: n }, (_, j) => {
  const wide = n === 1 ? 0 : n === 2 ? 30 : n === 3 ? 54 : 70
  return [Math.round(50 + (n < 2 ? 0 : wide / 2 - j * wide / (n - 1))), Math.round(75 - i * 58 / (lines.length - 1) - (n > 3 && (j === 0 || j === n - 1) ? 4 : 0))]
}))]

function Pitch({ w, h, on, picked, onPick, onMove }) {
  const [held, setHeld] = useState(null)
  const X = v => v / 100 * w, Y = v => v / 100 * h, line = { stroke: '#ffffff', strokeW: 2, opacity: 0.75 }
  const near = e => on.map(p => ({ p, d: Math.hypot(X(p.x) - e.x, Y(p.y) - e.y) })).sort((a, b) => a.d - b.d).find(o => o.d < 34)?.p
  const drag = e => {
    if (e.phase === 'start') { const p = near(e); setHeld(p?.id ?? null); if (p) onPick(p.id); return }
    if (held) onMove(held, Math.round(Math.max(5, Math.min(95, e.x / w * 100))), Math.round(Math.max(4, Math.min(94, e.y / h * 100))))
    if (e.phase === 'end') setHeld(null)
  }
  return (
    <Draw w={w} h={h} radius={4} onDrag={drag} onPress={e => onPick(near(e)?.id ?? null, e.x / w * 100, e.y / h * 100)} label="Pitch" cursor="grab">
      {Array.from({ length: 10 }, (_, i) => <Rect key={i} x={0} y={i * h / 10} w={w} h={h / 10 + 1} fill={i % 2 ? '#2c8a52' : '#287f4b'} />)}
      <Rect x={12} y={12} w={w - 24} h={h - 24} {...line} />
      <Line x1={12} x2={w - 12} y1={h / 2} y2={h / 2} {...line} />
      <Circle cx={w / 2} cy={h / 2} r={w * 0.13} {...line} />
      {[0, 1].map(s => <Fragment key={s}>
        <Rect x={w * 0.22} y={s ? h - 12 - h * 0.15 : 12} w={w * 0.56} h={h * 0.15} {...line} />
        <Rect x={w * 0.36} y={s ? h - 12 - h * 0.055 : 12} w={w * 0.28} h={h * 0.055} {...line} />
      </Fragment>)}
      {on.map(p => <Fragment key={p.id}>
        <Circle cx={X(p.x)} cy={Y(p.y)} r={17} fill={p.id === picked ? '#ffd84a' : p.no === 1 ? '#17211a' : '#ffffff'} motion="spring" />
        <Label x={X(p.x)} y={Y(p.y)} anchor="center" base="middle" size={17} font="condensed" weight={700} color={p.no === 1 && p.id !== picked ? '#ffffff' : '#17211a'}>{p.no}</Label>
        <Label x={X(p.x)} y={Y(p.y) + 30} anchor="center" size={13} weight={600} color="#ffffff">{p.name}</Label>
      </Fragment>)}
    </Draw>
  )
}

export default function Lineup() {
  const squad = useRecords('./squad', { sort: 'no' })
  const [shape, setShape] = useSaved('shape', '4-3-3')
  const [picked, setPicked] = useState(null)
  const [name, setName] = useState('')
  const on = squad.filter(p => p.x !== null), bench = squad.filter(p => p.x === null), man = squad.get(picked)
  const arrange = s => {
    setShape(s)
    const places = spots(SHAPES[s]), rest = [...on].sort((a, b) => (a.no === 1 ? -1 : b.no === 1 ? 1 : Math.round((b.y - a.y) / 14) || b.x - a.x))
    rest.forEach((p, i) => places[i] && squad.put(p.id, { x: places[i][0], y: places[i][1] }))
  }
  const pick = (id, x, y) => {
    if (man && man.x === null && id && squad.get(id)?.x !== null) { const out = squad.get(id); squad.put(man.id, { x: out.x, y: out.y }); squad.put(id, { x: null, y: null }); setPicked(null) }
    else if (man && man.x === null && !id && x !== undefined && on.length < 11) { squad.put(man.id, { x, y }); setPicked(null) }
    else setPicked(id === picked ? null : id)
  }
  const add = () => { if (!name.trim()) return; let no = 2; while (squad.some(p => p.no === no)) no++; squad.add({ no, name: name.trim(), x: null, y: null }); setName('') }
  const h = screen.narrow ? 500 : Math.max(520, screen.height - 72), w = screen.narrow ? screen.width - 32 : Math.round(h * 0.76)
  const field = <Pitch w={w} h={h} on={on} picked={picked} onPick={pick} onMove={(id, x, y) => squad.put(id, { x, y })} />
  const side = (
    <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} gap={22}>
      <Col gap={2}>
        <Text font="title" size={screen.narrow ? 48 : 104} weight={700} leading={0.9} track={-1}>{shape}</Text>
        <Text color="muted">{on.length === 11 ? 'Eleven on the pitch. Drag anyone to move them.' : `${on.length} on the pitch, ${11 - on.length} still to pick`}</Text>
      </Col>
      <Row wrap gap={6}>{Object.keys(SHAPES).map(s => <Button key={s} kind={s === shape ? 'primary' : 'outline'} size="sm" onPress={() => arrange(s)}>{s}</Button>)}</Row>
      <Col gap={0}>
        <Row w="fill" pad={[0, 8]} border="text" borderW={2} borders="b"><Text weight={600} grow>Bench</Text><Text size="sm" color="muted">{man && man.x === null ? 'Now tap who comes off' : `${bench.length} players`}</Text></Row>
        {bench.map(p => (
          <Row key={p.id} w="fill" h={46} gap={12} pad={[8, 0]} border="line" borders="b" bg={picked === p.id ? '#ffd84a' : undefined}>
            <Row grow h="fill" gap={12} onPress={() => setPicked(picked === p.id ? null : p.id)} label={`Bring on ${p.name}`}><Text font="title" size={22} weight={700} w={30}>{p.no}</Text><Text weight={500}>{p.name}</Text></Row>
            <Button kind="quiet" size="sm" icon="close" label={`Remove ${p.name}`} onPress={() => squad.remove(p.id)} />
          </Row>
        ))}
        {!bench.length && <Text color="muted">Nobody on the bench.</Text>}
      </Col>
      {man && man.x !== null
        ? <Row w="fill" gap={10} pad={12} bg="raised"><Text grow weight={600}>{man.no} {man.name}</Text><Button size="sm" onPress={() => { squad.put(man.id, { x: null, y: null }); setPicked(null) }}>To the bench</Button></Row>
        : <Row w="fill" gap={8}><Input grow placeholder="New player" value={name} onChange={setName} onEnter={add} /><Button icon="plus" label="Add player" onPress={add} /></Row>}
    </Col>
  )
  return screen.narrow ? <Col gap={20} pad={16}>{field}{side}</Col> : <Row w="fill" align="start" justify="center" gap={56} pad={36}>{field}<Col w={420}>{side}</Col></Row>
}
