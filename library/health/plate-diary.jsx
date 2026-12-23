export const page = { title: 'Plates', icon: 'utensils', about: 'What was on the plate today', style: {
  dark: true, colors: { bg: '#b9492f', surface: '#a63e26', raised: '#96351f', line: '#d27a61', text: '#fff4e6', muted: '#ffd9c4', accent: '#fff4e6', onAccent: '#7c2714' },
  fonts: { body: 'slab', title: 'slab' }, sizes: { sm: 14, md: 15 }, radius: { control: 6, card: 10 } } }

const FOODS = [['Greens', '#5f8f45'], ['Fruit', '#e07a5f'], ['Grains', '#dcb56a'], ['Protein', '#8b5a3c'], ['Dairy', '#efe6cf'], ['Sweet', '#c04a78']]
const INK = Object.fromEntries(FOODS), MEALS = ['Breakfast', 'Lunch', 'Snack', 'Dinner'], SIZES = ['Small', 'Medium', 'Large'], FEEL = ['Light', 'Good', 'Full', 'Heavy']
const NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const samples = { './plates': [
  { day: today(), meal: 'Breakfast', what: 'Oats, pear and walnuts', parts: ['Grains', 'Grains', 'Fruit', 'Dairy'], size: 'Small', feel: 'Good' }, { day: today(), meal: 'Lunch', what: 'Lentil soup, rye bread', parts: ['Protein', 'Protein', 'Greens', 'Grains'], size: 'Medium', feel: 'Good' },
  { day: today(-1), meal: 'Breakfast', what: 'Toast with eggs', parts: ['Grains', 'Protein'], size: 'Small', feel: 'Good' }, { day: today(-1), meal: 'Lunch', what: 'Bean salad', parts: ['Greens', 'Greens', 'Protein'], size: 'Medium', feel: 'Light' },
  { day: today(-1), meal: 'Snack', what: 'Plum cake', parts: ['Sweet', 'Fruit'], size: 'Small', feel: 'Full' }, { day: today(-1), meal: 'Dinner', what: 'Salmon, potatoes, spinach', parts: ['Protein', 'Grains', 'Greens', 'Greens'], size: 'Large', feel: 'Full' },
  { day: today(-2), meal: 'Lunch', what: 'Rice, tofu, pak choi', parts: ['Grains', 'Protein', 'Greens'], size: 'Large', feel: 'Heavy' }, { day: today(-2), meal: 'Dinner', what: 'Tomato soup, cheese', parts: ['Greens', 'Dairy', 'Grains'], size: 'Medium', feel: 'Good' }] }

function Plate({ plate, size, onPress }) {
  const c = size / 2, r = c * { Small: 0.4, Medium: 0.52, Large: 0.64 }[plate.size], n = plate.parts.length
  const wedge = i => { const a = (i / n * 360 - 90) * Math.PI / 180, b = ((i + 1) / n * 360 - 90) * Math.PI / 180, m = (a + b) / 2, g = n > 1 ? r * 0.05 : 0, x = c + g * Math.cos(m), y = c + g * Math.sin(m)
    return `M${x} ${y}L${x + r * Math.cos(a)} ${y + r * Math.sin(a)}A${r} ${r} 0 ${n < 2 ? 1 : 0} 1 ${x + r * Math.cos(b)} ${y + r * Math.sin(b)}Z` }
  return (
    <Draw w={size} h={size} onPress={onPress} label={`${plate.meal}: ${plate.what || 'empty plate'}`} cursor="pointer">
      <Circle cx={c} cy={c + size * 0.02} r={c * 0.95} fill="#5d1d0d66" />
      <Circle cx={c} cy={c} r={c * 0.94} fill={{ from: '#fffdf8', to: '#efe5d6', angle: 150 }} />
      <Circle cx={c} cy={c} r={c * 0.7} fill="#fffdf9" stroke="#dfd2c0" strokeW={1.5} />
      <Circle cx={c} cy={c} r={c * 0.86} stroke="#2f5a8f" strokeW={1.6} />
      {n === 1 ? <Circle cx={c} cy={c} r={r} fill={INK[plate.parts[0]]} /> : plate.parts.map((p, i) => <Path key={i} d={wedge(i)} fill={INK[p]} stroke="#7c271433" strokeW={0.8} />)}
    </Draw>
  )
}

