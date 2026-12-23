export const page = { title: 'Crate yard', icon: 'package', about: 'Push every crate on to its mark', style: {
  dark: true, colors: { bg: '#2c3033', surface: '#383d41', raised: '#4a5055', line: '#5c6369', text: '#f4f1e8', muted: '#b3b7b8', accent: '#ffc400', onAccent: '#1d1f21' },
  fonts: { body: 'condensed', title: 'condensed' }, radius: { control: 2, card: 2 } } }
export const samples = { './yards': [{ yard: 0, steps: 31, pushes: 9 }, { yard: 1, steps: 38, pushes: 11 }] }

// # wall, o crate, . mark, @ truck, + truck on a mark. Each has the fewest pushes that clear it.
const YARDS = [
  [9, '#######|####+##|##. o #|#     #|####o #|####  #|#######'], [9, '######|#.####|# o@##|# o .#|#  o #|#. ###|######'], [9, '######|####@#|#. o #|#.oo #|##.o #|### .#|######'],
  [9, '######|#. o@#|#. oo#|## o.#|# . ##|######'], [14, '#########|#   #####|#    .o+#|###o  ###|###  ####|#########'], [14, '#####|#@ ##|#.o.#|#   #|##o #|##  #|##  #|#####'],
  [14, '########|#@o.  ##|# ooo.##|##   ..#|########'], [17, '########|####  ##|#### . #|#   o  #|#   .o##|# ###@##|########'], [19, '#######|###  .#|#   . #|#  o ##|##o ###|## o###|###+###|#######'],
  [19, '########|#### . #|#@ o o #|# o o..#|##  .###|########'], [23, '#########|##@###  #|# oo o  #|# ..   .#|# #   ###|#########'], [24, '########|# .. ###|#.o   ##|#  ooo@#|####   #|##### .#|########'],
  [27, '#########|#####+ .#|#####.o##|##   o  #|#   o   #|#   #####|#########'], [29, '#########|####   ##|###.o  .#|## o o###|#    o@##|#. .#####|#########'],
]
const read = k => { const rows = YARDS[k][1].split('|'), w = rows[0].length, all = rows.join(''); return { w, h: rows.length, all, marks: [...all].flatMap((c, i) => c === '.' || c === '+' ? [i] : []), boxes: [...all].flatMap((c, i) => c === 'o' ? [i] : []), at: all.search(/[@+]/) } }
const begin = k => { const y = read(k); return { yard: k, boxes: y.boxes, at: y.at, face: 1, steps: 0, pushes: 0, back: [] } }
const FACE = d => d === 1 ? 0 : d === -1 ? 180 : d > 0 ? 90 : 270

