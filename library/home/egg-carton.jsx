export const page = { title: 'Egg carton', icon: 'egg', about: 'Eggs from the hens, laid into the box', style: {
  dark: false, colors: { bg: '#a9b8bd', surface: '#c3cfd3', raised: '#d6dfe2', line: '#8799a0', text: '#1f2b30', muted: '#47575e', accent: '#1f2b30', onAccent: '#eef3f4', bad: '#8f2f1c' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 14, card: 18 }, sizes: { sm: 14, md: 16 } } }
const HENS = [{ name: 'Gerda', breed: 'Marans', c: '#8d4a2b' }, { name: 'Pearl', breed: 'Leghorn', c: '#f6f1e6' }, { name: 'Olive', breed: 'Araucana', c: '#a8c3b4' }, { name: 'Henni', breed: 'Sussex', c: '#dba97c' }, { name: 'Frau Holle', breed: 'Orpington', c: '#c98d63' }]
const laid = '01234|0134|123|01234|034|0124|13|0234|01234|124|0134|0123|024|134'.split('|').flatMap((l, d) => [...l].map(h => ({ hen: HENS[h].name, on: today(d - 13) })))
export const samples = { './hens': HENS, './eggs': [...laid.map((e, i) => ({ ...e, gone: i < laid.length - 9 })), { hen: 'Gerda', on: today(), gone: false }] }

function Egg({ c, r, x, y, spots }) {
  return <><Path d={`M${x} ${y - r * 1.12}C${x + r * 0.72} ${y - r * 1.12} ${x + r} ${y - r * 0.1} ${x + r} ${y + r * 0.22}A${r} ${r * 0.86} 0 0 1 ${x - r} ${y + r * 0.22}C${x - r} ${y - r * 0.1} ${x - r * 0.72} ${y - r * 1.12} ${x} ${y - r * 1.12}Z`} fill={c} />
    {spots && [[0.2, 0.3], [-0.4, 0.1], [0.5, -0.1], [-0.1, 0.65], [0.05, -0.4]].map(([a, b], i) => <Circle key={i} cx={x + a * r} cy={y + b * r} r={r * 0.055} fill="#5a2c18" />)}
    <Path d={`M${x - r * 0.45} ${y - r * 0.1}Q${x - r * 0.42} ${y - r * 0.62} ${x - r * 0.12} ${y - r * 0.82}`} stroke="#ffffff99" strokeW={r * 0.13} /></>
}

