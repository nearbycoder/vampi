export const page = { title: 'Bone tiles', icon: 'layers', about: 'Clear a stack of tiles, two alike at a time', style: {
  dark: true, colors: { bg: '#4a1d35', surface: '#5d2a45', raised: '#713854', line: '#8a5070', text: '#f8efe0', muted: '#d3aebd', accent: '#f0c464', onAccent: '#3a1428' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 10, card: 10 } } }
export const samples = { './stacks': [{ secs: 402, helps: 2 }, { secs: 351, helps: 0 }] }

// Where each tile lies: column and row in half tiles, and its layer.
const SPOTS = (() => {
  const o = [], block = (x0, y0, w, h, z) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o.push([x0 + x * 2, y0 + y * 2, z]) }
  block(2, 0, 8, 1, 0); block(0, 2, 10, 3, 0); block(2, 8, 8, 1, 0); block(4, 2, 6, 3, 1); block(6, 3, 4, 2, 2)
  return o.sort((a, b) => a[2] - b[2] || a[1] - b[1] || b[0] - a[0])
})()
const over = SPOTS.map(([x, y, z]) => SPOTS.flatMap(([a, b, c], i) => c === z + 1 && Math.abs(a - x) < 2 && Math.abs(b - y) < 2 ? [i] : []))
const besides = d => SPOTS.map(([x, y, z]) => SPOTS.flatMap(([a, b, c], i) => c === z && a === x + d && Math.abs(b - y) < 2 ? [i] : [])), LEFT = besides(-2), RIGHT = besides(2)
const free = (i, on) => on[i] && !over[i].some(j => on[j]) && (!LEFT[i].some(j => on[j]) || !RIGHT[i].some(j => on[j]))
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
// Takes the empty stack apart two by two and paints each two alike, so there is always a way.
function build(spots, faces, rnd) {
  for (;;) {
    const on = SPOTS.map((_, i) => spots.includes(i)), face = Array(SPOTS.length).fill(-1); let ok = true
    for (const f of faces) {
      const l = spots.filter(i => free(i, on)); if (l.length < 2) { ok = false; break }
      const a = l.splice(Math.floor(rnd() * l.length), 1)[0], b = l[Math.floor(rnd() * l.length)]; on[a] = on[b] = false; face[a] = face[b] = f
    }
    if (ok) return face
  }
}
function deal(rnd = Math.random) {
  const faces = SPOTS.slice(0, SPOTS.length / 2).map((_, i) => i % 18); for (let i = faces.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [faces[i], faces[j]] = [faces[j], faces[i]] }
  return { face: build(SPOTS.map((_, i) => i), faces, rnd), on: SPOTS.map(() => true), back: [], helps: 0, secs: 0 }
}
let seed = 41; const FIRST = deal(() => (seed = seed * 16807 % 2147483647) / 2147483647)

const RINGS = [[], [[0, 0]], [[0, -1], [0, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-0.7, -1], [0.7, -1], [-0.7, 0], [0.7, 0], [-0.7, 1], [0.7, 1]], [[-0.7, -1], [0.7, -1], [-1, 0], [0, 0], [1, 0], [-0.7, 1], [0.7, 1]], [[-1, -1], [0, -1], [1, -1], [-0.6, 0], [0.6, 0], [-1, 1], [0, 1], [1, 1]], [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]]
// Nine faces of rings and nine of reeds.
const Face = ({ f, x, y, w, h }) => {
  const n = f % 9 + 1, big = n === 1 ? 0.25 : n < 4 ? 0.14 : 0.105, l = RINGS[n]
  return l.map(([a, b], k) => {
    const cx = x + w / 2 + a * w * 0.27, cy = y + h / 2 + b * h * 0.27, c = f < 9 ? ['#1b6b57', '#b02a37', '#24468c'][(k + n) % 3] : k === 0 && n % 2 ? '#b02a37' : '#1b6b57'
    return f < 9 ? <Fragment key={k}><Circle cx={cx} cy={cy} r={w * big} fill={c} /><Circle cx={cx} cy={cy} r={w * big * 0.5} fill="#f6edda" /><Circle cx={cx} cy={cy} r={w * big * 0.22} fill={c} /></Fragment>
      : <Fragment key={k}><Rect x={cx - w * 0.05} y={cy - h * (n === 1 ? 0.3 : 0.115)} w={w * 0.1} h={h * (n === 1 ? 0.6 : 0.23)} r={w * 0.05} fill={c} /><Rect x={cx - w * 0.085} y={cy - h * 0.015} w={w * 0.17} h={h * 0.03} fill={c} /></Fragment>
  })
}

