export const page = { title: 'Mirror room', icon: 'lightbulb', about: 'Set mirrors so that one beam lights every glass', style: {
  dark: true, colors: { bg: '#0b0d10', surface: '#15191e', raised: '#20262d', line: '#2f3740', text: '#eef3f1', muted: '#8b98a1', accent: '#54f0a4', onAccent: '#07130d' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 4, card: 4 } } }
export const samples = { './rooms': [{ room: 1, mirrors: 2 }, { room: 2, mirrors: 2 }, { room: 3, mirrors: 3 }] }

const N = 9, LAST = 40, DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], BEND = { '/': [3, 2, 1, 0], '\\': [1, 0, 3, 2] } // ways: right, down, left, up
// Follows the beam: the cells it crosses and the way it leaves the room.
function shine(from, walls, mirrors) {
  let { x, y, d } = from; const cells = [], seen = new Set(), turns = [[x - DX[d] * 0.5, y - DY[d] * 0.5]]
  while (x >= 0 && y >= 0 && x < N && y < N) {
    const i = y * N + x, key = i * 4 + d
    if (walls.includes(i)) { turns.push([x - DX[d] * 0.5, y - DY[d] * 0.5]); return { cells, turns } }
    if (seen.has(key)) break
    seen.add(key); cells.push(i)
    if (mirrors[i]) { turns.push([x, y]); d = BEND[mirrors[i]][d] }
    x += DX[d]; y += DY[d]
  }
  turns.push([x - DX[d] * 0.5, y - DY[d] * 0.5])
  return { cells, turns }
}
// A room is built from its answer: the beam is bent where it runs, then glasses are put in its way.
function build(room) {
  let s = room * 7907 + 11
  const r = k => Math.floor((s = s * 16807 % 2147483647) / 2147483647 * k), want = Math.min(8, 2 + Math.floor(room / 4))
  for (;;) {
    const side = r(4), k = 1 + r(N - 2), from = [{ x: 0, y: k, d: 0 }, { x: k, y: 0, d: 1 }, { x: N - 1, y: k, d: 2 }, { x: k, y: N - 1, d: 3 }][side], walls = [], mirrors = {}
    while (walls.length < 5 + r(5)) { const i = r(N * N); if (i !== from.y * N + from.x && !walls.includes(i)) walls.push(i) }
    let last = 0
    for (let m = 0; m < want; m++) { const { cells } = shine(from, walls, mirrors), open = cells.map((c, i) => [c, i]).filter(([c, i]) => i >= last + 2 && !mirrors[c] && cells.indexOf(c) === cells.lastIndexOf(c)); if (!open.length) break; const [c, i] = open[r(Math.min(open.length, 5))]; mirrors[c] = r(2) ? '/' : '\\'; last = i }
    const { cells } = shine(from, walls, mirrors)
    if (Object.keys(mirrors).length < want || !Object.keys(mirrors).every(c => cells.includes(Number(c)))) continue
    // One glass on each straight run, so that every mirror is needed.
    const glass = [], runs = [[]]; cells.forEach(c => { if (mirrors[c]) runs.push([]); else runs.at(-1).push(c) })
    runs.forEach((l, i) => { const f = l.filter(c => !glass.includes(c) && cells.indexOf(c) === cells.lastIndexOf(c)); if (i && f.length) glass.push(f[r(f.length)]) })
    if (glass.length < want) continue
    return { from, walls, glass, answer: mirrors, want }
  }
}

