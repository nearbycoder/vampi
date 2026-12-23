export const page = { title: 'Patchwork sums', icon: 'scissors', about: 'Felt patches that add, take away, multiply and divide', style: {
  dark: false, colors: { bg: '#efe6da', surface: '#f8f2e8', raised: '#e2d5c3', line: '#c9b79e', text: '#3a2c2e', muted: '#796561', accent: '#b5483d', onAccent: '#fff6ec' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 14, card: 16 } } }
export const samples = { './quilts': [{ n: 4, secs: 96 }, { n: 5, secs: 402 }] }

const FELT = ['#c9604f', '#5f8f86', '#e0ab4e', '#6d7fa8', '#a9739b', '#8d9f5c'], clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const NEAR = Object.fromEntries([4, 5, 6].map(n => [n, Array.from({ length: n * n }, (_, i) => [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n].filter(j => j >= 0 && j < n * n))])), beside = (i, n) => NEAR[n][i]
const works = (p, v) => { const a = Math.max(...v), rest = v.reduce((x, y) => x + y, 0) - a; return p.op === '+' ? a + rest === p.want : p.op === '×' ? v.reduce((x, y) => x * y, 1) === p.want : p.op === '−' ? a - rest === p.want : p.op === '÷' ? a / rest === p.want : a === p.want }
// The patch with the fewest ways to fill it comes first, counting what those before it leave open.
function inTurn(n, patches) {
  const rows = Array(n).fill(0), cols = Array(n).fill(0), left = [...patches], cells = []
  const open = p => p.cells.reduce((a, c) => a * Math.max(1, n - rows[Math.floor(c / n)] - cols[c % n]), 1) / (p.op === '÷' || p.op === '×' ? n * 1.5 : n)
  while (left.length) {
    let at = 0, least = Infinity
    left.forEach((p, i) => { const v = open(p); if (v < least) { least = v; at = i } })
    for (const c of left.splice(at, 1)[0].cells) { rows[Math.floor(c / n)]++; cols[c % n]++; cells.push(c) }
  }
  return cells
}
// How many ways there are to fill the quilt, up to `most`. It also says `most` of one that takes long to find out.
// Numbers are kept as bits, 1 << v for each v: those a row and a column have, and those a patch can still take.
function answers(n, patches, most) {
  const rows = Array(n).fill(0), cols = Array(n).fill(0), all = [], full = (2 << n) - 2, bit = v => v > 0 && v <= n && v % 1 === 0 ? 1 << v : 0
  patches.forEach(p => p.cells.forEach((c, k) => { all[c] = { y: Math.floor(c / n), x: c % n, op: p.op, want: p.want, first: !k, last: k === p.cells.length - 1 } }))
  const order = inTurn(n, patches).map(c => all[c])
  let found = 0, tries = 0
  const step = (k, sum, times) => {
    if (k === order.length) { found++; return }
    const { y, x, op, want, first, last } = order[k]
    if (first) { sum = 0; times = 1 }
    let open = full & ~(rows[y] | cols[x])
    if (last) open &= op === '+' ? bit(want - sum) : op === '×' ? bit(want / times) : op === '−' ? bit(sum + want) | bit(sum - want) : op === '÷' ? bit(sum * want) | bit(sum / want) : bit(want)
    for (let v = 1; open >> v; v++) {
      if (!(open >> v & 1) || !last && (op === '+' ? sum + v >= want : op === '×' && want % (times * v))) continue
      if (++tries > 2000) found = most
      if (found >= most) return
      rows[y] |= 1 << v; cols[x] |= 1 << v; step(k + 1, sum + v, times * v); rows[y] ^= 1 << v; cols[x] ^= 1 << v
    }
  }
  step(0, 0, 1)
  return found
}
function sew(n, seed) {
  let s = seed % 2147483646 + 1
  const r = k => Math.floor((s = s * 16807 % 2147483647) / 2147483647 * k), mix = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = r(i + 1); [a[i], a[j]] = [a[j], a[i]] } return a }
  const up = Array.from({ length: n }, (_, i) => i)
  for (let round = 0; ; round++) {
    const a = mix(up), b = mix(up), d = mix(up), sol = Array.from({ length: n * n }, (_, i) => d[(a[Math.floor(i / n)] + b[i % n]) % n] + 1), free = new Set(sol.map((_, i) => i)), patches = []
    for (const i of mix([...free])) {
      if (!free.has(i)) continue
      const cells = [i], want = [2, 2, 3, 3, 3, 4][r(round > 3 ? 2 : round > 1 ? 3 : 6)]
      free.delete(i)
      while (cells.length < want) { const next = cells.flatMap(c => beside(c, n)).filter(c => free.has(c)); if (!next.length) break; const c = next[r(next.length)]; cells.push(c); free.delete(c) }
      const v = cells.map(c => sol[c]), big = Math.max(...v), small = Math.min(...v), all = v.reduce((x, y) => x * y, 1)
      const op = cells.length === 1 ? '' : cells.length === 2 && big % small === 0 && r(3) ? '÷' : cells.length === 2 && r(3) ? '−' : all < 80 && r(2) ? '×' : '+'
      patches.push({ cells: cells.sort((x, y) => x - y), op, want: op === '' ? big : op === '÷' ? big / small : op === '−' ? big - small : op === '×' ? all : v.reduce((x, y) => x + y, 0) })
    }
    if (patches.filter(p => p.op === '').length > 2 || answers(n, patches, 2) !== 1) continue
    const of = []; patches.forEach((p, k) => p.cells.forEach(c => { of[c] = k }))
    patches.forEach((p, k) => { const near = p.cells.flatMap(c => beside(c, n)).map(c => patches[of[c]].hue), ok = FELT.map((_, h) => h).filter(h => !near.includes(h)); p.hue = ok.length ? ok[(k * 5 + seed) % ok.length] : k % 6 })
    return { n, patches, of, ink: Array(n * n).fill(0), notes: {}, done: false }
  }
}
const FIRST = sew(4, 12)

