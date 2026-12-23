export const page = { title: 'Food grid', icon: 'grid', about: 'What you ate against how it felt', style: {
  dark: false, colors: { bg: '#f1f4e8', surface: '#fbfcf5', raised: '#e0e6d0', line: '#cbd4b6', text: '#23301b', muted: '#66735a', accent: '#3d7a34', onAccent: '#fbfcf5', bad: '#d5482f' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 6, card: 6 } } }

const HOW = ['Calm', 'Slight', 'Unsettled', 'Bad'], TINT = ['#e0e6d0', '#f0c9a4', '#e58d62', '#d5482f']
const ATE = { Milk: [20, 17, 13, 12, 8, 4, 1], Wheat: [19, 18, 16, 14, 11, 9, 7, 5, 2, 0], Eggs: [18, 15, 10, 6, 3], Onion: [17, 12, 9, 4, 2], Tomato: [20, 16, 13, 11, 8, 5, 3, 1], Beans: [15, 9, 6], Nuts: [19, 14, 10, 7, 3, 0] }
const FELT = [0, 2, 1, 0, 3, 0, 0, 0, 2, 1, 0, 0, 3, 2, 0, 1, 0, 3, 0, 0, 1]
export const samples = { './foods': Object.keys(ATE).map((name, order) => ({ id: name.toLowerCase(), name, order })), './eaten': Object.entries(ATE).flatMap(([n, l]) => l.map(ago => ({ id: `${today(-ago)}/${n.toLowerCase()}` }))), './felt': FELT.map((v, ago) => ({ id: today(-ago), v })) }

