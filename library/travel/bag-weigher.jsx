export const page = { title: 'Bag weigher', icon: 'bag', about: 'What each thing weighs, drawn to scale', style: {
  dark: false, colors: { bg: '#f4d94b', surface: '#fff8d6', raised: '#e9c92c', line: '#1b1a14', text: '#1b1a14', muted: '#5f5518', accent: '#1b1a14', onAccent: '#f8e37a', good: '#1d6b45', warn: '#8a4b00', bad: '#c42313' },
  fonts: { body: 'mono', title: 'black' }, radius: { control: 0, card: 0 }, line: 2 } }
const it = (name, g, kind, n = 1) => ({ name, g, kind, n })
export const samples = { './things': [it('Laptop and charger', 1720, 'Tech'), it('Boots', 1380, 'Clothes'), it('Rain jacket', 420, 'Clothes'), it('T-shirts', 155, 'Clothes', 4), it('Jeans', 640, 'Clothes'), it('Jumper', 480, 'Clothes'), it('Wash bag', 610, 'Care'), it('Paperbacks', 290, 'Other', 2), it('Camera', 890, 'Tech'), it('Socks', 55, 'Clothes', 5), it('Water bottle', 180, 'Other'), it('First aid', 210, 'Care'), it('Suitcase itself', 2300, 'Bag')] }
const INK = { Clothes: '#ff8c69', Tech: '#8fb8ff', Care: '#ffffff', Other: '#c9b6ff', Bag: '#d6ceb0' }, KINDS = Object.keys(INK), kg = g => (g / 1000).toFixed(g < 100 ? 2 : 1)
// Splits a box in two again and again, so that every thing gets an area as large as its weight.
const lay = (list, x, y, w, h) => {
  if (!list.length) return []
  if (list.length === 1) return [{ t: list[0], x, y, w, h }]
  const sum = list.reduce((a, t) => a + t.g * t.n, 0); let k = 0, a = 0
  while (k < list.length - 1 && a + list[k].g * list[k].n / 2 < sum / 2) a += list[k].g * list[k++].n
  k = Math.max(1, k); a = list.slice(0, k).reduce((s, t) => s + t.g * t.n, 0) / sum
  return w > h ? [...lay(list.slice(0, k), x, y, w * a, h), ...lay(list.slice(k), x + w * a, y, w * (1 - a), h)] : [...lay(list.slice(0, k), x, y, w, h * a), ...lay(list.slice(k), x, y + h * a, w, h * (1 - a))]
}

