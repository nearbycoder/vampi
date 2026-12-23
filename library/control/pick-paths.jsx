export const page = { title: 'Pick paths', icon: 'package', about: 'How far a picker walks, and what a better shelf saves. Sample orders', style: {
  dark: false, colors: { bg: '#ecebe6', surface: '#ffffff', raised: '#dcdad2', line: '#bcb9ae', text: '#17171a', muted: '#625f57', accent: '#ff5a1f', onAccent: '#170700', good: '#1f7a4d', warn: '#a35a00', bad: '#c8321e' },
  fonts: { body: 'condensed', title: 'display' }, sizes: { xs: 12, sm: 14, md: 16, lg: 18, xl: 22, title: 34, hero: 90 }, radius: { control: 0, card: 0 }, line: 2 } }
const GOODS = ['Tape', 'Lamps', 'Bolts', 'Paint', 'Gloves', 'Rope', 'Hinges', 'Filters', 'Batteries', 'Brushes', 'Screws', 'Hoses', 'Fuses', 'Nails', 'Glue', 'Masks', 'Cable', 'Valves', 'Locks', 'Sponges', 'Drills', 'Saws', 'Plugs', 'Timers', 'Boxes', 'Labels', 'Foil', 'Tarps', 'Clamps', 'Chalk', 'Wedges', 'Hooks', 'Files', 'Bits', 'Sand', 'Wax']
const AISLES = 6, DEEP = 6, rnd = n => { const x = Math.sin(n * 41.3 + 7) * 43758.5; return x - Math.floor(x) }
// A few goods are asked for far more often than the rest.
const pull = i => 1 / (1 + ((i * 17 + 5) % 36)) ** 0.85, WEIGHT = GOODS.map((_, i) => pull(i)), SUM = WEIGHT.reduce((a, b) => a + b, 0)
const draw = r => { let v = r * SUM, i = 0; while (v > WEIGHT[i] && i < 35) v -= WEIGHT[i++]; return i }
const ORDERS = Array.from({ length: 14 }, (_, k) => [...new Set(Array.from({ length: 3 + Math.floor(rnd(k) * 4) }, (_, j) => draw(rnd(k * 13 + j + 1))))])
const COUNT = GOODS.map((_, i) => ORDERS.filter(o => o.includes(i)).length)
// Aisles are 6 m apart and 18 m deep; the door is at the front, left. The walk goes aisle by aisle, in and out again.
const walk = (order, place) => { const by = {}; for (const g of order) { const s = place.indexOf(g), a = Math.floor(s / DEEP); by[a] = Math.max(by[a] ?? 0, s % DEEP) } const as = Object.keys(by).map(Number).sort((a, b) => a - b); let m = 0, x = 0; const pts = [[0, -1]]; for (const a of as) { m += Math.abs(a - x) * 6 + 2 * (by[a] * 3 + 2); x = a; pts.push([a, -1], [a, by[a]], [a, -1]) } return { m: m + x * 6 + 4, pts: [...pts, [0, -1]] } }
const FIRST = GOODS.map((_, i) => i)

