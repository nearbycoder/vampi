export const page = { title: 'Tile floor', icon: 'grid', about: 'Lay a pattern, count the tiles and the cuts', style: {
  dark: false, colors: { bg: '#f7f8f6', surface: '#ffffff', raised: '#e6ebef', line: '#c9d3db', text: '#12294a', muted: '#56687d', accent: '#1d4e9e', onAccent: '#ffffff', bad: '#a8321f' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 2, card: 0 }, sizes: { sm: 14, md: 15 } } }
const GLAZES = { Cobalt: ['#1d4e9e', '#f4f1e6', '#d9a531'], Fern: ['#2f6b4a', '#f2efe0', '#d98a4a'], Rust: ['#a8462b', '#f3e8d6', '#2c4a5e'], Ink: ['#1e2226', '#efeee9', '#9aa3a6'] }
const PATTERNS = ['Lisbon', 'Petals', 'Star', 'Chequer', 'Brick', 'Quarters']
const LAYS = { Lisbon: 'one', Petals: 'one', Star: 'one', Chequer: 'one', Brick: 'half', Quarters: 'turn' }

// A large floor is drawn as plain fields of colour, one path for each, so that all of it can be shown.
function Field({ kind, tiles, s, side, glaze }) {
  const tint = ({ c, r }) => kind === 'Chequer' ? ((c + r) % 2 ? 0 : 1) : kind === 'Brick' ? ((c * 7 + r * 5) % 4 === 0 ? 2 : (c * 3 + r) % 3 ? 0 : 1) : 1, q = side / 2
  const box = t => `M${t.x * s} ${t.y * s}h${side}v${kind === 'Brick' ? q : side}h${-side}Z`, gem = t => `M${t.x * s + q} ${t.y * s}l${q} ${q}l${-q} ${q}l${-q} ${-q}Z`
  return <>{glaze.map((f, i) => <Path key={i} d={tiles.filter(t => tint(t) === i).map(box).join('') || 'M0 0'} fill={f} />)}{!['Chequer', 'Brick'].includes(kind) && <Path d={tiles.map(gem).join('')} fill={glaze[0]} />}</>
}

// One tile at x, y with side s. The motif runs over its edges into the neighbours.
function Tile({ kind, x, y, s, c, r, glaze: [a, b, d] }) {
  const p = (u, v) => `${x + u * s} ${y + v * s}`, q = s / 2, corner = (k, f) => [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v], i) => `M${p(u, v)}L${p(u ? 1 - k : k, v)}A${k * s} ${k * s} 0 0 ${i % 2 ? 0 : 1} ${p(u, v ? 1 - k : k)}Z`).join('')
  if (kind === 'Chequer') return <Rect x={x} y={y} w={s} h={s} fill={(c + r) % 2 ? a : b} />
  if (kind === 'Brick') return <Rect x={x} y={y} w={s} h={s / 2} fill={(c * 7 + r * 5) % 4 === 0 ? d : (c * 3 + r) % 3 ? a : b} />
  if (kind === 'Quarters') { const t = (c * 3 + r * 5 + (c * r) % 7) % 4, [u, v] = [[0, 0], [1, 0], [1, 1], [0, 1]][t]; return <><Rect x={x} y={y} w={s} h={s} fill={(c + r) % 3 ? b : d} />
    <Path d={`M${p(u, v)}L${p(1 - u, v)}A${s} ${s} 0 0 ${t % 2 ? 0 : 1} ${p(u, 1 - v)}Z`} fill={a} /></> }
  if (kind === 'Petals') return <><Rect x={x} y={y} w={s} h={s} fill={b} />
    <Path d={`M${p(0, 0)}Q${p(0.75, 0.05)} ${p(1, 1)}Q${p(0.05, 0.75)} ${p(0, 0)}ZM${p(1, 0)}Q${p(0.95, 0.75)} ${p(0, 1)}Q${p(0.25, 0.05)} ${p(1, 0)}Z`} fill={a} />
      <Circle cx={x + q} cy={y + q} r={s * 0.09} fill={d} /></>
  if (kind === 'Star') return <><Rect x={x} y={y} w={s} h={s} fill={a} />
    <Path d={`M${p(0.5, 0)}L${p(0.62, 0.38)}L${p(1, 0.5)}L${p(0.62, 0.62)}L${p(0.5, 1)}L${p(0.38, 0.62)}L${p(0, 0.5)}L${p(0.38, 0.38)}Z`} fill={b} />
      <Path d={corner(0.2)} fill={d} /></>
  return <><Rect x={x} y={y} w={s} h={s} fill={b} /><Path d={corner(0.42)} fill={a} />
    <Path d={corner(0.24)} fill={b} /><Path d={corner(0.11)} fill={d} />
    <Path d={`M${p(0.5, 0.2)}L${p(0.8, 0.5)}L${p(0.5, 0.8)}L${p(0.2, 0.5)}Z`} fill={a} />
      <Path d={`M${p(0.5, 0.36)}L${p(0.64, 0.5)}L${p(0.5, 0.64)}L${p(0.36, 0.5)}Z`} fill={d} /></>
}

