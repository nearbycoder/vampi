export const page = { title: 'Day and night', icon: 'moon', about: 'Suns and moons, never three in a row', style: {
  dark: false, colors: { bg: '#a7aeb8', surface: '#b9bfc8', raised: '#98a0ab', line: '#7d8692', text: '#14171c', muted: '#363d48', accent: '#14171c', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 0, card: 0 } } }
export const samples = { './times': [{ n: 6, secs: 88 }, { n: 6, secs: 131 }, { n: 8, secs: 304 }] }

// 1 is a sun and 2 a moon. A line holds as many of each, never three alike together.
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
function fits(g, n, i, v) {
  const x = i % n, y = Math.floor(i / n), at = (a, b) => a < 0 || b < 0 || a >= n || b >= n ? 0 : g[b * n + a]
  for (const [a, b] of [[1, 0], [0, 1]]) { const p = at(x - a, y - b) === v, q = at(x + a, y + b) === v; if ((p && q) || (p && at(x - 2 * a, y - 2 * b) === v) || (q && at(x + 2 * a, y + 2 * b) === v)) return false }
  let r = 0, c = 0
  for (let k = 0; k < n; k++) { if (k !== x && g[y * n + k] === v) r++; if (k !== y && g[k * n + x] === v) c++ }
  return r < n / 2 && c < n / 2
}
// Fills what is forced, then tries; stops once it has counted `most` answers.
function solve(g, n, most, order) {
  const put = []
  const undo = () => put.forEach(i => { g[i] = 0 })
  let open = -1
  for (let more = true; more;) {
    more = false; open = -1
    for (let i = 0; i < n * n; i++) {
      if (g[i]) continue
      const s = fits(g, n, i, 1), m = fits(g, n, i, 2)
      if (!s && !m) { undo(); return 0 }
      if (s !== m) { g[i] = s ? 1 : 2; put.push(i); more = true } else if (open < 0) open = i
    }
  }
  if (open < 0) { if (most === 1) return 1; undo(); return 1 }
  let found = 0
  for (const v of order ? [order(), 0] : [1, 2]) { const w = v || 3 - g.first; g.first = w; g[open] = w; const k = solve(g, n, most - found, order); if (k && most === 1) return 1; found += k; if (found >= most) break; g[open] = 0 }
  g[open] = 0; undo()
  return found
}
function deal(n, seed) {
  let s = seed % 2147483646 + 1
  const r = k => Math.floor((s = s * 16807 % 2147483647) / 2147483647 * k), full = Array(n * n).fill(0), order = full.map((_, i) => i)
  // A few cells by chance, then the rest by search, gives a different sky each time.
  for (let t = 0; ; t++) { full.fill(0); for (let k = 0; k < n; k++) { const i = r(n * n), v = 1 + r(2); if (!full[i] && fits(full, n, i, v)) full[i] = v } if (solve(full, n, 1)) break }
  for (let i = order.length - 1; i > 0; i--) { const j = r(i + 1); [order[i], order[j]] = [order[j], order[i]] }
  const given = Array.from(full)
  for (const i of order) { const v = given[i]; given[i] = 0; if (solve([...given], n, 2) !== 1) given[i] = v }
  return { n, given, g: given, done: false }
}
const FIRST = deal(6, 2026)

const Sun = ({ x, y, r, hot }) => <Fragment><Circle cx={x} cy={y} r={r * 0.56} fill="#ffb300" />{Array.from({ length: 12 }, (_, k) => { const a = k * Math.PI / 6; return <Line key={k} x1={x + Math.cos(a) * r * 0.72} y1={y + Math.sin(a) * r * 0.72} x2={x + Math.cos(a) * r} y2={y + Math.sin(a) * r} stroke="#ffb300" strokeW={r * 0.12} /> })}{hot && <Circle cx={x} cy={y} r={r * 0.14} fill="#14171c" />}</Fragment>
const Moon = ({ x, y, r, hot }) => <Fragment><Path d={`M${x + r * 0.3} ${y - r * 0.8}A${r * 0.85} ${r * 0.85} 0 1 0 ${x + r * 0.3} ${y + r * 0.8}A${r * 0.66} ${r * 0.8} 0 1 1 ${x + r * 0.3} ${y - r * 0.8}Z`} fill="#f4f6fa" />{hot && <Circle cx={x + r * 0.62} cy={y - r * 0.5} r={r * 0.12} fill="#f4f6fa" />}</Fragment>