export default function MirrorRoom() {
  const [g, setG] = useSaved('room', { room: 4, set: {} })
  const rooms = useRecords('./rooms')
  const { from, walls, glass, answer, want } = useMemo(() => build(g.room), [g.room]), { cells, turns } = useMemo(() => shine(from, walls, g.set), [g]), used = Object.keys(g.set).length, lit = glass.filter(c => cells.includes(c)), done = lit.length === glass.length, rec = rooms.find(r => r.room === g.room)
  const change = set => {
    const n = Object.keys(set).length, on = shine(from, walls, set).cells
    if (glass.every(c => on.includes(c))) { if (!rec) rooms.add({ room: g.room, mirrors: n }); else if (n < rec.mirrors) rooms.put(rec.id, { mirrors: n }) }
    setG({ ...g, set })
  }
  const press = i => { if (walls.includes(i) || glass.includes(i) || done) return; const { [i]: now, ...rest } = g.set; if (!now && used === want) return; change(now === '\\' ? rest : { ...g.set, [i]: now ? '\\' : '/' }) }
  const go = n => setG({ room: n, set: {} })
  const help = () => { const next = Object.entries(answer).find(([c, m]) => g.set[c] !== m); if (!next) return; const set = { ...g.set, [next[0]]: next[1] }, extra = Object.keys(set).filter(c => !answer[c]); if (Object.keys(set).length > want) delete set[extra[0]]; change(set) }
  const small = screen.narrow, size = small ? screen.width : screen.height, m = small ? 18 : 40, c = (size - m * 2) / N, P = ([x, y]) => [m + (x + 0.5) * c, m + (y + 0.5) * c], path = turns.map((p, i) => (i ? 'L' : 'M') + P(p).join(' ')).join('')
  const at = i => P([i % N, Math.floor(i / N)]), [sx, sy] = P([from.x - DX[from.d] * 0.72, from.y - DY[from.d] * 0.72])
  const room = (
    <Draw w={size} h={size} label="Room" cursor="pointer" onPress={e => { const x = Math.floor((e.x - m) / c), y = Math.floor((e.y - m) / c); if (x >= 0 && y >= 0 && x < N && y < N) press(y * N + x) }}>
      <Rect x={m} y={m} w={c * N} h={c * N} fill="#12161b" />
      {Array.from({ length: N * N }, (_, i) => <Circle key={i} cx={at(i)[0]} cy={at(i)[1]} r={small ? 1.2 : 1.8} fill="#35404a" />)}
      {walls.map(i => <Fragment key={'w' + i}><Rect x={at(i)[0] - c / 2 + 1} y={at(i)[1] - c / 2 + 1} w={c - 2} h={c - 2} fill="#2b333c" /><Rect x={at(i)[0] - c / 2 + 1} y={at(i)[1] - c / 2 + 1} w={c - 2} h={3} fill="#46525d" /></Fragment>)}
      {[[c * 0.42, 0.07], [c * 0.2, 0.16], [c * 0.08, 0.5]].map(([w, o]) => <Path key={w} d={path} stroke="accent" strokeW={w} opacity={o} cap="round" />)}<Path d={path} stroke="#e6fff2" strokeW={small ? 1.5 : 2.5} />
      {glass.map(i => { const [x, y] = at(i), on = cells.includes(i), r = c * 0.27; return <Fragment key={'g' + i}>{on && <Circle cx={x} cy={y} r={r * 1.9} fill="accent" opacity={0.16} />}<Poly points={[[x, y - r * 1.2], [x + r, y], [x, y + r * 1.2], [x - r, y]]} closed fill={on ? '#bfffdf' : '#0b0d10'} stroke={on ? '#ffffff' : '#7f909c'} strokeW={2} /><Path d={`M${x - r} ${y}L${x} ${y - r * 0.25}L${x + r} ${y}M${x} ${y - r * 0.25}V${y + r * 1.2}`} stroke={on ? '#2fae74' : '#4c5a65'} strokeW={1.2} /></Fragment> })}
      {Object.entries(g.set).map(([i, k]) => { const [x, y] = at(Number(i)), r = c * 0.36, q = k === '/' ? -1 : 1; return <Fragment key={'m' + i}><Line x1={x - r + 2} y1={y - r * q + 3} x2={x + r + 2} y2={y + r * q + 3} stroke="#000000" strokeW={c * 0.13} opacity={0.5} /><Line x1={x - r} y1={y - r * q} x2={x + r} y2={y + r * q} stroke="#dfe9ee" strokeW={c * 0.12} /><Line x1={x - r} y1={y - r * q} x2={x + r} y2={y + r * q} stroke="#7f919d" strokeW={c * 0.035} /></Fragment> })}
      <Circle cx={sx} cy={sy} r={c * 0.2} fill="#eef3f1" /><Circle cx={sx} cy={sy} r={c * 0.1} fill="#0b0d10" />
    </Draw>
  )
  const say = done ? 'All lit' : `Room ${g.room}`
  const words = (
    <Col w={small ? 'fill' : screen.width - size} h={small ? undefined : size} pad={small ? [18, 8] : [40, 8]} gap={small ? 12 : 20}>
      {!small && <Space h={32} />}<Text size={small ? 32 : 56} weight={300} leading={1} track={-1}>{say}</Text>
      <Text size={small ? 15 : 17} color="muted" leading={1.5}>{done ? `With ${used} ${used === 1 ? 'mirror' : 'mirrors'}.${rec && rec.mirrors < used ? ` You once needed ${rec.mirrors}.` : ''}` : small ? 'Press a dot for a mirror, again to tilt it.' : 'Press a dot to set a mirror, press again to tilt it the other way, and once more to take it back. The beam goes through glass but not through walls.'}</Text>
      <Row gap={30}><Col gap={6}><Row gap={4}>{Array.from({ length: want }, (_, i) => <Col key={i} w={want > 5 ? 12 : 18} h={small ? 26 : 34} bg={i < want - used ? '#dfe9ee' : 'raised'} />)}</Row><Text size={14} color="muted">mirrors left</Text></Col><Col gap={6}><Row gap={4}>{glass.map((q, i) => <Col key={q} w={want > 5 ? 12 : 18} h={small ? 26 : 34} radius={10} bg={i < lit.length ? 'accent' : 'raised'} />)}</Row><Text size={14} color="muted">glasses lit</Text></Col></Row>
      {!small && <Space />}
      <Row gap={8}>{done ? <Button kind="primary" size="lg" onPress={() => go(g.room % LAST + 1)}>Next room</Button> : <Button size="lg" onPress={help}>Set one for me</Button>}<Button size="lg" kind="quiet" off={!used} onPress={() => go(g.room)}>Clear</Button></Row>
      <Row gap={4} wrap>{Array.from({ length: LAST }, (_, k) => k + 1).map(n => <Col key={n} w={34} h={34} align="center" justify="center" radius={3} bg={n === g.room ? 'text' : rooms.some(q => q.room === n) ? '#1d5a40' : 'surface'} color={n === g.room ? 'bg' : 'text'} onPress={() => go(n)} label={`Room ${n}`}><Text size={13}>{n}</Text></Col>)}</Row>{!small && <Space h={24} />}
    </Col>
  )
  return small ? <Col w="fill" minH={screen.height} gap={4}>{room}{words}</Col> : <Row w="fill" h={size} gap={0} align="stretch">{room}{words}</Row>
}
