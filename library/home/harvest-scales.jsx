export const page = { title: 'Harvest scales', icon: 'basket', about: 'Weigh what the garden gave, and what it was worth', style: {
  dark: false, colors: { bg: '#f3c53d', surface: '#fbe08a', raised: '#e6b32a', line: '#c4921a', text: '#23200f', muted: '#5a4a12', accent: '#c0321f', onAccent: '#fff8e6', bad: '#a11f10' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 99, card: 10 }, sizes: { sm: 14, md: 16, lg: 19 } } }
// name, price of a kilo in the shop, two colours, shape
const CROPS = { Tomatoes: [3.9, '#d23a26', '#4f7a35', 'round'], Courgettes: [2.6, '#4d7f3a', '#8fb35c', 'long'], Potatoes: [1.5, '#c79a5c', '#a87d42', 'oval'], Beans: [5.8, '#5e9440', '#3f6b2b', 'pod'], Carrots: [1.9, '#ea7a24', '#4f7a35', 'root'], Apples: [2.4, '#c8402f', '#6b4a24', 'round'], Beetroot: [2.2, '#7a1f45', '#4f7a35', 'round'], Plums: [3.4, '#58326e', '#6b4a24', 'oval'] }
export const samples = { './picks': [['Beans', 640, -128], ['Courgettes', 1850, -131], ['Courgettes', 2300, -122], ['Tomatoes', 1240, -119], ['Tomatoes', 2100, -108], ['Potatoes', 6400, -104], ['Beans', 880, -112], ['Carrots', 1700, -96], ['Plums', 3100, -101], ['Apples', 5200, -84], ['Tomatoes', 1650, -92], ['Apples', 4300, -77], ['Beetroot', 1500, -70]].map(([crop, g, d]) => ({ crop, g, on: today(d) })) }
const kg = g => g >= 1000 ? `${(g / 1000).toFixed(g % 1000 ? 1 : 0)} kg` : `${g} g`, FULL = 5000, MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')

function Thing({ kind, x, y, r }) {
  const [, a, b, shape] = CROPS[kind]
  if (shape === 'round') return <><Circle cx={x} cy={y} r={r} fill={a} /><Path d={`M${x - r * 0.5} ${y - r * 0.75}Q${x} ${y - r * 1.1} ${x + r * 0.5} ${y - r * 0.75}L${x} ${y - r * 0.45}Z`} fill={b} /></>
  if (shape === 'oval') return <><Path d={`M${x - r * 1.3} ${y}Q${x - r * 1.2} ${y - r} ${x} ${y - r * 0.9}T${x + r * 1.3} ${y}Q${x + r} ${y + r} ${x} ${y + r * 0.9}T${x - r * 1.3} ${y}Z`} fill={a} />
    <Path d={`M${x - r * 0.6} ${y - r * 0.2}Q${x} ${y - r * 0.5} ${x + r * 0.5} ${y - r * 0.2}`} stroke={b} strokeW={2} /></>
  if (shape === 'root') return <><Path d={`M${x - r * 1.9} ${y + r * 0.2}Q${x + r * 0.4} ${y - r * 0.9} ${x + r * 1.1} ${y - r * 0.5}Q${x + r * 1.4} ${y + r * 0.5} ${x + r * 0.6} ${y + r * 0.6}Q${x - r * 0.6} ${y + r * 0.5} ${x - r * 1.9} ${y + r * 0.2}Z`} fill={a} />
    <Path d={`M${x + r * 1.1} ${y}q${r} ${-r * 0.8} ${r * 1.3} ${-r * 0.4}M${x + r * 1.1} ${y}q${r} ${r * 0.1} ${r * 1.3} ${r * 0.4}`} stroke={b} strokeW={4} /></>
  return <><Path d={`M${x - r * 1.7} ${y + r * 0.3}Q${x} ${y - r * 0.5} ${x + r * 1.7} ${y - r * 0.1}`} stroke={a} strokeW={shape === 'pod' ? r * 0.45 : r * 1.05} />
    <Path d={`M${x - r * 1.2} ${y + r * 0.1}Q${x} ${y - r * 0.5} ${x + r * 1.3} ${y - r * 0.2}`} stroke={b} strokeW={2.5} /></>
}

