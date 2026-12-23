export const page = { title: 'Cast map', icon: 'users', about: 'Who loves, owes and lies to whom', style: {
  dark: false, colors: { bg: '#f4f1ea', surface: '#ffffff', raised: '#e4dfd4', line: '#cfc8b9', text: '#14213d', muted: '#5f6779', accent: '#14213d', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 20, card: 16 } } }
const TIES = { loves: '#e4572e', trusts: '#17a07a', 'lies to': '#7b4fb5', owes: '#d99a00', fears: '#14213d' }, SHAPES = ['round', 'square', 'point'], INKS = ['#e4572e', '#2f7fd1', '#f2b705', '#17a07a', '#14213d', '#e58fa8']
export const samples = {
  './cast': [['Nora', 48, 44, 0, 0], ['Idris', 76, 26, 1, 1], ['Hester', 22, 20, 2, 4], ['Tom', 24, 72, 0, 2], ['Mrs Bell', 78, 76, 1, 5], ['The buyer', 50, 86, 2, 3]].map(([name, x, y, shape, ink], i) => ({ id: 'p' + i, name, x, y, shape, ink })),
  './ties': [['p0', 'p1', 'fears'], ['p1', 'p2', 'loves'], ['p1', 'p0', 'lies to'], ['p3', 'p0', 'loves'], ['p0', 'p3', 'owes'], ['p4', 'p1', 'trusts'], ['p5', 'p4', 'lies to']].map(([from, to, kind]) => ({ from, to, kind })) }

