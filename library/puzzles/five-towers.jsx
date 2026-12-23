export const page = { title: 'Five towers', icon: 'building', about: 'Raise a city from what can be seen of it', style: {
  dark: false, colors: { bg: '#cfd6de', surface: '#e6ebf0', raised: '#bcc6d1', line: '#96a3b2', text: '#1d2835', muted: '#4a5868', accent: '#e8503a', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 4, card: 4 } } }
export const samples = { './built': [{ n: 4, secs: 121 }, { n: 4, secs: 98 }, { n: 5, secs: 466 }] }

const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const seen = l => { let top = 0, n = 0; for (const h of l) if (h > top) { top = h; n++ } return n }
const orders = n => { const o = []; const go = l => { if (l.length === n) { o.push(l); return } for (let v = 1; v <= n; v++) if (!l.includes(v)) go([...l, v]) }; go([]); return o }
// Every order of a row, with one bit for each height in each place; and by what is seen from the left and the right (0: not said).
const ROWS = Object.fromEntries([4, 5].map(n => { const all = orders(n).map(l => ({ l, left: seen(l), right: seen([...l].reverse()), bits: l.reduce((b, h, x) => b | 1 << x * n + h - 1, 0) })); return [n, Array.from({ length: (n + 1) * (n + 1) }, (_, k) => { const a = Math.floor(k / (n + 1)), b = k % (n + 1); return all.filter(r => (!a || r.left === a) && (!b || r.right === b)) })] }))
// Looks: 0 to n-1 down from the back, then the same up from the front, from the left, and from the right.
const lineOf = (n, k) => { const s = Math.floor(k / n), i = k % n; return Array.from({ length: n }, (_, q) => s === 0 ? q * n + i : s === 1 ? (n - 1 - q) * n + i : s === 2 ? i * n + q : i * n + n - 1 - q) }
// How many cities there are with these numbers, up to `most`. It also says `most` when that takes long to find out.
function count(n, looks, most) {
  const rows = Array.from({ length: n }, (_, y) => ROWS[n][looks[2 * n + y] * (n + 1) + looks[3 * n + y]])
  const g = []; let found = 0, tries = 0
  // `tops` and `views`: the highest tower of each column so far, and how many are seen from the back.
  const go = (y, taken, tops, views) => {
    if (y === n) { for (let x = 0; x < n; x++) if (looks[n + x] && seen(g.map(l => l[x]).reverse()) !== looks[n + x]) return; found++; return }
    for (const r of rows[y]) {
      if (taken & r.bits) continue
      if (++tries > 150) found = most
      if (found >= most) return
      const high = [...tops], many = [...views]; let ok = true
      for (let x = 0; x < n && ok; x++) { const h = r.l[x], want = looks[x]; if (h > high[x]) { high[x] = h; many[x]++; if (want && (many[x] > want || h === n && many[x] < want)) ok = false } }
      if (ok) { g[y] = r.l; go(y + 1, taken | r.bits, high, many) }
    }
  }
  go(0, 0, Array(n).fill(0), Array(n).fill(0))
  return found
}
function plan(n, seed) {
  let s = seed % 2147483646 + 1
  const r = k => Math.floor((s = s * 16807 % 2147483647) / 2147483647 * k), mix = l => { for (let i = l.length - 1; i > 0; i--) { const j = r(i + 1); [l[i], l[j]] = [l[j], l[i]] } return l }
  for (;;) {
    const a = mix(Array.from({ length: n }, (_, i) => i)), b = mix([...a]), d = mix([...a]), sol = Array.from({ length: n * n }, (_, i) => d[(a[Math.floor(i / n)] + b[i % n]) % n] + 1), looks = Array.from({ length: 4 * n }, (_, k) => seen(lineOf(n, k).map(i => sol[i])))
    if (count(n, looks, 2) !== 1) continue
    let shown = 4 * n
    for (const k of mix(looks.map((_, i) => i))) { if (shown <= n * 2 + 2) break; const v = looks[k]; looks[k] = 0; if (count(n, looks, 2) !== 1) looks[k] = v; else shown-- }
    return { n, looks, up: Array(n * n).fill(0), done: false }
  }
}
const FIRST = plan(4, 5)

