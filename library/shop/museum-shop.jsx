export const page = { title: 'Museum Shop', icon: 'bank', about: 'Objects on plinths, sold like exhibits', style: {
  dark: false, colors: { bg: '#fbfbf9', surface: '#ffffff', raised: '#ecece7', line: '#d5d5ce', text: '#1a1a18', muted: '#686860', accent: '#e2401b', onAccent: '#ffffff', wall: '#eeeee9', side: '#d9d9d2' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { sm: 12, md: 14 }, radius: { control: 0, card: 0 } } }
export const samples = { './objects': [
  { no: 'S.104', name: 'Bud vase', after: 'After a burial jar, 1200 BC', made: 'Stoneware, thrown and dipped', price: 38, stock: 6, shape: 'vase', ink: '#e2401b', rise: 210 },
  { no: 'S.117', name: 'Pocket sundial', after: 'After a pilgrim’s dial, 1570', made: 'Brass, with a linen cord', price: 54, stock: 3, shape: 'dial', ink: '#c8982f', rise: 280 },
  { no: 'S.121', name: 'Moth, in paper', after: 'From plate XII of the moth atlas', made: 'Folded card, 24 parts', price: 16, stock: 14, shape: 'moth', ink: '#33564d', rise: 160 },
  { no: 'S.130', name: 'Block set', after: 'After a school of 1923', made: 'Beech, nine pieces', price: 72, stock: 2, shape: 'blocks', ink: '#2b52a3', rise: 240 },
  { no: 'S.142', name: 'Mourning cup', after: 'After a glass of 1810', made: 'Blown glass, smoke grey', price: 29, stock: 9, shape: 'cup', ink: '#7d8791', rise: 310 },
  { no: 'S.158', name: 'Lion weight', after: 'After a market weight, 700 BC', made: 'Cast iron, 480 grams', price: 45, stock: 0, shape: 'lion', ink: '#2a2a28', rise: 190 }],
  './sold': [] }
const eur = n => '€' + n.toFixed(2).replace(/\.00$/, '')
// Every object stands on the bottom of a square of 100.
const DRAWN = {
  vase: c => <><Path d="M43 6H57V26C57 38 82 44 82 70C82 88 70 100 50 100S18 88 18 70C18 44 43 38 43 26Z" fill={c} /><Path d="M24 58C40 64 60 64 76 58M20 66C40 73 60 73 80 66" stroke="#fbfbf9" strokeW={1.6} /><Path d="M43 6H57" stroke="#1a1a18" strokeW={3} /></>,
  dial: c => <><Circle cx={50} cy={58} r={42} fill={c} /><Circle cx={50} cy={58} r={34} stroke="#1a1a18" strokeW={0.8} />{Array.from({ length: 13 }, (_, i) => { const a = (180 - i * 15) * Math.PI / 180; return <Line key={i} x1={50 + 34 * Math.cos(a)} y1={58 - 34 * Math.sin(a)} x2={50 + 29 * Math.cos(a)} y2={58 - 29 * Math.sin(a)} stroke="#1a1a18" strokeW={1} /> })}<Path d="M50 60L50 28L70 60Z" fill="#1a1a18" /><Circle cx={50} cy={10} r={6} stroke={c} strokeW={3} /></>,
  moth: c => <><Path d="M50 44C38 16 8 18 4 30C2 48 26 62 48 58ZM50 44C62 16 92 18 96 30C98 48 74 62 52 58Z" fill={c} /><Path d="M48 58C28 60 18 76 28 94C40 96 48 78 50 64C52 78 60 96 72 94C82 76 72 60 52 58Z" fill={c} opacity={0.75} /><Circle cx={24} cy={36} r={5} fill="#fbfbf9" /><Circle cx={76} cy={36} r={5} fill="#fbfbf9" /><Path d="M50 40V84M49 40L42 26M51 40L58 26" stroke="#1a1a18" strokeW={2.4} /></>,
  blocks: c => <><Rect x={8} y={60} w={84} h={40} fill={c} /><Path d="M20 60A22 22 0 0 1 64 60Z" fill="#e2401b" /><Rect x={68} y={30} w={24} h={30} fill="#f0b92c" /><Path d="M68 30L80 8L92 30Z" fill="#1a1a18" /><Rect x={32} y={16} w={20} h={22} fill="#1a1a18" /></>,
  cup: c => <><Path d="M22 14H78C78 44 70 60 54 64V90H72V100H28V90H46V64C30 60 22 44 22 14Z" fill={c} opacity={0.75} /><Path d="M28 34H72C70 48 64 56 50 58C36 56 30 48 28 34Z" fill="#1a1a18" opacity={0.35} /><Path d="M34 18V34" stroke="#ffffff" strokeW={2.4} opacity={0.8} /></>,
  lion: c => <><Path d="M8 100V84C8 66 20 58 36 58H58C56 40 62 26 76 26C88 26 94 36 94 48L96 60L84 66L84 100H72V84H34V100Z" fill={c} /><Circle cx={76} cy={48} r={20} fill={c} /><Path d="M62 40Q70 34 78 36M60 50Q68 46 74 48M62 60Q68 56 74 58" stroke="#fbfbf9" strokeW={1.4} /><Path d="M36 40Q50 20 64 40" stroke={c} strokeW={5} /></>,
}

export default function MuseumShop() {
  const objects = useRecords('./objects'), sold = useRecords('./sold')
  const [bag, setBag] = useSaved('bag', {})
  const [friend, setFriend] = useSaved('friend', false)
  const [at, setAt] = useState(null)
  const narrow = screen.narrow, look = objects.get(at), lines = objects.filter(o => bag[o.id])
  const sum = lines.reduce((a, o) => a + o.price * bag[o.id], 0), due = friend ? sum * 0.9 : sum, left = o => o.stock - (bag[o.id] ?? 0)
  const put = (o, d) => setBag({ ...bag, [o.id]: Math.max(0, Math.min(o.stock, (bag[o.id] ?? 0) + d)) })
  const sell = () => { for (const o of lines) objects.put(o.id, { stock: o.stock - bag[o.id] }); sold.add({ day: today(), n: lines.reduce((a, o) => a + bag[o.id], 0), sum: due }); setBag({}) }
  const wall = 560, foot = narrow ? 0.72 : 1
  const Plinth = ({ o }) => {
    const h = Math.round(o.rise * foot) + (narrow ? 60 : 0), size = narrow ? 134 : 150, on = bag[o.id] > 0
    return (
      <Col w={narrow ? 170 : 184} h={wall} justify="end" align="center" gap={0} onPress={() => setAt(o.id)} label={`Look at ${o.name}`} opacity={o.stock ? 1 : 0.55}>
        <Draw w={size} h={size} view={[100, 100]}>{DRAWN[o.shape](o.ink)}</Draw>
        <Row w="fill" h={h} gap={0} align="start"><Col grow h="fill" bg="surface" pad={[14, 12]} gap={2} border="line" borders="t"><Text size="sm" color="muted">{o.no}</Text><Text weight={600} leading={1.25}>{o.name}</Text><Text>{o.stock ? eur(o.price) : 'Sold out'}</Text>{on && <Row gap={5}><Dot size={8} /><Text size="sm">{bag[o.id]} in the bag</Text></Row>}</Col><Col w={22} h="fill" bg="side" /></Row>
      </Col>
    )
  }
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" pad={narrow ? [20, 18] : [48, 28]} gap={24} align="start">
        <Text weight={700} size={narrow ? 20 : 26} leading={1.1} grow>Museum{'\n'}Shop</Text>
        {!narrow && <Text color="muted" maxW={300}>Everything here is made after something upstairs. Press an object to read its label.</Text>}
        {!narrow && <Text color="muted" w={150} align="right">{sold.filter(s => s.day === today()).length} sales today{'\n'}{eur(sold.filter(s => s.day === today()).reduce((a, s) => a + s.sum, 0))}</Text>}
      </Row>
      <Stack w="fill" h={wall}>
        <Col x={0} y={0} w={screen.width} h={wall - 44} bg="wall" /><Col x={0} y={wall - 44} w={screen.width} h={44} bg="raised" />
        <Scroll dir="x" w="fill" h={wall} gap={narrow ? 22 : 0} pad={[0, narrow ? 20 : 48, 14, narrow ? 20 : 48]} justify={narrow ? undefined : 'between'}>{objects.map(o => <Plinth key={o.id} o={o} />)}</Scroll>
      </Stack>
      <Row w="fill" pad={narrow ? [20, 18] : [48, 24]} gap={narrow ? 14 : 28} wrap={narrow} align="center">
        <Col grow gap={3} minW={narrow ? 340 : 0}>
          <Text weight={600}>{lines.length ? 'In the bag' : 'The bag is empty'}</Text>
          {lines.length > 0 && <Text color="muted">{lines.map(o => `${bag[o.id] > 1 ? bag[o.id] + ' × ' : ''}${o.name}`).join(', ')}</Text>}
        </Col>
        <Check checked={friend} onChange={setFriend}>Friend, 10% off</Check>
        <Text size={narrow ? 26 : 34} weight={700} leading={1.2}>{eur(due)}</Text>
        <Button kind="primary" size="lg" off={!lines.length} onPress={sell}>Take payment</Button>
      </Row>
      {look && (
        <Dialog w={640} onClose={() => setAt(null)}>
          <Row w="fill" gap={28} align="start">
            <Stack w={narrow ? 130 : 260} h={narrow ? 170 : 300} bg="wall" align="center" justify="center"><Draw w={narrow ? 100 : 190} h={narrow ? 100 : 190} view={[100, 100]}>{DRAWN[look.shape](look.ink)}</Draw></Stack>
            <Col grow gap={10}>
              <Row w="fill"><Text size="sm" color="muted" grow>{look.no}</Text><Button size="sm" kind="quiet" icon="close" label="Close" onPress={() => setAt(null)} /></Row>
              <Text size={24} weight={700} leading={1.15}>{look.name}</Text>
              <Text>{look.after}</Text><Text color="muted">{look.made}</Text><Text color="muted">{left(look) ? `${left(look)} left in the shop` : 'None left in the shop'}</Text>
              <Text size={20} weight={600}>{eur(look.price)}</Text>
              <Row gap={10}><Stepper value={bag[look.id] ?? 0} max={look.stock} onChange={v => put(look, v - (bag[look.id] ?? 0))} /></Row>
              <Button size="sm" kind="quiet" icon="box" onPress={() => objects.put(look.id, { stock: look.stock + 6 })}>Six more arrived</Button>
            </Col>
          </Row>
        </Dialog>
      )}
    </Col>
  )
}
