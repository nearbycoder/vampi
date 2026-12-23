export const page = { title: 'Kilim', icon: 'grid', about: 'Dye a rug one colour, from the middle out', style: {
  dark: true, colors: { bg: '#241617', surface: '#34211f', raised: '#48302b', line: '#6d4b40', text: '#f3e4c9', muted: '#c0a184', accent: '#e2a12e', onAccent: '#241617' },
  fonts: { body: 'geo', title: 'slab' }, radius: { control: 0, card: 0 } } }
export const samples = { './rugs': [{ knots: 5, moves: 15, limit: 17 }, { knots: 5, moves: 17, limit: 18 }, { knots: 6, moves: 20, limit: 21 }] }

const WOOL = [['Madder', '#b8322a', '#e0705a'], ['Indigo', '#25407a', '#6f8fc8'], ['Saffron', '#dd9a27', '#f6cf73'], ['Ivory', '#eadcbd', '#b79a6b'], ['Moss', '#3f7258', '#8fbf9c'], ['Walnut', '#64402c', '#b08058']]
const W = 17, H = 11, MID = (W * H - 1) / 2
const beside = Array.from({ length: W * H }, (_, i) => [i % W ? i - 1 : -1, i % W < W - 1 ? i + 1 : -1, i - W, i + W].filter(j => j >= 0 && j < W * H))
function patch(g) { const seen = new Set([MID]), q = [MID]; for (let k = 0; k < q.length; k++) for (const j of beside[q[k]]) if (g[j] === g[MID] && !seen.has(j)) { seen.add(j); q.push(j) } return seen }
const pour = (g, c) => { const p = patch(g); return g.map((v, i) => p.has(i) ? c : v) }
// Knots of one colour that touch are one piece. A piece knows its colour, its size and the pieces beside it.
function pieces(g) {
  const of = Array(W * H).fill(-1), all = []
  for (let i = 0; i < W * H; i++) { if (of[i] >= 0) continue
    const q = [i], n = all.length; of[i] = n
    for (let k = 0; k < q.length; k++) for (const j of beside[q[k]]) if (of[j] < 0 && g[j] === g[i]) { of[j] = n; q.push(j) }
    all.push({ c: g[i], size: q.length, near: q }) }
  for (const p of all) { const near = new Set(); for (const i of p.near) for (const j of beside[i]) if (of[j] !== of[i]) near.add(of[j]); p.near = [...near] }
  return { all, mid: of[MID] }
}
// The dyer: takes the colour that brings most in, looking one dip further.
function dyer(g, knots) {
  const { all, mid } = pieces(g), own = all.map((_, i) => i === mid)
  let edge = all[mid].near, size = all[mid].size, now = all[mid].c, n = 0
  while (edge.length && n < 60) {
    let best = -1, pick = 0
    for (let c = 0; c < knots; c++) { if (c === now) continue
      const gain = Array(knots).fill(0), seen = new Set(); let more = 0
      for (const i of edge) { const p = all[i]; if (p.c !== c) { if (!seen.has(i)) { seen.add(i); gain[p.c] += p.size } continue } more += p.size; for (const j of p.near) if (!own[j] && !seen.has(j)) { seen.add(j); gain[all[j].c] += all[j].size } }
      const most = size + more + Math.max(...gain) + (size + more) / 1000
      if (most > best) { best = most; pick = c } }
    const next = new Set()
    for (const i of edge) { const p = all[i]; if (p.c !== pick) { next.add(i); continue } own[i] = true; size += p.size; for (const j of p.near) if (!own[j]) next.add(j) }
    edge = [...next].filter(i => !own[i]); now = pick; n++
  }
  return n
}
function weave(knots, seed) {
  let s = seed % 2147483646 + 1
  const g = Array.from({ length: W * H }, () => Math.floor((s = s * 16807 % 2147483647) / 2147483647 * knots))
  return { knots, first: g, g, moves: 0, limit: dyer(g, knots) + 1, back: [] }
}
const FIRST = weave(5, 31)

