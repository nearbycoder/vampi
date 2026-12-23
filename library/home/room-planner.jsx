export const page = { title: 'Room planner', icon: 'ruler', about: 'Furniture on paper first', style: {
  colors: { bg: '#143f73', surface: '#1b4a82', raised: '#255892', line: '#5f8cbf', text: '#eef5ff', muted: '#b3cdeb', accent: '#ffd36b', warn: '#ffb48a' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 13, sm: 15, md: 16, lg: 19, title: 30 }, radius: { control: 0 } } }
export const samples = { './things': [
  { kind: 'Bed', x: 180, y: 0, r: 0 }, { kind: 'Wardrobe', x: 470, y: 0, r: 1 }, { kind: 'Desk', x: 0, y: 0, r: 3 },
  { kind: 'Chair', x: 75, y: 45, r: 0 }, { kind: 'Rug', x: 160, y: 225, r: 0 }, { kind: 'Armchair', x: 430, y: 300, r: 2 }, { kind: 'Plant', x: 475, y: 230, r: 0 }] }

// Width, depth in centimetres, then what is drawn inside: x, y, w, h, corner.
const KINDS = {
  Bed: [160, 200, [[8, 8, 68, 40, 8], [84, 8, 68, 40, 8], [0, 60, 160, 1], [0, 74, 160, 1]]], Sofa: [220, 90, [[0, 0, 220, 20], [0, 20, 18, 70], [202, 20, 18, 70], [110, 20, 1, 70]]],
  Armchair: [85, 85, [[0, 0, 85, 18], [0, 18, 15, 67], [70, 18, 15, 67]]], Table: [160, 90, [[6, 6, 148, 78]]], Chair: [45, 45, [[0, 0, 45, 8]]], Desk: [140, 70, [[100, 0, 40, 70], [40, 4, 34, 5]]],
  Wardrobe: [150, 60, [[0, 50, 150, 1], [75, 50, 1, 10]]], Bookcase: [90, 30, [[45, 0, 1, 30]]], Rug: [240, 170, [[10, 10, 220, 150]]], Plant: [45, 45, [[11, 11, 23, 23, 12]]] }
const sizeOf = t => { const [w, d] = KINDS[t.kind]; return t.r % 2 ? [d, w] : [w, d] }
const inside = (t, [u, v, a, b, c = 0]) => { const [w, d] = KINDS[t.kind]
  return [[t.x + u, t.y + v, a, b, c], [t.x + d - v - b, t.y + u, b, a, c], [t.x + w - u - a, t.y + d - v - b, a, b, c], [t.x + v, t.y + w - u - a, b, a, c]][t.r] }
const hits = (a, b) => { const [w, h] = sizeOf(a), [p, q] = sizeOf(b); return a.x < b.x + p && b.x < a.x + w && a.y < b.y + q && b.y < a.y + h }

