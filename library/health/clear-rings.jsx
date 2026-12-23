export const page = { title: 'Rings', icon: 'tree', about: 'Every week without it grows a ring', style: {
  dark: false, colors: { bg: '#f3e9d6', surface: '#fbf5e8', raised: '#e6d6b8', line: '#cfb88f', text: '#3d2a16', muted: '#7d6546', accent: '#8a5a24', onAccent: '#fbf5e8', bad: '#a8321f' },
  fonts: { body: 'slab', title: 'didone' }, sizes: { sm: 14, md: 15, lg: 18 }, radius: { control: 99, card: 12 } } }

export const samples = { './trees': [{ name: 'Cigarettes', from: today(-173), cost: 7.5, order: 1 }, { name: 'Alcohol', from: today(-51), cost: 4, order: 2 }], './slips': [{ tree: 's1', day: today(-131) }, { tree: 's1', day: today(-74) }, { tree: 's2', day: today(-30) }] }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), short = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`
const days = (a, b) => Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 864e5)

export default function Rings() {
  const trees = useRecords('./trees').by('order'), slips = useRecords('./slips')
  const [id, setId] = useSaved('open', 's1')
  const [week, setWeek] = useState(null)
  const [form, setForm] = useState(null)
  const [sure, setSure] = useState(false)
  const tree = trees.get(id) ?? trees[0], narrow = screen.narrow, S = narrow ? screen.width - 20 : Math.min(720, screen.height - 50), c = S / 2, Flow = narrow ? Col : Row
  const save = () => { if (!form.name.trim()) return; const { id: old, ...f } = form; if (old) trees.put(old, f); else setId(trees.add({ ...f, order: (trees.at(-1)?.order ?? 0) + 1 })); setForm(null) }
  const fresh = () => setForm({ name: '', from: today(), cost: 0 })
  const editor = form && <Dialog title={form.id ? form.name : 'What do you leave out?'} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="danger" onPress={() => { slips.where({ tree: form.id }).forEach(s => slips.remove(s.id)); trees.remove(form.id); setForm(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
    <Field label="Name" placeholder="Cigarettes" value={form.name} onChange={name => setForm({ ...form, name })} />
    <Row w="fill"><Text grow>Days since you began</Text><Stepper value={Math.max(0, days(form.from, today()))} max={3650} onChange={n => setForm({ ...form, from: today(-n) })} /></Row>
    <Row w="fill"><Text grow>It cost a day</Text><Stepper value={form.cost} step={0.5} max={60} onChange={cost => setForm({ ...form, cost })} /></Row>
  </Dialog>
  if (!tree) return <Col w="fill" minH={screen.height} justify="center"><Empty icon="tree" title="Nothing planted" action={<Button kind="primary" onPress={fresh}>Plant the first</Button>}>Name what you leave out. A ring grows for each week.</Empty>{editor}</Col>
  const all = Math.max(0, days(tree.from, today())), own = slips.where({ tree: tree.id }).by('day'), since = days(own.at(-1)?.day ?? tree.from, today()), n = Math.ceil((all + 1) / 7), R = c - 24
  // Rings grow outwards; the band gets thinner the more there are, and each has its own small wobble.
  const core = 14, r = k => core + (R - core) * Math.pow(k / n, 0.88), wob = (a, k) => 1 + 0.018 * Math.sin(a * 3 + 1) + 0.012 * Math.sin(a * 5 + k * 0.35) + 0.006 * Math.sin(a * 11 + k)
  const ring = (k, to = 1) => Array.from({ length: 73 }, (_, i) => { const a = i / 72 * Math.PI * 2 * to - Math.PI / 2; return [c + Math.cos(a) * r(k) * wob(a, k), c + Math.sin(a) * r(k) * wob(a, k)] })
  const press = e => { const d = Math.hypot(e.x - c, e.y - c); let k = 1; while (k < n && r(k) < d) k++; setWeek(d > R + 14 ? null : k === week ? null : k) }
  const from = k => today(-(all - (k - 1) * 7)), hurt = own.map(s => { const d = days(tree.from, s.day), k = d / 7, a = (d % 7) / 7 * Math.PI * 2 - Math.PI / 2; return [s.id, a, r(Math.max(0.6, k))] })
  const saved = Math.round((all - own.length) * tree.cost)
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={narrow ? 18 : 80} pad={narrow ? [10, 18] : [40, 20]}>
      <Draw w={S} h={S} onPress={press} label={`${n} rings`} cursor="pointer">
        <Poly closed points={ring(n).map(([x, y]) => [c + (x - c) * 1.055, c + (y - c) * 1.055])} fill="#5a3b1c" />
        <Poly closed points={ring(n)} fill={{ from: '#e9c893', to: '#d3a565', angle: 140 }} />
        {Array.from({ length: n - 1 }, (_, i) => i + 1).map(k => <Poly key={k} closed points={ring(k)} stroke="#8a5a24" strokeW={k % 4 ? 1.1 : 2.6} opacity={k % 4 ? 0.65 : 0.9} />)}
        {week && <Poly closed points={ring(week - 0.5)} stroke="#fff6e2" strokeW={Math.max(4, r(week) - r(week - 1) - 2)} opacity={0.75} />}
        <Circle cx={c} cy={c} r={7} fill="#6b431b" />
        {hurt.map(([k, a, q]) => <Path key={k} d={`M${c + Math.cos(a) * (q - 9)} ${c + Math.sin(a) * (q - 9)}Q${c + Math.cos(a + 0.09) * q} ${c + Math.sin(a + 0.09) * q} ${c + Math.cos(a) * (q + 11)} ${c + Math.sin(a) * (q + 11)}Q${c + Math.cos(a - 0.09) * q} ${c + Math.sin(a - 0.09) * q} ${c + Math.cos(a) * (q - 9)} ${c + Math.sin(a) * (q - 9)}Z`} fill="#3d2410" />)}
        <Path d={`M${c} ${c}L${c + R * 0.8} ${c - R * 0.34}M${c} ${c}L${c - R * 0.34} ${c + R * 0.42}`} stroke="#6b431b" strokeW={1.6} opacity={0.6} />
      </Draw>
      <Col w={narrow ? 'fill' : 350} gap={narrow ? 16 : 26}>
        <Row w="fill" gap={6} wrap>{trees.map(t => <Button key={t.id} kind={t.id === tree.id ? 'primary' : 'outline'} onPress={() => { setId(t.id); setWeek(null) }}>{t.name}</Button>)}<Button kind="quiet" icon="plus" label="Plant another" onPress={fresh} /></Row>
        <Col><Text font="title" size={narrow ? 88 : 150} weight={600} leading={1.26}>{since}</Text><Text size="lg">{since === 1 ? 'day' : 'days'} without {tree.name.toLowerCase()}</Text></Col>
        <Col w="fill" gap={0}>
          {[[week ? `Week ${week}` : 'Rings grown', week ? `${short(from(week))} to ${short(today(-(all - week * 7 + 1)))}` : `${n - 1} whole weeks`], ['Days in all', `${all - own.length} of ${all}`], ['Kept', saved ? `${saved} in money` : 'no price set'], 
            ['Marks in the wood', own.length ? own.map(s => short(s.day)).slice(-3).join(', ') : 'none']].map(([a, b]) => (
            <Row key={a} w="fill" minH={42} gap={12} border="line" borders="t">
              <Text color="muted">{a}</Text><Text grow align="right" weight={600}>{b}</Text>
            </Row>))}
        </Col>
        {sure ? <Col gap={8}>
          <Text>A mark stays in the wood. The rings stay too.</Text>
          <Row gap={8}><Button kind="primary" onPress={() => { if (own.at(-1)?.day !== today()) slips.add({ tree: tree.id, day: today() }); setSure(false) }}>Mark today</Button><Button onPress={() => setSure(false)}>Leave it</Button></Row>
        </Col>
          : <Row gap={8}><Button onPress={() => setSure(true)}>I had some today</Button>{own.length > 0 && <Button kind="quiet" icon="undo" label="Take back the last mark" onPress={() => slips.remove(own.at(-1).id)} />}<Button kind="quiet" icon="edit" label="Change" onPress={() => setForm({ ...tree })} /></Row>}
      </Col>
      {editor}
    </Flow>
  )
}
