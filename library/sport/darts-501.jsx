export const page = { title: 'Darts 501', icon: 'target', about: 'Tap where the darts land', style: {
  dark: false, colors: { bg: '#e8dcc3', surface: '#f3ead6', raised: '#dac9a6', line: '#bba982', text: '#1b1a17', muted: '#655a42', accent: '#b3261e', onAccent: '#fff6e8', good: '#12633f' },
  fonts: { body: 'slab', title: 'slab' }, sizes: { sm: 14, md: 16 }, radius: { control: 2, card: 2 } } }
const RING = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5]
const FROM = 501
const hit = (r, a) => { // r is in parts of the double ring's edge
  if (r <= 0.05) return { n: 25, m: 2 }
  if (r <= 0.12) return { n: 25, m: 1 }
  if (r > 1) return { n: 0, m: 1 }
  return { n: RING[Math.floor(((a + 99 + 360) % 360) / 18)], m: r > 0.92 ? 2 : r > 0.55 && r < 0.63 ? 3 : 1 }
}
const say = d => (!d.n ? 'Miss' : d.n === 25 ? (d.m === 2 ? 'Bull' : '25') : ['', '', 'D', 'T'][d.m] + d.n)
const value = d => d.n * d.m
// A way out in three darts or fewer that ends on a double.
const wayOut = left => {
  if (left > 170 || left < 2) return null
  const all = [3, 1, 2].flatMap(m => [...Array(20).keys()].map(i => ({ n: 20 - i, m }))).concat([{ n: 25, m: 1 }, { n: 25, m: 2 }]), end = v => all.find(d => d.m === 2 && value(d) === v)
  if (end(left)) return [end(left)]
  for (const a of all) if (end(left - value(a))) return [a, end(left - value(a))]
  for (const a of all) for (const b of all) if (end(left - value(a) - value(b))) return [a, b, end(left - value(a) - value(b))]
  return null
}
const play = throws => throws.reduce((g, t) => {
  const v = t.reduce((a, d) => a + value(d), 0), left = g.left - v, last = t.at(-1), out = left === 0 && last?.m === 2, bust = !out && left < 2
  return { left: bust ? g.left : left, darts: g.darts + t.length, done: out }
}, { left: FROM, darts: 0, done: false })

function Board({ size, darts, onThrow }) {
  const c = size / 2, R = c * 0.82
  const band = (r1, r2, i) => { const p = (r, a) => `${(c + r * R * Math.cos(a)).toFixed(1)} ${(c + r * R * Math.sin(a)).toFixed(1)}`, a = (i * 18 - 99) * Math.PI / 180, b = a + Math.PI / 10; return `M${p(r1, a)}L${p(r2, a)}A${r2 * R} ${r2 * R} 0 0 1 ${p(r2, b)}L${p(r1, b)}A${r1 * R} ${r1 * R} 0 0 0 ${p(r1, a)}Z` }
  const press = e => { const x = e.x / e.w * size - c, y = e.y / e.h * size - c; onThrow({ ...hit(Math.hypot(x, y) / R, Math.atan2(y, x) * 180 / Math.PI), x: x / c, y: y / c }) }
  return (
    <Draw w={size} h={size} onPress={press} label="Dartboard" cursor="crosshair">
      <Circle cx={c} cy={c} r={c} fill="text" />
      {RING.map((n, i) => { const t = (i * 18 - 90) * Math.PI / 180, even = i % 2 === 0; return <Fragment key={n}>
        <Path d={band(0.12, 0.92, i)} fill={even ? '#1b1a17' : '#efe0bd'} />
        {[[0.55, 0.63], [0.92, 1]].map(([a, b]) => <Path key={a} d={band(a, b, i)} fill={even ? 'accent' : 'good'} stroke="#c9bd9f" strokeW={0.8} />)}
        <Label x={c + Math.cos(t) * c * 0.91} y={c + Math.sin(t) * c * 0.91} anchor="center" base="middle" size={size / 19} weight={600} color="#efe0bd">{n}</Label>
      </Fragment> })}
      <Circle cx={c} cy={c} r={R * 0.12} fill="good" stroke="#c9bd9f" strokeW={1} /><Circle cx={c} cy={c} r={R * 0.05} fill="accent" />
      {darts.map((d, i) => <Circle key={i} cx={c + d.x * c} cy={c + d.y * c} r={6} fill="#ffd44d" stroke="#1b1a17" strokeW={2} />)}
    </Draw>
  )
}