export default function BoneTiles() {
  const [g, setG] = useSaved('stack', FIRST)
  const [pick, setPick] = useState(-1)
  const [hint, setHint] = useState([])
  const stacks = useRecords('./stacks')
  const { face, on } = g, left = on.filter(Boolean).length, open = useMemo(() => SPOTS.map((_, i) => free(i, on)), [on])
  const pairs = useMemo(() => { const l = SPOTS.map((_, i) => i).filter(i => open[i]); return l.flatMap((a, k) => l.slice(k + 1).filter(b => face[a] === face[b]).map(b => [a, b])) }, [open, face])
  useInterval(() => setG(v => ({ ...v, secs: v.secs + 1 })), left && g.back.length ? 1000 : null)
  const press = i => {
    if (!open[i]) return
    if (pick < 0 || pick === i || face[pick] !== face[i]) { setPick(pick === i ? -1 : i); return }
    if (left === 2) stacks.add({ secs: Math.max(1, g.secs), helps: g.helps })
    setG({ ...g, on: on.map((v, j) => v && j !== i && j !== pick), back: [...g.back, [pick, i]] }); setPick(-1); setHint([])
  }
  const undo = () => { const b = g.back.at(-1); if (b) { setG({ ...g, on: on.map((v, i) => v || b.includes(i)), back: g.back.slice(0, -1) }); setPick(-1); setHint([]) } }
  const help = () => { if (pairs.length) { setHint(pairs[0]); setG({ ...g, helps: g.helps + 1 }) } }
  // With no pair free, the tiles that are left change places, again so that they can be cleared.
  const again = () => { const spots = SPOTS.map((_, i) => i).filter(i => on[i]), seen = {}; const faces = []; spots.forEach(i => { seen[face[i]] = (seen[face[i]] ?? 0) + 1; if (seen[face[i]] % 2 === 0) faces.push(face[i]) }); setG({ ...g, face: build(spots, faces, Math.random), helps: g.helps + 1, back: [] }); setPick(-1) }
  useKey('z', undo); useKey('h', help)
  const small = screen.narrow, W = small ? screen.width - 8 : screen.width - 80, H = small ? 370 : screen.height - 150, w = Math.min(W / 10.4, H / 6.9 / 1.28), h = w * 1.28, dz = w * 0.13, x0 = (W - w * 10) / 2 + dz, y0 = (H - h * 5) / 2 + dz
  const at = i => [x0 + SPOTS[i][0] * w / 2 - SPOTS[i][2] * dz, y0 + SPOTS[i][1] * h / 2 - SPOTS[i][2] * dz]
  const stuck = left > 0 && !pairs.length, best = stacks.filter(q => !q.helps).map(q => q.secs)
  const board = (
    <Draw w={W} h={H} label="Stack" cursor="pointer" onPress={e => { for (let i = SPOTS.length - 1; i >= 0; i--) { const [x, y] = at(i); if (on[i] && e.x > x && e.x < x + w && e.y > y && e.y < y + h) { press(i); return } } }}>
      {SPOTS.map((_, i) => { if (!on[i]) return null; const [x, y] = at(i), lit = i === pick || hint.includes(i); return (
        <Fragment key={i}>
          <Rect x={x + dz * 1.6} y={y + dz * 1.8} w={w} h={h} r={w * 0.1} fill="#1f0815" opacity={0.35} />
          <Rect x={x + dz} y={y + dz} w={w - 1} h={h - 1} r={w * 0.1} fill="#1f6f5a" /><Rect x={x + dz * 0.55} y={y + dz * 0.55} w={w - 1} h={h - 1} r={w * 0.1} fill="#d8c7a2" />
          <Rect x={x} y={y} w={w - 1} h={h - 1} r={w * 0.1} fill={lit ? '#ffd873' : open[i] ? '#f9f1df' : '#dccdb0'} stroke={lit ? '#e09a1c' : '#c3b28c'} strokeW={lit ? 2.5 : 1} />
          <Face f={face[i]} x={x} y={y} w={w} h={h} />
        </Fragment>) })}
      {!left && <Label x={W / 2} y={H / 2} anchor="center" base="middle" size={small ? 40 : 90} weight={600}>Cleared</Label>}
    </Draw>
  )
  const say = !left ? `Cleared in ${clock(g.secs)}` : stuck ? 'No two alike are free' : `${left} tiles, ${pairs.length} ${pairs.length === 1 ? 'pair' : 'pairs'} free`
  const tools = <Row gap={8}>{!left ? <Button kind="primary" size="lg" onPress={() => { setG(deal()); setPick(-1); setHint([]) }}>New stack</Button> : <>{stuck ? <Button kind="primary" size="lg" onPress={again}>Mix the rest</Button> : <Button size="lg" onPress={help}>Show a pair</Button>}<Button size="lg" off={!g.back.length} onPress={undo}>Undo</Button><Button size="lg" kind="quiet" onPress={() => { setG(deal()); setPick(-1); setHint([]) }}>New stack</Button></>}</Row>
  return (
    <Col w="fill" minH={screen.height} align="center" gap={small ? 10 : 0} justify={small ? 'start' : 'between'}>
      <Row w="fill" pad={small ? [18, 18, 0, 18] : [30, 48, 0, 48]} align="end"><Col grow gap={2}><Text size={small ? 28 : 40} weight={600} leading={1.05} track={-0.5}>{say}</Text><Text size={small ? 14 : 16} color="muted">{small ? 'A tile is free if one long side is open' : 'A tile is free when nothing lies on it and its left or right side is open'}</Text></Col><Text size={small ? 24 : 36} weight={300}>{clock(g.secs)}</Text></Row>
      {board}
      <Row w={small ? undefined : 'fill'} pad={small ? [12, 4] : [0, 48, 26, 48]} justify="between">{tools}{!small && <Text size={16} color="muted">{best.length ? `Best without help ${clock(Math.min(...best))}` : `${stacks.length} cleared`}</Text>}</Row>
    </Col>
  )
}