export default function FoodGrid() {
  const foods = useRecords('./foods').by('order'), eaten = useRecords('./eaten'), felt = useRecords('./felt')
  const [name, setName] = useState('')
  const [sorted, setSorted] = useState(false)
  const [open, setOpen] = useState(null)
  const narrow = screen.narrow, n = narrow ? 8 : 21, days = Array.from({ length: n }, (_, i) => today(i - n + 1)), has = new Set(eaten.map(e => e.id)), v = d => felt.get(d)?.v
  // The mean of all rated days with this food and of those without it, three weeks back.
  const month = Array.from({ length: 21 }, (_, i) => today(-i)).filter(d => v(d) !== undefined)
  const mean = l => (l.length ? l.reduce((a, d) => a + v(d), 0) / l.length : null)
  const rows = foods.map(f => { const w = month.filter(d => has.has(`${d}/${f.id}`)), o = month.filter(d => !has.has(`${d}/${f.id}`)); return { ...f, times: w.length, with: mean(w), without: mean(o), gap: w.length && o.length ? mean(w) - mean(o) : 0 } })
  const list = sorted ? [...rows].sort((a, b) => b.gap - a.gap) : rows, first = [...rows].sort((a, b) => b.gap - a.gap)[0]
  const flip = (d, f) => { const id = `${d}/${f}`; if (has.has(id)) eaten.remove(id); else eaten.put(id, {}) }
  const add = () => { const t = name.trim(); if (t && !foods.some(f => f.name.toLowerCase() === t.toLowerCase())) foods.add({ name: t, order: (foods.at(-1)?.order ?? 0) + 1 }); setName('') }
  const cell = narrow ? 32 : 30, side = narrow ? 74 : 104, end = narrow ? 0 : 210, high = narrow ? 42 : 54
  const scale = (r, w) => <Draw w={w} h={30} label={`${r.name}: with ${r.with?.toFixed(1) ?? 'no days yet'}, without ${r.without?.toFixed(1) ?? 'no days yet'}`}>
    <Line x1={6} x2={w - 6} y1={15} y2={15} stroke="line" strokeW={2} />
    {r.with !== null && r.without !== null && <Line x1={6 + r.without / 3 * (w - 12)} x2={6 + r.with / 3 * (w - 12)} y1={15} y2={15} stroke={r.gap > 0 ? 'bad' : 'accent'} strokeW={5} cap="butt" motion="smooth" />}
    {r.without !== null && <Circle cx={6 + r.without / 3 * (w - 12)} cy={15} r={5} fill="bg" stroke="text" strokeW={2} motion="smooth" />}
    {r.with !== null && <Circle cx={6 + r.with / 3 * (w - 12)} cy={15} r={6} fill="text" motion="smooth" />}</Draw>
  const line = side + n * (cell + 3) + (end ? end + 24 : 0)
  return (
    <Col w="fill" minH={screen.height} align="center" pad={narrow ? [12, 20] : [40, 40]}>
      <Col w={narrow ? 'fill' : line} gap={narrow ? 18 : 28}>
        <Row w="fill" align="end" gap={10}>
          <Col grow gap={4}><Text size={narrow ? 26 : 38} weight={600} leading={1.1}>{first?.gap > 0.3 ? `${first.name} sits furthest apart` : 'No food stands out so far'}</Text>
            <Text color="muted">{first?.gap > 0.3 ? `Days with it averaged ${first.with.toFixed(1)} of 3, days without it ${first.without.toFixed(1)}. A pattern, not a proof.` : 'Mark foods and how each day felt. The difference shows up over time.'}</Text></Col>
          {!narrow && <Button kind={sorted ? 'primary' : 'outline'} onPress={() => setSorted(!sorted)}>Widest first</Button>}
        </Row>
        <Col w="fill" gap={3}>
          <Row gap={3} h={22}><Col w={side} />{days.map(d => <Text key={d} w={cell} align="center" size={12} weight={d === today() ? 700 : 400} color={d === today() ? 'text' : 'muted'}>{+d.slice(8)}</Text>)}{end > 0 && <Row w={end} pad={[0, 0, 0, 24]} h={22} justify="between"><Text size={12} color="muted">calm</Text><Text size={12} color="muted">bad</Text></Row>}</Row>
          <Row gap={3} h={high + 8} align="start"><Text w={side} weight={600} size={narrow ? 13 : 15}>The day felt</Text>
            {days.map(d => <Stack key={d} w={cell} h={high} radius={6} bg={v(d) === undefined ? undefined : TINT[v(d)]} border={v(d) === undefined ? 'line' : TINT[v(d)]} align="center" justify="end" onPress={() => felt.put(d, { v: ((v(d) ?? -1) + 1) % 4 })} label={`${d}: ${HOW[v(d)] ?? 'not rated'}`} motion="smooth"><Text size={13} weight={600} color={v(d) > 2 ? '#ffffff' : 'text'}>{v(d) ?? ''}</Text></Stack>)}</Row>
          {list.map(f => (
            <Row key={f.id} gap={3} motion="smooth">
              <Text w={side} size={narrow ? 14 : 16} weight={500} lines={1} onPress={() => setOpen(f.id)} label={`About ${f.name}`}>{f.name}</Text>
              {days.map(d => { const on = has.has(`${d}/${f.id}`); return <Stack key={d} w={cell} h={high} onPress={() => flip(d, f.id)} label={`${f.name} on ${d}`} align="center" justify="center" radius={6} bg="surface"><Col w={on ? cell - 8 : 6} h={on ? cell - 8 : 6} radius={cell} bg={on ? (v(d) > 1 ? 'bad' : 'accent') : 'line'} motion="spring" /></Stack> })}
              {end > 0 && <Row w={end} h={high} justify="end">{scale(f, end - 20)}</Row>}
            </Row>))}
          {!foods.length && <Empty icon="apple" title="No foods yet">Add the first one below, then press the days you ate it.</Empty>}
        </Col>
        <Row w="fill" gap={narrow ? 10 : 22} wrap>
          <Row gap={6}><Input w={narrow ? 180 : 200} placeholder="Another food" value={name} onChange={setName} onEnter={add} /><Button kind="outline" icon="plus" label="Add food" h={narrow ? 44 : 36} onPress={add} /></Row>
          {HOW.map((h, i) => <Row key={h} gap={6}><Col w={12} h={12} radius={3} bg={TINT[i]} /><Text size="sm" color="muted">{i} {h}</Text></Row>)}
          {!narrow && <Row gap={14}><Row gap={6}><Col w={11} h={11} radius={6} bg="text" /><Text size="sm" color="muted">with</Text></Row><Row gap={6}><Col w={11} h={11} radius={6} border="text" borderW={2} /><Text size="sm" color="muted">without</Text></Row></Row>}
        </Row>
        {narrow && <Col w="fill" gap={2}><Text weight={600}>Without, and with</Text>{list.map(r => <Row key={r.id} w="fill" gap={10}><Text w={64} size="sm">{r.name}</Text>{scale(r, screen.width - 110)}</Row>)}</Col>}
      </Col>
      {open && foods.get(open) && <Dialog title={foods.get(open).name} onClose={() => setOpen(null)} actions={<><Button kind="danger" onPress={() => { foods.remove(open); setOpen(null) }}>Remove from the grid</Button><Button kind="primary" onPress={() => setOpen(null)}>Done</Button></>}>
        <Text>Eaten on {rows.find(r => r.id === open).times} of {month.length} rated days in three weeks.</Text>{scale(rows.find(r => r.id === open), narrow ? screen.width - 44 : 370)}
      </Dialog>}
    </Col>
  )
}
