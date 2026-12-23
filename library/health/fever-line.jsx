export const page = { title: 'Fever line', icon: 'thermometer', about: 'Slide the thermometer, watch the curve', style: {
  dark: false, colors: { bg: '#f2f3f1', surface: '#ffffff', raised: '#e6e8e4', line: '#c9cdc6', text: '#15171a', muted: '#666b68', accent: '#cf1f32', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'mono', mono: 'mono' }, radius: { control: 4, card: 4 } } }

const H = 36e5, START = now()
const read = (who, ago, t) => ({ who, at: START - ago * H, t })
export const samples = {
  './readings': [read('Nora', 52, 37.4), read('Nora', 46, 38.3), read('Nora', 41, 39.1), read('Nora', 37, 38.6), read('Nora', 30, 39.3), read('Nora', 26, 38.4), read('Nora', 21, 38.8), read('Nora', 14, 38.1), read('Nora', 9, 37.8), read('Nora', 3, 37.6), read('Emil', 20, 36.9), read('Emil', 4, 37.2)],
  './given': [{ who: 'Nora', at: START - 40 * H, what: 'Syrup 5 ml' }, { who: 'Nora', at: START - 29 * H, what: 'Syrup 5 ml' }, { who: 'Nora', at: START - 20 * H, what: 'Syrup 5 ml' }],
}
const two = n => String(n).padStart(2, '0')
const when = ms => { const d = new Date(ms), n = Math.round((new Date(today() + 'T00:00:00Z') - new Date(d.toISOString().slice(0, 10) + 'T00:00:00Z')) / 864e5); return `${n === 0 ? 'Today' : n === 1 ? 'Yesterday' : `${n} days ago`} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}` }

function Glass({ value, h, onChange }) {
  const y = t => 24 + (h - 110) * (1 - (t - 35) / 7), set = e => onChange(Math.round(Math.max(35, Math.min(42, 35 + 7 * (1 - (e.y - 24) / (h - 110)))) * 10) / 10)
  return (
    <Draw w={150} h={h} onPress={set} onDrag={set} label="Thermometer" cursor="pointer">
      <Rect x={22} y={6} w={40} h={h - 66} r={20} fill="surface" stroke="text" strokeW={1.6} />
      <Circle cx={42} cy={h - 44} r={34} fill="surface" stroke="text" strokeW={1.6} />
      <Rect x={26} y={h - 84} w={32} h={20} fill="surface" />
      <Rect x={35} y={y(value)} w={14} h={h - 50 - y(value)} r={7} fill="accent" />
      <Circle cx={42} cy={h - 44} r={25} fill="accent" />
      <Circle cx={34} cy={h - 53} r={5} fill="#ffffff" opacity={0.55} />
      {Array.from({ length: 36 }, (_, i) => 35 + i / 5).map((t, i) => <Fragment key={i}><Line x1={70} x2={i % 5 ? 78 : 90} y1={y(t)} y2={y(t)} stroke="text" strokeW={i % 5 ? 0.8 : 1.6} />{i % 5 === 0 && <Label x={98} y={y(t)} base="middle" size={14} font="mono" color={Math.abs(t - value) < 0.5 ? 'accent' : 'muted'}>{t}</Label>}</Fragment>)}
    </Draw>
  )
}

