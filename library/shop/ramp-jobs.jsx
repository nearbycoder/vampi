export const page = { title: 'Ramp Jobs', icon: 'wrench', about: 'Cars rise on the ramp as their work gets done', style: {
  dark: true, colors: { bg: '#23313c', surface: '#2b3c49', raised: '#35495a', line: '#4b6275', text: '#eef3f5', muted: '#a9bbc7', accent: '#ff7a1a', onAccent: '#1b1208', steel: '#8fa5b3', dark: '#17222a' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 15, md: 17, lg: 21 }, weights: { title: 700, label: 600 }, radius: { control: 2, card: 2 }, control: { h: 40, touch: 48, pad: 16 } } }
export const samples = { './jobs': [
  { plate: 'KL 482 N', car: 'Estate, 2017', owner: 'Rosa Delgado', phone: '555 0142', ink: '#c8d0d4', shape: 'estate', ramp: 0, by: '14:00', rate: 78, work: [{ t: 'Drain oil, new filter', h: 0.5, parts: 46, done: true }, { t: 'Front pads and discs', h: 1.5, parts: 168, done: true }, { t: 'Brake fluid', h: 0.5, parts: 14 }, { t: 'Road test', h: 0.3, parts: 0 }] },
  { plate: 'TM 091 B', car: 'Hatchback, 2012', owner: 'Will Archer', phone: '555 0177', ink: '#d9b23c', shape: 'hatch', ramp: 1, by: '16:30', rate: 78, work: [{ t: 'Timing belt', h: 3.5, parts: 142 }, { t: 'Water pump', h: 0.5, parts: 64 }, { t: 'Coolant', h: 0.3, parts: 18 }] },
  { plate: 'RV 730 S', car: 'Van, 2019', owner: 'Hillside Bakery', phone: '555 0110', ink: '#eef3f5', shape: 'van', ramp: 2, by: '12:00', rate: 78, work: [{ t: 'Two rear tyres', h: 0.8, parts: 210, done: true }, { t: 'Track alignment', h: 0.7, parts: 0, done: true }, { t: 'Handbrake cable', h: 1, parts: 38, done: true }] },
  { plate: 'BD 265 K', car: 'Hatchback, 2020', owner: 'Priya Nair', phone: '555 0163', ink: '#b8433a', shape: 'hatch', ramp: null, by: 'tomorrow', rate: 78, work: [{ t: 'Knocking, front left', h: 0.5, parts: 0 }] }] }
const BODY = {
  estate: 'M6 40C6 30 14 28 34 26L58 10Q62 7 70 7H142Q150 7 154 13L162 27Q170 30 170 40V46H6Z', hatch: 'M8 42C8 32 18 29 40 27L62 11Q67 8 76 8H116Q128 8 138 18L150 28Q158 31 158 42V46H8Z', van: 'M6 42C6 28 12 26 24 24L38 4Q41 0 48 0H162Q170 0 170 8V46H6Z' }
const GLASS = { estate: 'M46 25L63 13H92V25ZM97 13H142L150 25H97Z', hatch: 'M50 26L67 14H92V26ZM97 14H115Q124 15 134 26H97Z', van: 'M34 23L44 7H68V23Z' }
const hours = j => j.work.reduce((a, w) => a + w.h, 0), done = j => j.work.length ? j.work.filter(w => w.done).reduce((a, w) => a + w.h, 0) / (hours(j) || 1) : 0, bill = j => j.work.reduce((a, w) => a + w.h * j.rate + w.parts, 0)