export default function CastMap() {
  const cast = useRecords('./cast'), ties = useRecords('./ties')
  const [on, setOn] = useState('p0')
  const [kind, setKind] = useState(null)
  const [held, setHeld] = useState(null)
  const w = screen.width, h = screen.narrow ? Math.round(screen.height * 0.58) : screen.height, R = screen.narrow ? 27 : 42, room = screen.narrow ? w : w - 330
  const spot = c => held?.id === c.id ? held : c, X = c => R + 10 + spot(c).x / 100 * (room - 2 * R - 20), Y = c => R + 10 + spot(c).y / 100 * (h - 2 * R - 54)
  const me = cast.get(on), hit = e => cast.findLast(c => Math.hypot(X(c) - e.x, Y(c) - e.y) < R + 8), clamp = v => Math.max(0, Math.min(100, v))
  const drag = e => {
    if (e.phase === 'start') { const c = hit(e); if (c) setHeld({ id: c.id, x: c.x, y: c.y, x0: c.x, y0: c.y }); return }
    if (!held) return
    const at = { x: clamp(held.x0 + e.dx / (room - 2 * R - 20) * 100), y: clamp(held.y0 + e.dy / (h - 2 * R - 54) * 100) }
    if (e.phase === 'end') { cast.put(held.id, at); setHeld(null) } else setHeld({ ...held, ...at })
  }
  // With a tie in hand, the next person pressed is tied to the one in front.
  const press = e => {
    const c = hit(e)
    if (!c) return setKind(null)
    if (kind && me && c.id !== on) { const old = ties.find(t => t.from === on && t.to === c.id); if (old) ties.put(old.id, { kind }); else ties.add({ from: on, to: c.id, kind }); return setKind(null) }
    setOn(c.id); setKind(null)
  }
  const add = () => { const blank = cast.find(c => !c.name); setOn(blank ? blank.id : cast.add({ name: '', x: 20 + cast.length * 17 % 60, y: 20 + cast.length * 29 % 60, shape: cast.length % 3, ink: cast.length % INKS.length })) }
  const remove = () => { ties.filter(t => t.from === on || t.to === on).forEach(t => ties.remove(t.id)); cast.remove(on); setOn(null) }
  const nameOf = id => cast.get(id)?.name || 'someone', mine = ties.filter(t => t.from === on || t.to === on), Side = screen.narrow ? Col : Row
  return (
    <Side w="fill" minH={screen.height} align="stretch" gap={0}>
      <Draw w={room} h={h} onPress={press} onDrag={drag} cursor="pointer" label="The cast. Drag people, press one to see their ties">
        {ties.map(t => {
          const a = cast.get(t.from), b = cast.get(t.to); if (!a || !b) return null
          const x1 = X(a), y1 = Y(a), x2 = X(b), y2 = Y(b), d = Math.max(1, Math.hypot(x2 - x1, y2 - y1)), nx = -(y2 - y1) / d, ny = (x2 - x1) / d, bow = Math.min(46, d * 0.16), cx = (x1 + x2) / 2 + nx * bow, cy = (y1 + y2) / 2 + ny * bow, lit = !on || t.from === on || t.to === on
          const e = Math.max(1, Math.hypot(x2 - cx, y2 - cy)), ex = x2 - (x2 - cx) / e * (R + 7), ey = y2 - (y2 - cy) / e * (R + 7), a0 = Math.atan2(y2 - cy, x2 - cx), tip = [0, 2.6, -2.6].map(k => [ex + Math.cos(a0 + k) * (k ? 14 : 0), ey + Math.sin(a0 + k) * (k ? 14 : 0)])
          return <Fragment key={t.id}><Path d={`M${x1} ${y1}Q${cx} ${cy} ${ex} ${ey}`} stroke={TIES[t.kind]} strokeW={lit ? 4 : 2} opacity={lit ? 1 : 0.25} /><Poly points={tip} fill={TIES[t.kind]} stroke={TIES[t.kind]} closed opacity={lit ? 1 : 0.25} /></Fragment>
        })}
        {cast.map(c => { const x = X(c), y = Y(c), ink = INKS[c.ink], s = c.shape === 0 ? <Circle cx={x} cy={y} r={R} fill={ink} /> : c.shape === 1 ? <Rect x={x - R * 0.9} y={y - R * 0.9} w={R * 1.8} h={R * 1.8} fill={ink} /> : <Poly points={[[x, y - R * 1.05], [x + R * 1.1, y + R * 0.85], [x - R * 1.1, y + R * 0.85]]} fill={ink} stroke={ink} closed />
          return <Fragment key={c.id}>{c.id === on && <Circle cx={x} cy={y} r={R + 11} stroke="text" strokeW={2} dash={[4, 6]} />}{s}<Label x={x} y={y + R + (c.id === on ? 32 : 20)} anchor="center" size={screen.narrow ? 14 : 17} weight={700}>{c.name || 'Someone'}</Label></Fragment> })}
        {!cast.length && <Label x={room / 2} y={h / 2} anchor="center" size={20}>No one is on stage</Label>}
      </Draw>
      <Col w={screen.narrow ? 'fill' : 330} bg="surface" pad={screen.narrow ? [20, 20] : [30, 40]} gap={20}>
        <Row w="fill" gap={8}><Text grow size={15} color="muted">{cast.length} {cast.length === 1 ? 'person' : 'people'}, {ties.length} {ties.length === 1 ? 'tie' : 'ties'}</Text><Button kind="outline" icon="plus" onPress={add}>Someone</Button></Row>
        {me ? <>
          <Entry size={34} weight={700} value={me.name} onChange={name => cast.put(on, { name })} label="Name" placeholder="Name" />
          <Row gap={7} wrap>{INKS.map((c, i) => <Col key={c} w={28} h={28} radius={14} bg={c} border={me.ink === i ? 'text' : 'surface'} borderW={3} onPress={() => cast.put(on, { ink: i })} label={`Colour ${i + 1}`} />)}<Button kind="quiet" size="sm" onPress={() => cast.put(on, { shape: (me.shape + 1) % SHAPES.length })}>Shape</Button></Row>
          <Col w="fill" gap={8}><Text size={15}>{kind ? <Text weight={700}>{me.name || 'Someone'} {kind} … now press them</Text> : 'Tie to somebody else'}</Text><Row gap={6} wrap>{Object.entries(TIES).map(([k, c]) => <Row key={k} h={36} pad={[14, 0]} radius={18} bg={kind === k ? c : undefined} border={c} borderW={2} onPress={() => setKind(kind === k ? null : k)}><Text size={15} weight={600} color={kind === k ? '#ffffff' : 'text'}>{k}</Text></Row>)}</Row></Col>
          <Col w="fill" gap={0}>{mine.map(t => <Row key={t.id} w="fill" h={42} gap={10} border="line" borders="t"><Col w={18} h={4} bg={TIES[t.kind]} /><Text grow size={16} lines={1}>{nameOf(t.from)} {t.kind} {nameOf(t.to)}</Text><Icon name="close" size={15} color="muted" label="Cut this tie" onPress={() => ties.remove(t.id)} /></Row>)}{!mine.length && <Text size={15} color="muted">A stranger to everyone, so far.</Text>}</Col>
          <Row><Button kind="quiet" icon="trash" onPress={remove}>Write them out</Button></Row>
        </> : <Text size={18} color="muted">Press a person to see what ties them to the rest.</Text>}
      </Col>
    </Side>
  )
}