export default function EggCarton() {
  const hens = useRecords('./hens'), eggs = useRecords('./eggs')
  const [form, setForm] = useState(null)
  const day = today(), box = eggs.filter(e => !e.gone).sort((a, b) => a.on < b.on ? -1 : 1), ink = n => hens.find(h => h.name === n)?.c ?? '#dba97c', cols = screen.narrow ? 3 : 6, rows = 12 / cols
  const full = Math.floor(box.length / 12), last = box.slice(full * 12), shown = last.length || !box.length ? last : box.slice(-12), boxes = last.length || !box.length ? full : full - 1
  const week = eggs.filter(e => e.on > today(-7)).length, take = n => box.slice(0, n).forEach(e => eggs.put(e.id, { gone: true })), days = Array.from({ length: 14 }, (_, i) => today(i - 13)), old = box[0] ? Math.round((Date.parse(day) - Date.parse(box[0].on)) / 864e5) : 0
  const lay = h => { const had = eggs.find(e => e.hen === h.name && e.on === day); if (had) eggs.remove(had.id); else eggs.add({ hen: h.name, on: day, gone: false }) }
  const w = screen.narrow ? screen.width - 28 : 760, cell = (w - 36) / cols, h = cell * rows + 36
  const save = () => { const name = form.name.trim(); if (name && !hens.some(x => x.name === name)) hens.add({ ...form, name }); setForm(null) }
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" gap={screen.narrow ? 22 : 34} pad={screen.narrow ? [14, 22] : [48, 32]}>
      <Row w={w} align="end" gap={14}>
        <Text grow size={screen.narrow ? 26 : 40} weight={800} leading={1.05}>{box.length} {box.length === 1 ? 'egg' : 'eggs'} in the house</Text>
        <Text color="muted" align="end">{boxes > 0 ? `${boxes} full ${boxes === 1 ? 'box' : 'boxes'} beside this one` : old > 0 ? `the oldest is ${old} ${old === 1 ? 'day' : 'days'} old` : 'all fresh'}</Text>
      </Row>
      <Draw w={w} h={h} label={`Egg box with ${shown.length} of 12`}>
        <Rect x={0} y={6} w={w} h={h - 6} r={26} fill="#7d8f96" /><Rect x={0} y={0} w={w} h={h - 6} r={26} fill="#93a5ab" />
          <Rect x={7} y={7} w={w - 14} h={h - 20} r={21} stroke="#a7b7bc" strokeW={2} />
        {Array.from({ length: 12 }, (_, i) => {
          const x = 18 + (i % cols + 0.5) * cell, y = 15 + (Math.floor(i / cols) + 0.5) * cell, r = cell * 0.41, e = shown[i]
          return <Fragment key={i}><Circle cx={x} cy={y} r={r} fill={{ from: '#5f7077', to: '#8597a0' }} />
            <Circle cx={x} cy={y} r={r} stroke="#a7b7bc" strokeW={2} />{e && <><Circle cx={x} cy={y + r * 0.16} r={r * 0.86} fill="#3e4d5366" />
              <Egg x={x} y={y - 2} r={r * 0.78} c={ink(e.hen)} spots={ink(e.hen) === '#8d4a2b'} /></>}</Fragment>
        })}
        {Array.from({ length: (cols - 1) * (rows - 1) }, (_, i) => <Circle key={'k' + i} cx={18 + (i % (cols - 1) + 1) * cell} cy={15 + (Math.floor(i / (cols - 1)) + 1) * cell} r={cell * 0.1} fill="#b5c3c8" />)}
      </Draw>
      <Row w={w} gap={8} wrap><Button kind="primary" off={box.length < 1} onPress={() => take(1)}>Use one</Button>
        <Button off={box.length < 6} onPress={() => take(6)}>Give six away</Button><Button off={box.length < 12} onPress={() => take(12)}>Give a dozen</Button></Row>
      <Col w={w} gap={0}>
        <Row w="fill" pad={[0, 8]}><Text grow weight={800}>Who has laid today?</Text><Text color="muted">{week} this week</Text></Row>
        {hens.map(hen => {
          const mine = eggs.filter(e => e.hen === hen.name), on = mine.some(e => e.on === day)
          return (
            <Row key={hen.id} w="fill" h={56} gap={14} border="line" borders="t">
              <Row grow gap={14} h="fill" onPress={() => lay(hen)} label={`${hen.name} has ${on ? '' : 'not '}laid`}>
                <Draw w={34} h={40} opacity={on ? 1 : 0.3}><Egg x={17} y={21} r={14} c={hen.c} /></Draw>
                <Col grow gap={0}><Text weight={700} lines={1}>{hen.name}</Text>
                  <Text size="sm" color="muted" lines={1}>{on ? 'Laid today' : 'Nothing yet'}</Text></Col>
              </Row>
              <Row gap={screen.narrow ? 3 : 5}>{days.slice(screen.narrow ? 7 : 0).map(d => <Col key={d} w={screen.narrow ? 11 : 13} h={screen.narrow ? 14 : 17} radius={7} bg={mine.some(e => e.on === d) ? hen.c : 'surface'} />)}</Row>
              <Text w={42} align="end" weight={700}>{Math.round(mine.filter(e => e.on > today(-14)).length / 14 * 100)}%</Text>
                <Button size="sm" kind="quiet" icon="trash" label={`Remove ${hen.name}`} onPress={() => hens.remove(hen.id)} />
            </Row>
          )
        })}
        {form ? <Row w="fill" gap={8} pad={[0, 10]}><Input grow focus placeholder="Name of the hen" value={form.name} onChange={name => setForm({ ...form, name })} onEnter={save} />{HENS.map(x => <Col key={x.c} w={24} h={30} radius={12} bg={x.c} border={form.c === x.c ? 'text' : x.c} borderW={3} label={`Lays ${x.breed} eggs`} onPress={() => setForm({ ...form, c: x.c, breed: x.breed })} />)}</Row>
          : <Button kind="quiet" icon="plus" onPress={() => setForm({ name: '', c: HENS[3].c, breed: 'Sussex' })}>Another hen</Button>}
      </Col>
    </Col>
  )
}
