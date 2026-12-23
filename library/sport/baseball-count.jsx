export const page = { title: 'Full count', icon: 'activity', about: 'Balls, strikes, outs and who is on base', style: {
  colors: { bg: '#14532d', surface: '#0f4224', raised: '#1d6b3b', line: '#ffffff', text: '#ffffff', muted: '#bfe0c8', accent: '#ffe066', onAccent: '#14301d', bad: '#ff6b5e' },
  fonts: { body: 'slab', title: 'slab' }, sizes: { sm: 15, md: 17, lg: 21 }, radius: { control: 3, card: 3 } } }
const NEW = { inning: 1, top: true, b: 0, s: 0, o: 0, on: [false, false, false], runs: [[0], []], hits: [0, 0] }
const START = { inning: 6, top: false, b: 3, s: 2, o: 1, on: [true, false, true], runs: [[0, 2, 0, 0, 1, 0], [1, 0, 0, 0, 0, 1]], hits: [6, 5] }
const add = (g, n) => ({ ...g, runs: g.runs.map((r, i) => (i === (g.top ? 0 : 1) ? r.with(-1, r.at(-1) + n) : r)) })
const fresh = g => ({ ...g, b: 0, s: 0 })
const out = g => { if (g.o < 2) return fresh({ ...g, o: g.o + 1 }); const top = !g.top; return { ...g, b: 0, s: 0, o: 0, on: [false, false, false], top, inning: g.inning + (top ? 1 : 0), runs: g.runs.map((r, i) => (i === (top ? 0 : 1) ? [...r, 0] : r)) } }
// A walk pushes only the runners that are forced; a hit moves everyone.
const walk = g => { const [a, b, c] = g.on, n = fresh({ ...g, on: [true, a || b, (a && b) || c] }); return a && b && c ? add(n, 1) : n }
const hit = (g, n) => { let runs = 0; const on = [false, false, false]; [...g.on.map((x, i) => (x ? i + 1 : 0)), 0].forEach((from, i) => { if (i < 3 && !from) return; const to = (i === 3 ? 0 : from) + n; if (to > 3) runs++; else on[to - 1] = true }); return add(fresh({ ...g, on, hits: g.hits.map((h, i) => h + (i === (g.top ? 0 : 1) ? 1 : 0)) }), runs) }

function Diamond({ size, g, onBase }) {
  const c = size / 2, r = size * 0.33, home = [c, c + r], at = [[c + r, c], [c, c - r], [c - r, c]], sq = size * 0.075
  const base = ([x, y], fill) => `M${x} ${y - sq}L${x + sq} ${y}L${x} ${y + sq}L${x - sq} ${y}Z`
  return (
    <Draw w={size} h={size} label="Bases. Tap one to put a runner on or take one off" cursor="pointer" onPress={e => { const x = e.x / e.w * size, y = e.y / e.h * size, i = at.findIndex(p => Math.hypot(p[0] - x, p[1] - y) < size * 0.13); if (i >= 0) onBase(i) }}>
      <Path d={`M${c} ${c + r + size * 0.12}L${c - r - size * 0.17} ${c - size * 0.05}A${size * 0.52} ${size * 0.52} 0 0 1 ${c + r + size * 0.17} ${c - size * 0.05}Z`} fill="#b5703a" />
      <Path d={`M${c} ${c - r * 0.78}L${c + r * 0.78} ${c}L${c} ${c + r * 0.78}L${c - r * 0.78} ${c}Z`} fill="raised" />
      <Path d={`M${home[0]} ${home[1]}L${at[0][0]} ${at[0][1]}L${at[1][0]} ${at[1][1]}L${at[2][0]} ${at[2][1]}Z`} stroke="#ffffff" strokeW={3} />
      <Circle cx={c} cy={c} r={size * 0.045} fill="#b5703a" /><Line x1={c - 9} x2={c + 9} y1={c} y2={c} stroke="#ffffff" strokeW={4} cap="butt" />
      {at.map((p, i) => <Path key={i} d={base(p)} fill={g.on[i] ? 'accent' : '#ffffff'} stroke={g.on[i] ? '#14301d' : '#b5703a'} strokeW={3} motion="spring" />)}
      <Path d={`M${c - sq * 0.8} ${home[1] - sq * 0.6}h${sq * 1.6}v${sq * 0.7}L${c} ${home[1] + sq}L${c - sq * 0.8} ${home[1] + sq * 0.1}Z`} fill="#ffffff" />
    </Draw>
  )
}