export default function FiveTowers() {
  const [g, setG] = useSaved('city', FIRST)
  const [at, setAt] = useState(5)
  const [secs, setSecs] = useState(0)
  const built = useRecords('./built')
  const { n, looks, up, done } = g
  useInterval(() => setSecs(s => s + 1), done ? null : 1000)
  const start = k => { setG(plan(k, Math.floor(Math.random() * 2e9))); setAt(0); setSecs(0) }
  const clash = i => up[i] > 0 && up.some((v, j) => j !== i && v === up[i] && (j % n === i % n || Math.floor(j / n) === Math.floor(i / n)))
  const look = (k, l) => { const v = lineOf(n, k).map(i => l[i]); return v.every(Boolean) ? (seen(v) === looks[k] ? 1 : -1) : 0 }
  const raise = h => {
    if (done || at >= n * n) return
    const next = up.with(at, up[at] === h ? 0 : h), same = (a, b) => a % n === b % n || Math.floor(a / n) === Math.floor(b / n)
    const over = next.every((v, i) => v && !next.some((w, j) => i !== j && w === v && same(i, j))) && looks.every((v, k) => !v || look(k, next) === 1)
    if (over) built.add({ n, secs: Math.max(1, secs) })
    setG({ ...g, up: next, done: over })
  }
  useKey('*', k => { if (/^[0-5]$/.test(k) && Number(k) <= n) raise(k === '0' ? up[at] : Number(k)) })
  for (const [k, a, b] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]]) useKey(k, () => setAt((Math.floor(at / n) + b + n) % n * n + (at % n + a + n) % n))
  const small = screen.narrow, W = small ? screen.width : screen.width - 350, H = small ? 430 : screen.height, a = Math.min(W / (2 * n + 2.7), (H - 40) / (n * 1.16 + n * 0.5 + 1.6)), b = a * 0.58, u = a * 0.5, X = W / 2, Y = H / 2 - n * b + n * u * 0.42
  const pt = (x, y, h = 0) => [X + (x - y) * a, Y + (x + y) * b - h * u]
  const box = i => { const x = i % n + 0.12, y = Math.floor(i / n) + 0.12, w = 0.76, h = up[i]; return { top: [pt(x, y, h), pt(x + w, y, h), pt(x + w, y + w, h), pt(x, y + w, h)], left: [pt(x, y + w, h), pt(x + w, y + w, h), pt(x + w, y + w), pt(x, y + w)], right: [pt(x + w, y + w, h), pt(x + w, y, h), pt(x + w, y), pt(x + w, y + w)] } }
  const inside = (p, l) => { let odd = false; l.forEach(([x, y], k) => { const [q, r] = l[(k + 1) % l.length]; if ((y > p.y) !== (r > p.y) && p.x < (q - x) * (p.y - y) / (r - y) + x) odd = !odd }); return odd }
  // The tower in front takes the press.
  const press = e => { for (let k = n * n - 1; k >= 0; k--) { const f = box(k); if ([f.top, f.left, f.right].some(l => inside(e, l))) { setAt(k); return } } }
  const tone = h => ['#f2f5f8', '#ffffff', '#f3ece0', '#efd9b9', '#eebf8e', '#ec9d68'][h]
  const deeper = (h, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(tone(h).slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')
  const spotOf = k => { const s = Math.floor(k / n), i = k % n + 0.5; return s === 0 ? pt(i, -0.55) : s === 1 ? pt(i, n + 0.5) : s === 2 ? pt(-0.55, i) : pt(n + 0.5, i) }
  const city = (
    <Draw w={W} h={H} label="City" cursor="pointer" onPress={press}>
      <Poly points={[pt(-1, -1), pt(n + 1, -1), pt(n + 1, n + 1), pt(-1, n + 1)].map(([x, y]) => [x, y + 12])} closed fill="#8593a3" /><Poly points={[pt(-1, -1), pt(n + 1, -1), pt(n + 1, n + 1), pt(-1, n + 1)]} closed fill="#dfe5eb" />
      {looks.map((v, k) => { if (!v) return null; const [x, y] = spotOf(k), s = look(k, up); return <Fragment key={'k' + k}><Circle cx={x} cy={y} r={a * 0.29} fill={s > 0 ? '#1d2835' : s < 0 ? 'accent' : '#ffffff'} /><Label x={x} y={y + 1} anchor="center" base="middle" size={Math.max(13, a * 0.32)} weight={700} color={s ? '#ffffff' : 'text'}>{v}</Label></Fragment> })}
      {up.map((h, i) => {
        const x = i % n, y = Math.floor(i / n), f = box(i), on = i === at && !done, [tx, ty] = [(f.top[0][0] + f.top[2][0]) / 2, (f.top[0][1] + f.top[2][1]) / 2]
        return (
          <Fragment key={i}>
            <Poly points={[pt(x + 0.04, y + 0.04), pt(x + 0.96, y + 0.04), pt(x + 0.96, y + 0.96), pt(x + 0.04, y + 0.96)]} closed fill={on ? 'accent' : '#c6d0da'} />
            {h > 0 && <><Poly points={f.left} closed fill={deeper(h, 0.86)} /><Poly points={f.right} closed fill={deeper(h, 0.68)} />
              {Array.from({ length: h }, (_, q) => <Fragment key={q}><Line x1={f.left[3][0] + a * 0.1} y1={f.left[3][1] - (q + 0.45) * u + b * 0.1} x2={f.left[2][0] - a * 0.1} y2={f.left[2][1] - (q + 0.45) * u - b * 0.1} stroke={deeper(h, 0.6)} strokeW={a * 0.06} dash={[a * 0.09, a * 0.08]} cap="butt" /><Line x1={f.right[3][0] + a * 0.1} y1={f.right[3][1] - (q + 0.45) * u - b * 0.1} x2={f.right[2][0] - a * 0.1} y2={f.right[2][1] - (q + 0.45) * u + b * 0.1} stroke={deeper(h, 0.45)} strokeW={a * 0.06} dash={[a * 0.09, a * 0.08]} cap="butt" /></Fragment>)}</>}
            <Poly points={f.top} closed fill={h ? tone(h) : on ? '#ffd9d2' : '#d5dde5'} stroke={on ? 'accent' : undefined} strokeW={2.5} />
            {h > 0 && <Label x={tx} y={ty} anchor="center" base="middle" size={a * 0.42} weight={700} color={clash(i) ? 'accent' : 'text'}>{h}</Label>}
          </Fragment>
        )
      })}
    </Draw>
  )
  const mine = built.filter(q => q.n === n)
  const panel = (
    <Col w={small ? 'fill' : 330} h={small ? undefined : screen.height} pad={small ? [18, 8, 24, 18] : [44, 10, 40, 44]} gap={small ? 12 : 20}>
      {!small && <Text size={54} weight={700} leading={0.98} track={-2}>{done ? 'City complete' : n === 5 ? 'Five towers' : 'Four towers'}</Text>}
      <Text size={16} leading={1.5} color="muted">{done ? `Built in ${clock(mine.at(-1)?.secs ?? secs)}. Every view agrees with its number.` : `Each row and column has heights 1 to ${n}. A number says how many towers you see from there; taller ones hide those behind.`}</Text>
      {!small && <Space />}
      {done ? <Button wide size="lg" kind="primary" onPress={() => start(n)}>Plan another city</Button> : <Row w="fill" gap={6} align="end">{Array.from({ length: n }, (_, k) => <Col key={k} grow h={small ? 54 : 40 + k * 11} justify="center" align="center" radius={3} bg={tone(k + 1)} border={up[at] === k + 1 ? 'accent' : 'line'} borderW={up[at] === k + 1 ? 3 : 1} onPress={() => raise(k + 1)} label={`Height ${k + 1}`}><Text size={21} weight={700}>{k + 1}</Text></Col>)}</Row>}
      <Row w="fill"><Text grow size={26} weight={600}>{clock(secs)}</Text><Text size={15} color="muted">{mine.length ? `best ${clock(Math.min(...mine.map(q => q.secs)))}` : 'no best yet'}</Text></Row>
      <Row w="fill" gap={6}>{[4, 5].map(k => <Button key={k} grow size="lg" kind={k === n ? 'plain' : 'outline'} onPress={() => start(k)} label={`New ${k} by ${k}`}>{k} × {k}</Button>)}<Button grow size="lg" kind="outline" onPress={() => { setG({ ...g, up: up.map(() => 0), done: false }); setSecs(0) }}>Clear</Button></Row>
    </Col>
  )
  return small ? <Col w="fill" minH={screen.height}>{city}{panel}</Col> : <Row w="fill" h={screen.height}>{panel}{city}</Row>
}
