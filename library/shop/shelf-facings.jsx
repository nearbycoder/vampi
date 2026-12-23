export const page = { title: 'Shelf Facings', icon: 'rows', about: 'Give each product the shelf it earns', style: {
  dark: false, colors: { bg: '#e6f0ef', surface: '#ffffff', raised: '#d2e3e1', line: '#a9c6c3', text: '#0d2b2a', muted: '#4b6b69', bad: '#a3201a', accent: '#e5007d', onAccent: '#ffffff', steel: '#8fb0ad' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { sm: 13, md: 15, lg: 19 }, weights: { title: 800, label: 700 }, radius: { control: 12, card: 14 } } }
// w and h in centimetres, sold a week, profit on each.
const P = (name, shelf, i, n, w, h, kind, ink, band, sold, gain) => ({ name, shelf, i, n, w, h, kind, ink, band, sold, gain })
export const samples = { './products': [
  P('Oat bar', 0, 0, 3, 8, 14, 'box', '#e8a33d', '#7a3b12', 38, 0.6), P('Rice cakes', 0, 1, 2, 13, 20, 'bag', '#4aa3a2', '#fff3d6', 14, 0.7), P('Crackers', 0, 2, 2, 15, 18, 'box', '#d8412f', '#ffe08a', 22, 0.9), P('Pretzels', 0, 3, 2, 16, 24, 'bag', '#2f4b8f', '#ffffff', 31, 1.1),
  P('Tomato soup', 1, 0, 4, 8, 12, 'can', '#c93030', '#ffffff', 45, 0.5), P('Chickpeas', 1, 1, 4, 8, 11, 'can', '#e2b04a', '#4a3410', 20, 0.4), P('Olives', 1, 2, 3, 7, 14, 'jar', '#6f7d32', '#f4f0d9', 16, 1.4), P('Pesto', 1, 3, 3, 7, 11, 'jar', '#3f7a3b', '#f4f0d9', 40, 1.3),
  P('Olive oil', 2, 0, 3, 8, 27, 'bottle', '#7a8a2a', '#f2e6b8', 18, 2.6), P('Lemonade', 2, 1, 5, 7, 25, 'bottle', '#f1d64a', '#2c6b4f', 52, 0.8), P('Apple juice', 2, 2, 4, 9, 24, 'box', '#8cc152', '#ffffff', 26, 0.7), P('Vinegar', 2, 3, 3, 7, 26, 'bottle', '#8a4a5e', '#f6e3e8', 6, 1.2)] }
const WIDE = 120, NAMES = ['At eye height', 'At hand height', 'At the knee'], lift = [1.25, 1, 0.75]
// Sales grow with the square root of the facings: the second counts, the tenth hardly.
const week = (p, n = p.n) => p.sold * Math.sqrt(n / 3) * lift[p.shelf] * p.gain

function Pack({ p, x, foot, s, on }) {
  const w = p.w * s - 1.5, h = p.h * s, y = foot - h, m = x + w / 2
  return (
    <>
      {p.kind === 'box' && <Rect x={x} y={y} w={w} h={h} r={1.5} fill={p.ink} />}
      {p.kind === 'can' && <><Rect x={x} y={y} w={w} h={h} r={3} fill="#b9c4c6" /><Rect x={x} y={y + h * 0.1} w={w} h={h * 0.8} fill={p.ink} /></>}
      {p.kind === 'jar' && <><Rect x={x + w * 0.08} y={y} w={w * 0.84} h={h * 0.2} r={2} fill={p.band} /><Rect x={x} y={y + h * 0.18} w={w} h={h * 0.82} r={w * 0.18} fill={p.ink} /></>}
      {p.kind === 'bag' && <Path d={`M${x + 1} ${y}H${x + w - 1}L${x + w} ${y + h * 0.1}Q${x + w - 2} ${y + h / 2} ${x + w} ${foot}H${x}Q${x + 2} ${y + h / 2} ${x} ${y + h * 0.1}Z`} fill={p.ink} />}
      {p.kind === 'bottle' && <Path d={`M${m - w * 0.17} ${y}H${m + w * 0.17}V${y + h * 0.24}Q${x + w} ${y + h * 0.34} ${x + w} ${y + h * 0.5}V${foot}H${x}V${y + h * 0.5}Q${x} ${y + h * 0.34} ${m - w * 0.17} ${y + h * 0.24}Z`} fill={p.ink} />}
      <Rect x={x + (p.kind === 'jar' || p.kind === 'bag' ? 2 : 0)} y={y + h * 0.5} w={w - (p.kind === 'jar' || p.kind === 'bag' ? 4 : 0)} h={h * 0.24} fill={p.band} opacity={0.95} />
      {on && <Rect x={x} y={foot + 1} w={w} h={5} fill="accent" />}
    </>
  )
}

export default function ShelfFacings() {
  const products = useRecords('./products')
  const [at, setAt] = useState(null)
  const [first, setFirst] = useSaved('start', null)
  const narrow = screen.narrow, row = k => products.where({ shelf: k }).by('i'), used = k => row(k).reduce((a, p) => a + p.n * p.w, 0), sum = products.reduce((a, p) => a + week(p), 0), cur = products.get(at), was = first ?? sum
  const sw = narrow ? screen.width - 24 : screen.width - 96, s = sw / WIDE, tall = [0, 1, 2].map(k => Math.max(12, ...row(k).map(p => p.h))), ps = Math.min(s * 1.15, (screen.height - 390) / (tall[0] + tall[1] + tall[2]))
  const place = k => { let x = 0; const free = (WIDE - used(k)) * s; const gap = Math.max(0, free) / Math.max(1, row(k).length); return row(k).map(p => { const o = { p, x: x + gap / 2 }; x += p.n * p.w * s + gap; return o }) }
  const tap = (k, e) => { const o = place(k).find(({ p, x }) => e.x >= x - 4 && e.x <= x + p.n * p.w * s + 4); setAt(o && o.p.id !== at ? o.p.id : null) }
  const put = (p, f) => { if (first === null) setFirst(sum); products.put(p.id, f) }
  const move = d => { const l = row(cur.shelf), j = l.findIndex(p => p.id === cur.id), o = l[j + d]; if (o) { put(cur, { i: o.i }); products.put(o.id, { i: cur.i }) } }
  const to = k => { if (k >= 0 && k < 3) put(cur, { shelf: k, i: Math.max(-1, ...row(k).map(p => p.i)) + 1 }) }
  // Moves a facing from where the last one earns least to where the next would earn most, on one shelf.
  const better = k => { const l = row(k), per = (p, d) => Math.abs(week(p, p.n + d) - week(p)) / p.w, up = l.toSorted((a, b) => per(b, 1) - per(a, 1)).find(p => used(k) + p.w <= WIDE); if (up) return { up }; const top = l.toSorted((a, b) => per(b, 1) - per(a, 1))[0], down = l.filter(p => p.n > 1 && p.id !== top?.id).sort((a, b) => per(a, -1) - per(b, -1))[0]; return top && down && per(top, 1) > per(down, -1) * 1.15 && used(k) + top.w - down.w <= WIDE ? { up: top, down } : null }
  const tip = [0, 1, 2].map(better).find(Boolean)
  const shelves = (
    <Col w={sw} gap={0}>
      {[0, 1, 2].map(k => { const over = used(k) > WIDE, sh = tall[k] * ps + (narrow ? 20 : 24); return (
        <Col key={k} w="fill" gap={0}>
          <Draw w={sw} h={sh} onPress={e => tap(k, e)} label={NAMES[k]} cursor="pointer">{place(k).flatMap(({ p, x }) => Array.from({ length: p.n }, (_, j) => <Pack key={p.id + j} p={{ ...p, h: p.h * ps / s }} x={x + j * p.w * s} foot={sh - 6} s={s} on={p.id === at} />))}</Draw>
          <Row w="fill" h={24} bg={over ? 'accent' : 'steel'} pad={[10, 0]} radius={2}><Text size="sm" weight={700} color={over ? 'onAccent' : 'text'} grow>{NAMES[k]}</Text><Text size="sm" weight={700} color={over ? 'onAccent' : 'text'}>{over ? `${used(k) - WIDE} cm too much` : `${WIDE - used(k)} cm free`}</Text></Row>
        </Col>) })}
    </Col>
  )
  const panel = cur ? (
    <Row w="fill" bg="surface" radius={14} pad={narrow ? 16 : [24, 16]} gap={narrow ? 12 : 24} wrap={narrow} enter="fade">
      <Col grow minW={narrow ? 300 : 0} gap={0}><Text size={24} weight={800} leading={1.2}>{cur.name}</Text><Text color="muted">€{week(cur).toFixed(0)} a week, €{(week(cur) / (cur.n * cur.w)).toFixed(2)} for each centimetre</Text></Col>
      <Row gap={8}><Text weight={700}>Facings</Text><Stepper value={cur.n} min={1} max={12} onChange={v => put(cur, { n: v })} /></Row>
      <Row gap={4}><Button icon="arrow-left" label="To the left" onPress={() => move(-1)} /><Button icon="arrow-right" label="To the right" onPress={() => move(1)} /><Button icon="arrow-up" label="A shelf up" off={cur.shelf === 0} onPress={() => to(cur.shelf - 1)} /><Button icon="arrow-down" label="A shelf down" off={cur.shelf === 2} onPress={() => to(cur.shelf + 1)} /><Button kind="danger" icon="trash" label="Take it out" onPress={() => products.remove(cur.id)} /></Row>
    </Row>
  ) : (
    <Row w="fill" bg="surface" radius={14} pad={narrow ? 16 : [24, 16]} gap={14} wrap={narrow}>
      <Text grow minW={narrow ? 300 : 0} size={17} weight={600}>{tip ? tip.down ? `One ${tip.down.name.toLowerCase()} less and one ${tip.up.name.toLowerCase()} more would earn more.` : `There is room for one more ${tip.up.name.toLowerCase()}.` : 'This shelf earns about as much as it can.'}</Text>
      {tip && <Button kind="primary" onPress={() => { put(tip.up, { n: tip.up.n + 1 }); if (tip.down) products.put(tip.down.id, { n: tip.down.n - 1 }) }}>Do it</Button>}<Button icon="plus" onPress={() => setAt(products.add(P('New product', 1, 99, 1, 10, 16, 'box', '#8a6fc0', '#ffffff', 20, 0.8)))}>New product</Button>
    </Row>
  )
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [12, 18] : [48, 30]} gap={narrow ? 16 : 18}>
      <Row w="fill" align="end" gap={16}><Col grow gap={0}><Text weight={700} color="muted">This shelf earns each week</Text><Text size={narrow ? 46 : 64} weight={900} leading={1.05}>€{sum.toFixed(0)}</Text></Col><Text size={19} weight={800} color={sum >= was ? 'text' : 'accent'}>{Math.abs(sum - was) < 0.5 ? 'As it was' : `${sum > was ? '+' : '−'}€${Math.abs(sum - was).toFixed(0)} since you began`}</Text></Row>
      {shelves}{panel}
    </Col>
  )
}
