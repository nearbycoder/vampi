export const page = { title: 'Lunch boxes', icon: 'box', about: 'Five boxes, five compartments', style: {
  dark: true, colors: { bg: '#7d1420', surface: '#160b0b', raised: '#2a1515', line: '#4a2323', text: '#fff3ea', muted: '#e0a9a3', accent: '#f5c14b', onAccent: '#160b0b' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 12, card: 22 }, weights: { title: 800, label: 700 } } }
const FOOD = {
  Rice: [['Plain rice', '#fbf8ef', 'dots'], ['Brown rice', '#d8bd92', 'dots'], ['Soba', '#a98f78', 'waves'], ['Potato salad', '#f5e6a8', 'blobs'], ['Bread roll', '#d99b54', 'round']],
  Main: [['Chicken karaage', '#c9772e', 'blobs'], ['Salmon', '#f58f6c', 'bars'], ['Tofu', '#f3ead2', 'cubes'], ['Meatballs', '#8a4a2c', 'round'], ['Omelette', '#ffd24a', 'bars']],
  Green: [['Broccoli', '#4d9a4a', 'blobs'], ['Edamame', '#8fcb5a', 'round'], ['Cucumber', '#b9dc8c', 'round'], ['Green beans', '#3f7f3f', 'bars'], ['Spinach', '#2f6b3b', 'waves']],
  Bright: [['Carrot', '#ff9433', 'round'], ['Tomatoes', '#e8402f', 'round'], ['Red cabbage', '#8e3f7e', 'waves'], ['Sweetcorn', '#ffd84a', 'cubes'], ['Pepper', '#f0562e', 'bars']],
  Sweet: [['Grapes', '#7b4b9a', 'round'], ['Orange', '#ffa02e', 'round'], ['Berries', '#c7294f', 'round'], ['Yoghurt', '#fdf6f6', 'waves'], ['Apple', '#f3e9b4', 'bars']],
}
const PARTS = Object.keys(FOOD), DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], find = (p, n) => FOOD[p].find(f => f[0] === n)
const START = [{ Rice: 'Plain rice', Main: 'Salmon', Green: 'Edamame', Bright: 'Carrot', Sweet: 'Grapes' }, { Rice: 'Soba', Main: 'Tofu', Green: 'Cucumber', Bright: 'Red cabbage', Sweet: 'Orange' }, { Rice: 'Potato salad', Main: 'Meatballs', Green: 'Green beans', Bright: 'Tomatoes' }, {}, {}]
// Where each compartment lies in a box of 100 by 70.
const LAY = { Rice: [3, 3, 45, 64], Main: [51, 3, 46, 34], Green: [51, 40, 21, 27], Bright: [75, 40, 22, 27], Sweet: [0, 0, 0, 0] }, WIDE = { Rice: [3, 3, 38, 64], Main: [44, 3, 53, 32], Green: [44, 38, 16, 29], Bright: [62.5, 38, 16, 29], Sweet: [81, 38, 16, 29] }