function Ramp({ j, n, on, w, h }) {
  const at = j ? done(j) : 0, y = 150 - at * 96
  return (
    <Draw w={w} h={h} view={[220, 230]} label={j ? `${j.plate}, ${Math.round(at * 100)} percent done` : `Ramp ${n + 1} is free`}>
      <Label x={110} y={106} anchor="center" base="middle" size={150} weight={800} color="raised" font="condensed">{n + 1}</Label>
      <Rect x={14} y={24} w={9} h={190} fill={on ? 'accent' : 'steel'} /><Rect x={197} y={24} w={9} h={190} fill={on ? 'accent' : 'steel'} /><Rect x={6} y={212} w={208} h={6} fill="dark" />
      <Rect x={14} y={y + 56} w={192} h={7} fill="text" motion="smooth" />
      {[0, 0.25, 0.5, 0.75, 1].map(k => <Line key={k} x1={26} x2={32} y1={209.5 - k * 96} y2={209.5 - k * 96} stroke="muted" strokeW={1.5} />)}
      {j && <>
        <Path d={shift(BODY[j.shape], 24, y)} fill={j.ink} motion="smooth" /><Path d={shift(GLASS[j.shape], 24, y)} fill="dark" motion="smooth" />
        {[40, j.shape === 'hatch' ? 128 : 138].map(x => <Fragment key={x}><Circle cx={24 + x} cy={y + 44} r={13} fill="dark" stroke="bg" strokeW={3} motion="smooth" /><Circle cx={24 + x} cy={y + 44} r={5} fill="steel" motion="smooth" /></Fragment>)}
      </>}
    </Draw>
  )
}
// Moves a path made of absolute M L C Q H V Z.
const shift = (d, dx, dy) => d.replace(/([MLCQHV])([^MLCQHVZ]*)/g, (_, c, n) => c + (n.match(/-?[\d.]+/g) ?? []).map((v, i) => +v + (c === 'H' ? dx : c === 'V' ? dy : i % 2 ? dy : dx)).join(' '))

