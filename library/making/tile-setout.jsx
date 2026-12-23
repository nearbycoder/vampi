export const page = { title: 'Tile set-out', icon: 'grid', about: 'Slide the tiles until no edge ends in a sliver', style: {
  dark: false, colors: { bg: '#d8cfbf', surface: '#fbf8f1', raised: '#e9e1d2', line: '#c9bda7', text: '#16302b', muted: '#5a6b62', accent: '#c4492b', onAccent: '#fff7ef', good: '#2f6d55' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 3, card: 3 } } }
const GLAZE = { Sea: ['#2f6f66', '#37796e', '#286459', '#41857a', '#2a6c60'], Bone: ['#efe6d2', '#e8ddc5', '#f3ecdc', '#e3d7bd', '#ece1cb'], Brick: ['#a34a35', '#ad543d', '#98422e', '#b35f47', '#a04733'], Ink: ['#24344b', '#2b3d57', '#1f2d42', '#324763', '#283a53'] }
const mod = (a, b) => ((a % b) + b) % b

export default function TileSetout() {
  const n = screen.narrow
  const [wall, setWall] = useSaved('wall', { w: 2380, h: 1560 }),
    [tile, setTile] = useSaved('tile', { w: 200, h: 100 }),
    [gap, setGap] = useSaved('joint', 3), [half, setHalf] = useSaved('half', true), [glaze, setGlaze] = useSaved('glaze', 'Sea'),
    [at, setAt] = useSaved('start', { x: 60, y: 30 }), [from, setFrom] = useState(null)
  const px = tile.w + gap, py = tile.h + gap, W = n ? screen.width : screen.width,
    H = n ? 380 : screen.height,
    u = Math.min((W - (n ? 24 : 460)) / wall.w, (H - (n ? 40 : 80)) / wall.h), ox = n ? (W - wall.w * u) / 2 : 40, oy = n ? 20 : (H - wall.h * u) / 2,
    ink = GLAZE[glaze] ?? GLAZE.Sea
  const rows = [], cuts = { left: [], right: [] }
  for (let y = mod(at.y, py) - py, r = -1; y < wall.h; y += py, r++) {
    const a = Math.max(0, y), b = Math.min(wall.h, y + tile.h); if (b - a < 1) continue
    const row = { y: a, h: b - a, tiles: [] }, shift = half && mod(r, 2) ? px / 2 : 0
    for (let x = mod(at.x + shift, px) - px; x < wall.w; x += px) { const p = Math.max(0, x), q = Math.min(wall.w, x + tile.w); if (q - p > .9) row.tiles.push([p, q - p]) }
    rows.push(row); if (row.tiles.length) { cuts.left.push(row.tiles[0][1]); cuts.right.push(row.tiles.at(-1)[1]) }
  }
  const ends = { left: Math.min(...cuts.left), right: Math.min(...cuts.right), top: rows[0].h, bottom: rows.at(-1).h },
    least = Math.min(ends.left / tile.w, ends.right / tile.w, ends.top / tile.h, ends.bottom / tile.h)
  const all = rows.flatMap(r => r.tiles.map(t => [t[1] / tile.w, r.h / tile.h])),
    whole = all.filter(([a, b]) => a > .99 && b > .99).length,
    cut = all.length - whole, buy = Math.ceil((whole + cut) * 1.05)
  // Of the ways to stand evenly about the middle, take the one whose smallest cut is largest.
  const centre = () => { const pick = (L, t, p, two) => [0, p / 2].map(s => { const start = L / 2 - t / 2 + s, left = q => { const f = mod(q, p); return f - (p - t) > 0.9 ? f - (p - t) : f < .9 || f <= p - t ? t : f }; return [start, Math.min(left(start), two ? left(start + p / 2) : Infinity)] }).sort((a, b) => b[1] - a[1])[0][0]; setAt({ x: Math.round(pick(wall.w, tile.w, px, half)), y: Math.round(pick(wall.h, tile.h, py, false)) }) }
  const drag = e => { const x = e.x / u, y = e.y / u; if (e.phase === 'start') setFrom({ x: at.x - x, y: at.y - y }); else if (from) setAt({ x: Math.round(mod(from.x + x, px * 2)), y: Math.round(mod(from.y + y, py * 2)) }) }
  const tones = {}; rows.forEach((r, i) => r.tiles.forEach(([x, w], j) => { const c = ink[(i * 7 + j * 11 + i * j * 3) % 5]; tones[c] = (tones[c] ?? '') + `M${(ox + x * u).toFixed(1)} ${(oy + r.y * u).toFixed(1)}h${(w * u).toFixed(1)}v${(r.h * u).toFixed(1)}h-${(w * u).toFixed(1)}Z` }))
  const say = least >= .5 ? 'A good start' : least >= .33 ? 'Fair, not even' : 'Slivers at the edge'
  const Edge = ({ x, y, v, of }) => { const ok = v / of >= .33; return <><Rect x={x - 25} y={y - 14} w={50} h={28} r={14} fill={ok ? 'surface' : 'accent'} />
    <Label x={x} y={y + 1} anchor="center" base="middle" size={14} weight={600} color={ok ? 'text' : 'onAccent'}>{Math.round(v)}</Label></> }
  const panel = (
    <Col w={n ? 'fill' : 330} bg="surface" pad={n ? [18, 20] : 26} gap={16} radius="card" shadow={n ? undefined : 'pop'} x={n ? undefined : W - 370} y={n ? undefined : 40}>
      <Col gap={2}><Text size={n ? 32 : 36} weight={600} leading={1.05} color={least >= .33 ? 'text' : 'accent'}>{say}</Text>
        <Text color="muted" size={15}>Smallest cut: {Math.round(least * 100)}% of a tile. Half or more looks meant.</Text></Col>
      <Button kind="primary" size="lg" wide onPress={centre}>Start from the middle</Button>
      <Row w="fill" gap={20}>{[[buy, 'to buy'], [whole, 'whole'], [cut, 'to cut']].map(([a, b]) => <Col key={b} gap={0} w="hug"><Text size={28} weight={600} leading={1.1}>{a}</Text>
        <Text color="muted" size="sm">{b}</Text></Col>)}</Row>
      <Col gap={6}>{[['Wall wide', wall.w, w => setWall({ ...wall, w }), 600, 4800, 20], ['Wall high', wall.h, h => setWall({ ...wall, h }), 400, 2800, 20], ['Joint', gap, setGap, 1, 12, 1]].map(([l, v, set, a, b, s]) => <Row key={l} w="fill" gap={10}><Text w={70}>{l}</Text>
        <Slider label={l} value={v} min={a} max={b} step={s} onChange={set} /><Text w={40} align="end" weight={600}>{v}</Text></Row>)}</Col>
      <Row wrap gap={6} w="fill">{[[200, 100], [150, 75], [150, 150], [300, 200], [600, 300]].map(([w, h]) => { const on = w === tile.w && h === tile.h; return <Row key={`${w}${h}`} h={36} pad={[10, 0]} radius={3} border={on ? 'text' : 'line'} borderW={on ? 2 : 1} onPress={() => setTile({ w, h })} label={`Tile ${w} by ${h}`}><Text weight={on ? 600 : 400}>{w}×{h}</Text></Row> })}</Row>
      <Row w="fill" gap={10}><Row grow gap={8}>{Object.entries(GLAZE).map(([k, c]) => <Col key={k} w={28} h={28} bg={c[0]} radius={3} border={k === glaze ? 'accent' : 'line'} borderW={k === glaze ? 3 : 1} onPress={() => setGlaze(k)} label={k} />)}</Row>
        <Switch checked={half} onChange={setHalf} label="Every other row by half">Brick bond</Switch></Row>
    </Col>)
  return (
    <Col w="fill" minH={screen.height}>
      <Stack w="fill" minH={H}>
        <Draw x={0} y={0} w={W} h={H} label="The wall. Drag the tiles" cursor="grab" onDrag={drag}>
          <Rect x={ox - 3} y={oy - 3} w={wall.w * u + 6} h={wall.h * u + 6} fill="#f6f1e6" />
          {Object.entries(tones).map(([c, d]) => <Path key={c} d={d} fill={c} />)}
          <Path d={`M${ox + wall.w * u / 2} ${oy - 12}V${oy + wall.h * u + 12}M${ox - 12} ${oy + wall.h * u / 2}H${ox + wall.w * u + 12}`} stroke="accent" strokeW={1.5} dash={[10, 6]} />
          <Edge x={ox + 14 + ends.left * u / 2} y={oy + wall.h * u * .3} v={ends.left} of={tile.w} />
            <Edge x={ox + wall.w * u - 14 - ends.right * u / 2} y={oy + wall.h * u * .3} v={ends.right} of={tile.w} />
          <Edge x={ox + wall.w * u * .3} y={oy + ends.top * u / 2} v={ends.top} of={tile.h} /><Edge x={ox + wall.w * u * .3} y={oy + wall.h * u - ends.bottom * u / 2} v={ends.bottom} of={tile.h} />
        </Draw>
        {!n && panel}
      </Stack>
      {n && panel}
    </Col>
  )
}
