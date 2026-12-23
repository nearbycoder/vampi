export const page = { title: 'Which pasta', icon: 'utensils', about: 'The shape for the sauce, and how long', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#e9eefb', line: '#c5d0ec', text: '#0e2154', muted: '#566490', accent: '#1b3a93', onAccent: '#ffffff', warn: '#f3b72f' },
  fonts: { body: 'geo', title: 'didone' }, radius: { control: 999, card: 8 } } }
const ALL = [
  { id: 'spaghetti', mins: 9, grams: 90, suits: ['Oil and garlic', 'Tomato', 'Shellfish', 'Egg and cheese'], tell: 'Thin strands want a sauce that clings.' }, { id: 'rigatoni', mins: 12, grams: 90, suits: ['Ragù', 'Egg and cheese', 'Baked', 'Vegetables'], tell: 'Ridges outside, a tunnel inside. It carries weight.' },
  { id: 'farfalle', mins: 11, grams: 85, suits: ['Cream', 'Vegetables', 'Salad'], tell: 'The pinch stays firm while the wings go soft.' }, { id: 'fusilli', mins: 10, grams: 85, suits: ['Pesto', 'Salad', 'Tomato', 'Vegetables'], tell: 'The thread holds anything chopped fine.' },
  { id: 'conchiglie', mins: 11, grams: 85, suits: ['Ragù', 'Cream', 'Baked'], tell: 'Each shell arrives with its own spoonful.' }, { id: 'tagliatelle', mins: 5, grams: 100, suits: ['Ragù', 'Cream', 'Mushrooms'], tell: 'Egg pasta, wide and rough. The one for Bologna.' },
  { id: 'penne', mins: 11, grams: 85, suits: ['Tomato', 'Vegetables', 'Baked'], tell: 'Cut on the slant so the sauce runs in.' }, { id: 'orecchiette', mins: 12, grams: 85, suits: ['Vegetables', 'Oil and garlic', 'Pesto'], tell: 'Little ears that catch greens and crumbs.' },
  { id: 'ravioli', mins: 4, grams: 125, suits: ['Butter and sage', 'Tomato', 'Mushrooms'], tell: 'The sauce is inside. Butter is enough.' }, { id: 'lasagne', mins: 3, grams: 70, suits: ['Baked', 'Ragù'], tell: 'Boil the sheets briefly first.' }]
const SAUCES = [...new Set(ALL.flatMap(s => s.suits))], G = '#f3b72f', D = '#c4861a', L = '#ffdc86', cap = s => s[0].toUpperCase() + s.slice(1)