export default function Kilim() {
  const [rug, setRug] = useSaved('rug', FIRST)
  const rugs = useRecords('./rugs')
  const { g, knots, moves, limit } = rug, mine = useMemo(() => patch(g), [g]), won = mine.size === W * H, lost = !won && moves >= limit
  const dip = c => {
    if (won || lost || c === g[MID]) return
    const next = pour(g, c)
    if (next.every(v => v === c)) rugs.add({ knots, moves: moves + 1, limit })
    setRug({ ...rug, g: next, moves: moves + 1, back: [...rug.back, g].slice(-3) })
  }
  useKey('*', k => { if (/^[1-6]$/.test(k) && Number(k) <= knots) dip(Number(k) - 1) })
  const start = k => setRug(weave(k, Math.floor(Math.random() * 2e9)))
  const small = screen.narrow, cols = small ? H : W, rows = small ? W : H, c = small ? Math.min((screen.width - 40) / H, (screen.height - 290) / (W + 1.6)) : Math.min((screen.width - 120) / (W + 2), (screen.height - 230) / H), w = c * cols, h = c * rows, fr = c * 0.8
  const spot = i => { const x = i % W, y = Math.floor(i / W); return small ? [y * c, x * c] : [x * c, y * c] }
  const press = e => { const x = Math.floor((e.x - (small ? 0 : fr)) / c), y = Math.floor((e.y - (small ? fr : 0)) / c); if (x < 0 || y < 0 || x >= cols || y >= rows) return; dip(g[small ? x * W + y : y * W + x]) }
  const cloth = (
    <Draw w={small ? w : w + 2 * fr} h={small ? h + 2 * fr : h} label="Rug" cursor="pointer" onPress={press}>
      {Array.from({ length: Math.floor((small ? w : h) / 7) }, (_, k) => { const p = k * 7 + 4, far = (small ? h : w) + fr, j = k % 3 * 3; return small ? <Fragment key={'f' + k}><Line x1={p} x2={p + j - 3} y1={fr} y2={j} stroke="#d9c7a2" strokeW={2} /><Line x1={p} x2={p + j - 3} y1={far} y2={far + fr - j} stroke="#d9c7a2" strokeW={2} /></Fragment> : <Fragment key={'f' + k}><Line y1={p} y2={p + j - 3} x1={fr} x2={j} stroke="#d9c7a2" strokeW={2} /><Line y1={p} y2={p + j - 3} x1={far} x2={far + fr - j} stroke="#d9c7a2" strokeW={2} /></Fragment> })}
      {g.map((v, i) => {
        const [a, b] = spot(i), x = a + (small ? 0 : fr), y = b + (small ? fr : 0), q = c / 6, [, base, light] = WOOL[v]
        // Stepped diamonds, as a flat weave makes them.
        return <Fragment key={i}><Rect x={x} y={y} w={c + 0.5} h={c + 0.5} fill={base} motion="smooth" />{mine.has(i) ? <Rect x={x + q * 2.5} y={y + q * 2.5} w={q} h={q} fill={light} /> : <Path d={`M${x + q * 2} ${y + q}h${q * 2}v${q}h${q}v${q * 2}h${-q}v${q}h${-q * 2}v${-q}h${-q}v${-q * 2}h${q}z`} fill={light} />}</Fragment>
      })}
      {Array.from({ length: Math.floor((small ? h : h) / 4) }, (_, k) => <Line key={'t' + k} x1={small ? 0 : fr} x2={(small ? 0 : fr) + w} y1={(small ? fr : 0) + k * 4 + 2} y2={(small ? fr : 0) + k * 4 + 2} stroke="#000000" strokeW={1} opacity={0.12} />)}
    </Draw>
  )
  const best = rugs.filter(r => r.knots === knots).map(r => r.limit - r.moves), say = won ? `Done in ${moves}` : lost ? 'Out of dips' : `${limit - moves} dips left`
  const pots = <Row gap={small ? 6 : 10}>{WOOL.slice(0, knots).map(([name, base, light], k) => <Col key={name} w={small ? Math.min(58, (screen.width - 40 - 6 * (knots - 1)) / knots) : 84} h={small ? 56 : 64} justify="end" pad={6} bg={base} border={k === g[MID] ? 'text' : base} borderW={3} onPress={() => dip(k)} label={`Dip in ${name}`}><Text size={small ? 11 : 13} weight={600} color={name === 'Ivory' || name === 'Saffron' ? '#241617' : '#fff4de'}>{small ? '' : name}</Text></Col>)}</Row>
  const tools = <Row gap={6}>{won || lost ? <Button kind="primary" size="lg" onPress={() => start(knots)}>Weave another</Button> : <Button size="lg" kind="outline" off={!rug.back.length} onPress={() => setRug({ ...rug, g: rug.back.at(-1), moves: moves - 1, back: rug.back.slice(0, -1) })}>Undo</Button>}<Button size="lg" kind="quiet" onPress={() => setRug({ ...rug, g: rug.first, moves: 0, back: [] })}>{small ? 'Again' : 'Same rug again'}</Button>{[5, 6].map(k => <Button key={k} size="lg" kind={k === knots ? 'plain' : 'quiet'} onPress={() => start(k)} label={`New rug, ${k} wools`}>{small ? `${k}` : `${k} wools`}</Button>)}</Row>
  return (
    <Col w="fill" minH={screen.height} align="center" justify={small ? 'start' : 'center'} gap={small ? 12 : 22} pad={small ? [12, 14] : [20, 20]}>
      <Row w={small ? 'fill' : w + 2 * fr} align="end" gap={20}>
        <Text grow size={small ? 28 : 46} font="slab" weight={700} leading={1}>{say}</Text>
        {!small && <Text size={16} color="muted" align="right" maxW={440}>{won || lost ? (best.length ? `Best with ${knots} wools: ${Math.max(...best)} dips to spare` : 'The same rug can be tried again') : 'Dye the patch in the middle. It joins every neighbour of that colour. Make the whole rug one wool.'}</Text>}
        {small && <Text size={15} color="muted">{Math.round(mine.size / g.length * 100)} % joined</Text>}
      </Row>
      {cloth}
      {small ? <Col w="fill" align="center" gap={10}>{pots}{tools}</Col> : <Row w={w + 2 * fr} justify="between">{pots}{tools}</Row>}
    </Col>
  )
}
