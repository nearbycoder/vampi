export const page = { title: 'Lookbook', icon: 'shirt', about: 'Leaf through looks and send sizes to the fitting room', style: {
  dark: false, colors: { bg: '#f2f0ec', surface: '#ffffff', raised: '#e5e2dc', line: '#cfcac1', text: '#141312', muted: '#6b665e', accent: '#141312', onAccent: '#f2f0ec' },
  fonts: { body: 'geo', title: 'didone' }, sizes: { sm: 13, md: 15 }, radius: { control: 0, card: 0 } } }
export const samples = { './looks': [
  { name: 'Harbour, early', note: 'A long coat over wool. Leave it open.', tint: '#d9d3c7', pieces: [{ kind: 'coat', name: 'Long coat', cloth: 'Boiled wool, tobacco', ink: '#8a5a33', price: 420, sizes: { S: 2, M: 1, L: 3 } }, { kind: 'trousers', name: 'Straight trousers', cloth: 'Flannel, ink', ink: '#262b38', price: 165, sizes: { S: 3, M: 4, L: 0 } }] },
  { name: 'The white room', note: 'Two whites that do not match, on purpose.', tint: '#dfe3e2', pieces: [{ kind: 'shirt', name: 'Wide shirt', cloth: 'Poplin, chalk', ink: '#fbfaf6', price: 128, sizes: { S: 1, M: 0, L: 2 } }, { kind: 'skirt', name: 'Panel skirt', cloth: 'Linen, bone', ink: '#e9dfc9', price: 148, sizes: { S: 2, M: 2, L: 1 } }] },
  { name: 'After the rain', note: 'One dress, no jewellery, flat shoes.', tint: '#c9d0c4', pieces: [{ kind: 'dress', name: 'Bias dress', cloth: 'Heavy viscose, moss', ink: '#4a5a3a', price: 240, sizes: { S: 0, M: 2, L: 2 } }] },
  { name: 'Sunday, indoors', note: 'The knit goes over everything until April.', tint: '#e6d2c6', pieces: [{ kind: 'knit', name: 'Fisher knit', cloth: 'Lambswool, brick', ink: '#a4432b', price: 185, sizes: { S: 4, M: 3, L: 1 } }, { kind: 'trousers', name: 'Straight trousers', cloth: 'Corduroy, sand', ink: '#c9a77a', price: 165, sizes: { S: 1, M: 2, L: 2 } }] }],
  './room': [] }
const CUT = {
  coat: ['M37 8Q50 20 63 8L78 15Q86 20 87 32L93 84L81 87L75 50Q76 92 80 134H20Q24 92 25 50L19 87L7 84L13 32Q14 20 22 15Z', 'M50 16V134M37 8L38 26L44 26L50 46M63 8L62 26L56 26L50 46M31 88H42M58 88H69'], trousers: ['M31 4H69L76 136H56L50 48L44 136H24Z', 'M31 11H69M50 11V48M40 18L36 134M60 18L64 134'],
  shirt: ['M36 14L50 22L64 14L93 34L84 58L74 50L76 112H24L26 50L16 58L7 34Z', 'M50 22V112M36 14L44 30L50 22L56 30L64 14M58 48H68V60H58Z'], skirt: ['M34 10H66L86 126H14Z', 'M34 17H66M44 17L36 126M56 17L64 126'],
  dress: ['M38 4L42 20Q50 27 58 20L62 4L69 8L65 44L88 134H12L35 44L31 8Z', 'M35 44Q50 52 65 44M42 50L30 134M58 50L70 134'], knit: ['M36 14Q50 25 64 14L86 26L95 92L81 95L74 54V108H26V54L19 95L5 92L14 26Z', 'M34 18Q50 31 66 18M26 101H74M40 34V100M60 34V100M50 30V100'],
}
const shade = c => parseInt(c.slice(1, 3), 16) > 170 ? '#141312' : '#ffffff'
function Garment({ p, w, x, y }) {
  const [body, seams] = CUT[p.kind]
  return <Draw x={x} y={y} w={w} h={w * 1.4} view={[100, 140]} label={p.name}><Path d={body} fill={p.ink} stroke="#14131222" strokeW={0.5} /><Path d={seams} stroke={shade(p.ink)} strokeW={0.7} opacity={0.4} /></Draw>
}

