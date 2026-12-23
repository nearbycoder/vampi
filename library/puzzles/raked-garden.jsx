export const page = { title: 'Raked garden', icon: 'link', about: 'Join all stones with planks, as many as each asks for', style: {
  dark: false, colors: { bg: '#dcd8cf', surface: '#e8e5de', raised: '#cbc6bb', line: '#b3ada0', text: '#2b2a28', muted: '#6b675f', accent: '#a03a24', onAccent: '#fff6ee' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 2, card: 2 } } }
export const samples = { './gardens': [{ size: 7, secs: 67 }, { size: 9, secs: 214 }] }

const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, STONES = { 7: 11, 9: 18, 11: 27 }
// Neighbours that a plank could join: straight ahead with no stone between.
function links(n, at) {
  const o = [], who = new Map(at.map((p, i) => [p, i]))
  at.forEach((p, i) => { for (const [d, room] of [[1, n - 1 - p % n], [n, n - 1 - Math.floor(p / n)]]) for (let k = 1; k <= room; k++) if (who.has(p + d * k)) { if (k > 1) o.push({ a: i, b: who.get(p + d * k), over: Array.from({ length: k - 1 }, (_, q) => p + d * (q + 1)) }); break } })
  return o
}
const joined = (count, l, v) => { const seen = new Set([0]), q = [0]; for (let k = 0; k < q.length; k++) l.forEach((e, i) => { if (!v[i]) return; const j = e.a === q[k] ? e.b : e.b === q[k] ? e.a : -1; if (j >= 0 && !seen.has(j)) { seen.add(j); q.push(j) } }); return seen.size === count }
// Counts the gardens that fit the numbers, by filling the stone with the fewest ways first.
function answers(n, at, need, most) {
  const l = links(n, at), of = at.map((_, i) => l.flatMap((e, k) => e.a === i || e.b === i ? [k] : [])), cross = l.map((e, i) => l.flatMap((f, j) => j !== i && e.over.some(c => f.over.includes(c)) ? [j] : [])); let found = 0, tries = 0
  const go = (lo, hi) => {
    if (found >= most || ++tries > 700) return
    for (let more = true; more;) {
      more = false
      for (let i = 0; i < at.length; i++) {
        let a = 0, b = 0; for (const k of of[i]) { a += lo[k]; b += hi[k] }
        if (a > need[i] || b < need[i]) return
        for (const k of of[i]) { const up = need[i] - (a - lo[k]), down = need[i] - (b - hi[k]); if (up < hi[k]) { b += up - hi[k]; hi[k] = up; more = true } if (down > lo[k]) { a += down - lo[k]; lo[k] = down; more = true; if (down) cross[k].forEach(j => { hi[j] = 0 }) } if (lo[k] > hi[k]) return }
      }
    }
    const k = lo.findIndex((v, i) => v < hi[i])
    if (k < 0) { if (joined(at.length, l, lo)) found++; return }
    if (!joined(at.length, l, hi)) return
    for (let v = hi[k]; v >= lo[k]; v--) { const a = [...lo], b = [...hi]; a[k] = v; b[k] = v; if (v) cross[k].forEach(j => { b[j] = 0 }); if (!cross[k].some(j => v && a[j])) go(a, b) }
  }
  go(l.map(() => 0), l.map(() => 2))
  return tries > 700 ? most : found
}
function lay(n, seed) {
  let s = seed % 2147483646 + 1
  const r = k => Math.floor((s = s * 16807 % 2147483647) / 2147483647 * k)
  for (;;) {
    const at = [r(n * n)], need = [0], used = new Set(at)
    for (let t = 0; t < 900 && at.length < STONES[n]; t++) {
      const i = r(at.length), p = at[i], d = [1, -1, n, -n][r(4)], room = d === 1 ? n - 1 - p % n : d === -1 ? p % n : d > 0 ? n - 1 - Math.floor(p / n) : Math.floor(p / n)
      if (room < 2) continue
      const k = 2 + r(Math.min(room - 1, 4)), way = Array.from({ length: k }, (_, q) => p + d * (q + 1)), end = way.at(-1)
      if (way.some(c => used.has(c)) || side(end, n).some(c => at.includes(c))) continue
      const v = 1 + r(2); way.forEach(c => used.add(c)); at.push(end); need[i] += v; need.push(v)
    }
    if (at.length < STONES[n] - 2) continue
    if (answers(n, at, need, 2) === 1) return { n, at, need, v: links(n, at).map(() => 0), done: false }
  }
}
const side = (i, n) => [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n]
const FIRST = lay(7, 5)