export default function FullCount() {
  const [g, setG] = useSaved('game', START)
  const [names, setNames] = useSaved('names', ['Millbrook', 'Ash Valley'])
  const [past, setPast] = useState([])
  const small = screen.narrow, go = n => { setPast([...past, g].slice(-40)); setG(n) }, sum = i => g.runs[i].reduce((a, b) => a + b, 0), w = g.top ? 0 : 1
  const walkoff = !g.top && g.inning >= 9 && sum(1) > sum(0), over = walkoff || (g.top && g.inning > 9 && g.b + g.s + g.o === 0 && sum(0) !== sum(1) && g.runs[0].at(-1) === 0 && !g.on.some(Boolean)), nth = n => `${n}${n > 3 && n < 21 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`
  const cols = Math.max(9, g.inning), from = Math.max(0, cols - (small ? 9 : 12))
  const lamps = (label, n, of, color) => <Row gap={small ? 10 : 16} w="fill"><Text w={small ? 74 : 96} size="lg">{label}</Text>{Array.from({ length: of }, (_, i) => <Col key={i} w={small ? 28 : 38} h={small ? 28 : 38} radius={19} bg={i < n ? color : 'surface'} border={i < n ? color : 'muted'} borderW={2} motion="smooth" />)}</Row>
  const cell = (v, k, o = {}) => <Text key={k} grow={!o.w} w={o.w} align="center" size={small ? 16 : 22} weight={o.bold ? 700 : 400} color={o.dim ? 'muted' : 'text'}>{v}</Text>
  const act = (label, fn, kind = 'outline') => <Button key={label} size="lg" grow kind={kind} off={over} onPress={() => go(fn(g))}>{label}</Button>
  const Two = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={small ? [14, 18] : [64, 40]} gap={small ? 18 : 34} justify="between">
      <Col gap={0}>
        <Row w="fill" h={34} gap={2}><Text w={small ? 96 : 230} color="muted" size="sm">Line score</Text>{Array.from({ length: cols - from }, (_, i) => cell(i + from + 1, i, { dim: true }))}{cell('R', 'r', { w: small ? 30 : 60, dim: true })}{!small && cell('H', 'h', { w: 60, dim: true })}</Row>
        {[0, 1].map(i => (
          <Row key={i} w="fill" h={small ? 44 : 58} gap={2} border="line" borders="t" borderW={1.5}>
            <Entry w={small ? 96 : 230} value={names[i]} onChange={v => setNames(names.map((n, k) => (k === i ? v : n)))} label="Team" size={small ? 17 : 26} weight={700} color={w === i && !over ? 'accent' : 'text'} />
            {Array.from({ length: cols - from }, (_, k) => cell(g.runs[i][k + from] ?? '', k))}{cell(sum(i), 'r', { w: small ? 30 : 60, bold: true })}{!small && cell(g.hits[i], 'h', { w: 60 })}
          </Row>
        ))}
      </Col>
      <Two w="fill" gap={small ? 14 : 60} align="center" justify="center">
        <Diamond size={small ? 270 : 400} g={g} onBase={i => go({ ...g, on: g.on.map((x, k) => (k === i ? !x : x)) })} />
        <Col w={small ? 'fill' : 520} gap={small ? 14 : 24}>
          <Row w="fill" align="end" gap={18}><Text size={small ? 64 : 112} weight={700} leading={1}>{over ? 'Final' : `${g.b}–${g.s}`}</Text><Text size="lg" color="muted">{over ? `${names[sum(0) > sum(1) ? 0 : 1]} win` : `${g.top ? 'Top' : 'Bottom'} of the ${nth(g.inning)}`}</Text></Row>
          <Col gap={small ? 8 : 12}>{lamps('Balls', g.b, 3, '#7bed9f')}{lamps('Strikes', g.s, 2, 'accent')}{lamps('Outs', g.o, 2, 'bad')}</Col>
          <Row w="fill" gap={8}>{act('Ball', x => (x.b === 3 ? walk(x) : { ...x, b: x.b + 1 }), 'primary')}{act('Strike', x => (x.s === 2 ? out(x) : { ...x, s: x.s + 1 }), 'primary')}{act('Foul', x => ({ ...x, s: Math.min(2, x.s + 1) }))}{act('Out', out)}</Row>
          <Row w="fill" gap={8}>{[['Single', 1], ['Double', 2], ['Triple', 3], ['Homer', 4]].map(([l, n]) => act(l, x => hit(x, n)))}</Row>
          <Row gap={8}><Button size="sm" kind="quiet" icon="undo" color="text" off={!past.length} onPress={() => { setG(past.at(-1)); setPast(past.slice(0, -1)) }}>Undo</Button><Button size="sm" kind="quiet" color="text" onPress={() => go(NEW)}>New game</Button></Row>
        </Col>
      </Two>
    </Col>
  )
}