export default function RampJobs() {
  const jobs = useRecords('./jobs')
  const [at, setAt] = useSaved('at', null)
  const [t, setT] = useState('')
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, up = [0, 1, 2].map(n => jobs.find(j => j.ramp === n)), wait = jobs.filter(j => j.ramp === null || j.ramp === undefined), j = jobs.get(at) ?? up.find(Boolean) ?? jobs[0]
  const put = f => jobs.put(j.id, f), line = (i, f) => put({ work: j.work.map((w, k) => k === i ? { ...w, ...f } : w) }), spare = up.findIndex(x => !x)
  const add = () => { if (!t.trim()) return; put({ work: [...j.work, { t: t.trim(), h: 0.5, parts: 0 }] }); setT('') }
  const save = () => { if (!form.plate.trim()) return; setAt(jobs.add({ plate: form.plate.trim().toUpperCase(), car: form.car, owner: form.owner, phone: form.phone, ink: '#7f9fb5', shape: 'hatch', ramp: spare < 0 ? null : spare, by: 'today', rate: 78, work: [] })); setForm(null) }
  const plate = (q, s = 20) => <Row w="hug" h={s + 12} pad={[10, 0]} bg="#f4f1e4" radius={3} border="dark" borderW={2}><Text size={s} weight={700} color="#17222a" track={1} lines={1}>{q.plate}</Text></Row>
  const floor = (
    <Row w="fill" gap={narrow ? 4 : 24} align="end">
      {up.map((q, n) => <Col key={n} grow align="center" gap={8} onPress={() => q ? setAt(q.id) : wait[0] && jobs.put(wait[0].id, { ramp: n })} label={q ? q.plate : `Drive ${wait[0]?.plate ?? 'a car'} on to ramp ${n + 1}`}>
        <Ramp j={q} n={n} on={q && q.id === j?.id} w={narrow ? 122 : 330} h={narrow ? 128 : 345} />{q ? plate(q, narrow ? 15 : 20) : <Text color="muted">{wait[0] ? 'Drive one on' : 'Free'}</Text>}{!narrow && q && <Text color="muted">{q.owner}, {q.by}</Text>}</Col>)}
    </Row>
  )
  const yard = <Row w="fill" gap={12} wrap><Text color="muted">In the yard</Text>{wait.map(q => <Row key={q.id} gap={8} onPress={() => setAt(q.id)} label={q.plate}>{plate(q, 16)}</Row>)}{!wait.length && <Text>nobody</Text>}<Button kind="outline" size="sm" icon="plus" onPress={() => setForm({ plate: '', car: '', owner: '', phone: '' })}>Check a car in</Button></Row>
  const Side = narrow ? Col : Row
  const card = j ? (
    <Side w="fill" gap={narrow ? 18 : 48} align="start">
      <Col w={narrow ? 'fill' : 280} gap={6}>
        <Text size={34} weight={700} leading={1.05}>{j.owner || 'No name'}</Text><Text color="muted">{j.car}{j.phone ? `, ${j.phone}` : ''}</Text>
        <Text size={narrow ? 44 : 54} weight={300} leading={1.15}>€{bill(j).toFixed(0)}</Text><Text color="muted">{hours(j).toFixed(1)} hours at €{j.rate}, parts €{j.work.reduce((a, w) => a + w.parts, 0)}</Text>
        <Row gap={8} pad={[0, 8]}>{j.ramp != null ? <Button kind={done(j) === 1 ? 'primary' : 'outline'} icon="key" onPress={() => { if (done(j) === 1) { jobs.remove(j.id); setAt(null) } else put({ ramp: null }) }}>{done(j) === 1 ? 'Hand back the keys' : 'Back to the yard'}</Button> : <><Button kind="primary" off={spare < 0} onPress={() => put({ ramp: spare })}>{spare < 0 ? 'Ramps are full' : `On to ramp ${spare + 1}`}</Button><Button kind="quiet" icon="trash" label="Remove this car" onPress={() => jobs.remove(j.id)} /></>}</Row>
      </Col>
      <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={0}>
        {j.work.map((w, i) => <Row key={i} w="fill" minH={44} gap={narrow ? 4 : 10} border="line" borders="b"><Check checked={!!w.done} label={w.t} onChange={v => line(i, { done: v })} /><Text grow size={narrow ? 17 : 19} color={w.done ? 'muted' : 'text'}>{w.t}</Text><Button size="sm" kind="quiet" icon="minus" label={`${w.t}, less time`} onPress={() => line(i, { h: Math.max(0.1, +(w.h - 0.1).toFixed(1)) })} /><Text w={42} align="center" weight={600}>{w.h.toFixed(1)} h</Text><Button size="sm" kind="quiet" icon="plus" label={`${w.t}, more time`} onPress={() => line(i, { h: +(w.h + 0.1).toFixed(1) })} />{!narrow && <Text w={60} align="right" color="muted">€{w.parts}</Text>}{!narrow && <Button size="sm" kind="quiet" icon="close" label={`Remove ${w.t}`} onPress={() => put({ work: j.work.filter((_, k) => k !== i) })} />}</Row>)}
        <Row w="fill" minH={48} gap={10}><Icon name="plus" size={16} color="muted" /><Entry grow placeholder="Found something else" label="Add work" size={19} value={t} onChange={setT} onEnter={add} />{t.trim() && <Button size="sm" onPress={add}>Add</Button>}</Row>
      </Col>
    </Side>
  ) : <Text color="muted">The workshop is empty.</Text>
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [14, 18] : [48, 30]} gap={narrow ? 18 : 26}>
      {floor}{yard}<Divider />{card}
      {form && <Dialog title="Check a car in" onClose={() => setForm(null)} actions={<Button kind="primary" onPress={save}>Take the keys</Button>}>{[['plate', 'Number plate'], ['car', 'Make and year'], ['owner', 'Owner'], ['phone', 'Telephone']].map(([k, l]) => <Field key={k} label={l} value={form[k]} onChange={v => setForm({ ...form, [k]: v })} />)}</Dialog>}
    </Col>
  )
}
