export const page = { title: 'Sorting threads', icon: 'shuffle', about: 'Follow every number through a sort', style: {
  dark: true, colors: { bg: '#14121c', surface: '#1e1b29', raised: '#2a2638', line: '#3a354c', text: '#f4f1fb', muted: '#a8a1bd', accent: '#ffcf5a', onAccent: '#14121c' },
  fonts: { body: 'geo', title: 'geo', mono: 'mono' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 36, hero: 80 }, radius: { control: 999, card: 0 } } }

// Each method gets a list and two tools: `less` compares and counts, `swap` exchanges two places and keeps the picture.
const METHODS = {
  Bubble: ['Compare neighbours, again and again', (a, less, swap) => { for (let end = a.length - 1, moved = true; moved && end > 0; end--) { moved = false; for (let i = 0; i < end; i++) if (less(a[i + 1], a[i])) { swap(i, i + 1); moved = true } } }],
  Insertion: ['Carry each one back to its place', (a, less, swap) => { for (let i = 1; i < a.length; i++) for (let j = i; j > 0 && less(a[j], a[j - 1]); j--) swap(j, j - 1) }],
  Selection: ['Find the smallest of the rest', (a, less, swap) => { for (let i = 0; i < a.length - 1; i++) { let m = i; for (let j = i + 1; j < a.length; j++) if (less(a[j], a[m])) m = j; if (m !== i) swap(i, m) } }],
  Shell: ['Insertion with long strides first', (a, less, swap) => { for (const gap of [10, 4, 1]) for (let i = gap; i < a.length; i++) for (let j = i; j >= gap && less(a[j], a[j - gap]); j -= gap) swap(j, j - gap) }],
  Heap: ['Keep the largest on top of a pile', (a, less, swap) => {
    const sink = (i, end) => { for (let c = 2 * i + 1; c < end; c = 2 * i + 1) { if (c + 1 < end && less(a[c], a[c + 1])) c++; if (!less(a[i], a[c])) return; swap(i, c); i = c } }
    for (let i = (a.length >> 1) - 1; i >= 0; i--) sink(i, a.length)
    for (let end = a.length - 1; end > 0; end--) { swap(0, end); sink(0, end) }
  }],
  Quick: ['Split around one, then split the parts', (a, less, swap) => { const part = (lo, hi) => { if (lo >= hi) return; let at = lo; for (let i = lo; i < hi; i++) if (less(a[i], a[hi])) { if (i !== at) swap(i, at); at++ } if (at !== hi) swap(at, hi); part(lo, at - 1); part(at + 1, hi) }; part(0, a.length - 1) }],
}
function sort(list, name) {
  const a = [...list], steps = [[...a]], asked = [0]
  let count = 0
  METHODS[name][1](a, (x, y) => { count++; return x < y }, (i, j) => { [a[i], a[j]] = [a[j], a[i]]; steps.push([...a]); asked.push(count) })
  return { steps, asked, count }
}
const N = 22, mix = (a, b, t) => '#' + [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t).toString(16).padStart(2, '0')).join('')
const ink = v => v < 0.5 ? mix([255, 207, 90], [242, 92, 122], v * 2) : mix([242, 92, 122], [90, 110, 245], v * 2 - 1)
const shuffled = () => { const a = Array.from({ length: N }, (_, i) => i); for (let i = N - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const ORDERS = { Shuffled: shuffled, 'Nearly sorted': () => { const a = Array.from({ length: N }, (_, i) => i); for (const i of [2, 7, 12, 17]) [a[i], a[i + 3]] = [a[i + 3], a[i]]; return a }, Reversed: () => Array.from({ length: N }, (_, i) => N - 1 - i) }

export default function SortThreads() {
  const n = screen.narrow
  const [list, setList] = useSaved('list', [13, 4, 19, 8, 0, 16, 11, 21, 2, 7, 15, 10, 5, 18, 1, 12, 20, 6, 14, 3, 17, 9])
  const [name, setName] = useSaved('method', 'Quick')
  const [at, setAt] = useState(null)
  const [run, setRun] = useState(false)
  const all = useMemo(() => Object.fromEntries(Object.keys(METHODS).map(k => [k, sort(list, k)])), [list])
  const { steps, asked, count } = all[name], last = steps.length - 1, now = at === null ? last : Math.min(at, last)
  useInterval(() => { if (now >= last) setRun(false); else setAt(now + 1) }, run ? Math.max(30, 2600 / steps.length) : null)
  const web = ({ w, h }) => {
    const left = 20, right = 20, X = i => left + (w - left - right) * i / Math.max(1, last), Y = p => 14 + p * (h - 28) / (N - 1), where = list.map(() => [])
    steps.forEach((s, i) => s.forEach((v, p) => where[v].push(p)))
    const thread = (v, to) => { let d = `M0 ${Y(where[v][0])}H${left}`; for (let i = 1; i <= to; i++) if (where[v][i] !== where[v][i - 1]) { const a = X(i - 1), b = X(i), m = (a + b) / 2; d += `H${a.toFixed(1)}C${m.toFixed(1)} ${Y(where[v][i - 1]).toFixed(1)} ${m.toFixed(1)} ${Y(where[v][i]).toFixed(1)} ${b.toFixed(1)} ${Y(where[v][i]).toFixed(1)}` } return d + `H${to === last ? w : X(to).toFixed(1)}` }
    return (
      <>
        {now < last && list.map(v => <Path key={'g' + v} d={thread(v, last)} stroke="line" strokeW={1} opacity={0.7} />)}
        {list.map(v => <Path key={v} d={thread(v, now)} stroke={ink(v / (N - 1))} strokeW={n ? 3 : 4.5} cap="butt" />)}
        {now < last && <><Line x1={X(now)} x2={X(now)} y1={0} y2={h} stroke="text" strokeW={1} />{steps[now].map((v, p) => <Circle key={v} cx={X(now)} cy={Y(p)} r={n ? 4 : 5.5} fill={ink(v / (N - 1))} stroke="bg" strokeW={1.5} />)}</>}
      </>
    )
  }
  const scrub = e => { setRun(false); setAt(Math.max(0, Math.min(last, Math.round((e.x - 20) / (e.w - 40) * last)))) }
  const pick = k => { setName(k); setAt(null); setRun(false) }
  return (
    <Col w="fill" minH={screen.height} gap={n ? 18 : 26} pad={n ? [0, 18] : [0, 36]} justify="between">
      <Row w="fill" pad={[n ? 16 : 48, 0]} gap={20} align="end" wrap={n}>
        <Col grow gap={4} minW={240}><Text size={n ? 34 : 52} weight={600} leading={1} track={-1}>{name} sort</Text><Text size="lg" color="muted">{METHODS[name][0]}</Text></Col>
        <Row gap={n ? 20 : 36}>{[[now === last ? count : asked[now], 'compared'], [now, 'exchanged']].map(([v, k]) => <Col key={k} gap={0} align="end"><Text size={n ? 34 : 52} weight={300} leading={1}>{v}</Text><Text size="sm" color="muted">{k}</Text></Col>)}</Row>
      </Row>
      <Draw w="fill" h={n ? 370 : 430} label="Threads: drag through the sort" cursor="ew-resize" onDrag={scrub} onPress={scrub}>{web}</Draw>
      <Row w="fill" pad={[n ? 16 : 48, 0]} gap={n ? 18 : 40} align="end" wrap={n}>
        <Row gap={8} wrap><Button kind="primary" icon={run ? 'pause' : 'play'} onPress={() => { if (now >= last) setAt(0); setRun(!run) }}>{run ? 'Hold' : 'Sort'}</Button>
          {Object.keys(ORDERS).map(k => <Button key={k} kind="outline" onPress={() => { setList(ORDERS[k]()); setAt(null); setRun(false) }}>{k}</Button>)}</Row>
        <Grid grow={!n} w={n ? '100%' : undefined} cols={n ? 3 : 6} gap={[12, 14]}>{Object.keys(METHODS).map(k => { const q = all[k].count, most = N * (N - 1) / 2 + N; return (
          <Col key={k} gap={5} onPress={() => pick(k)} label={`${k} sort`}><Row w="fill"><Text grow weight={600} color={k === name ? 'text' : 'muted'}>{k}</Text><Text size="sm" color="muted">{q}</Text></Row><Progress value={q / most} h={4} color={k === name ? 'accent' : 'muted'} /></Col>) })}</Grid>
      </Row>
    </Col>
  )
}