export default function FeverLine() {
  const readings = useRecords('./readings'), given = useRecords('./given')
  const [people, setPeople] = useSaved('people', ['Nora', 'Emil'])
  const [who, setWho] = useSaved('who', 'Nora')
  const [t, setT] = useState(37.6)
  const [med, setMed] = useSaved('med', 'Syrup 5 ml')
  const [name, setName] = useState(null)
  const narrow = screen.narrow, list = readings.where({ who }).by('at'), took = given.where({ who }).by('at'), last = list.at(-1), lastMed = took.at(-1), end = now()
  const from = Math.max(end - 72 * H, Math.min(end - 24 * H, (list[0]?.at ?? end) - 2 * H)), shown = list.filter(r => r.at >= from)
  const all = [...list.map(r => ({ ...r, kind: 'readings' })), ...took.map(r => ({ ...r, kind: 'given' }))].sort((a, b) => b.at - a.at)
  const h = narrow ? 230 : 360, y = v => 14 + (h - 60) * (1 - (Math.max(35.5, Math.min(41, v)) - 35.5) / 5.5)
  const addPerson = () => { if (name?.trim() && !people.includes(name.trim())) { setPeople([...people, name.trim()]); setWho(name.trim()) } setName(null) }
  const chart = (
    <Draw w="fill" h={h} label="Temperature curve">
      {({ w }) => { const x = at => 34 + (at - from) / (end - from) * (w - 46), night = Array.from({ length: 4 }, (_, i) => Date.UTC(+today(i - 3).slice(0, 4), +today(i - 3).slice(5, 7) - 1, +today(i - 3).slice(8)))
        return <>
          {night.map(d => { const a = Math.max(from, d - 2 * H), b = Math.min(end, d + 6 * H); return b > a && <Fragment key={d}><Rect x={x(a)} y={14} w={x(b) - x(a)} h={h - 60} fill="raised" />{x(a) + 40 < w && <Label x={x(a) + 4} y={27} size={11} color="muted">night</Label>}</Fragment> })}
          {[36, 37, 38, 39, 40].map(v => <Fragment key={v}><Line x1={34} x2={w} y1={y(v)} y2={y(v)} stroke="line" strokeW={v === 37 ? 1.8 : 0.8} /><Label x={26} y={y(v)} anchor="end" base="middle" size={12} font="mono" color="muted">{v}</Label></Fragment>)}
          {shown.length > 1 && <Poly points={shown.map(r => [x(r.at), y(r.t)])} stroke="accent" strokeW={2.6} />}
          {shown.map(r => <Circle key={r.id} cx={x(r.at)} cy={y(r.t)} r={4.5} fill="bg" stroke="accent" strokeW={2.4} />)}
          {last && <><Circle cx={x(last.at)} cy={y(last.t)} r={7} fill="accent" /></>}
          {took.filter(g => g.at >= from).map(g => <Fragment key={g.id}><Line x1={x(g.at)} x2={x(g.at)} y1={y(35.5)} y2={h - 26} stroke="text" strokeW={2} /><Path d={`M${x(g.at) - 6} ${h - 24}h12l-6 -9z`} fill="text" /></Fragment>)}
          <Label x={34} y={h - 6} size={11} color="muted">{narrow ? 'Marks: medicine given' : 'Marks under the line show medicine given'}</Label><Label x={w - 2} y={h - 6} anchor="end" size={11} color="muted">now</Label>
        </> }}
    </Draw>)
  const body = <>
    <Row w="fill" gap={6} wrap>{people.map(p => <Button key={p} kind={p === who ? 'primary' : 'outline'} onPress={() => setWho(p)}>{p}</Button>)}{name === null ? <Button kind="quiet" icon="plus" label="Add a person" onPress={() => setName('')} /> : <Input w={150} focus placeholder="Name" value={name} onChange={setName} onEnter={addPerson} />}</Row>
    <Row w="fill" gap={narrow ? 20 : 44} align="end" wrap>
      <Col><Text size="sm" color="muted">{last ? when(last.at) : 'No reading yet'}</Text><Text size={narrow ? 50 : 84} mono weight={500} leading={1} track={-3}>{last ? last.t.toFixed(1) : '--.-'}</Text></Col>
      <Col pad={[0, 0, 8, 0]}><Text size="sm" color="muted">Last medicine</Text><Text weight={600}>{lastMed ? `${Math.floor((end - lastMed.at) / H)} h ${Math.floor((end - lastMed.at) % H / 6e4)} min ago` : 'none written down'}</Text></Col>
    </Row></>
  const Flow = narrow ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} align="start" gap={narrow ? 18 : 60} pad={narrow ? [16, 20] : [56, 40]}>
      {narrow && body}
      <Row w={narrow ? 'fill' : 'hug'} gap={16} align="end">
        <Glass value={t} h={narrow ? 340 : Math.min(720, screen.height - 80)} onChange={setT} />
        {narrow && <Col grow gap={10}><Text size={54} mono weight={500} leading={1} track={-2}>{t.toFixed(1)}</Text><Button wide size="lg" kind="primary" onPress={() => readings.add({ who, t, at: now() })}>Write down</Button><Input label="Medicine" value={med} onChange={setMed} /><Button wide onPress={() => med.trim() && given.add({ who, at: now(), what: med.trim() })}>Given now</Button></Col>}
      </Row>
      <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={22}>
        {!narrow && body}{chart}
        {!narrow && <Row w="fill" gap={8}><Button size="lg" kind="primary" onPress={() => readings.add({ who, t, at: now() })}>Write down {t.toFixed(1)}</Button><Col grow /><Input w={190} h={44} label="Medicine" value={med} onChange={setMed} /><Button size="lg" onPress={() => med.trim() && given.add({ who, at: now(), what: med.trim() })}>Given now</Button></Row>}
        <Col w="fill" gap={0}>{all.slice(0, narrow ? 6 : 4).map(r => <Row key={r.id + r.kind} w="fill" gap={10} minH={38} border="line" borders="t"><Text grow size="sm" color="muted">{when(r.at)}</Text><Text mono={!!r.t} size="sm" weight={600} color={r.t ? 'accent' : 'text'}>{r.t ? r.t.toFixed(1) : r.what}</Text><Button kind="quiet" size="sm" icon="close" label="Remove this line" onPress={() => (r.kind === 'given' ? given : readings).remove(r.id)} /></Row>)}</Col>
      </Col>
    </Flow>
  )
}