export default function Lookbook() {
  const looks = useRecords('./looks'), room = useRecords('./room')
  const [at, setAt] = useSaved('page', 0)
  const [pick, setPick] = useState({})
  const [open, setOpen] = useState(false)
  const narrow = screen.narrow, n = looks.length, i = Math.min(at, n - 1), look = looks[i], turn = d => setAt((i + d + n) % n)
  useKey('left', () => turn(-1)); useKey('right', () => turn(1))
  if (!look) return <Empty icon="shirt" title="No looks in this book" />
  const H = screen.height, pw = narrow ? 390 : Math.round(screen.width * 0.6), ph = narrow ? 430 : H
  const sum = room.reduce((a, r) => a + r.price, 0), one = look.pieces.length === 1, g = narrow ? (one ? 250 : 205) : (one ? 440 : 380)
  const take = (p, s) => { room.add({ name: p.name, cloth: p.cloth, ink: p.ink, kind: p.kind, price: p.price, size: s }); looks.put(look.id, { pieces: look.pieces.map(q => q.name === p.name ? { ...q, sizes: { ...q.sizes, [s]: q.sizes[s] - 1 } } : q) }) }
  const giveBack = r => { room.remove(r.id); for (const l of looks) if (l.pieces.some(p => p.name === r.name && p.cloth === r.cloth)) looks.put(l.id, { pieces: l.pieces.map(q => q.name === r.name && q.cloth === r.cloth ? { ...q, sizes: { ...q.sizes, [r.size]: q.sizes[r.size] + 1 } } : q) }) }
  const plate = (
    <Stack w={narrow ? 'fill' : pw} h={ph} bg={look.tint} clip motion="smooth">
      <Text x={narrow ? 236 : pw * 0.56} y={narrow ? -40 : -90} font="title" size={narrow ? 210 : 420} weight={400} color="#ffffff" opacity={0.6} leading={1.2}>{i + 1}</Text>
      {look.pieces.map((p, k) => <Garment key={p.name} p={p} w={g} x={one ? (pw - g) / 2 : k ? pw * 0.46 : pw * 0.05} y={one ? (ph - g * 1.4) / 2 : k ? ph - g * 1.4 - (narrow ? 14 : 40) : (narrow ? 26 : 70)} />)}
    </Stack>
  )
  const words = (
    <Col grow={!narrow} w={narrow ? 'fill' : undefined} minH={narrow ? undefined : H} pad={narrow ? [20, 22] : [56, 44]} gap={narrow ? 22 : 30} justify="between">
      {!narrow && <Row w="fill"><Text size="sm" grow>Autumn and winter</Text><Text size="sm" underline onPress={() => setOpen(true)}>Fitting room, {room.length}</Text></Row>}
      <Col w="fill" gap={narrow ? 22 : 34}>
        <Col gap={12}><Text font="title" italic size={narrow ? 38 : 58} weight={400} leading={1.02}>{look.name}</Text><Text color="muted" size={16} maxW={330}>{look.note}</Text></Col>
        {look.pieces.map(p => (
          <Col key={p.name} w="fill" gap={12} pad={[14, 0, 0, 0]} border="text" borders="t">
            <Row w="fill" align="start"><Col grow gap={1}><Text weight={500} size={16}>{p.name}</Text><Text size="sm" color="muted">{p.cloth}</Text></Col><Text size={16}>€{p.price}</Text></Row>
            <Row gap={8}>{Object.entries(p.sizes).map(([s, left]) => <Stack key={s} w={46} h={42} align="center" justify="center" border={left ? 'text' : 'line'} label={left ? `${p.name} in ${s} to the fitting room` : `${s} is sold out`} hover={left ? { bg: 'text', color: 'bg' } : undefined} onPress={left ? () => take(p, s) : undefined}><Text strike={!left} color={left ? undefined : 'muted'}>{s}</Text></Stack>)}<Text size="sm" color="muted">{Object.values(p.sizes).reduce((a, b) => a + b, 0)} in the back</Text></Row>
          </Col>
        ))}
      </Col>
      <Row w="fill" gap={6}>
        <Button kind="quiet" icon="arrow-left" label="Look before" onPress={() => turn(-1)} /><Text size="sm">{i + 1} of {n}</Text><Button kind="quiet" icon="arrow-right" label="Next look" onPress={() => turn(1)} /><Space />
        {looks.map((l, k) => <Col key={l.id} w={narrow ? 18 : 26} h={36} bg={l.tint} border={k === i ? 'text' : 'line'} onPress={() => setAt(k)} label={l.name} />)}
      </Row>
    </Col>
  )
  return (
    <Col w="fill" gap={0}>
      {narrow && <Row w="fill" pad={[20, 14]}><Text font="title" size={20} grow>Lookbook</Text><Text size="sm" underline onPress={() => setOpen(true)}>Fitting room, {room.length}</Text></Row>}
      {narrow ? <>{plate}{words}</> : <Row w="fill" gap={0} align="start">{plate}{words}</Row>}
      {open && (
        <Sheet title="Fitting room" onClose={() => setOpen(false)}>
          {room.map(r => <Row key={r.id} w="fill" gap={14}><Col w={54} bg="raised" pad={5}><Garment p={r} w={44} /></Col><Col grow gap={1}><Text weight={500}>{r.name}, {r.size}</Text><Text size="sm" color="muted">{r.cloth}</Text></Col><Text>€{r.price}</Text><Button kind="quiet" size="sm" icon="undo" label={`Hang ${r.name} back`} onPress={() => giveBack(r)} /></Row>)}
          {!room.length && <Empty icon="door" title="The fitting room is empty">Tap a size beside a look and it is brought here.</Empty>}
          {room.length > 0 && <><Row w="fill" pad={[14, 0, 0, 0]} border="text" borders="t"><Text grow>If all of it fits</Text><Text font="title" size={26}>€{sum}</Text></Row><Button kind="primary" wide onPress={() => { for (const r of [...room]) room.remove(r.id); setOpen(false); app.notify('Sold and wrapped') }}>Sell these</Button></>}
        </Sheet>
      )}
    </Col>
  )
}