export default function DayAndNight() {
  const [game, setGame] = useSaved('sky', FIRST)
  const [secs, setSecs] = useState(0)
  const times = useRecords('./times')
  const { n, given, g, done } = game
  useInterval(() => setSecs(s => s + 1), done ? null : 1000)
  const wrong = useMemo(() => {
    const bad = new Set(), lines = Array.from({ length: n }, (_, k) => [Array.from({ length: n }, (_, q) => k * n + q), Array.from({ length: n }, (_, q) => q * n + k)]).flat()
    for (const l of lines) { for (let k = 0; k + 2 < n; k++) if (g[l[k]] && g[l[k]] === g[l[k + 1]] && g[l[k]] === g[l[k + 2]]) [k, k + 1, k + 2].forEach(q => bad.add(l[q])); for (const v of [1, 2]) { const c = l.filter(i => g[i] === v); if (c.length > n / 2) c.forEach(i => bad.add(i)) } }
    return bad
  }, [g, n])
  const press = i => {
    if (done || given[i]) return
    const next = g.with(i, (g[i] + 1) % 3), over = next.every((v, k) => v && fits(next, n, k, v))
    if (over) times.add({ n, secs: Math.max(1, secs) })
    setGame({ ...game, g: next, done: over })
  }
  const start = k => { setGame(deal(k, Math.floor(Math.random() * 2e9))); setSecs(0) }
  const small = screen.narrow, size = small ? screen.width : screen.height, c = size / n, side = screen.width - size, best = times.filter(t => t.n === n).map(t => t.secs)
  const board = (
    <Draw w={size} h={size} label="Sky" cursor="pointer" onPress={e => press(Math.min(n - 1, Math.floor(e.y / c)) * n + Math.min(n - 1, Math.floor(e.x / c)))}>
      {g.map((v, i) => { const x = i % n * c, y = Math.floor(i / n) * c, X = x + c / 2, Y = y + c / 2; return (
        <Fragment key={i}>
          <Rect x={x} y={y} w={c + 0.6} h={c + 0.6} fill={v === 1 ? '#ffffff' : v === 2 ? '#14171c' : (i + Math.floor(i / n) * (n + 1)) % 2 ? '#a7aeb8' : '#b1b8c1'} motion="smooth" />
          {v === 1 && <Sun x={X} y={Y} r={c * 0.32} hot={given[i] > 0} />}{v === 2 && <Moon x={X} y={Y} r={c * 0.32} hot={given[i] > 0} />}
          {wrong.has(i) && <Rect x={x + 5} y={y + 5} w={c - 10} h={c - 10} stroke="#e5383b" strokeW={4} />}
        </Fragment>) })}
    </Draw>
  )
  const left = g.filter(v => !v).length
  const words = (
    <Col w={small ? 'fill' : side} h={small ? undefined : size} pad={small ? [18, 16] : [38, 40]} gap={small ? 12 : 20} justify="between">
      <Col gap={small ? 4 : 14}><Text size={small ? 34 : 58} weight={600} leading={1} track={-1.5}>{done ? 'Balanced' : 'Day and night'}</Text>
        <Text size={small ? 15 : 17} leading={1.45} color="muted">{done ? `In ${clock(times.at(-1)?.secs ?? secs)}. As much sun as moon in every line.` : small ? 'Press for a sun, again for a moon. Three of each in every line, never three together.'.replace('Three of each', `${n / 2} of each`) : `Press a square for a sun, again for a moon. Every row and column has ${n / 2} of each, and never three alike together. Marked squares are fixed.`}</Text></Col>
      <Row gap={small ? 28 : 34} align="end"><Col gap={0}><Text size={small ? 38 : 66} weight={200} leading={1}>{clock(secs)}</Text><Text size={15} color="muted">{best.length ? `best ${clock(Math.min(...best))}` : 'no best yet'}</Text></Col><Col gap={0}><Text size={small ? 38 : 66} weight={200} leading={1}>{left}</Text><Text size={15} color="muted">left</Text></Col></Row>
      <Col w="fill" gap={8}>
        <Row w="fill" gap={8}>{[6, 8].map(k => <Row key={k} grow h={52} justify="center" bg={k % 4 ? '#ffffff' : '#14171c'} color={k % 4 ? '#14171c' : '#ffffff'} onPress={() => start(k)} label={`New ${k} by ${k}`}><Text size={17} weight={500}>New {k} × {k}</Text></Row>)}</Row>
        <Row w="fill" h={46} justify="center" border="text" borderW={1.5} onPress={() => { setGame({ ...game, g: given, done: false }); setSecs(0) }} label="Start again"><Text size={16} weight={500}>Start this one again</Text></Row>
      </Col>
    </Col>
  )
  return small ? <Col w="fill" minH={screen.height}>{board}{words}</Col> : <Row w="fill" h={size}>{words}{board}</Row>
}