export default function RakedGarden() {
  const [g, setG] = useSaved('garden', FIRST)
  const [secs, setSecs] = useState(0)
  const [pick, setPick] = useState(-1)
  const kept = useRecords('./gardens')
  const { n, at, need, v, done } = g, l = useMemo(() => links(n, at), [at])
  useInterval(() => setSecs(s => s + 1), done ? null : 1000)
  const sum = i => l.reduce((s, e, k) => s + (e.a === i || e.b === i ? v[k] : 0), 0)
  const start = k => { setG(lay(k, Math.floor(Math.random() * 2e9))); setSecs(0); setPick(-1) }
  const shut = k => l.some((e, j) => v[j] && j !== k && e.over.some(c => l[k].over.includes(c)))
  const plank = k => {
    if (done || (!v[k] && shut(k))) return
    const next = v.with(k, (v[k] + 1) % 3), over = at.every((_, i) => l.reduce((s, e, q) => s + (e.a === i || e.b === i ? next[q] : 0), 0) === need[i]) && joined(at.length, l, next)
    if (over) kept.add({ size: n, secs: Math.max(1, secs) })
    setG({ ...g, v: next, done: over })
  }
  const small = screen.narrow, size = small ? screen.width : screen.height, c = size / (n + 0.3), X = i => (at[i] % n + 0.65) * c, Y = i => (Math.floor(at[i] / n) + 0.65) * c, R = c * 0.37
  // Between two stones a press lays a plank; stone to stone does the same.
  const stone = e => at.findIndex((_, i) => (X(i) - e.x) ** 2 + (Y(i) - e.y) ** 2 < (R * 1.15) ** 2)
  const far = (k, e) => { const { a, b } = l[k], dx = X(b) - X(a), dy = Y(b) - Y(a), t = Math.max(0, Math.min(1, ((e.x - X(a)) * dx + (e.y - Y(a)) * dy) / (dx * dx + dy * dy))); return Math.hypot(X(a) + dx * t - e.x, Y(a) + dy * t - e.y) }
  const between = (i, j) => l.findIndex(e => (e.a === i && e.b === j) || (e.a === j && e.b === i))
  const press = e => {
    const i = stone(e)
    if (i >= 0) { const k = pick >= 0 ? between(i, pick) : -1; if (k >= 0) { plank(k); setPick(-1) } else setPick(pick === i ? -1 : i); return }
    const near = l.map((_, k) => k).filter(k => v[k] || !shut(k)).sort((a, b) => far(a, e) - far(b, e))[0]
    if (near !== undefined && far(near, e) < c * 0.45) plank(near)
    setPick(-1)
  }
  const drag = e => { if (e.phase === 'start') setPick(stone(e)); else if (e.phase === 'end' && pick >= 0) { const [dx, dy] = [e.dx, e.dy], k = Math.hypot(dx, dy) < c * 0.4 ? -1 : l.findIndex(q => (q.a === pick || q.b === pick) && (q.over[1] ?? q.over[0]) !== undefined && (() => { const o = q.a === pick ? q.b : q.a, ux = Math.sign(Math.round(X(o) - X(pick))), uy = Math.sign(Math.round(Y(o) - Y(pick))); return Math.abs(dx) > Math.abs(dy) ? ux === Math.sign(dx) && !uy : uy === Math.sign(dy) && !ux })()); if (k >= 0) plank(k); setPick(-1) } }
  const garden = (
    <Draw w={size} h={size} label="Garden" cursor="pointer" onPress={press} onDrag={drag}>
      <Rect x={0} y={0} w={size} h={size} fill="#e6e2d8" />
      {Array.from({ length: Math.floor(size / 9) }, (_, k) => <Line key={k} x1={0} x2={size} y1={k * 9 + 5} y2={k * 9 + 5} stroke="#cbc5b8" strokeW={2} />)}
      {[4, 3, 2, 1].map(q => <Fragment key={q}>{at.map((_, i) => <Circle key={i} cx={X(i)} cy={Y(i)} r={R + q * 6.5} fill="#e6e2d8" stroke="#cbc5b8" strokeW={2} />)}</Fragment>)}
      {l.map((e, k) => { if (!v[k]) return null; const flat = Y(e.a) === Y(e.b), w = c * 0.13, gap = c * 0.1; return (v[k] === 2 ? [-1, 1] : [0]).map(q => { const x1 = X(e.a) + (flat ? 0 : q * gap), y1 = Y(e.a) + (flat ? q * gap : 0), x2 = X(e.b) + (flat ? 0 : q * gap), y2 = Y(e.b) + (flat ? q * gap : 0); return <Fragment key={k + '-' + q}><Line x1={x1 + 2} y1={y1 + 5} x2={x2 + 2} y2={y2 + 5} stroke="#7a7468" strokeW={w} opacity={0.35} cap="butt" /><Line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#a4573a" strokeW={w} cap="butt" /><Line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#8a4329" strokeW={w} dash={[1.5, c * 0.17]} cap="butt" /></Fragment> }) })}
      {at.map((p, i) => { const s = sum(i), full = s === need[i], over = s > need[i]; return <Fragment key={'s' + p}><Circle cx={X(i) + 3} cy={Y(i) + 6} r={R} fill="#6d675c" opacity={0.4} /><Circle cx={X(i)} cy={Y(i)} r={R} fill={{ from: full ? '#8f938f' : '#5d625f', to: full ? '#6c706d' : '#2b2e2d', angle: 145 }} stroke={i === pick ? 'accent' : over ? '#e2442a' : undefined} strokeW={4} /><Path d={`M${X(i) - R * 0.62} ${Y(i) - R * 0.36}Q${X(i) - R * 0.3} ${Y(i) - R * 0.8} ${X(i) + R * 0.2} ${Y(i) - R * 0.76}`} stroke="#ffffff" strokeW={2} opacity={0.25} /><Label x={X(i)} y={Y(i) + 1} anchor="center" base="middle" size={Math.max(14, R * 0.95)} weight={700} color={over ? '#ffb3a0' : full ? '#d9dbd7' : '#ffffff'}>{need[i]}</Label></Fragment> })}
    </Draw>
  )
  const right = at.filter((_, i) => sum(i) === need[i]).length, best = kept.filter(q => q.size === n).map(q => q.secs), apart = right === at.length && !done
  const words = (
    <Col w={small ? 'fill' : screen.width - size} h={small ? undefined : size} pad={small ? [18, 16] : [40, 44]} gap={small ? 10 : 18}>
      <Text size={small ? 30 : 48} weight={300} leading={1.05} track={-1}>{done ? 'All joined' : 'Raked garden'}</Text>
      <Text size={small ? 15 : 17} color="muted" leading={1.5}>{done ? `${at.length} stones in ${clock(kept.at(-1)?.secs ?? secs)}. One can walk from any to any.` : apart ? 'Every number is right, but the stones are not all joined.' : small ? 'Press between two stones for a plank, again for two.' : 'Each stone says how many planks end on it. Press between two stones for one plank, again for a second. Planks never cross, and one must be able to walk to every stone.'}</Text>
      {!small && <Space />}
      <Row gap={30} align="end"><Col gap={0}><Text size={small ? 30 : 54} weight={300} leading={1}>{clock(secs)}</Text><Text size={14} color="muted">{best.length ? `best ${clock(Math.min(...best))}` : 'no best yet'}</Text></Col><Col gap={0}><Text size={small ? 30 : 54} weight={300} leading={1}>{at.length - right}</Text><Text size={14} color="muted">stones to go</Text></Col></Row>
      <Row gap={6}>{Object.keys(STONES).map(Number).map(k => <Button key={k} size="lg" kind={k === n ? (done ? 'primary' : 'plain') : 'outline'} onPress={() => start(k)} label={`New ${k} by ${k}`}>{k} × {k}</Button>)}</Row>
      <Button size="lg" kind="quiet" onPress={() => { setG({ ...g, v: v.map(() => 0), done: false }); setSecs(0) }}>Lift all planks</Button>
    </Col>
  )
  return small ? <Col w="fill" minH={screen.height} gap={0}>{garden}{words}</Col> : <Row w="fill" h={size} gap={0} align="stretch">{garden}{words}</Row>
}
