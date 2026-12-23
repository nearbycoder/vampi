export const page = { title: 'Pack Price', icon: 'tag', about: 'Which pack is really the cheaper one', style: {
  dark: false, colors: { bg: '#ffd400', surface: '#ffffff', raised: '#ffe55c', line: '#111111', text: '#111111', muted: '#5c5330', accent: '#e2001a', onAccent: '#ffffff' },
  fonts: { body: 'condensed', title: 'display' }, sizes: { sm: 14, md: 16, lg: 19 }, radius: { control: 0, card: 0 }, line: 2 } }
export const samples = { './packs': [
  { shelf: 'Olive oil', name: 'House brand', price: 7.49, qty: 750 }, { shelf: 'Olive oil', name: 'Olive grove, bottle', price: 11.99, qty: 1000 }, { shelf: 'Olive oil', name: 'Big tin', price: 38.5, qty: 5000 },
  { shelf: 'Washing powder', name: 'Small box', price: 6.95, qty: 1300 }, { shelf: 'Washing powder', name: 'Family box, 20% off', price: 14.36, qty: 2600 },
] }
const UNITS = { 'per litre': 1000, 'per kilo': 1000, 'per 100': 100, 'per piece': 1 }

// The bars of a shelf label, made from its name.
function Bars({ of }) {
  const bits = [...of].flatMap(c => [1 + c.charCodeAt(0) % 3, 1 + c.charCodeAt(0) % 2, 1 + (c.charCodeAt(0) >> 2) % 4]).slice(0, 30)
  let x = 0
  return <Draw w={92} h={30}>{bits.map((b, i) => { const at = x; x += b + 1.4; return i % 2 || at > 90 ? null : <Rect key={i} x={at} y={0} w={b} h={30} fill="text" /> })}</Draw>
}

export default function PackPrice() {
  const packs = useRecords('./packs')
  const [shelf, setShelf] = useSaved('shelf', 'Olive oil')
  const [unit, setUnit] = useSaved('unit', 'per litre')
  const [fresh, setFresh] = useState('')
  const narrow = screen.narrow, mine = packs.where({ shelf }), names = [...new Set([...packs.map(p => p.shelf), shelf])]
  const per = p => p.qty > 0 ? p.price / p.qty * UNITS[unit] : Infinity, best = Math.min(...mine.map(per)), worst = Math.max(...mine.map(per).filter(isFinite))
  const pick = mine.find(p => per(p) === best)
  const add = () => packs.add({ shelf, name: 'Another pack', price: mine.at(-1)?.price ?? 1, qty: mine.at(-1)?.qty ?? 500 })
  const open = () => { if (fresh.trim()) { setShelf(fresh.trim()); setFresh('') } }
  const Tag = ({ p }) => {
    const v = per(p), win = p === pick && mine.length > 1, [a, b] = isFinite(v) ? v.toFixed(2).split('.') : ['?', '']
    return (
      <Col w="fill" bg={win ? 'accent' : 'surface'} color={win ? 'onAccent' : 'text'} pad={narrow ? 14 : 20} gap={narrow ? 6 : 12} shadow={{ y: 5, blur: 0, color: '#a88b00' }} motion="smooth">
        <Row w="fill" gap={8}><Entry grow label="Pack" size={narrow ? 19 : 24} weight={600} value={p.name} onChange={v => packs.put(p.id, { name: v })} /><Icon name="minus" size={18} label={`Remove ${p.name}`} onPress={() => packs.remove(p.id)} /></Row>
        <Row w="fill" align="start" gap={4}>
          <Text font="title" size={narrow ? 92 : 190} leading={1} lines={1}>{a}</Text>
          <Col gap={0} pad={[0, narrow ? 10 : 18, 0, 0]}><Text font="title" size={narrow ? 38 : 66} leading={1}>{b}</Text><Text size={narrow ? 15 : 18} weight={600} lines={1}>{unit}</Text></Col>
          <Space />{!narrow && <Bars of={p.name} />}
        </Row>
        <Row w="fill" gap={6} pad={[0, 10, 0, 0]} border={win ? 'onAccent' : 'text'} borders="t">
          <Entry w={64} type="number" label="Price" weight={600} value={String(p.price)} onChange={v => packs.put(p.id, { price: parseFloat(v) || 0 })} /><Text>for</Text>
          <Entry w={62} type="number" label="Amount" weight={600} align="right" value={String(p.qty)} onChange={v => packs.put(p.id, { qty: parseFloat(v) || 0 })} /><Text>{unit === 'per litre' ? 'ml' : unit === 'per piece' ? 'pieces' : 'g'}</Text>
          <Space /><Text weight={600} lines={1}>{win ? 'Cheapest' : isFinite(v) && best > 0 ? `+${Math.round((v / best - 1) * 100)}%` : ''}</Text>
        </Row>
      </Col>
    )
  }
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [14, 18] : [44, 34]} gap={narrow ? 16 : 28}>
      <Scroll dir="x" w="fill" gap={narrow ? 16 : 26} align="center">
        {names.map(n => <Text key={n} font="title" size={narrow ? 26 : 40} leading={1.15} lines={1} color={n === shelf ? 'text' : '#8f7600'} onPress={() => setShelf(n)}>{n}</Text>)}
        <Row w={narrow ? 150 : 190} h={38} border="text" borders="b" gap={6}><Entry grow label="New shelf" placeholder="New shelf" value={fresh} onChange={setFresh} onEnter={open} /><Icon name="plus" label="Add shelf" onPress={open} /></Row>
      </Scroll>
      <Choice value={unit} options={Object.keys(UNITS)} onChange={setUnit} />
      <Grid cols={narrow ? 1 : Math.min(3, Math.max(2, mine.length))} gap={narrow ? 16 : 22}>{mine.map(p => <Tag key={p.id} p={p} />)}</Grid>
      {!mine.length && <Text size={narrow ? 26 : 40} font="title">Nothing on this shelf yet.</Text>}
      <Row w="fill" gap={16}>
        <Button kind="outline" size="lg" icon="plus" onPress={add}>Add a pack</Button>
        {pick && mine.length > 1 && worst > best && <Text grow size={narrow ? 16 : 20}>{pick.name} saves {(worst - best).toFixed(2)} {unit} against the dearest.</Text>}
      </Row>
    </Col>
  )
}