export default function RoomPlanner() {
  const things = useRecords('./things')
  const [room, setRoom] = useSaved('room', { w: 530, d: 410 })
  const [name, setName] = useSaved('name', 'Bedroom')
  const [picked, setPicked] = useState(null)
  const [drag, setDrag] = useState(null)
  const all = things.map(t => drag?.id === t.id ? { ...t, x: drag.x, y: drag.y } : t)
  const one = all.find(t => t.id === picked)
  const keep = (t, x, y) => { const [w, h] = sizeOf(t); return { x: Math.max(0, Math.min(room.w - w, Math.round(x / 5) * 5)), y: Math.max(0, Math.min(room.d - h, Math.round(y / 5) * 5)) } }
  const solid = all.filter(t => t.kind !== 'Rug')
  const wrong = t => t.kind !== 'Rug' && (solid.some(o => o.id !== t.id && !(t.kind === 'Chair' || o.kind === 'Chair') && hits(t, o)) || (t.x < 80 && t.y + sizeOf(t)[1] > room.d - 80))
  const used = solid.reduce((a, t) => a + sizeOf(t)[0] * sizeOf(t)[1], 0) / (room.w * room.d)
  const fit = (w, h) => { const m = screen.narrow ? 44 : 84, s = Math.min((w - m * 2) / room.w, (h - m * 2) / room.d); return { s, l: (w - room.w * s) / 2, t: (h - room.d * s) / 2 } }
  const hold = e => {
    const { s, l, t } = fit(e.w, e.h), x = (e.x - l) / s, y = (e.y - t) / s
    if (e.phase === 'end') { if (drag) things.put(drag.id, { x: drag.x, y: drag.y }); setDrag(null); return }
    if (e.phase === 'move' && drag) { setDrag({ ...drag, ...keep(all.find(o => o.id === drag.id), x - drag.dx, y - drag.dy) }); return }
    const hit = [...all].sort((a, b) => (a.kind === 'Rug') - (b.kind === 'Rug')).find(o => { const [a, b] = sizeOf(o); return x >= o.x && x <= o.x + a && y >= o.y && y <= o.y + b })
    setPicked(hit?.id ?? null)
    if (e.phase === 'start' && hit) setDrag({ id: hit.id, x: hit.x, y: hit.y, dx: x - hit.x, dy: y - hit.y })
  }
  const add = kind => setPicked(things.add({ kind, r: 0, ...keep({ kind, r: 0 }, room.w / 2 - KINDS[kind][0] / 2, room.d / 2 - KINDS[kind][1] / 2) }))
  const turn = () => { const t = { ...one, r: (one.r + 1) % 4 }; things.put(one.id, { r: t.r, ...keep(t, t.x, t.y) }) }
  const plan = ({ w, h }) => {
    const { s, l, t } = fit(w, h), X = x => l + x * s, Y = y => t + y * s, R = X(room.w), B = Y(room.d)
    let grid = ''
    for (let x = l % (50 * s); x < w; x += 50 * s) grid += `M${x} 0V${h}`
    for (let y = t % (50 * s); y < h; y += 50 * s) grid += `M0 ${y}H${w}`
    const [ow, oh] = one ? sizeOf(one) : [], mx = one?.x + ow / 2, my = one?.y + oh / 2
    const gaps = one && [[0, my, one.x, my], [one.x + ow, my, room.w, my], [mx, 0, mx, one.y], [mx, one.y + oh, mx, room.d]]
    return (
      <>
        <Path d={grid} stroke="line/25" strokeW={1} />
        <Rect x={l - 7} y={t - 7} w={R - l + 14} h={B - t + 14} stroke="text" /><Rect x={l} y={t} w={R - l} h={B - t} stroke="text" strokeW={2.5} />
        <Rect x={X(room.w * 0.34)} y={t - 7} w={room.w * 0.32 * s} h={7} fill="bg" stroke="text" />
        <Rect x={l - 8} y={Y(room.d - 80)} w={9} h={80 * s} fill="bg" />
        <Path d={`M${l} ${B}H${X(80)}A${80 * s} ${80 * s} 0 0 0 ${l} ${Y(room.d - 80)}`} stroke="muted" strokeW={1.2} dash={[4, 4]} />
        {[...all].sort((a, b) => (b.kind === 'Rug') - (a.kind === 'Rug')).map(o => {
          const [a, b] = sizeOf(o), c = o.id === picked ? 'accent' : wrong(o) ? 'warn' : 'text'
          return (
            <Fragment key={o.id}>
              <Rect x={X(o.x)} y={Y(o.y)} w={a * s} h={b * s} r={o.kind === 'Plant' ? 99 : 2} fill={o.kind === 'Rug' ? 'none' : o.id === picked ? 'accent/18' : 'surface'} stroke={c} strokeW={1.8} dash={o.kind === 'Rug' ? [6, 5] : undefined} />
              {KINDS[o.kind][2].map((q, i) => { const [x, y, p, z, k] = inside(o, q); return <Rect key={i} x={X(x)} y={Y(y)} w={Math.max(1, p * s)} h={Math.max(1, z * s)} r={k * s} stroke={c} strokeW={1} /> })}
              {Math.min(a, b) * s > 40 && !/Plant|Arm/.test(o.kind) && <Label x={X(o.x + a / 2)} y={Y(o.y + (o.kind === 'Bed' ? 0.65 : o.kind === 'Rug' ? 0.8 : 0.5) * b)} anchor="center" base="middle" size={13} color={c} track={1}>{o.kind.toUpperCase()}</Label>}
            </Fragment>
          )
        })}
        {gaps?.map(([a, b, c, d], i) => Math.hypot(c - a, d - b) > 12 && (
          <Fragment key={i}>
            <Path d={`M${X(a)} ${Y(b)}L${X(c)} ${Y(d)}`} stroke="accent" strokeW={1} dash={[3, 3]} />
            <Label x={X((a + c) / 2) + (i > 1 ? 6 : -8)} y={Y((b + d) / 2) - (i > 1 ? 0 : 6)} size={13} color="accent">{Math.round(Math.hypot(c - a, d - b))}</Label>
          </Fragment>
        ))}
        <Path d={`M${l} ${B + 26}H${R}M${R + 26} ${t}V${B}`} stroke="muted" strokeW={1} />
        <Path d={[[l, B + 26], [R, B + 26], [R + 26, t], [R + 26, B]].map(([x, y]) => `M${x - 5} ${y + 5}l10 -10`).join('')} stroke="text" />
        {[[(l + R) / 2, B + 26, room.w], [R + 26, (t + B) / 2, room.d]].map(([x, y, v], i) => <Fragment key={i}><Rect x={x - 22} y={y - 10} w={44} h={20} fill="bg" /><Label x={x} y={y} anchor="center" base="middle" size={15}>{(v / 100).toFixed(2)}</Label></Fragment>)}
      </>
    )
  }
  const bad = one && wrong(one)
  const block = (
    <Col w={screen.narrow ? 'fill' : 320} h={screen.narrow ? undefined : 'fill'} border="text" borders={screen.narrow ? 't' : 'l'} borderW={2}>
      <Col gap={2} pad={20} border="text" borders="b"><Text size="sm" color="muted" upper>Squares of 50 cm</Text><Entry value={name} onChange={setName} size="lg" weight={600} label="Room" /></Col>
      <Row w="fill" pad={20} gap={16} border="text" borders="b">
        {[['w', 'Width'], ['d', 'Depth']].map(([k, l]) => <Col key={k} grow gap={6}><Text size="sm">{l}</Text><Stepper value={room[k]} min={220} max={900} step={10} onChange={v => setRoom({ ...room, [k]: v })} /></Col>)}
      </Row>
      <Row w="fill" pad={[20, 14]} border="text" borders="b"><Text grow>{(room.w * room.d / 10000).toFixed(1)} m²</Text><Text color="muted">{Math.round((1 - used) * 100)}% of the floor is free</Text></Row>
      <Col w="fill" pad={20} gap={12} border="text" borders="b" minH={130}>
        {one ? <>
          <Row w="fill"><Text size="lg" weight={600} grow>{one.kind}</Text><Text>{sizeOf(one).join(' × ')} cm</Text></Row>
          <Text color={bad ? 'warn' : 'muted'}>{bad ? 'Something is in the way' : `${one.x} cm from the left, ${one.y} from the top`}</Text>
          <Row gap={8}><Button icon="refresh" kind="outline" onPress={turn}>Turn</Button><Button icon="trash" kind="quiet" onPress={() => things.remove(one.id)}>Remove</Button></Row>
        </> : <Text color="muted">Drag a piece, or tap one to measure it.</Text>}
      </Col>
      <Col w="fill" pad={20} gap={10}>
        <Text size="sm" color="muted" upper>Bring in</Text>
        <Row wrap gap={6}>{Object.keys(KINDS).map(k => <Button key={k} size="sm" onPress={() => add(k)}>{k}</Button>)}</Row>
      </Col>
    </Col>
  )
  const draw = <Draw grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} h={screen.narrow ? 390 : screen.height} onDrag={hold} onPress={e => hold({ ...e, phase: 'tap' })} label="Plan">{plan}</Draw>
  return screen.narrow ? <Col w="fill">{draw}{block}</Col> : <Row w="fill" h={screen.height} align="stretch">{draw}{block}</Row>
}