export default function PickPaths() {
  const n = screen.narrow
  const [place, setPlace] = useSaved('place', FIRST)
  const [was, setWas] = useState([])
  const [hand, setHand] = useState(null)
  const [k, setK] = useState(3)
  const walks = ORDERS.map(o => walk(o, place)), mean = walks.reduce((a, w) => a + w.m, 0) / 14, before = ORDERS.reduce((a, o) => a + walk(o, FIRST).m, 0) / 14, order = ORDERS[k], most = Math.max(...COUNT), long = Math.max(...walks.map(w => w.m), 120)
  const press = s => { if (hand === null) { setHand(s); return } if (hand !== s) { const p = [...place]; [p[hand], p[s]] = [p[s], p[hand]]; setWas([...was, place].slice(-20)); setPlace(p) } setHand(null) }
  const plan = ({ w, h }) => {
    const F = n ? 48 : 64, A = w / AISLES, r = (h - F) / DEEP, path = A * (n ? 0.26 : 0.24), X = a => A * a + path / 2 + 2, Y = d => d < 0 ? h - F / 2 : h - F - (d + 0.5) * r
    return (<>
      <Rect x={0} y={h - F + 4} w={w} h={F - 8} fill="raised" />
      {place.map((g, s) => { const a = Math.floor(s / DEEP), d = s % DEEP, x = A * a + path + 4, y = h - F - (d + 1) * r + 2, heat = COUNT[g] / most, need = order.includes(g); return (
        <Fragment key={g}><Rect x={x} y={y} w={A - path - 8} h={r - 4} fill="surface" /><Rect x={x} y={y} w={A - path - 8} h={r - 4} fill="#d9a400" opacity={heat * 0.85} /><Rect x={x} y={y} w={A - path - 8} h={r - 4} fill="#ffffff00" stroke={hand === s ? 'accent' : need ? 'text' : 'line'} strokeW={hand === s ? 5 : need ? 3 : 1} onPress={() => press(s)} />
          <Label x={x + (n ? 4 : 9)} y={y + (n ? 17 : 22)} size={n ? 12 : 17} weight={need ? 700 : 500} color="text">{n ? GOODS[g].slice(0, 6) : GOODS[g]}</Label>{COUNT[g] > 0 && <Label x={x + (n ? 4 : 9)} y={y + r - 13} size={n ? 12 : 14} color="text">{COUNT[g]}{n ? '' : COUNT[g] === 1 ? ' pick' : ' picks'}</Label>}</Fragment>) })}
      <Path d={walks[k].pts.map(([a, d], i) => { const last = walks[k].pts[i - 1], off = last && last[1] >= 0 ? 5 : -5; return `${i ? 'L' : 'M'}${X(a) + (d >= 0 ? -5 : off)} ${Y(d)}${d >= 0 ? `h10` : ''}` }).join('')} stroke="accent" strokeW={n ? 3.5 : 5} motion="smooth" />
      <Circle cx={X(0)} cy={Y(-1)} r={n ? 11 : 14} fill="accent" /><Label x={X(0) + 20} y={h - (n ? 8 : 12)} size={n ? 13 : 16} weight={600} color="text">Door</Label>
    </>)
  }
  return (
    <Row w="fill" minH={screen.height} wrap={n} gap={n ? 18 : 40} pad={n ? 12 : [36, 32]} align={n ? 'start' : 'center'}>
      <Col grow={!n} w={n ? '100%' : undefined}><Draw w="fill" h={n ? 440 : Math.min(700, screen.height - 70)} label="Shelves from above. Press two to change their places">{plan}</Draw></Col>
      <Col w={n ? '100%' : 330} gap={18}>
        <Col gap={0}><Text font="display" size={n ? 80 : 104} leading={0.95}>{Math.round(mean)}<Text size={34}> m</Text></Text><Text size="lg">walked for an average order{mean < before - 0.5 ? `, ${Math.round(before - mean)} less than before` : ''}</Text></Col>
        <Text color="muted">{hand === null ? 'Press two shelves to change their places. The more yellow, the more often it is picked.' : `${GOODS[place[hand]]} changes places with…`}</Text>
        <Row gap={8}><Button kind="outline" icon="undo" off={!was.length} onPress={() => { setPlace(was.at(-1)); setWas(was.slice(0, -1)) }}>Undo</Button><Button kind="outline" onPress={() => { setWas([...was, place].slice(-20)); setPlace(FIRST); setHand(null) }}>As it was</Button></Row>
        <Col w="fill" gap={3}>
          <Row w="fill"><Text grow weight={600}>Fourteen orders this morning</Text><Text color="muted">metres</Text></Row>
          {walks.map((w, i) => <Row key={i} w="fill" h={n ? 30 : 22} gap={8} onPress={() => setK(i)} label={`Order ${i + 1}, ${Math.round(w.m)} metres`}><Text w={24} size="sm" color={i === k ? 'text' : 'muted'} weight={i === k ? 700 : 400}>{String(i + 1).padStart(2, '0')}</Text><Row grow><Col w={`${(w.m / long * 100).toFixed(1)}%`} h={i === k ? 14 : 8} bg={i === k ? 'accent' : 'text'} motion="smooth" /></Row><Text size="sm" w={30} align="end">{Math.round(w.m)}</Text></Row>)}
        </Col>
        <Text size="sm">Order {k + 1}: {order.map(g => GOODS[g].toLowerCase()).join(', ')}.</Text>
      </Col>
    </Row>
  )
}
