export const page = { title: 'Seven tans', icon: 'puzzle', about: 'Fill a shape with seven cut pieces', style: {
  dark: false, colors: { bg: '#f7e27a', surface: '#ffffff', raised: '#efd455', line: '#cbb038', text: '#152a6e', muted: '#5a5f55', accent: '#2145b8', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 24, card: 0 } } }
export const samples = { './shapes': [{ name: 'House', turns: 21, secs: 164 }, { name: 'Boat', turns: 15, secs: 96 }] }

// All shapes stand on whole points; `turn` tips the finished picture.
const SHAPES = [
  ['House', 0, [[2, 0], [4, 2], [3, 2], [3, 4], [1, 4], [1, 2], [0, 2]]], ['Boat', 0, [[2, 0], [4, 2], [2, 4], [5, 4], [4, 5], [1, 5], [0, 4], [2, 4]]], ['Dog', 0, [[0, 1], [1, 0], [2, 1], [5, 1], [5, 3], [4, 3], [4, 2], [2, 2], [2, 3], [1, 3], [1, 2], [0, 2]]],
  ['Bridge', 0, [[0, 0], [3, 0], [3, 3], [2, 3], [2, 2], [1, 2], [1, 3], [0, 3]]], ['Roof', 0, [[2, 0], [4, 0], [6, 2], [0, 2]]], ['Glass', 0, [[0, 0], [4, 0], [2, 2], [4, 4], [0, 4], [2, 2]]],
  ['Arch', 0, [[1, 0], [3, 0], [4, 1], [4, 3], [3, 3], [3, 2], [2, 1], [1, 2], [1, 3], [0, 3], [0, 1]]], ['Leaf', 0, [[2, 0], [3, 1], [4, 1], [4, 2], [3, 3], [2, 3], [1, 3], [0, 2], [0, 1], [1, 1]]], ['Slant', 0, [[0, 0], [4, 0], [6, 2], [2, 2]]],
  ['Oblong', 0, [[0, 0], [4, 0], [4, 2], [0, 2]]], ['Hill', 45, [[0, 0], [4, 0], [0, 4]]], ['Square', 45, [[2, 0], [4, 2], [2, 4], [0, 2]]],
]
// Two large triangles, a middle one, two small ones, a square and a slanted piece, each about its turning point.
const TANS = [[[-1, -1], [1, -1], [-1, 1]], [[-1, -1], [1, -1], [-1, 1]], [[-1, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1], [0, 1]], [[-1, 0], [0, 0], [1, 1], [0, 1]]]
const BLUE = ['#2145b8', '#3d63d6', '#17318a', '#6d8bec', '#4c74e0', '#2b52c8', '#0f2470'], clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const spun = p => { let l = TANS[p.k]; if (p.flip) l = l.map(([x, y]) => [-x, y]); for (let r = 0; r < p.r; r++) l = l.map(([x, y]) => [-y, x]); return l }
const inside = (x, y, l) => { let odd = false; l.forEach(([a, b], k) => { const [c, d] = l[(k + 1) % l.length]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) odd = !odd }); return odd }
// Every whole square is four quarters; a shape is right when each of its quarters is covered.
const quarters = l => { const o = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) for (const [a, b] of [[0.5, 0.17], [0.83, 0.5], [0.5, 0.83], [0.17, 0.5]]) if (inside(x + a, y + b, l)) o.push([x + a, y + b]); return o }
const fresh = n => ({ n, tans: TANS.map((_, k) => ({ k, r: k % 2 ? 2 : 0, flip: false, at: null })), turns: 0, secs: 0, done: false })

