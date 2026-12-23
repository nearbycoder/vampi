export const page = { title: 'Twelve fives', icon: 'box', about: 'Twelve pieces of five squares, packed into a box', style: {
  dark: false, colors: { bg: '#e4e6e8', surface: '#f6f7f8', raised: '#d3d6da', line: '#b4b9bf', text: '#1c1f24', muted: '#5c636c', accent: '#1c1f24', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 8, card: 14 } } }
export const samples = { './boxes': [{ box: '10 × 6', moves: 41, secs: 512, answer: 'FIIIIIZUUUFFFYZZZUXULFYYZNWXXXLPPYTNWWXVLPPYTNNWWVLLPTTTNVVV' }] }

const PIECES = { F: ['.xx/xx./.x.', '#e5533d'], I: ['xxxxx', '#2f7de1'], L: ['xxxx/x...', '#f09a1a'], N: ['xxx./..xx', '#1ea672'], P: ['xx/xx/x.', '#d63d86'], T: ['xxx/.x./.x.', '#6f56d9'], U: ['x.x/xxx', '#f2c613'], V: ['x../x../xxx', '#17a2b8'], W: ['x../xx./.xx', '#8bc220'], X: ['.x./xxx/.x.', '#b0412f'], Y: ['xxxx/.x..', '#3a4a9f'], Z: ['xx./.x./.xx', '#5f6b76'] }
const NAMES = Object.keys(PIECES), clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const BOXES = { // each with one of its answers, for the hint
  '10 × 6': [10, 6, 'FIIIIIZUUUFFFYZZZUXULFYYZNWXXXLPPYTNWWXVLPPYTNNWWVLLPTTTNVVV'], '12 × 5': [12, 5, 'FNNNZZWIIIIIFFFNNZWWVVVLPFUUXZZWWTVLPPUXXXYTTTVLPPUUXYYYYTLL'],
  '15 × 4': [15, 4, 'FYYYYXIIIIITVVVFFFYXXXWWTTTZZVLFNNNXWWPPUTUZVLLLLNNWPPPUUUZZ'], '20 × 3': [20, 3, 'UUXPPPLLLLFTTTWWZVVVUXXXPPLNNFFFTWWYZZZVUUXIIIIINNNFTWYYYYZV'],
}
const tidy = c => { const a = Math.min(...c.map(p => p[0])), b = Math.min(...c.map(p => p[1])); return c.map(([x, y]) => [x - a, y - b]).sort((p, q) => p[1] - q[1] || p[0] - q[0]) }
const cells = (k, t) => { let c = PIECES[k][0].split('/').flatMap((r, y) => [...r].flatMap((q, x) => q === 'x' ? [[x, y]] : [])); if (t > 3) c = c.map(([x, y]) => [-x, y]); for (let i = 0; i < t % 4; i++) c = c.map(([x, y]) => [-y, x]); return tidy(c) }
const empty = box => ({ box, put: {}, turn: Object.fromEntries(NAMES.map(k => [k, 0])), moves: 0, secs: 0, done: false })

