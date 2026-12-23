export const page = { title: 'Ear tags', icon: 'tag', about: 'The flock by number: due dates, weights, medicine', style: {
  dark: false, colors: { bg: '#a9bcc4', surface: '#dce6ea', raised: '#94aab3', line: '#7d959f', text: '#1a2327', muted: '#3d4f57', accent: '#ffc91f', onAccent: '#1a2327', bad: '#b3261a' },
  fonts: { body: 'condensed', title: 'display' }, radius: { control: 4, card: 6 }, sizes: { sm: 15, md: 17, lg: 20 } } }
const DAYS = { Ewe: 147, Goat: 150, Cow: 283, Sow: 114 }
const A = (no, kind, born, put, kg, med, until, note) => ({ no, kind, born, put, kg, med: med ?? '', until: until ?? '', note: note ?? '' })
export const samples = { './animals': [
  A('0412', 'Ewe', '2022-03-18', today(-143), [[today(-60), 68], [today(-2), 74]], '', '', 'Twins last year, good mother'), A('0417', 'Ewe', '2022-03-25', today(-139), [[today(-60), 71], [today(-2), 76]]), A('0398', 'Ewe', '2021-04-02', today(-128), [[today(-60), 66], [today(-2), 69]], 'Oxytetracycline', today(9), 'Limping, off fore'),
  A('0455', 'Ewe', '2024-03-11', '', [[today(-60), 52], [today(-2), 58]]), A('0031', 'Cow', '2020-05-09', today(-201), [[today(-90), 610]], '', '', 'Dry off six weeks before'), A('0033', 'Cow', '2021-04-22', '', [[today(-90), 588]], 'Pour-on wormer', today(21)), A('0460', 'Ewe', '2024-03-19', today(-121), [[today(-60), 55], [today(-2), 63]]),
  A('0102', 'Goat', '2023-02-14', today(-88), [[today(-30), 49]]), A('0421', 'Ewe', '2022-04-04', today(-147), [[today(-60), 73], [today(-2), 80]], '', '', 'Watch tonight'), A('0077', 'Sow', '2023-08-30', today(-100), [[today(-40), 190]])] }
const gap = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5),
  plus = (d, k) => new Date(Date.parse(d + 'T12:00:00Z') + k * 864e5).toISOString().slice(0, 10),
  say = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), fine = d => /^\d{4}-\d\d-\d\d$/.test(d ?? '') && !isNaN(Date.parse(d))
const due = a => (fine(a.put) ? plus(a.put, DAYS[a.kind] ?? 147) : ''), held = a => fine(a.until) && a.until >= today()

