export const page = { title: 'Capsule bag', icon: 'shirt', about: 'Few clothes, an outfit for every day', style: {
  dark: false, colors: { bg: '#f2f1ee', surface: '#ffffff', raised: '#e6e4df', line: '#d3d0c9', text: '#1e1d1b', muted: '#6e6a63', accent: '#1e1d1b', onAccent: '#ffffff', good: '#2b7050', bad: '#ad3324' },
  fonts: { body: 'sans', title: 'didone' }, radius: { control: 4, card: 6 } } }
const TINTS = ['#fbfaf5', '#1f2a44', '#8fa7bd', '#c4623d', '#5e6b48', '#d9b36c', '#2a2a2a', '#b7a48c', '#a13f4f', '#d8c7d6']
export const samples = { './clothes': [['White shirt', 'top', 0, 1], ['Navy jumper', 'warm', 1, 3], ['Rust tee', 'top', 3, 0], ['Blue linen shirt', 'top', 2, 1], ['Olive trousers', 'leg', 4, 1], ['Sand shorts', 'short', 7, 0], ['Dark jeans', 'leg', 1, 2]].map(([name, kind, tint, warm]) => ({ name, kind, tint, warm })), './days': ['17 °C, walking', '24 °C, beach', '26 °C, old town', '19 °C, rain', '14 °C, ferry', '22 °C, dinner out'].map((plan, n) => ({ plan, n })) }
const SHAPE = { top: 'M32 10L12 20L4 42L18 47L22 40V92H78V40L82 47L96 42L88 20L68 10Q50 24 32 10Z', warm: 'M34 8L16 16L4 84L19 87L25 48V92H75V48L81 87L96 84L84 16L66 8Q50 18 34 8Z', leg: 'M28 4H72L80 96H57L50 34L43 96H20Z', short: 'M26 14H74L82 66H54L50 42L46 66H18Z' }
const KIND = [{ value: 'top', label: 'Top' }, { value: 'warm', label: 'Jumper' }, { value: 'leg', label: 'Trousers' }, { value: 'short', label: 'Shorts' }], below = c => c.kind === 'leg' || c.kind === 'short'

function Piece({ c, size, ...rest }) {
  return <Draw w={size} h={size} view={[100, 100]} label={c.name} {...rest}><Path d={SHAPE[c.kind]} fill={TINTS[c.tint]} stroke="#00000030" strokeW={1.2} />{c.kind === 'leg' || c.kind === 'short' ? <Line x1={28} x2={72} y1={c.kind === 'leg' ? 11 : 21} y2={c.kind === 'leg' ? 11 : 21} stroke="#00000030" strokeW={1.2} /> : <Path d={c.kind === 'top' ? 'M32 10Q50 34 68 10M22 40L25 30M78 40L75 30' : 'M34 8Q50 28 66 8M25 86H75'} stroke="#00000030" strokeW={1.2} />}</Draw>
}