export default function TileFloor() {
  const [kind, setKind] = useSaved('kind', 'Lisbon')
  const [glaze, setGlaze] = useSaved('glaze', 'Cobalt')
  const [room, setRoom] = useSaved('room', { w: 230, h: 180, tile: 20, joint: 3, box: 25, price: 42 })
  const [mid, setMid] = useSaved('mid', true)
  const pitch = room.tile + room.joint / 10, tileH = kind === 'Brick' ? room.tile / 2 + room.joint / 10 : pitch, colors = GLAZES[glaze]
  // Where the first tile starts, so that both edges are cut alike.
  const start = (len, p) => { if (!mid) return 0; const n = Math.floor(len / p), rest = len - n * p; return rest < 0.5 ? 0 : (rest / 2 < p * 0.3 ? rest / 2 + p / 2 : rest / 2) - p }
  const ox = start(room.w, pitch), oy = start(room.h, tileH), tiles = []
  for (let r = 0, y = oy; y < room.h - 0.2; r++, y += tileH) for (let c = 0, x = ox - (LAYS[kind] === 'half' && r % 2 ? pitch / 2 : 0); x < room.w - 0.2; c++, x += pitch) if (x + room.tile > 0.2 && y + tileH > 0.2) tiles.push({ x, y, r, c, cut: x < -0.1 || y < -0.1 || x + room.tile > room.w + 0.1 || y + (kind === 'Brick' ? room.tile / 2 : room.tile) > room.h + 0.1 })
  const cut = tiles.filter(t => t.cut).length, need = Math.ceil(tiles.length * 1.08), boxes = Math.ceil(need / room.box), first = [ox, oy].map((o, i) => o < 0 ? [pitch, tileH][i] + o : i ? tileH : room.tile)
  const set = k => v => setRoom({ ...room, [k]: v }), many = tiles.length > 210
  const wide = screen.narrow ? screen.width : screen.width - 340, high = screen.narrow ? 360 : screen.height, s = Math.min((wide - (screen.narrow ? 32 : 96)) / room.w, (high - (screen.narrow ? 40 : 96)) / room.h)
  const floor = <Col w={wide} h={high} align="center" justify="center" bg="raised"><Draw w={room.w * s} h={room.h * s} bg="#ffffff" radius={0} label={`${kind} floor`}>{tiles.length > 330 ? <Field kind={kind} tiles={tiles} s={s} side={room.tile * s} glaze={colors} /> : tiles.map((t, i) => <Tile key={i} kind={many && kind === 'Lisbon' ? 'Petals' : kind} x={t.x * s} y={t.y * s} s={room.tile * s} c={t.c} r={t.r} glaze={colors} />)}</Draw></Col>
  const Flow = screen.narrow ? Col : Row, Size = ({ k, l, min, max, step }) => <Row w="fill"><Text grow>{l}</Text>
    <Stepper value={room[k]} min={min} max={max} step={step} onChange={set(k)} /></Row>
  return (
    <Flow w="fill" minH={screen.height} align="stretch">
      {floor}
      <Col w={screen.narrow ? 'fill' : 340} gap={22} pad={screen.narrow ? [16, 24] : [30, 36]}>
        <Col gap={2}><Text size={62} weight={600} leading={1} track={-2}>{need} tiles</Text>
          <Text>{boxes} {boxes === 1 ? 'box' : 'boxes'} of {room.box}, about €{Math.round(boxes * room.price)}</Text>
            <Text color="muted">{tiles.length - cut} whole, {cut} to cut, 8% to break</Text></Col>
        <Grid cols={3} gap={8}>{PATTERNS.map(k => <Col key={k} gap={4} onPress={() => setKind(k)} label={k}><Draw w="fill" h={66} bg="#ffffff">{({ w }) => Array.from({ length: k === 'Brick' ? 24 : 12 }, (_, i) => <Tile key={i} kind={k} x={(i % 4) * w / 3 - (k === 'Brick' && Math.floor(i / 4) % 2 ? w / 6 : 0)} y={Math.floor(i / 4) * w / (k === 'Brick' ? 6 : 3)} s={w / 3 - 1} c={i % 4} r={Math.floor(i / 4)} glaze={colors} />)}</Draw>
          <Text size="sm" weight={k === kind ? 700 : 400} color={k === kind ? 'text' : 'muted'}>{k}</Text></Col>)}</Grid>
        <Row w="fill" gap={6}>{Object.entries(GLAZES).map(([n, g]) => <Col key={n} grow gap={0} h={30} border={n === glaze ? 'text' : 'line'} borderW={2} label={n} tip={n} onPress={() => setGlaze(n)}><Row w="fill" h="fill">{g.map(c => <Col key={c} grow h="fill" bg={c} />)}</Row></Col>)}</Row>
        <Col w="fill" gap={8}><Size k="w" l="Room, cm wide" min={80} max={600} step={5} />
          <Size k="h" l="Room, cm deep" min={80} max={600} step={5} />
          <Size k="tile" l="Tile, cm" min={10} max={60} step={5} /><Size k="joint" l="Joint, mm" min={1} max={10} />
            <Size k="box" l="In a box" min={4} max={60} /><Size k="price" l="€ a box" min={5} max={200} /></Col>
        <Choice wide value={mid} options={[{ value: true, label: 'From the middle' }, { value: false, label: 'From the corner' }]} onChange={setMid} />
        <Text size="sm" color="muted">First column {first[0].toFixed(1)} cm wide, first row {first[1].toFixed(1)} cm.</Text>
      </Col>
    </Flow>
  )
}