function Tag({ a, w, on, onPress }) {
  const h = w * 1.18, d = due(a), left = d && gap(today(), d), soon = d && left <= 7, k = w / 100
  return (
    <Draw w={w} h={h + 6} label={`${a.kind} ${a.no}`} onPress={onPress}>
      <Path d={`M${36 * k} 4h${28 * k}q${6 * k} 0 ${7 * k} ${7 * k}l${2 * k} ${19 * k}h${13 * k}q${10 * k} 0 ${10 * k} ${10 * k}V${h - 10 * k}q0 ${10 * k} ${-10 * k} ${10 * k}H${14 * k}q${-10 * k} 0 ${-10 * k} ${-10 * k}V${40 * k}q0 ${-10 * k} ${10 * k} ${-10 * k}h${13 * k}l${2 * k} ${-19 * k}q${k} ${-7 * k} ${7 * k} ${-7 * k}Z`} fill={held(a) ? '#ef6a4c' : a.put || a.kind === 'Cow' ? '#ffc91f' : '#ffe9a3'} stroke={on ? 'text' : '#00000030'} strokeW={on ? 4 : 1.2} />
      <Circle cx={50 * k} cy={17 * k} r={6 * k} fill="bg" stroke="#00000040" strokeW={1.5} />
      <Label x={50 * k} y={h * .6} anchor="center" base="middle" font="display" size={35 * k}>{a.no}</Label>
      <Label x={50 * k} y={h * .86} anchor="center" size={Math.max(12, 12.5 * k)} weight={600}>{held(a) ? `hold to ${say(a.until)}` : soon ? (left < 0 ? `${-left} days over` : left === 0 ? 'due today' : `${left} day${left > 1 ? 's' : ''} to go`) : d ? `due ${say(d)}` : a.kind}</Label>
    </Draw>
  )
}
export default function EarTags() {
  const n = screen.narrow, all = useRecords('./animals'), [on, setOn] = useState(n ? null : 's9'),
    [q, setQ] = useState(''),
    [kg, setKg] = useState(''), [show, setShow] = useState('all')
  const list = all.filter(a => (a.no + a.kind).toLowerCase().includes(q.toLowerCase()) && (show === 'all' || (show === 'due' ? due(a) : held(a)))).sort((a, b) => (due(a) || '9').localeCompare(due(b) || '9') || a.no.localeCompare(b.no)),
    a = all.get(on), week = all.filter(x => due(x) && gap(today(), due(x)) <= 7).length, holding = all.filter(held).length
  const wide = n ? screen.width - 28 : screen.width - 96 - (a ? 400 : 0),
    cols = n ? 3 : Math.max(3, Math.floor(wide / 150)),
    w = Math.floor((wide - (cols - 1) * 14) / cols), put = x => all.put(a.id, x), last = a?.kg?.at(-1), was = a?.kg?.at(-2),
    gain = last && was && gap(was[0], last[0]) ? (last[1] - was[1]) / gap(was[0], last[0]) * 1000 : null
  const weigh = () => { const v = Number(kg); if (v > 0) { put({ kg: [...(a.kg ?? []).filter(x => x[0] !== today()), [today(), v]].slice(-12) }); setKg('') } }
  const card = a && (
    <Col w={n ? 'fill' : 360} gap={14} pad={n ? 0 : 24} bg={n ? undefined : 'surface'} radius="card">
      <Row w="fill" gap={10}><Entry grow label="Tag number" value={a.no} onChange={no => put({ no })} font="display" size={52} h={62} />{!n && <Icon name="close" size={20} label="Close" onPress={() => setOn(null)} />}</Row>
      <Row w="fill" gap={4}>{Object.keys(DAYS).map(k => <Row key={k} grow h={38} justify="center" bg={a.kind === k ? 'text' : undefined} border="text" borderW={1.5} onPress={() => put({ kind: k })} label={k}><Text weight={600} color={a.kind === k ? 'surface' : 'text'}>{k}</Text></Row>)}</Row>
      {[['Born', 'born'], ['With the male', 'put'], ['Do not sell before', 'until']].map(([l, k]) => <Row key={k} w="fill" h={36} gap={8} border="line" borders="b"><Text grow>{l}</Text><Entry type="date" label={l} w={140} value={a[k] ?? ''} onChange={v => put({ [k]: v })} /></Row>)}
      {due(a) && <Text size={20} weight={600}>Due {say(due(a))}, {DAYS[a.kind]} days after.</Text>}
      <Input label="Medicine" placeholder="Medicine given" value={a.med ?? ''} onChange={med => put({ med })} />
      <Row w="fill" gap={10} align="end"><Col grow gap={0}><Text size={30} weight={700}>{last ? `${last[1]} kg` : 'Not weighed'}</Text><Text color="muted">{gain !== null ? `${gain >= 0 ? '+' : '−'}${Math.abs(Math.round(gain))} g a day` : last ? say(last[0]) : ''}</Text></Col><Spark w={110} h={40} values={(a.kg ?? []).map(x => x[1])} color="text" /></Row>
      <Row w="fill" gap={8}><Input grow type="number" placeholder="Weight today, kg" value={kg} onChange={setKg} onEnter={weigh} /><Button kind="primary" onPress={weigh}>Weigh</Button></Row>
      <Input lines={2} label="Note" placeholder="Note" value={a.note ?? ''} onChange={note => put({ note })} />
      <Button kind="quiet" icon="trash" onPress={() => { all.remove(a.id); setOn(null) }}>Take off the books</Button>
    </Col>)
  return (
    <Col w="fill" minH={screen.height} pad={n ? [14, 18] : [48, 32]} gap={n ? 16 : 24}>
      <Row w="fill" wrap gap={n ? 12 : 26} align="end"><Text font="display" size={n ? 44 : 72} leading={.95} grow minW={250}>{week ? `${week} due this week` : 'Nothing due this week'}</Text>
        <Row gap={8} w={n ? 'fill' : 'hug'} minW={280}><Input w={n ? 150 : 170} icon="search" placeholder="Number" value={q} onChange={setQ} /><Space /><Button kind="primary" icon="plus" onPress={() => setOn(all.add(A(String(1000 + all.length).slice(-4), 'Ewe', today(), '', [])))}>Tag one</Button></Row></Row>
      <Row gap={18}>{[['all', `All ${all.length}`], ['due', `In young ${all.filter(due).length}`], ['held', `On medicine ${holding}`]].map(([k, l]) => <Text key={k} size={18} weight={600} underline={show === k} color={show === k ? 'text' : 'muted'} onPress={() => setShow(k)}>{l}</Text>)}</Row>
      <Row w="fill" align="start" gap={40}>
        <Row w={n ? 'fill' : wide} wrap gap={14}>{list.map(x => <Tag key={x.id} a={x} w={w} on={x.id === on} onPress={() => setOn(x.id === on ? null : x.id)} />)}{!list.length && <Empty icon="tag" title="No such animal">Change the number, or tag a new one.</Empty>}</Row>
        {!n && card}
      </Row>
      {n && a && <Sheet title="Animal" onClose={() => setOn(null)}>{card}</Sheet>}
    </Col>
  )
}