export default function Darts() {
  const [names, setNames] = useSaved('names', ['Maeve', 'Joost'])
  const [legs, setLegs] = useSaved('legs', [1, 0])
  const [game, setGame] = useSaved('game', [[[60, 20, 20], [57, 5, 20], [60, 60, 5]], [[20, 20, 1], [60, 60, 20]]].map(p => p.map(t => t.map(v => (v % 3 === 0 && v > 20 ? { n: v / 3, m: 3 } : { n: v, m: 1 })))))
  const [turn, setTurn] = useSaved('turn', 1)
  const [darts, setDarts] = useSaved('darts', [])
  const state = game.map(play), left = state[turn].left - darts.reduce((a, d) => a + value(d), 0), won = left === 0 && darts.at(-1)?.m === 2, bust = !won && darts.length > 0 && left < 2, full = darts.length === 3 || won || bust
  const tip = !full && wayOut(left), out = tip && tip.length <= 3 - darts.length ? tip : null
  const next = () => {
    if (!full) return
    if (won) { setLegs(legs.map((l, i) => l + (i === turn ? 1 : 0))); setGame([[], []]); setTurn((legs[0] + legs[1] + 1) % 2) } else { setGame(game.map((g, i) => (i === turn ? [...g, darts] : g))); setTurn(1 - turn) }
    setDarts([])
  }
  useKey('enter', next)
  const undo = () => { if (darts.length) return setDarts(darts.slice(0, -1)); const p = 1 - turn; if (!game[p].length) return; setDarts(game[p].at(-1).map(d => ({ x: 9, y: 9, ...d }))); setGame(game.map((g, i) => (i === p ? g.slice(0, -1) : g))); setTurn(p) }
  const small = screen.narrow, Frame = small ? Col : Row, size = small ? 330 : Math.min(620, screen.height - 100)
  const side = i => { const on = i === turn, sum = game[i].flat().reduce((a, d) => a + value(d), 0); return (
    <Col key={i} grow gap={2} pad={[0, on ? 8 : 12, 0, 10]} border={on ? 'accent' : 'line'} borderW={on ? 5 : 1} borders="t">
      <Entry value={names[i]} label={`Player ${i + 1}`} size={18} weight={600} onChange={v => setNames(names.map((n, k) => (k === i ? v : n)))} />
      <Text size={small ? 64 : 96} weight={700} leading={0.95} color={on ? 'text' : 'muted'}>{on ? (bust ? state[i].left : Math.max(0, left)) : state[i].left}</Text>
      <Text size="sm" color="muted">{legs[i]} {legs[i] === 1 ? 'leg' : 'legs'}, average {state[i].darts ? (sum / state[i].darts * 3).toFixed(1) : '0'}</Text>
    </Col>
  ) }
  return (
    <Frame w="fill" minH={screen.height} align="center" justify={small ? 'start' : 'center'} gap={small ? 18 : 64} pad={small ? 16 : 40}>
      <Board size={size} darts={darts} onThrow={d => !full && setDarts([...darts, d])} />
      <Col w={small ? 'fill' : 400} gap={small ? 14 : 28}>
        <Row w="fill" gap={24} align="start">{side(0)}{side(1)}</Row>
        <Row w="fill" gap={8}>{[0, 1, 2].map(i => <Stack key={i} grow h={small ? 48 : 64} bg={darts[i] ? 'text' : 'surface'} border="line" align="center" justify="center"><Text size={22} weight={600} color={darts[i] ? 'bg' : 'line'}>{darts[i] ? say(darts[i]) : i + 1}</Text></Stack>)}</Row>
        <Text color={bust ? 'accent' : 'muted'}>{won ? `${names[turn]} wins the leg` : bust ? 'Bust. The score goes back.' : out ? `Way out: ${out.map(say).join(', ')}` : `${names[turn]} to throw`}</Text>
        <Row w="fill" gap={8}><Button icon="undo" onPress={undo}>Undo</Button><Button grow kind="primary" off={!full} onPress={next}>{won ? 'Next leg' : `To ${names[1 - turn]}`}</Button></Row>
      </Col>
    </Frame>
  )
}