export default function TwelveFives() {
  const [g, setG] = useSaved('box', empty('10 × 6'))
  const [pick, setPick] = useState('F')
  const [hold, setHold] = useState(null)
  const boxes = useRecords('./boxes')
  const small = screen.narrow, [bw, bh, answer] = BOXES[g.box], up = small && bw > 9, W = up ? bh : bw, H = up ? bw : bh // a phone stands the box on its end
  useInterval(() => setG(v => ({ ...v, secs: v.secs + 1 })), g.moves && !g.done ? 1000 : null)
  const lay = k => { const c = cells(k, g.turn[k]); return up ? tidy(c.map(([x, y]) => [y, x])) : c }
  const grid = put => { const m = new Map(); for (const [k, [x, y]] of Object.entries(put)) for (const [a, b] of cells(k, g.turn[k])) m.set((y + b) * bw + x + a, k); return m }
  const full = useMemo(() => grid(g.put), [g.put, g.turn, g.box])
  // A gap whose size is not a multiple of five can never be closed.
  const holes = useMemo(() => { const seen = new Set(), bad = []; for (let i = 0; i < 60; i++) { if (full.has(i) || seen.has(i)) continue; const q = [i]; seen.add(i); for (let n = 0; n < q.length; n++) for (const j of [q[n] % bw ? q[n] - 1 : -1, q[n] % bw < bw - 1 ? q[n] + 1 : -1, q[n] - bw, q[n] + bw]) if (j >= 0 && j < 60 && !full.has(j) && !seen.has(j)) { seen.add(j); q.push(j) } if (q.length % 5) bad.push(...q) } return new Set(bad) }, [full])
  const fits = (k, x, y, t = g.turn[k]) => cells(k, t).every(([a, b]) => x + a >= 0 && y + b >= 0 && x + a < bw && y + b < bh && [undefined, k].includes(full.get((y + b) * bw + x + a)))
  const place = (k, x, y) => {
    const put = { ...g.put, [k]: [x, y] }, done = NAMES.every(q => put[q])
    if (done) { const m = grid(put); boxes.add({ box: g.box, moves: g.moves + 1, secs: Math.max(1, g.secs), answer: Array.from({ length: 60 }, (_, i) => m.get(i)).join('') }) }
    setG({ ...g, put, moves: g.moves + 1, done }); setPick(NAMES.find(q => !put[q]) ?? k)
  }
  const lift = k => { const { [k]: _, ...put } = g.put; setG({ ...g, put, moves: g.moves + 1 }); setPick(k) }
  const turn = by => { if (g.done) return; const t = g.turn[pick], n = by === 'flip' ? (t + 4) % 8 : Math.floor(t / 4) * 4 + (t + 1) % 4, { [pick]: _, ...put } = g.put; setG({ ...g, put, turn: { ...g.turn, [pick]: n } }) }
  useKey('r', () => turn('r')); useKey('f', () => turn('flip'))
  const sw = screen.width, c = small ? Math.min(46, (sw - 40) / W, 460 / H) : Math.min(64, (sw - 100) / W, 384 / H), ox = (sw - W * c) / 2, oy = small ? 12 : 16 + (384 - H * c) / 2, t = small ? 12 : 18, top = small ? H * c + 34 : 436, cols = small ? 6 : 12, cell = (sw - (small ? 16 : 70)) / cols, high = small ? 5 * t + 4 : 5 * t + 14, tall = top + high * (12 / cols)
  const slot = k => { const i = NAMES.indexOf(k), l = lay(k), w = Math.max(...l.map(p => p[0])) + 1, h = Math.max(...l.map(p => p[1])) + 1; return [(sw - cell * cols) / 2 + (i % cols + 0.5) * cell - w * t / 2, top + (Math.floor(i / cols) + 0.5) * high - h * t / 2] }
  const at = e => { const x = Math.floor((e.x - ox) / c), y = Math.floor((e.y - oy) / c); if (x < 0 || y < 0 || x >= W || y >= H) return null; return up ? [y, x] : [x, y] }
  const tray = e => { if (e.y < top) return; const i = Math.floor((e.y - top) / high) * cols + Math.floor((e.x - (sw - cell * cols) / 2) / cell), k = NAMES[i]; return k && !g.put[k] ? k : undefined }
  const press = e => {
    if (g.done) return
    const k = tray(e); if (k) { if (k === pick) turn('r'); else setPick(k); return }
    const p = at(e); if (!p) return
    const there = full.get(p[1] * bw + p[0]); if (there) { lift(there); return }
    // Puts the piece so that it covers the pressed square, the nearest way that fits.
    if (!g.put[pick]) for (const [a, b] of cells(pick, g.turn[pick])) if (fits(pick, p[0] - a, p[1] - b)) { place(pick, p[0] - a, p[1] - b); return }
  }
  const aim = h => { const l = lay(h.k), x = Math.round((h.x - h.gx * c - ox) / c), y = Math.round((h.y - h.gy * c - oy) / c), p = up ? [y, x] : [x, y]; return l && fits(h.k, ...p) ? p : null }
  const drag = e => {
    if (e.phase === 'start') {
      const p = at(e), k = tray(e) ?? (p && full.get(p[1] * bw + p[0])); if (!k || g.done) return
      const l = lay(k), from = g.put[k], [sx, sy] = from ? (up ? [ox + from[1] * c, oy + from[0] * c] : [ox + from[0] * c, oy + from[1] * c]) : slot(k), z = from ? c : t
      setPick(k); setHold({ k, x: e.x, y: e.y, gx: l.length && (e.x - sx) / z, gy: (e.y - sy) / z }); if (from) lift(k); return
    }
    if (!hold) return
    const h = { ...hold, x: e.x, y: e.y }
    if (e.phase === 'end') { const p = aim(h); if (p) place(h.k, ...p); setHold(null) } else setHold(h)
  }
  const tile = (k, x, y, z, over) => { // one piece of cast resin: joined squares, a bright rim, no seams
    const l = lay(k), has = (a, b) => l.some(p => p[0] === a && p[1] === b), color = PIECES[k][1]
    return <Fragment key={k + (over ? '+' : '')}>{over && l.map(([a, b]) => <Rect key={'s' + a + b} x={x + a * z + 8} y={y + b * z + 14} w={z} h={z} fill="#1c1f24" opacity={0.16} />)}{l.map(([a, b]) => <Rect key={a + '-' + b} x={x + a * z} y={y + b * z} w={z + (has(a + 1, b) ? 0.6 : 0)} h={z + (has(a, b + 1) ? 0.6 : 0)} fill={color} opacity={0.9} />)}{l.map(([a, b]) => <Fragment key={'e' + a + b}>{!has(a, b - 1) && <Line x1={x + a * z + 1} x2={x + a * z + z - 1} y1={y + b * z + 2} y2={y + b * z + 2} stroke="#ffffff" strokeW={2.5} opacity={0.6} />}{!has(a - 1, b) && <Line x1={x + a * z + 2} x2={x + a * z + 2} y1={y + b * z + 1} y2={y + b * z + z - 1} stroke="#ffffff" strokeW={2.5} opacity={0.4} />}{!has(a, b + 1) && <Line x1={x + a * z + 1} x2={x + a * z + z - 1} y1={y + b * z + z - 1.5} y2={y + b * z + z - 1.5} stroke="#000000" strokeW={2.5} opacity={0.22} />}</Fragment>)}</Fragment>
  }
  const goal = hold && aim(hold), hint = () => { // lays the picked piece as in the known answer, if nothing is in the way
    for (const k of [pick, ...NAMES].filter(q => !g.put[q])) for (let r = 0; r < 8; r++) { const l = cells(k, r), i = answer.indexOf(k), x = i % bw - l[0][0], y = Math.floor(i / bw); if (l.every(([a, b]) => answer[(y + b) * bw + x + a] === k && x + a >= 0 && x + a < bw) && fits(k, x, y, r)) { const put = { ...g.put, [k]: [x, y] }; setG({ ...g, turn: { ...g.turn, [k]: r }, put, moves: g.moves + 1, done: NAMES.every(q => put[q]) }); setPick(NAMES.find(q => !put[q]) ?? k); return } }
  }
  const n = Object.keys(g.put).length, own = new Set(boxes.filter(b => b.box === g.box).map(b => b.answer)).size
  const say = g.done ? `Packed in ${clock(g.secs)}` : holes.size ? 'That gap cannot be closed' : `${n} of 12 in the box`
  const area = (
    <Draw w={sw} h={tall} label="Box" cursor="pointer" onPress={press} onDrag={drag}>
      <Rect x={ox - 10} y={oy - 10} w={W * c + 20} h={H * c + 20} r={10} fill="#c4c9cf" /><Rect x={ox - 2} y={oy - 2} w={W * c + 4} h={H * c + 4} r={3} fill="#f9fafb" />
      {Array.from({ length: 60 }, (_, i) => { const x = i % W, y = Math.floor(i / W), j = up ? x * bw + y : y * bw + x; return <Rect key={i} x={ox + x * c + 1.5} y={oy + y * c + 1.5} w={c - 3} h={c - 3} r={3} fill={holes.has(j) ? '#f7c9c0' : '#eceff2'} /> })}
      {goal && lay(hold.k).map(([a, b]) => <Rect key={'g' + a + b} x={ox + ((up ? goal[1] : goal[0]) + a) * c} y={oy + ((up ? goal[0] : goal[1]) + b) * c} w={c} h={c} fill={PIECES[hold.k][1]} opacity={0.3} />)}
      {Object.entries(g.put).map(([k, [x, y]]) => tile(k, ox + (up ? y : x) * c, oy + (up ? x : y) * c, c))}
      {NAMES.filter(k => !g.put[k] && hold?.k !== k).map(k => { const i = NAMES.indexOf(k), [x, y] = slot(k); return <Fragment key={'t' + k}>{k === pick && !g.done && <Rect x={(sw - cell * cols) / 2 + i % cols * cell + 2} y={top + Math.floor(i / cols) * high + 1} w={cell - 4} h={high - 2} r={10} fill="#ffffff" />}{tile(k, x, y, t)}</Fragment> })}
      {hold && tile(hold.k, hold.x - hold.gx * c, hold.y - hold.gy * c, c, true)}
    </Draw>
  )
  const tools = <Row gap={6}>{g.done ? <Button kind="primary" size="lg" onPress={() => setG(empty(g.box))}>Pack it another way</Button> : <><Button size="lg" onPress={() => turn('r')} tip="R">Turn</Button><Button size="lg" onPress={() => turn('flip')} tip="F">Flip</Button><Button size="lg" kind="quiet" onPress={hint}>{small ? 'Help' : 'Place one for me'}</Button></>}<Button size="lg" kind="quiet" onPress={() => setG(empty(g.box))}>Empty</Button></Row>
  const kinds = <Row gap={4}>{Object.keys(BOXES).map(k => <Col key={k} w={small ? 82 : 84} h={44} align="center" justify="center" radius={8} bg={k === g.box ? 'accent' : undefined} color={k === g.box ? 'onAccent' : 'text'} onPress={() => setG(empty(k))} label={`Box ${k}`}><Text size={16} weight={600}>{k}</Text></Col>)}</Row>
  return (
    <Col w="fill" minH={screen.height} gap={small ? 8 : 10}>
      <Row w="fill" align="end" pad={small ? [16, 18, 0, 18] : [30, 52, 6, 52]}><Col grow gap={2}><Text size={small ? 28 : 40} weight={800} track={-1} leading={1.05}>{say}</Text><Text size={small ? 14 : 16} color="muted">{own ? `${own} ${own === 1 ? 'answer' : 'different answers'} found for this box` : small ? 'Drag a piece in, press it to turn' : 'Drag the pieces in. Press one to turn it, and one in the box to take it out.'}</Text></Col><Text size={small ? 22 : 30} weight={300}>{clock(g.secs)}</Text></Row>
      {area}
      {small ? <Col w="fill" gap={8} pad={[14, 6]}>{tools}{kinds}</Col> : <Row w="fill" justify="between" pad={[52, 10]}>{kinds}{tools}</Row>}
    </Col>
  )
}