// Ten shapes, drawn 120 by 120.
const thin = { stroke: D, strokeW: 1.6 }, times = (n, f) => Array.from({ length: n }, (_, i) => f(i)), put = (spots, f) => spots.map(([x, y], i) => <Fragment key={i}>{f(x, y)}</Fragment>)
function Shape({ id }) {
  const wave = (x, y, n, a, dx) => `M${x} ${y}` + times(n, i => `q${dx / 2} ${i % 2 ? a : -a} ${dx} 0`).join('')
  if (id === 'spaghetti') return times(13, i => <Line key={i} x1={24 + i * 6} y1={8} x2={24 + i * 6 + (i % 3 - 1) * 5} y2={112} stroke={[G, L, D][i % 3]} strokeW={3.4} />)
  if (id === 'tagliatelle') return times(7, i => <Path key={i} d={wave(12, 26 + i * 11.5, 6, 11, 16)} stroke={[G, L, D][i % 3]} strokeW={8} />)
  if (id === 'rigatoni') return put([[14, 18], [62, 42], [20, 70]], (x, y) => <><Rect x={x} y={y} w={44} h={30} r={3} fill={G} />{[6, 12, 18, 24].map(d => <Line key={d} x1={x + 2} x2={x + 38} y1={y + d} y2={y + d} {...thin} />)}<Path d={`M${x + 44} ${y}a7 15 0 1 0 0.1 0Z`} fill={L} /><Path d={`M${x + 44} ${y + 6}a4 9 0 1 0 0.1 0Z`} fill={D} /></>)
  if (id === 'penne') return put([[16, 20], [52, 46], [18, 74]], (x, y) => <><Path d={`M${x + 12} ${y}H${x + 58}L${x + 46} ${y + 20}H${x}Z`} fill={G} /><Line x1={x + 12} x2={x + 46} y1={y + 7} y2={y + 7} {...thin} /><Line x1={x + 8} x2={x + 42} y1={y + 13} y2={y + 13} {...thin} /><Path d={`M${x + 58} ${y}Q${x + 62} ${y + 12} ${x + 46} ${y + 20}Q${x + 46} ${y + 7} ${x + 58} ${y}Z`} fill={D} /></>)
  if (id === 'farfalle') return [[60, 34], [44, 84], [94, 78]].map(([x, y], i) => { const k = i === 2 ? 0.62 : 1; return <Fragment key={i}><Path d={`M${x} ${y - 6 * k}L${x - 34 * k} ${y - 20 * k}${`l${5 * k} ${7 * k}l${-5 * k} ${7 * k}`.repeat(3)}L${x} ${y + 6 * k}L${x + 34 * k} ${y + 22 * k}${`l${-5 * k} ${-7 * k}l${5 * k} ${-7 * k}`.repeat(3)}Z`} fill={G} /><Path d={`M${x - 15 * k} ${y - 5 * k}Q${x} ${y} ${x + 15 * k} ${y - 5 * k}M${x - 15 * k} ${y + 5 * k}Q${x} ${y} ${x + 15 * k} ${y + 5 * k}`} stroke={D} strokeW={2.4} /></Fragment> })
  if (id === 'fusilli') return [28, 62, 94].map((x, i) => <Fragment key={i}>{times(7, k => <Path key={k} d={`M${x - 11} ${16 + k * 13 + i * 4}q11 -12 22 -5q-3 12 -22 5Z`} fill={k % 2 ? L : G} stroke={D} strokeW={1} />)}</Fragment>)
  if (id === 'conchiglie') return put([[38, 38], [82, 62], [40, 88]], (x, y) => <><Path d={`M${x - 26} ${y}C${x - 22} ${y - 28} ${x + 22} ${y - 28} ${x + 26} ${y}C${x + 16} ${y + 18} ${x - 16} ${y + 18} ${x - 26} ${y}Z`} fill={G} />{[-14, -7, 0, 7, 14].map(d => <Path key={d} d={`M${x + d * 0.6} ${y - 18 + Math.abs(d) * 0.3}Q${x + d * 1.4} ${y - 8} ${x + d} ${y + 2}`} {...thin} />)}<Path d={`M${x - 24} ${y}Q${x} ${y + 9} ${x + 24} ${y}Q${x} ${y + 24} ${x - 24} ${y}Z`} fill={D} /></>)
  if (id === 'orecchiette') return put([[34, 32], [84, 36], [56, 66], [28, 94], [90, 92]], (x, y) => <><Circle cx={x} cy={y} r={19} fill={G} /><Circle cx={x + 2} cy={y + 2} r={12} fill={D} opacity={0.6} /><Arc cx={x} cy={y} r={14} from={190} to={280} stroke={L} strokeW={4} /></>)
  if (id === 'ravioli') return put([[12, 12], [62, 34], [20, 64]], (x, y) => <><Path d={`M${x} ${y}${'l3 -3l3 3'.repeat(7)}${'l3 3l-3 3'.repeat(7)}${'l-3 3l-3 -3'.repeat(7)}${'l-3 -3l3 -3'.repeat(7)}Z`} fill={G} /><Circle cx={x + 21} cy={y + 21} r={13} fill={L} /><Arc cx={x + 21} cy={y + 21} r={13} from={20} to={130} stroke={D} strokeW={2} /></>)
  return [0, 1, 2].map(i => <Path key={i} d={`M${16 + i * 8} ${24 + i * 20}q10 -9 20 0t20 0t20 0t12 0v36q-6 8 -12 0t-20 0t-20 0t-20 0Z`} fill={[D, G, L][i]} />)
}
export default function Pasta() {
  const small = screen.narrow
  const [at, setAt] = useSaved('at', 'rigatoni')
  const [sauce, setSauce] = useState(null)
  const [people, setPeople] = useSaved('people', 2)
  const [ends, setEnds] = useSaved('ends', null)
  const time = useNow(ends ? 250 : 60000), s = ALL.find(x => x.id === at), left = ends ? Math.max(0, (ends.at - time) / 1000) : 0, grams = s.grams * people, ink = ends && !left ? 'text' : '#ffffff', litres = Math.max(1.5, Math.ceil(grams / 100 * 2) / 2)
  const cols = small ? 3 : 5, W = small ? screen.width - 28 : Math.min(720, screen.width - 460), w = (W - (cols - 1) * (small ? 8 : 14)) / cols, h = w * 1.52, Flow = small ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={small ? 18 : 60} pad={small ? [14, 16] : [44, 28]}>
      <Col w={W} gap={small ? 14 : 20}>
        <Row w="fill" gap={small ? 6 : 8} wrap>{SAUCES.map(x => <Row key={x} h={38} pad={[14, 0]} radius="pill" bg={x === sauce ? 'warn' : 'raised'} onPress={() => { setSauce(x === sauce ? null : x); if (x !== sauce && !s.suits.includes(x)) setAt(ALL.find(y => y.suits.includes(x)).id) }}><Text size={14} weight={600}>{x}</Text></Row>)}</Row>
        <Grid cols={cols} gap={small ? 8 : 14}>{ALL.map(x => { const dim = sauce && !x.suits.includes(sauce), on = x.id === at; return (
          <Col key={x.id} h={h} radius="card" bg={on ? '#0e2154' : 'accent'} opacity={dim ? 0.2 : 1} align="center" justify="between" pad={[small ? 8 : 10, small ? 9 : 14]} onPress={() => setAt(x.id)} label={cap(x.id)} motion="smooth" border={on ? 'warn' : 'accent'} borderW={3}>
            <Text size={small ? 13.5 : 17} font="title" color="#ffffff" lines={1}>{cap(x.id)}</Text>
            <Draw w={w - (small ? 26 : 34)} h={w - (small ? 26 : 34)} view={[120, 120]} radius={(w - 26) / 2} bg="#ffffff22"><Shape id={x.id} /></Draw>
            <Text size={small ? 12 : 13} weight={500} color="#d8e2ff">{x.mins} min</Text>
          </Col>) })}</Grid>
      </Col>
      <Col w={small ? 'fill' : 330} gap={small ? 14 : 20}>
        <Col gap={8}><Text size={small ? 42 : 58} font="title" leading={1}>{cap(at)}</Text><Text size={17} color="muted" leading={1.45}>{s.tell}</Text></Col>
        <Col gap={0}>{s.suits.map(x => <Row key={x} w="fill" h={32} gap={10} border="line" borders="b" onPress={() => setSauce(x === sauce ? null : x)}><Col w={8} h={8} radius={4} bg={x === sauce ? 'warn' : 'accent'}><Text> </Text></Col><Text weight={x === sauce ? 700 : 500}>{x}</Text></Row>)}</Col>
        <Row w="fill"><Text grow weight={600}>For {people}</Text><Stepper value={people} min={1} max={20} onChange={setPeople} /></Row>
        <Row w="fill" gap={20}>{[[`${grams} g`, s.mins < 6 && at !== 'lasagne' ? 'fresh pasta' : 'dry pasta'], [`${litres} l`, 'water'], [`${Math.round(litres * 10)} g`, 'salt']].map(([v, l]) => <Col key={l} w="hug" gap={0}><Text size={26} weight={600} leading={1.15}>{v}</Text><Text size="sm" color="muted">{l}</Text></Col>)}</Row>
        <Row w="fill" h={64} radius="pill" bg={ends ? (left ? 'accent' : 'warn') : 'text'} justify="center" gap={12} onPress={() => setEnds(ends ? null : { at: now() + (s.mins - 1) * 60000, id: at })} label={ends ? 'Stop the clock' : 'Start the clock'}><Icon name={ends ? 'stop' : 'timer'} color={ink} /><Text size={20} weight={600} color={ink}>{!ends ? `Taste it in ${s.mins - 1} minutes` : left ? `${Math.floor(Math.ceil(left) / 60)}:${String(Math.ceil(left) % 60).padStart(2, '0')}, ${ends.id}` : 'Taste one now'}</Text></Row>
      </Col>
    </Flow>
  )
}