export default function PatchworkSums() {
  const [g, setG] = useSaved('quilt', FIRST)
  const [at, setAt] = useState(0)
  const [noting, setNoting] = useState(false)
  const [secs, setSecs] = useState(0)
  const quilts = useRecords('./quilts')
  const { n, patches, of, ink, done } = g
  useInterval(() => setSecs(s => s + 1), done ? null : 1000)
  const start = k => { setG(sew(k, Math.floor(Math.random() * 2e9))); setAt(0); setSecs(0) }
  const clash = i => ink[i] > 0 && ink.some((v, j) => v === ink[i] && j !== i && (j % n === i % n || Math.floor(j / n) === Math.floor(i / n)))
  const full = p => p.cells.every(c => ink[c]), good = p => full(p) && works(p, p.cells.map(c => ink[c]))
  const put = v => {
    if (done || at >= n * n) return
    if (noting && v) { const had = g.notes[at] ?? []; setG({ ...g, ink: ink.with(at, 0), notes: { ...g.notes, [at]: had.includes(v) ? had.filter(x => x !== v) : [...had, v].sort() } }); return }
    const next = ink.with(at, ink[at] === v ? 0 : v), line = f => Array.from({ length: n }, (_, k) => new Set(next.filter((_, i) => f(i) === k)).size === n).every(Boolean)
    const over = next.every(Boolean) && line(i => i % n) && line(i => Math.floor(i / n)) && patches.every(p => works(p, p.cells.map(c => next[c])))
    if (over) quilts.add({ n, secs: Math.max(1, secs) })
    setG({ ...g, ink: next, notes: { ...g.notes, [at]: [] }, done: over })
  }
  useKey('*', k => { if (/^[1-6]$/.test(k) && Number(k) <= n) put(Number(k)); if (k === '0' || k === 'backspace') put(0); if (k === 'n') setNoting(!noting) })
  for (const [k, a, b] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]]) useKey(k, () => setAt((Math.floor(at / n) + b + n) % n * n + (at % n + a + n) % n))
  const small = screen.narrow, size = small ? screen.width - 24 : Math.min(screen.height - 80, screen.width - 460), c = size / n, i5 = c * 0.07, mine = quilts.filter(q => q.n === n)
  const quilt = (
    <Draw w={size} h={size} label="Quilt" cursor="pointer" onPress={e => setAt(Math.min(n - 1, Math.floor(e.y / c)) * n + Math.min(n - 1, Math.floor(e.x / c)))}>
      {ink.map((_, i) => <Rect key={'f' + i} x={i % n * c} y={Math.floor(i / n) * c} w={c + 0.6} h={c + 0.6} fill={FELT[patches[of[i]].hue]} />)}
      {Array.from({ length: 90 }, (_, k) => <Line key={'t' + k} x1={k * 7919 % 991 / 991 * size} y1={k * 6101 % 983 / 983 * size} x2={k * 7919 % 991 / 991 * size + k % 7 - 3} y2={k * 6101 % 983 / 983 * size + k % 5 + 2} stroke={k % 2 ? '#ffffff' : '#2b1c1c'} strokeW={1} opacity={0.14} />)}
      {ink.map((_, i) => { // stitches run just inside the edge of every patch
        const x = i % n * c, y = Math.floor(i / n) * c, me = of[i], N = i >= n && of[i - n] === me, S = i < n * (n - 1) && of[i + n] === me, W = i % n > 0 && of[i - 1] === me, E = i % n < n - 1 && of[i + 1] === me, a = W ? 0 : i5, b = E ? 0 : i5
        return <Fragment key={'s' + i}>{!N && <Line x1={x + a} x2={x + c - b} y1={y + i5} y2={y + i5} stroke="#fff3df" strokeW={2.2} dash={[7, 6]} cap="butt" />}{!S && <Line x1={x + a} x2={x + c - b} y1={y + c - i5} y2={y + c - i5} stroke="#fff3df" strokeW={2.2} dash={[7, 6]} cap="butt" />}{!W && <Line x1={x + i5} x2={x + i5} y1={y + (N ? 0 : i5)} y2={y + c - (S ? 0 : i5)} stroke="#fff3df" strokeW={2.2} dash={[7, 6]} cap="butt" />}{!E && <Line x1={x + c - i5} x2={x + c - i5} y1={y + (N ? 0 : i5)} y2={y + c - (S ? 0 : i5)} stroke="#fff3df" strokeW={2.2} dash={[7, 6]} cap="butt" />}</Fragment>
      })}
      {!done && at < n * n && <Rect x={at % n * c + c * 0.13} y={Math.floor(at / n) * c + c * 0.13} w={c * 0.74} h={c * 0.74} r={c * 0.14} fill="#fff6e8" opacity={0.35} />}
      {patches.map((p, k) => { const i = p.cells[0], bad = full(p) && !good(p); return <Label key={'p' + k} x={i % n * c + i5 * 2} y={Math.floor(i / n) * c + i5 * 1.7} base="top" size={Math.max(13, c * 0.2)} weight={800} color={bad || i === at && !done || p.hue === 2 || p.hue === 5 ? '#2b1c1c' : '#fff6e8'}>{p.want + (p.op ? ' ' + p.op : '') + (bad ? ' ?' : '')}</Label> })}
      {ink.map((v, i) => { const x = (i % n + 0.5) * c, y = (Math.floor(i / n) + 0.6) * c; return v ? <Fragment key={'v' + i}><Label x={x + 1.5} y={y + 2.5} anchor="center" base="middle" size={c * 0.52} weight={900} color="#2b1c1c" opacity={0.35}>{v}</Label><Label x={x} y={y} anchor="center" base="middle" size={c * 0.52} weight={900} color={clash(i) ? '#2b1c1c' : '#fffaf1'}>{v}</Label></Fragment> : (g.notes[i] ?? []).map((q, k) => <Label key={i + 'n' + q} x={x + (k % 3 - 1) * c * 0.22} y={y + c * 0.12 + Math.floor(k / 3) * c * 0.2} anchor="center" base="middle" size={Math.max(12, c * 0.17)} weight={700} color="#fff6e8">{q}</Label>) })}
    </Draw>
  )
  const pads = <Row w="fill" gap={small ? 6 : 8}>{Array.from({ length: n }, (_, k) => <Col key={k} grow h={small ? 54 : 62} align="center" justify="center" radius={14} bg="surface" border="line" borderW={2} onPress={() => put(k + 1)} label={`Sew ${k + 1}`}><Text size={26} weight={900}>{k + 1}</Text></Col>)}</Row>
  const say = done ? `Finished in ${clock(quilts.at(-1)?.secs ?? secs)}` : `${patches.filter(good).length} of ${patches.length} patches right`
  return (
    <Flow3 small={small} h={screen.height}>
      <Col pad={small ? 4 : 10} radius={small ? 8 : 14} bg="#d6c5ab" shadow={{ y: 8, blur: 24, color: '#3a2c2e44' }}>{quilt}</Col>
      <Col w={small ? screen.width - 24 : 330} gap={small ? 12 : 20}>
        {!small && <Text size={46} weight={900} leading={1.02} track={-1}>Patchwork sums</Text>}
        {!small && <Text size={16} color="muted" leading={1.5}>Put 1 to {n} once in every row and column. The numbers inside a patch must make its label, in any order.</Text>}
        <Row w="fill"><Text grow size={18} weight={700}>{say}</Text><Text size={18} color="muted">{clock(secs)}</Text></Row>
        {done ? <Button wide size="lg" kind="primary" onPress={() => start(n)}>Cut a new quilt</Button> : pads}
        {!done && <Row w="fill" gap={8}><Button grow size="lg" kind={noting ? 'primary' : 'outline'} onPress={() => setNoting(!noting)}>Notes</Button><Button grow size="lg" kind="outline" onPress={() => put(0)}>Unpick</Button><Button grow size="lg" kind="outline" onPress={() => { setG({ ...g, ink: ink.map(() => 0), notes: {}, done: false }); setSecs(0) }}>Start again</Button></Row>}
        <Row w="fill" gap={8}>{[4, 5, 6].map(k => <Col key={k} grow h={46} align="center" justify="center" radius={14} bg={k === n ? 'raised' : undefined} onPress={() => start(k)} label={`New ${k} by ${k}`}><Text size={16} weight={700}>{k} × {k}</Text></Col>)}</Row>
        <Text size={14} color="muted">{mine.length ? `${mine.length} finished at this size, best ${clock(Math.min(...mine.map(q => q.secs)))}` : 'None finished at this size yet'}</Text>
      </Col>
    </Flow3>
  )
}
const Flow3 = ({ small, h, children }) => small ? <Col w="fill" minH={h} align="center" gap={16} pad={[8, 14]}>{children}</Col> : <Row w="fill" minH={h} justify="center" gap={64}>{children}</Row>