export default function CrateYard() {
  const [g, setG] = useSaved('yard', begin(0))
  const yards = useRecords('./yards')
  const { w, h, all, marks } = useMemo(() => read(g.yard), [g.yard]), done = marks.every(m => g.boxes.includes(m)), rec = yards.find(r => r.yard === g.yard)
  const step = (s, d) => {
    const to = s.at + d, k = s.boxes.indexOf(to)
    if (all[to] === '#' || (k >= 0 && (all[to + d] === '#' || s.boxes.includes(to + d)))) return { ...s, face: d }
    return { ...s, at: to, face: d, boxes: k < 0 ? s.boxes : s.boxes.with(k, to + d), steps: s.steps + 1, pushes: s.pushes + (k < 0 ? 0 : 1), back: [...s.back, [s.at, s.boxes, s.pushes, s.face]].slice(-300) }
  }
  const go = d => {
    if (done) return
    const n = step(g, d)
    setG(n)
    if (n.steps > g.steps && marks.every(m => n.boxes.includes(m))) { const { yard, steps, pushes } = n; if (!rec) yards.add({ yard, steps, pushes }); else if (pushes < rec.pushes || (pushes === rec.pushes && steps < rec.steps)) yards.put(rec.id, { steps, pushes }) }
  }
  const undo = () => { const b = g.back.at(-1); if (b && !done) setG({ ...g, at: b[0], boxes: b[1], pushes: b[2], face: b[3], steps: g.steps - 1, back: g.back.slice(0, -1) }) }
  useKey('left', () => go(-1)); useKey('right', () => go(1)); useKey('up', () => go(-w)); useKey('down', () => go(w)); useKey('z', undo)
  // A press next to the truck drives there; further off it goes round by itself, without pushing.
  const press = t => {
    const d = t - g.at
    if ([1, -1, w, -w].includes(d)) { go(d); return }
    const came = new Map([[g.at, 0]]), q = [g.at]
    for (let i = 0; i < q.length; i++) for (const v of [1, -1, w, -w]) { const j = q[i] + v; if (all[j] !== '#' && !g.boxes.includes(j) && !came.has(j)) { came.set(j, v); q.push(j) } }
    if (!came.has(t) || done) return
    const l = []; for (let i = t; i !== g.at; i -= came.get(i)) l.unshift(came.get(i))
    setG(l.reduce(step, g))
  }
  const small = screen.narrow, rail = small ? 0 : 250, c = small ? (screen.width - 16) / w : Math.min((screen.width - rail - 60) / w, (screen.height - 40) / h), X = i => i % w * c, Y = i => Math.floor(i / w) * c, tx = X(g.at) + c / 2, ty = Y(g.at) + c / 2
  const a = FACE(g.face) * Math.PI / 180, turn = (x, y) => [tx + (x * Math.cos(a) - y * Math.sin(a)) * c, ty + (x * Math.sin(a) + y * Math.cos(a)) * c], quad = (x0, y0, x1, y1) => [turn(x0, y0), turn(x1, y0), turn(x1, y1), turn(x0, y1)]
  const near = i => [i - 1, i + 1, i - w, i + w, i - w - 1, i - w + 1, i + w - 1, i + w + 1].some(j => j >= 0 && j < all.length && all[j] !== '#')
  const yard = (
    <Draw w={w * c} h={h * c} label="Yard" cursor="pointer" onPress={e => press(Math.min(h - 1, Math.floor(e.y / c)) * w + Math.min(w - 1, Math.floor(e.x / c)))}>
      {[...all].map((q, i) => q === '#' ? near(i) && <Fragment key={i}><Rect x={X(i) + 1} y={Y(i) + 1} w={c - 2} h={c - 2} fill={['#356a82', '#8c4a35', '#4c6b4d'][(i * 7 + Math.floor(i / w)) % 3]} />{[0.2, 0.4, 0.6, 0.8].map(k => <Line key={k} x1={X(i) + c * k} x2={X(i) + c * k} y1={Y(i) + 5} y2={Y(i) + c - 5} stroke="#000000" strokeW={c * 0.05} opacity={0.2} />)}</Fragment> : <Rect key={i} x={X(i)} y={Y(i)} w={c + 0.5} h={c + 0.5} fill="#7d8384" />)}
      {marks.map(m => <Fragment key={m}><Rect x={X(m) + c * 0.09} y={Y(m) + c * 0.09} w={c * 0.82} h={c * 0.82} stroke="accent" strokeW={c * 0.07} /><Path d={`M${X(m) + c * 0.3} ${Y(m) + c * 0.3}l${c * 0.4} ${c * 0.4}m0 ${-c * 0.4}l${-c * 0.4} ${c * 0.4}`} stroke="accent" strokeW={c * 0.07} /></Fragment>)}
      {g.boxes.map((b, k) => { const on = marks.includes(b), x = X(b) + c * 0.1, y = Y(b) + c * 0.1, s = c * 0.8; return <Fragment key={'b' + k}><Rect x={x + 3} y={y + 5} w={s} h={s} fill="#1a1c1d" opacity={0.4} motion="smooth" /><Rect x={x} y={y} w={s} h={s} fill={on ? '#ffc400' : '#d79a5b'} motion="smooth" />{[0, 1, 2, 3].map(q => <Rect key={q} x={x} y={y + s * (q + 1) / 4 - 1} w={s} h={2} fill={on ? '#b98700' : '#9a6533'} motion="smooth" />)}<Rect x={x + s * 0.12} y={y} w={s * 0.14} h={s} fill={on ? '#e0a900' : '#b97f45'} motion="smooth" /><Rect x={x + s * 0.74} y={y} w={s * 0.14} h={s} fill={on ? '#e0a900' : '#b97f45'} motion="smooth" /></Fragment> })}
      <Poly points={quad(-0.36, -0.27, 0.2, 0.27).map(([x, y]) => [x + 3, y + 5])} closed fill="#1a1c1d" opacity={0.4} />
      <Poly points={quad(0.12, -0.2, 0.46, -0.11)} closed fill="#202224" /><Poly points={quad(0.12, 0.11, 0.46, 0.2)} closed fill="#202224" />
      <Poly points={quad(-0.36, -0.27, 0.2, 0.27)} closed fill="#f0502e" /><Poly points={quad(-0.2, -0.2, 0.1, 0.2)} closed fill="#202224" /><Poly points={quad(-0.14, -0.14, 0.04, 0.14)} closed fill="#f4f1e8" />
    </Draw>
  )
  const list = <Row gap={6} wrap>{YARDS.map((_, k) => <Col key={k} w={small ? 40 : 46} h={small ? 40 : 46} align="center" justify="center" bg={k === g.yard ? 'accent' : 'surface'} color={k === g.yard ? 'onAccent' : yards.some(r => r.yard === k) ? 'accent' : 'text'} onPress={() => setG(begin(k))} label={`Yard ${k + 1}`}><Text size={20} weight={700}>{k + 1}</Text></Col>)}</Row>
  const tools = <Row gap={6}>{done ? <Button kind="primary" size="lg" iconEnd="chevron-right" onPress={() => setG(begin((g.yard + 1) % YARDS.length))}>Next yard</Button> : <Button size="lg" icon="undo" off={!g.back.length} onPress={undo}>Undo</Button>}<Button size="lg" onPress={() => setG(begin(g.yard))}>Start again</Button></Row>
  const pad = <Row gap={6}>{[['chevron-left', -1, 'Left'], ['chevron-up', -w, 'Up'], ['chevron-down', w, 'Down'], ['chevron-right', 1, 'Right']].map(([icon, d, name]) => <Col key={name} grow h={54} align="center" justify="center" bg="raised" onPress={() => go(d)} label={name}><Icon name={icon} size={24} /></Col>)}</Row>
  const about = done ? `Cleared: ${g.pushes} pushes, ${YARDS[g.yard][0]} is the fewest` : `${marks.filter(m => g.boxes.includes(m)).length} of ${marks.length} on their marks`
  return small
    ? <Col w="fill" minH={screen.height} gap={14} pad={[8, 14]}><Row w="fill" align="end" pad={[8, 0]}><Text grow size={38} weight={800} leading={1} upper>Yard {g.yard + 1}</Text><Text size={18} color="muted">{g.pushes} pushes, {g.steps} steps</Text></Row>{yard}<Col w="fill" gap={12} pad={[8, 0]}><Text size={18}>{about}</Text>{pad}{tools}{list}</Col></Col>
    : <Row w="fill" h={screen.height} gap={0} align="stretch"><Col w={rail} h={screen.height} pad={[24, 26]} gap={16} bg="#1f2224"><Text size={60} weight={800} leading={0.9} upper>Yard {g.yard + 1}</Text><Text size={18} color="muted" leading={1.35}>{done ? about : 'The truck pushes one crate at a time and cannot pull. Get each on to a yellow mark.'}</Text><Row gap={26}><Col gap={0}><Text size={52} weight={800} leading={1} color="accent">{g.pushes}</Text><Text size={17} color="muted">pushes</Text></Col><Col gap={0}><Text size={52} weight={800} leading={1}>{g.steps}</Text><Text size={17} color="muted">steps</Text></Col></Row>{tools}<Space />{list}<Text size={16} color="muted">{rec ? `Your best here: ${rec.pushes} pushes, ${rec.steps} steps` : `Can be done in ${YARDS[g.yard][0]} pushes`}</Text></Col><Col grow h={screen.height} align="center" justify="center">{yard}</Col></Row>
}