export default function SevenTans() {
  const [g, setG] = useSaved('table', fresh(0))
  const [hold, setHold] = useState(null)
  const [last, setLast] = useState(0)
  const shapes = useRecords('./shapes')
  const [name, turn, line] = SHAPES[g.n], need = useMemo(() => quarters(line), [g.n]), { tans, done } = g
  useInterval(() => setG(v => ({ ...v, secs: v.secs + 1 })), !done && tans.some(p => p.at) ? 1000 : null)
  const small = screen.narrow, W = screen.width, H = small ? 580 : screen.height, u = small ? 50 : 84, floor = small ? 350 : 590, sn = turn ? Math.SQRT1_2 : 0, cs = turn ? Math.SQRT1_2 : 1
  const tip = ([x, y]) => [(x * cs - y * sn) * u, (x * sn + y * cs) * u], back = ([x, y]) => [(x * cs + y * sn) / u, (y * cs - x * sn) / u]
  const edge = line.map(tip), ex = edge.map(p => p[0]), ey = edge.map(p => p[1]), ox = (small ? W / 2 : W * 0.62) - (Math.min(...ex) + Math.max(...ex)) / 2, oy = floor / 2 + (small ? 10 : 24) - (Math.min(...ey) + Math.max(...ey)) / 2
  // Pieces not yet used lie along the bottom.
  const lying = Object.fromEntries(tans.map(p => { const l = spun(p).map(tip), xs = l.map(q => q[0]), ys = l.map(q => q[1]); return [p.k, { x0: Math.min(...xs), y0: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }] }))
  const rest = {}, lines = small ? [[0, 1, 5], [2, 6, 3, 4]] : [[0, 1, 2, 5, 6, 3, 4]]
  lines.forEach((ks, j) => { const room = small ? 105 : H - floor, free = W - (small ? 24 : 80) - ks.reduce((s, k) => s + lying[k].w, 0), gap = Math.min(40, free / (ks.length - 1)); let x = (W - ks.reduce((s, k) => s + lying[k].w, 0) - gap * (ks.length - 1)) / 2; for (const k of ks) { const b = lying[k]; rest[k] = [x - b.x0, floor + 12 + j * (room + 8) + (room - b.h) / 2 - b.y0]; x += b.w + gap } })
  const spot = p => { const [x, y] = p.at ? tip(p.at) : [rest[p.k][0] - ox, rest[p.k][1] - oy], h = hold?.k === p.k ? hold : { dx: 0, dy: 0 }; return [ox + x + h.dx, oy + y + h.dy] }
  const outline = p => { const [x, y] = spot(p); return spun(p).map(tip).map(([a, b]) => [a + x, b + y]) }
  const under = e => tans.findLast(p => inside(e.x, e.y, outline(p)))
  const settle = (list, turns) => {
    const laid = list.filter(p => p.at).map(p => spun(p).map(([x, y]) => [x + p.at[0], y + p.at[1]])), over = laid.length === 7 && need.every(([x, y]) => laid.some(l => inside(x, y, l)))
    if (over) shapes.add({ name, turns, secs: Math.max(1, g.secs) })
    setG({ ...g, tans: list, turns, done: over })
  }
  const change = (k, f) => { if (!done) settle(tans.map(p => p.k === k ? f(p) : p), g.turns + 1) }
  const press = e => { const p = under(e); if (!p) return; setLast(p.k); if (p.k !== 5) change(p.k, q => ({ ...q, r: (q.r + 1) % 4 })) }
  const drag = e => {
    if (e.phase === 'start') { const p = under(e); if (p && !done) { setHold({ k: p.k, dx: 0, dy: 0 }); setLast(p.k) } return }
    if (!hold) return
    if (e.phase === 'move') { setHold({ ...hold, dx: e.dx, dy: e.dy }); return }
    const p = tans.find(q => q.k === hold.k), [x, y] = tip(p.at ?? [0, 0]), from = p.at ? [ox + x, oy + y] : rest[p.k], to = [from[0] + e.dx, from[1] + e.dy], at = to[1] > floor + 10 ? null : back([to[0] - ox, to[1] - oy]).map(Math.round)
    setHold(null); settle([...tans.filter(q => q.k !== p.k), { ...p, at }], g.turns + 1)
  }
  const flip = () => { setLast(6); change(6, p => ({ ...p, flip: !p.flip })) }
  useKey('f', flip); useKey('r', () => last !== 5 && change(last, p => ({ ...p, r: (p.r + 1) % 4 })))
  const table = (
    <Draw w={W} h={H} label="Table" cursor={hold ? 'grabbing' : 'grab'} onPress={press} onDrag={drag}>
      <Rect x={0} y={floor} w={W} h={H - floor} fill="#efd455" />
      <Poly points={edge.map(([x, y]) => [x + ox, y + oy])} closed fill="#ffffff" />
      {tans.toSorted((a, b) => (a.k === hold?.k) - (b.k === hold?.k)).map(p => { const l = outline(p), up = hold?.k === p.k; return <Fragment key={p.k}>{up && <Poly points={l.map(([x, y]) => [x + 8, y + 14])} closed fill="#152a6e" opacity={0.18} />}<Poly points={l} closed fill={done ? '#2145b8' : BLUE[p.k]} stroke={done ? '#2145b8' : '#ffffff'} strokeW={done ? 1 : 1.5} motion={hold ? undefined : 'smooth'} /></Fragment> })}
    </Draw>
  )
  const best = shapes.filter(s => s.name === name).map(s => s.secs), made = new Set(shapes.map(s => s.name))
  const words = (
    <Col w={small ? 'fill' : 300} gap={small ? 2 : 14}>
      <Text size={small ? 40 : 76} weight={700} leading={1} track={-2}>{name}</Text>
      <Text size={small ? 15 : 18} leading={1.4} color="muted">{done ? `Made in ${clock(g.secs)}` : small ? 'Drag a piece, press it to turn it.' : 'Drag the pieces on to the white shape. Press one to turn it. All seven are used and none may overlap.'}</Text>
      {!small && <Text size={17} weight={600}>{done ? `${g.turns} moves and turns` : `${clock(g.secs)}${best.length ? `, best ${clock(Math.min(...best))}` : ''}`}</Text>}
    </Col>
  )
  const tools = <Row gap={8}>{done ? <Button kind="primary" size="lg" onPress={() => setG(fresh((g.n + 1) % SHAPES.length))}>Next shape</Button> : <Button kind="primary" size="lg" onPress={flip} tip="F">Flip the slanted one</Button>}<Button size="lg" kind="outline" onPress={() => setG(fresh(g.n))}>Clear</Button></Row>
  const list = <Row w={small ? W - 28 : 250} gap={6} wrap>{SHAPES.map(([label, tilt, l], k) => { const q = l.map(([x, y]) => tilt ? [(x - y) * 0.71, (x + y) * 0.71] : [x, y]), xs = q.map(p => p[0]), ys = q.map(p => p[1]), a = 30 / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)), mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2; return <Col key={label} w={small ? 52 : 56} h={small ? 48 : 52} align="center" justify="center" radius={8} bg={k === g.n ? '#ffffff' : undefined} onPress={() => setG(fresh(k))} label={label}><Draw w={36} h={36}><Poly points={q.map(([x, y]) => [18 + (x - mx) * a, 18 + (y - my) * a])} closed fill={made.has(label) ? 'accent' : '#bfa52f'} /></Draw></Col> })}</Row>
  return small ? <Col w="fill" minH={screen.height} gap={0}><Col w="fill" pad={[14, 16, 0, 16]}>{words}</Col>{table}<Col w="fill" gap={10} pad={[14, 14]}>{tools}{list}</Col></Col>
    : <Stack w="fill" h={H}>{table}<Col x={44} y={36} w={330} gap={20}>{words}{tools}{list}</Col></Stack>
}