export default function Bag() {
  const things = useRecords('./things'), small = screen.narrow
  const [limit, setLimit] = useSaved('limit', 10)
  const [on, setOn] = useState(null)
  const [name, setName] = useState('')
  const [grams, setGrams] = useState('')
  const inBag = things.filter(t => !t.worn).sort((a, b) => b.g * b.n - a.g * a.n), worn = things.filter(t => t.worn), sum = inBag.reduce((a, t) => a + t.g * t.n, 0), over = sum - limit * 1000
  const W = small ? screen.width - 32 : Math.min(720, screen.width - 460), full = small ? 400 : Math.min(600, screen.height - 150), H = full * Math.min(1, sum / Math.max(sum, limit * 1000)), pick = things.get(on)
  const add = () => { const g = Number(grams); if (!name.trim() || !(g > 0)) { app.notify('Give it a name and its grams'); return } setOn(things.add({ name: name.trim(), g, n: 1, kind: 'Other' })); setName(''); setGrams('') }
  const set = f => things.put(pick.id, f)
  return (
    <Row w="fill" minH={screen.height} wrap={small} justify="center" align="start" gap={small ? 24 : 56} pad={small ? [16, 22] : [40, 44]}>
      <Col w={W} gap={0}>
        <Row w="fill" justify="center"><Col w={W * .3} h={30} border="line" borderW={6} borders="tlr" radius={[14, 14, 0, 0]} /></Row>
        <Stack w={W} h={full + 12} border="line" borderW={6} radius={12} bg="raised" clip>
          {lay(inBag, 0, full - H, W - 12, H).map(({ t, x, y, w, h }) => (
            <Col key={t.id} x={x} y={y} w={w} h={h} bg={INK[t.kind]} border="line" borderW={t.id === on ? 5 : 1.5} pad={w > 100 ? 9 : 4} gap={2} onPress={() => setOn(t.id === on ? null : t.id)} label={`${t.name}, ${kg(t.g * t.n)} kilos`} motion="spring" clip>
              {w > 66 && h > 30 && <Text size={w > 150 && h > 70 ? 15 : 11} weight={700} leading={1.2} lines={h > 58 && w - 28 > Math.max(...t.name.split(' ').map(x => x.length)) * 6.8 ? 2 : 1}>{t.name}{t.n > 1 ? ` ×${t.n}` : ''}</Text>}
              {w > 66 && h > 58 && <Text size={w > 150 && h > 100 ? 26 : 12} font={w > 150 && h > 100 ? 'title' : 'body'} leading={1.2}>{kg(t.g * t.n)}</Text>}
            </Col>))}
          {over < 0 && full - H > 26 && <Text x={14} y={(full - H) / 2 - 10} weight={700} size={15}>{kg(-over)} kg of room left</Text>}
        </Stack>
      </Col>
      <Col w={small ? 'fill' : 330} gap={22} pad={small ? 0 : [30, 0, 0, 0]}>
        <Col gap={2}><Text font="title" size={small ? 72 : 92} leading={0.95} track={-4} color={over > 0 ? 'bad' : 'text'}>{(sum / 1000).toFixed(1)}</Text>
          <Text size={16} weight={700}>{over > 0 ? `kg. Take out ${kg(over)} kg` : `kg of ${limit} allowed`}</Text></Col>
        <Row gap={8} w="fill"><Text grow>Allowance, kg</Text><Stepper value={limit} min={3} max={40} onChange={setLimit} /></Row>
        {pick ? (
          <Col gap={12} bg="surface" border="line" borderW={2} pad={16} enter="fade">
            <Row w="fill"><Text weight={700} size={16} grow>{pick.name}</Text><Button size="sm" kind="quiet" icon="trash" label={`Remove ${pick.name}`} onPress={() => { things.remove(pick.id); setOn(null) }} /></Row>
            <Row w="fill"><Text grow>How many</Text><Stepper value={pick.n} min={1} max={30} onChange={n => set({ n })} /></Row>
            <Row w="fill"><Text grow>Grams each</Text><Input w={110} type="number" label="Grams each" value={String(pick.g)} onChange={v => Number(v) > 0 && set({ g: Number(v) })} /></Row>
            <Row wrap gap={6}>{KINDS.map(k => <Row key={k} h={32} pad={[9, 0]} bg={INK[k]} border="line" borderW={pick.kind === k ? 3 : 1} onPress={() => set({ kind: k })} label={k}><Text size={12} weight={pick.kind === k ? 700 : 400}>{k}</Text></Row>)}</Row>
            <Button kind="primary" wide icon="shirt" onPress={() => { set({ worn: !pick.worn }); setOn(null) }}>{pick.worn ? 'Pack it again' : 'Wear or carry it'}</Button>
          </Col>
        ) : (
          <Col gap={8}><Input placeholder="Another thing" value={name} onChange={setName} />
            <Row w="fill" gap={8}><Input grow type="number" placeholder="Grams" value={grams} onChange={setGrams} onEnter={add} />
            <Button kind="primary" h={small ? 44 : 38} onPress={add}>Pack</Button></Row>
              <Text size="sm" color="muted">Press anything in the bag to change it.</Text></Col>
        )}
        {worn.length > 0 && <Col gap={4}><Text weight={700}>On you, {kg(worn.reduce((a, t) => a + t.g * t.n, 0))} kg</Text>{worn.map(t => <Text key={t.id} underline onPress={() => setOn(t.id)}>{t.name}</Text>)}</Col>}
      </Col>
    </Row>
  )
}