function Fill({ x, y, w, h, kind, ink }) {
  const shade = '#000000', lit = '#ffffff', at = (i, n) => [x + w * (0.14 + (i * 0.618 % 1) * 0.72), y + h * ((i + 0.6) / n)]
  if (kind === 'waves') return Array.from({ length: Math.max(3, Math.round(h / 11)) }, (_, i) => { const v = y + (i + 0.6) * h / Math.max(3, Math.round(h / 11)), q = w / 6; return <Path key={i} d={`M${x + 6} ${v}q${q / 2} ${-5} ${q} 0t${q} 0t${q} 0t${q} 0t${q} 0`} stroke={i % 2 ? shade : lit} strokeW={2.5} opacity={0.2} /> })
  if (kind === 'bars') return Array.from({ length: Math.max(3, Math.round(w / 26)) }, (_, i, n = Math.max(3, Math.round(w / 26))) => <Rect key={i} x={x + 7 + i * (w - 14) / n} y={y + 9} w={(w - 14) / n - 5} h={h - 18} r={5} fill={i % 2 ? lit : shade} opacity={0.14} />)
  const n = kind === 'dots' ? Math.min(60, Math.round(w * h / 320)) : kind === 'cubes' ? Math.min(20, Math.round(w * h / 900)) : Math.min(14, Math.max(4, Math.round(w * h / 1300)))
  return Array.from({ length: n }, (_, i) => { const [p, q] = at(i, n), r = kind === 'dots' ? 2.4 : Math.min(w, h) * (kind === 'blobs' ? 0.17 : 0.14)
    return kind === 'cubes' ? <Rect key={i} x={p - r * 0.8} y={Math.min(y + h - r * 1.8, q - r * 0.8)} w={r * 1.6} h={r * 1.6} r={2} fill={i % 2 ? lit : shade} opacity={0.16} /> : <Circle key={i} cx={p} cy={Math.max(y + r + 2, Math.min(y + h - r - 2, q))} r={r} fill={i % 3 === 0 ? lit : shade} opacity={kind === 'dots' ? 0.13 : i % 3 === 0 ? 0.28 : 0.13} /> })
}
function Box({ w, box, part, onPart, onPress }) {
  const k = w / 100, h = 70 * k, big = w > 260
  const hit = e => { const p = PARTS.find(p => { const [x, y, a, b] = WIDE[p].map(v => v * k); return e.x >= x && e.x <= x + a && e.y >= y && e.y <= y + b }); if (p) onPart(p) }
  return (
    <Draw w={w} h={h} onPress={big ? hit : onPress} label="The box" cursor="pointer">
      <Rect x={0} y={0} w={w} h={h} r={5 * k} fill={{ from: '#2b1818', to: '#0c0505', angle: 140 }} />
      {PARTS.map(p => { const [x, y, a, b] = WIDE[p].map(v => v * k), f = find(p, box[p])
        return <Fragment key={p}><Rect x={x} y={y} w={a} h={b} r={3 * k} fill={f ? f[1] : '#a81d2c'} stroke={big && part === p ? 'accent' : '#000000'} strokeW={big && part === p ? 4 : 1} motion="smooth" />{f && <Fill x={x} y={y} w={a} h={b} kind={f[2]} ink={f[1]} />}{big && !f && <Label x={x + a / 2} y={y + b / 2} anchor="center" base="middle" size={w > 500 ? 15 : 12} weight={700} color="#ffd9d2">{p}</Label>}</Fragment> })}
    </Draw>
  )
}
export default function Bento() {
  const [week, setWeek] = useSaved('week', START)
  const [day, setDay] = useState(0)
  const [part, setPart] = useState('Main')
  const small = screen.narrow, box = week[day] ?? {}, put = b => setWeek(week.map((x, i) => i === day ? b : x)), full = PARTS.filter(p => box[p]).length, W = small ? screen.width - 28 : Math.min(660, screen.width - 480)
  const often = n => week.filter(b => Object.values(b).includes(n)).length, choose = n => { put({ ...box, [part]: box[part] === n ? undefined : n }); if (box[part] !== n) { const next = PARTS.find(p => p !== part && !box[p]); if (next) setPart(next) } }
  const pack = () => put(Object.fromEntries(PARTS.map(p => [p, box[p] ?? [...FOOD[p]].sort((a, b) => often(a[0]) - often(b[0]))[0][0]])))
  const list = {}; week.forEach(b => PARTS.forEach(p => { if (b[p]) list[b[p]] = (list[b[p]] ?? 0) + 1 }))
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" gap={small ? 16 : 26} pad={small ? [14, 18] : [48, 32]} bg={{ from: '#9a1c2b', to: '#5e0d18' }}>
      <Row w="hug" gap={small ? 6 : 18}>{DAYS.map((d, i) => <Col key={d} align="center" gap={6} pad={small ? 4 : 8} radius={12} bg={i === day ? 'surface' : undefined} onPress={() => setDay(i)} label={d} motion="smooth"><Box w={small ? 58 : 108} box={week[i] ?? {}} onPress={() => setDay(i)} /><Text size={small ? 12 : 14} weight={700} color={i === day ? 'accent' : 'text'}>{small ? d.slice(0, 3) : d}</Text></Col>)}</Row>
      <Grid cols={small ? 1 : [W, 340]} gap={small ? 16 : 44}>
        <Box w={W} box={box} part={part} onPart={setPart} />
        <Col gap={small ? 12 : 14}>
          <Row w="fill" align="end"><Col grow gap={0}><Text size={small ? 26 : 32} weight={800} leading={1.1}>{part}</Text><Text color="muted" weight={600}>{full} of 5 filled for {DAYS[day]}</Text></Col>{full < 5 && <Button kind="primary" onPress={pack}>Fill the rest</Button>}</Row>
          <Col gap={6}>{FOOD[part].map(([n, ink]) => { const on = box[part] === n; return <Row key={n} w="fill" h={48} gap={12} pad={[10, 0]} radius="control" bg={on ? 'accent' : 'surface/65'} onPress={() => choose(n)} motion="smooth"><Col w={28} h={28} radius={8} bg={ink}><Text> </Text></Col><Text grow weight={700} color={on ? 'onAccent' : 'text'}>{n}</Text><Text size="sm" weight={600} color={on ? 'onAccent' : 'muted'}>{often(n) > 1 ? `${often(n)} times` : often(n) ? 'once' : ''}</Text></Row> })}</Col>
          <Row w="fill" gap={8}><Button kind="quiet" color="text" icon="copy" onPress={() => app.copy(Object.entries(list).map(([n, k]) => `${n} x ${k}`).join('\n'))}>Copy the shopping</Button><Space /><Button kind="quiet" color="text" onPress={() => put({})}>Empty it</Button></Row>
        </Col>
      </Grid>
    </Col>
  )
}
