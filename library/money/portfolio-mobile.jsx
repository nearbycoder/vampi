export const page = { title: 'Portfolio Mobile', icon: 'pie', about: 'What hangs too low has grown too heavy: rebalance it', style: {
  dark: false, colors: { bg: '#f5f5f2', surface: '#ffffff', raised: '#e9e9e4', line: '#d3d3cc', text: '#111111', muted: '#6d6d68', accent: '#111111', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 2, card: 0 }, chart: ['#e4002b', '#0057b8', '#ffc600', '#111111', '#00843d', '#ff6a13', '#7a8791'] } }
export const samples = { './assets': [
  { id: 'a1', name: 'World shares', now: 31400, goal: 50 }, { id: 'a2', name: 'Bonds', now: 9100, goal: 20 }, { id: 'a3', name: 'Emerging', now: 4300, goal: 10 }, { id: 'a4', name: 'Property', now: 5200, goal: 10 }, { id: 'a5', name: 'Cash', now: 2600, goal: 10 },
] }
const usd = n => (n < 0 ? '\u2212' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US')

export default function PortfolioMobile() {
  const assets = useRecords('./assets')
  const [fresh, setFresh] = useSaved('fresh', 1500)
  const [sells, setSells] = useSaved('sells', true)
  const [at, setAt] = useState(null)
  const { chart } = useStyle(), narrow = screen.narrow, total = assets.reduce((a, x) => a + x.now, 0), aims = assets.reduce((a, x) => a + x.goal, 0) || 1, after = total + fresh
  const gap = x => after * x.goal / aims - x.now, lack = assets.reduce((a, x) => a + Math.max(0, gap(x)), 0) || 1
  // Without selling, the new money goes where most is missing.
  const order = x => sells ? gap(x) : fresh * Math.max(0, gap(x)) / lack
  const drift = x => total ? x.now / total * 100 - x.goal / aims * 100 : 0, ink = x => chart[assets.findIndex(a => a.id === x.id) % chart.length]
  const H = narrow ? 420 : screen.height - 60, sel = assets.get(at), worst = [...assets].sort((a, b) => Math.abs(drift(b)) - Math.abs(drift(a)))[0]
  const mobile = (
    <Draw w="fill" h={H} label="Your money as a mobile">
      {({ w, h }) => {
        const n = assets.length, cx = w / 2, mid = h * 0.52, per = h * 0.022, big = Math.min(narrow ? 46 : 84, w / Math.max(3, n) * 0.62)
        const spot = i => (i + 0.5) / n * (w - big * 0.6) + big * 0.3, low = i => Math.max(h * 0.24, Math.min(h - big - 34, mid + drift(assets[i]) * per)), beams = []
        // Each beam holds one asset at its end and the next beam at the other.
        let left = 0, right = n - 1, px = cx, py = 14, up = true
        while (right > left) { const y = py + (narrow ? 20 : 34), l = spot(left), r = right - left === 1 ? spot(right) : (up ? (spot(left + 1) + spot(right)) / 2 : (spot(left) + spot(right - 1)) / 2); beams.push(up ? { px, py, y, a: l, b: r, hang: left, last: right - left === 1 ? right : null } : { px, py, y, a: spot(right), b: right - left === 1 ? spot(left) : r, hang: right, last: right - left === 1 ? left : null }); const b = beams.at(-1); px = b.b; py = y; if (up) left++; else right--; up = !up }
        const wire = (x, y, i) => <Line key={'w' + i} x1={x} x2={x} y1={y} y2={low(i)} stroke="text" strokeW={1.5} motion="smooth" />
        return <>
          <Line x1={0} x2={w} y1={mid} y2={mid} stroke="line" strokeW={1.5} dash={[4, 6]} /><Label x={0} y={mid - 8} size={12} color="muted">on target</Label>
          <Line x1={cx - 26} x2={cx + 26} y1={2} y2={2} stroke="text" strokeW={4} cap="butt" />
          {beams.map((b, k) => { const tilt = Math.max(-7, Math.min(7, drift(assets[b.hang]))) * (narrow ? 0.5 : 1); return <Fragment key={k}><Line x1={b.px} x2={b.px} y1={b.py} y2={b.y} stroke="text" strokeW={1.5} /><Path d={`M${b.a} ${b.y + tilt}Q${b.px} ${b.y - 14} ${b.b} ${b.y}`} stroke="text" strokeW={2.5} /></Fragment> })}
          {beams.flatMap(b => [wire(b.a, b.y, b.hang), b.last !== null ? wire(b.b, b.y, b.last) : null])}
          {assets.map((x, i) => { const r = big * (0.38 + 0.62 * Math.sqrt(x.now / Math.max(1, ...assets.map(q => q.now)))), X = spot(i), Y = low(i) + r * 0.55, on = at === x.id; return (
            <Fragment key={x.id}>
              <Path d={i % 3 === 0 ? `M${X} ${Y - r * 0.62}C${X + r * 1.15} ${Y - r * 0.7} ${X + r * 0.95} ${Y + r * 0.8} ${X - r * 0.15} ${Y + r * 0.75}C${X - r * 1.05} ${Y + r * 0.7} ${X - r * 1.1} ${Y - r * 0.5} ${X} ${Y - r * 0.62}Z` : i % 3 === 1 ? `M${X} ${Y - r * 0.6}Q${X + r * 1.3} ${Y - r * 0.1} ${X + r * 0.7} ${Y + r * 0.7}Q${X - r * 0.4} ${Y + r * 0.6} ${X - r * 0.9} ${Y + r * 0.35}Q${X - r * 0.7} ${Y - r * 0.5} ${X} ${Y - r * 0.6}Z` : `M${X - r * 0.8} ${Y + r * 0.1}A${r * 0.8} ${r * 0.8} 0 1 1 ${X + r * 0.8} ${Y + r * 0.1}A${r * 0.8} ${r * 0.8} 0 1 1 ${X - r * 0.8} ${Y + r * 0.1}Z`} fill={ink(x)} stroke={on ? 'text' : undefined} strokeW={3} onPress={() => setAt(on ? null : x.id)} motion="smooth" />
              <Label x={X} y={Y + r * 0.95 + 14} anchor="center" size={narrow ? 11 : 14} weight={600} color="text">{narrow ? x.name.split(' ')[0] : x.name}</Label>
              <Label x={X} y={Y + r * 0.95 + (narrow ? 27 : 32)} anchor="center" size={narrow ? 11 : 13} color="muted">{(drift(x) > 0 ? '+' : '') + drift(x).toFixed(1)}</Label>
            </Fragment>) })}
        </>
      }}
    </Draw>
  )
  const side = (
    <Col w={narrow ? 'fill' : 340} gap={narrow ? 14 : 22}>
      <Text size={narrow ? 24 : 34} weight={600} leading={1.12} track={-0.8}>{!worst ? 'Nothing hangs here yet.' : Math.abs(drift(worst)) < 0.5 ? 'It hangs level.' : `${worst.name} is ${Math.abs(drift(worst)).toFixed(1)} points too ${drift(worst) > 0 ? 'heavy' : 'light'}.`}</Text>
      <Col gap={0}>
        {assets.map(x => { const o = Math.round(order(x)); return <Row key={x.id} w="fill" minH={44} gap={10} border="line" borders="t" bg={at === x.id ? 'raised' : undefined} onPress={() => setAt(at === x.id ? null : x.id)} label={x.name}><Col w={12} h={12} radius={6} bg={ink(x)} /><Text grow lines={1} weight={500}>{x.name}</Text><Text weight={600} color={Math.abs(o) < 1 ? 'muted' : 'text'}>{Math.abs(o) < 1 ? 'leave' : `${o > 0 ? 'buy' : 'sell'} ${usd(Math.abs(o))}`}</Text></Row> })}
      </Col>
      {sel && <Row w="fill" gap={8} align="end"><Field label="Worth now" type="number" value={String(sel.now)} onChange={v => assets.put(at, { now: Math.max(0, parseFloat(v) || 0) })} /><Field label="Target %" w={92} type="number" value={String(sel.goal)} onChange={v => assets.put(at, { goal: Math.max(0, parseFloat(v) || 0) })} /><Button icon="trash" label={`Remove ${sel.name}`} onPress={() => { assets.remove(at); setAt(null) }} /></Row>}
      {sel && <Input label="Name" value={sel.name} onChange={v => assets.put(at, { name: v })} />}
      <Row w="fill" gap={10} align="end"><Field label="New money to add" type="number" value={String(fresh)} onChange={v => setFresh(Math.max(0, parseFloat(v) || 0))} /><Button icon="plus" onPress={() => setAt(assets.add({ name: 'New one', now: 1000, goal: 5 }))}>Asset</Button></Row>
      <Switch checked={!sells} onChange={v => setSells(!v)}>Only buy, never sell</Switch>
      {aims !== 100 && assets.length > 0 && <Text color="muted">The targets add up to {aims}, and are scaled to 100.</Text>}
      <Text color="muted">{usd(total)} now, {usd(after)} after.</Text>
    </Col>
  )
  return narrow ? <Col w="fill" minH={screen.height} pad={[16, 18]} gap={16}>{mobile}{side}</Col> : <Row w="fill" minH={screen.height} pad={[52, 30]} gap={56} align="center"><Col grow>{mobile}</Col>{side}</Row>
}