export default function Capsule() {
  const clothes = useRecords('./clothes'), days = useRecords('./days', { sort: 'n' }), small = screen.narrow
  const [draft, setDraft] = useState(null)
  const [plan, setPlan] = useState('')
  const [wash, setWash] = useSaved('wash', 4)
  const tops = clothes.filter(c => !below(c)), legs = clothes.filter(below), heat = d => { const m = d.plan.match(/-?\d+/); return m ? Number(m[0]) : 20 }
  // Each day takes the pair that suits its weather, was worn least since the last wash and is unlike the day before.
  const worn = {}, pairs = {}, looks = []
  days.forEach((d, i) => {
    if (i && i % wash === 0) for (const k in worn) worn[k] = 0
    const t = heat(d), want = t < 12 ? 5 : t < 16 ? 4 : t < 20 ? 2.4 : t < 24 ? 1.4 : .3, was = looks.at(-1)
    const all = tops.flatMap(a => legs.map(b => ({ a, b, cost: Math.abs(a.warm + b.warm - want) + (worn[a.id] ?? 0) * 2.2 + (worn[b.id] ?? 0) * .7 + (pairs[a.id + b.id] ?? 0) * 2 + (a.tint === b.tint ? 1.5 : 0) + (was && was.a === a ? 2 : 0) + (was && was.b === b ? .8 : 0) }))).sort((p, q) => p.cost - q.cost)
    const l = all.find(p => p.a.id === d.top && p.b.id === d.leg) ?? all[0]; if (l) { worn[l.a.id] = (worn[l.a.id] ?? 0) + 1; worn[l.b.id] = (worn[l.b.id] ?? 0) + 1; pairs[l.a.id + l.b.id] = 1 } looks.push(l) })
  const uses = c => looks.filter(l => l && (l.a === c || l.b === c)).length, idle = clothes.filter(c => days.length && !uses(c))
  const swap = (d, l) => { if (!l) return; const all = tops.flatMap(a => legs.map(b => [a.id, b.id])), i = all.findIndex(p => p[0] === l.a.id && p[1] === l.b.id), n = all[(i + legs.length + 1) % all.length]; days.put(d.id, { top: n[0], leg: n[1] }) }
  const save = () => { if (!draft.name.trim()) return; const { id, ...f } = draft; clothes.put(id ?? `c${now()}`, f); setDraft(null) }
  return (
    <Col w="fill" pad={small ? [16, 24] : [56, 44]} gap={small ? 28 : 40}>
      <Row w="fill" align="end" gap={20} wrap={small}><Text font="title" size={small ? 38 : 60} weight={500} leading={1.05} grow minW={small ? 340 : 0}>{clothes.length} piece{clothes.length === 1 ? '' : 's'}, {tops.length * legs.length} outfits, {days.length} day{days.length === 1 ? '' : 's'}</Text>
        <Row gap={10}><Text color="muted">Wash every</Text><Stepper value={wash} min={2} max={14} onChange={setWash} /><Text color="muted">days</Text></Row></Row>
      <Grid minCol={small ? 104 : 118} gap={small ? 10 : 14}>
        {clothes.map(c => <Col key={c.id} gap={6} align="center" bg="surface" radius={6} pad={[8, 14]} onPress={() => setDraft(c)} label={`Change ${c.name}`} hover={{ bg: 'raised' }} opacity={idle.includes(c) ? 0.55 : 1} enter="fade"><Piece c={c} size={small ? 66 : 88} />
          <Text size="sm" weight={500} lines={1}>{c.name}</Text>
            <Text size={12} color="muted">{uses(c) ? `worn ${uses(c)}×` : 'stays home?'}</Text></Col>)}
        <Col gap={6} align="center" justify="center" minH={small ? 128 : 154} radius={6} border="line" borderW={1.5} onPress={() => setDraft({ name: '', kind: 'top', tint: 0, warm: 1 })} label="Add a piece" hover={{ bg: 'raised' }}><Icon name="plus" color="muted" />
          <Text color="muted" size="sm">Add a piece</Text></Col>
      </Grid>
      <Grid cols={small ? 2 : Math.min(6, Math.max(3, days.length))} gap={[small ? 12 : 18, 28]}>
        {days.map((d, i) => { const l = looks[i]; return (
          <Col key={d.id} gap={10} enter="fade">
            <Stack w="fill" h={small ? 190 : 214} bg={i % wash === 0 && i ? 'raised' : 'surface'} radius={6} align="center" onPress={() => swap(d, l)} label={`Another outfit for day ${i + 1}`}>
              {l ? <Col w="hug" align="center" gap={0} pad={[0, 12]}><Piece c={l.a} size={small ? 88 : 100} />
                <Piece c={l.b} size={small ? 82 : 94} /></Col> : <Text color="muted" size="sm" align="center" w={120}>Needs a top and a bottom</Text>}
              {i % wash === 0 && i > 0 && <Text x={10} y={8} size={12} weight={600} color="good">Wash first</Text>}
            </Stack>
            <Row w="fill" gap={6} align="start"><Text font="title" size={24} leading={1}>{i + 1}</Text>
              <Text grow size="sm" color="muted" leading={1.35}>{d.plan}</Text>
              <Icon name="close" size={14} color="muted" label={`Remove day ${i + 1}`} onPress={() => days.remove(d.id)} /></Row>
          </Col>) })}
        <Col gap={8} justify="center"><Text size="sm" color="muted">Another day: its weather and what for</Text>
          <Input placeholder="18 °C, museum" value={plan} onChange={setPlan} onEnter={() => { if (plan.trim()) days.add({ plan: plan.trim(), n: (days.at(-1)?.n ?? 0) + 1 }); setPlan('') }} /></Col>
      </Grid>
      {draft && <Dialog title={draft.id ? draft.name || 'A piece' : 'A new piece'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { clothes.remove(draft.id); setDraft(null) }}>Leave it home</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Row w="fill" gap={16}><Piece c={draft} size={90} /><Col grow gap={10}><Input focus placeholder="White shirt" value={draft.name} onChange={v => setDraft({ ...draft, name: v })} onEnter={save} />
          <Row w="fill"><Text grow>Warmth</Text><Stepper value={draft.warm} max={4} onChange={v => setDraft({ ...draft, warm: v })} /></Row></Col></Row>
        <Choice wide options={KIND} value={draft.kind} onChange={v => setDraft({ ...draft, kind: v })} />
        <Row wrap gap={8}>{TINTS.map((t, i) => <Col key={t} w={32} h={32} radius={16} bg={t} border={draft.tint === i ? 'text' : 'line'} borderW={draft.tint === i ? 3 : 1} onPress={() => setDraft({ ...draft, tint: i })} label={`Colour ${i + 1}`} />)}</Row></Dialog>}
    </Col>
  )
}