export default function HarvestScales() {
  const picks = useRecords('./picks', { sort: '-on' })
  const [crop, setCrop] = useState('Tomatoes')
  const [g, setG] = useState(1350)
  const [all, setAll] = useState(false)
  const totals = Object.keys(CROPS).map(name => ({ name, g: picks.filter(p => p.crop === name).reduce((a, p) => a + p.g, 0) })).filter(t => t.g).sort((a, b) => b.g - a.g), sum = totals.reduce((a, t) => a + t.g, 0), worth = totals.reduce((a, t) => a + t.g / 1000 * CROPS[t.name][0], 0)
  const S = screen.narrow ? 340 : 540, turn = e => { const x = e.x / e.w * 400 - 200, y = e.y / e.h * 440 - 270; if (Math.hypot(x, y) < 34) return; let a = Math.atan2(x, -y);
    if (a < 0) a += Math.PI * 2; const v = Math.round(a / (Math.PI * 2) * FULL / 10) * 10; setG(Math.abs(v - g) > FULL * 0.7 ? (g > FULL / 2 ? FULL : 0) : v) }
  const pt = (a, r) => [200 + Math.sin(a) * r, 270 - Math.cos(a) * r], ang = g / FULL * Math.PI * 2, n = Math.min(9, Math.ceil(g / 260)), [px, py] = pt(ang, 112), [qx, qy] = pt(ang + Math.PI, 26)
  const scale = (
    <Draw w={S} h={S * 1.1} view={[400, 440]} label="Kitchen scales, turn the pointer" cursor="pointer" onPress={turn} onDrag={turn}>
      {Array.from({ length: n }, (_, i) => <Thing key={i} kind={crop} x={i < 5 ? 200 + (i - (Math.min(5, n) - 1) / 2) * 50 : 200 + (i - 5 - (n - 6) / 2) * 50} y={i < 5 ? 50 : 22} r={22} />)}
      <Path d="M58 62H342Q330 96 200 96T58 62Z" fill="#fff8e6" /><Rect x={186} y={92} w={28} h={34} fill="#c4921a" />
      <Path d="M92 118H308Q330 118 336 142L366 418Q368 432 354 432H46Q32 432 34 418L64 142Q70 118 92 118Z" fill="accent" />
      <Circle cx={200} cy={270} r={142} fill="#fff8e6" />
      {Array.from({ length: 50 }, (_, i) => { const a = i / 50 * Math.PI * 2, [x1, y1] = pt(a, 134), [x2, y2] = pt(a, i % 10 ? i % 5 ? 126 : 120 : 114); return <Line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#23200f" strokeW={i % 10 ? 1.5 : 4} /> })}
      {[0, 1, 2, 3, 4].map(k => { const [x, y] = pt(k / 5 * Math.PI * 2, 95); return <Label key={k} x={x} y={y} anchor="center" base="middle" size={24} weight={700} color="#23200f">{k || '5'}</Label> })}
      <Label x={200} y={322} anchor="center" size={15} weight={600} color="#5a4a12">kg</Label>
      <Line x1={qx} y1={qy} x2={px} y2={py} stroke="#c0321f" strokeW={6} motion="snappy" /><Circle cx={200} cy={270} r={13} fill="#23200f" />
    </Draw>
  )
  const Flow = screen.narrow ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={screen.narrow ? 16 : 64} pad={screen.narrow ? [16, 18] : [44, 36]}>
      <Col align="center" gap={12}>
        {scale}
        <Row w="fill" justify="center" gap={10}><Button icon="minus" label="10 grams less" onPress={() => setG(Math.max(0, g - 10))} />
          <Text size={screen.narrow ? 30 : 36} weight={700} align="center" w={138} track={-1}>{g} g</Text><Button icon="plus" label="10 grams more" onPress={() => setG(Math.min(FULL, g + 10))} /></Row>
      </Col>
      <Col w={screen.narrow ? 'fill' : 470} gap={screen.narrow ? 18 : 26}>
        <Row wrap gap={7}>{Object.keys(CROPS).map(c => <Button key={c} kind={c === crop ? 'primary' : 'outline'} onPress={() => setCrop(c)}>{c}</Button>)}</Row>
        <Button size="lg" wide kind="primary" off={!g} onPress={() => { picks.add({ crop, g, on: today() }); setG(0) }}>{g ? `Write down ${g} g of ${crop.toLowerCase()}` : 'Put something on the scales'}</Button>
        <Col gap={2}><Text size={screen.narrow ? 38 : 52} weight={700} leading={1} track={-2}>{sum ? `${kg(sum)} so far` : 'Nothing picked yet'}</Text>{sum > 0 && <Text size="lg">It would have cost €{Math.round(worth)} in the shop.</Text>}</Col>
        <Col w="fill" gap={0}>
          {(all ? picks.slice(0, 12) : totals).map(t => all
            ? <Row key={t.id} w="fill" minH={38} border="line" borders="t"><Text w={76}>{+t.on.slice(8)} {MON[+t.on.slice(5, 7) - 1]}</Text>
              <Text grow weight={600}>{t.crop}</Text><Text>{kg(t.g)}</Text><Button size="sm" kind="quiet" icon="trash" label={`Remove ${t.crop}`} onPress={() => picks.remove(t.id)} /></Row>
            : <Row key={t.name} w="fill" minH={38} gap={12} border="line" borders="t"><Text w={98} weight={600}>{t.name}</Text>
              <Row grow><Col w={`${Math.max(3, t.g / totals[0].g * 100)}%`} h={14} radius={7} bg={CROPS[t.name][1]} motion="smooth" /></Row><Text w={62} align="end">{kg(t.g)}</Text></Row>)}
        </Col>
        {picks.length > 0 && <Button kind="quiet" onPress={() => setAll(!all)}>{all ? 'Show by crop' : 'Show every basket'}</Button>}
      </Col>
    </Flow>
  )
}