export default function Plates() {
  const plates = useRecords('./plates')
  const [back, setBack] = useState(0)
  const [form, setForm] = useState(null)
  const day = today(-back), list = MEALS.flatMap(m => plates.where({ day, meal: m })), wide = !screen.narrow
  const open = MEALS.find(m => !list.some(p => p.meal === m)) ?? 'Snack'
  const week = plates.filter(p => p.day > today(-back - 7) && p.day <= day).flatMap(p => p.parts), count = f => week.filter(x => x === f).length
  const save = () => { const { id, ...f } = form; if (!f.parts.length && !f.what.trim()) return; if (id) plates.put(id, f); else plates.add({ ...f, day }); setForm(null) }
  const size = p => (wide ? 310 : 168) + ({ Small: -30, Medium: 0, Large: 34 }[p.size]) * (wide ? 1 : 0.4)
  return (
    <Stack w="fill" minH={screen.height}>
      <Draw x={0} y={0} w={screen.width} h={Math.max(screen.height, 900)}>
        {Array.from({ length: Math.ceil(screen.width / 64) }, (_, i) => <Rect key={i} x={i * 64} y={0} w={32} h={1400} fill="#8f2f19" opacity={0.13} />)}
        {Array.from({ length: 22 }, (_, i) => <Rect key={'h' + i} x={0} y={i * 64} w={screen.width} h={32} fill="#8f2f19" opacity={0.13} />)}
      </Draw>
      <Col w="fill" minH={screen.height} pad={wide ? [48, 36] : [16, 20]} gap={wide ? 34 : 22} justify="between">
        <Row w="fill" gap={8}>
          <Text grow size={wide ? 44 : 32} weight={700} leading={1.05}>{back === 0 ? 'Today' : back === 1 ? 'Yesterday' : NAMES[new Date(day + 'T12:00:00Z').getUTCDay()]}</Text>
          <Button kind="outline" icon="chevron-left" label="Day before" onPress={() => setBack(back + 1)} /><Button kind="outline" icon="chevron-right" label="Day after" off={!back} onPress={() => setBack(back - 1)} />
        </Row>
        <Row w="fill" gap={wide ? 26 : 14} wrap justify="center" align="center">
          {list.map(p => (
            <Col key={p.id} w={wide ? 340 : 172} align="center" gap={10}>
              <Plate plate={p} size={size(p)} onPress={() => setForm({ ...p })} />
              <Col align="center" maxW="100%"><Text weight={700} size={wide ? 20 : 16}>{p.meal}</Text><Text size="sm" color="muted" align="center">{p.what}</Text></Col>
            </Col>))}
          <Col w={wide ? 200 : 172} h={wide ? 200 : 168} radius={100} border="muted" borderW={2} align="center" justify="center" gap={4} onPress={() => setForm({ meal: open, what: '', parts: [], size: 'Medium', feel: 'Good' })} label="Add a plate" bg="bg/60" hover={{ bg: 'surface' }}>
            <Icon name="plus" size={24} /><Text weight={600}>{open}</Text>
          </Col>
        </Row>
        <Col w="fill" gap={8} bg="bg" pad={[14, 12]} radius={8}>
          <Row w="fill" h={14} radius={4} clip gap={2}>{FOODS.map(([f, c]) => count(f) > 0 && <Col key={f} grow={count(f)} h="fill" bg={c} />)}</Row>
          <Row w="fill" gap={wide ? 24 : 12} wrap><Text size="sm" weight={700}>Seven days</Text>{FOODS.map(([f, c]) => <Row key={f} gap={6}><Col w={10} h={10} radius={5} bg={c} /><Text size="sm">{f} {count(f)}</Text></Row>)}</Row>
        </Col>
      </Col>
      {form && (
        <Dialog title={form.meal} w={480} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="outline" onPress={() => { plates.remove(form.id); setForm(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Put on the table</Button></>}>
          <Row w="fill" gap={18}>
            <Plate plate={form} size={130} onPress={() => setForm({ ...form, parts: form.parts.slice(0, -1) })} />
            <Grid grow cols={2} gap={6}>{FOODS.map(([f, c]) => <Row key={f} gap={8} h={40} pad={[8, 0]} radius={6} border="line" onPress={() => form.parts.length < 8 && setForm({ ...form, parts: [...form.parts, f].sort() })} label={`Add ${f}`}><Col w={14} h={14} radius={7} bg={c} /><Text size="sm">{f}</Text></Row>)}</Grid>
          </Row>
          <Text size="sm" color="muted">Each press adds a part. Press the plate to take one off.</Text>
          <Input label="What was it" placeholder="Lentil soup, rye bread" value={form.what} onChange={what => setForm({ ...form, what })} />
          <Choice wide value={form.meal} options={MEALS} onChange={meal => setForm({ ...form, meal })} />
          <Choice wide value={form.size} options={SIZES} onChange={s => setForm({ ...form, size: s })} />
          <Choice wide value={form.feel} options={FEEL} onChange={feel => setForm({ ...form, feel })} />
        </Dialog>
      )}
    </Stack>
  )
}
