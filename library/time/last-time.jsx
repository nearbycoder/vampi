export const page = { title: 'Last time', icon: 'history', about: 'When did I last do that, and is it time again' }
// `every` is how many days it usually keeps; `did` holds the days it was done, newest last.
export const samples = { './jobs': [
  { name: 'Changed the sheets', every: 10, did: [today(-31), today(-22), today(-9)] }, { name: 'Called Grandma Ruth', every: 14, did: [today(-40), today(-19)] }, { name: 'Watered the fig', every: 7, did: [today(-16), today(-9), today(-2)] }, { name: 'Descaled the kettle', every: 60, did: [today(-122), today(-71)] }, { name: 'Haircut', every: 42, did: [today(-75), today(-30)] }, { name: 'Backed up the laptop', every: 30, did: [today(-64), today(-29)] }, { name: 'Tested the smoke alarm', every: 180, did: [today(-96)] }, { name: 'Bled the radiators', every: 365, did: [today(-58)] }, { name: 'Saw the dentist', every: 180, did: [today(-171)] }] }

const MONTHS = 'January February March April May June July August September October November December'.split(' '), nice = d => `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]}${d.slice(0, 4) === today().slice(0, 4) ? '' : ` ${d.slice(0, 4)}`}`, gap = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5)
const ago = k => k === 0 ? 'today' : k === 1 ? 'yesterday' : k < 21 ? `${k} days ago` : k < 70 ? `${Math.round(k / 7)} weeks ago` : k < 700 ? `${Math.round(k / 30.44)} months ago` : `${Math.round(k / 365.25)} years ago`
const span = k => k % 365 === 0 ? (k === 365 ? 'year' : `${k / 365} years`) : k % 30 === 0 ? (k === 30 ? 'month' : `${k / 30} months`) : k % 7 === 0 ? (k === 7 ? 'week' : `${k / 7} weeks`) : k === 1 ? 'day' : `${k} days`
// From fresh to stale: green, straw, rust. The turn comes when it is due.
const LEAF = [[0, 88, 160, 96], [0.6, 176, 172, 72], [1, 214, 140, 48], [1.6, 176, 62, 34]], tint = f => { const q = Math.max(0, Math.min(1.599, f)), i = LEAF.findIndex((x, k) => q < LEAF[k + 1][0]), [a, b] = [LEAF[i], LEAF[i + 1]], u = (q - a[0]) / (b[0] - a[0]); return '#' + [1, 2, 3].map(k => Math.round(a[k] + (b[k] - a[k]) * u).toString(16).padStart(2, '0')).join('') }

export default function LastTime() {
  const n = screen.narrow, jobs = useRecords('./jobs'), t = today()
  const [open, setOpen] = useState(null)
  const [name, setName] = useState('')
  const [undo, setUndo] = useState(null)
  const list = [...jobs].map(j => { const last = j.did.at(-1), k = last ? gap(last, t) : null; return { ...j, last, k, f: k === null ? 0 : k / j.every } }).sort((a, b) => b.f - a.f), late = list.filter(j => j.f >= 1)
  const done = j => { if (j.last === t) return; jobs.put(j.id, { did: [...j.did, t].slice(-40) }); setUndo({ id: j.id, did: j.did, name: j.name }) }
  const add = () => { const m = name.trim().match(/^(.+?)(?:,?\s+every\s+(\d+)?\s*(day|week|month|year)s?)?$/i); if (!m || !m[1]) return; const id = jobs.add({ name: m[1], every: Math.max(1, +(m[2] ?? 1)) * (m[3] ? { day: 1, week: 7, month: 30, year: 365 }[m[3].toLowerCase()] : 30), did: [t] }); setName(''); setOpen(id) }
  // The usual time between two, from the ones that are written down.
  const usual = j => { const g = j.did.slice(1).map((d, i) => gap(j.did[i], d)).sort((a, b) => a - b); return g.length ? g[Math.floor(g.length / 2)] : null }
  const mark = n ? 0.6 : 0.625, row = j => {
    const on = j.id === open, ink = tint(j.f), u = usual(j)
    return (
      <Col key={j.id} w="fill" gap={0} motion="smooth" border="line" borders="b">
        <Row w="fill" minH={n ? 74 : 62} gap={n ? 12 : 24}>
          <Col grow gap={6} pad={[0, 10]} onPress={() => setOpen(on ? null : j.id)} label={`${j.name}, ${j.k === null ? 'never' : ago(j.k)}`}>
            <Row w="fill" gap={12} align="baseline"><Text grow size={n ? 17 : 21} weight={600} leading={1.2}>{j.name}</Text><Text size={n ? 15 : 17} weight={j.f >= 1 ? 700 : 400} color={j.f >= 1 ? 'text' : 'muted'}>{j.k === null ? 'not yet' : ago(j.k)}</Text></Row>
            <Draw w="fill" h={8}>{({ w }) => <><Rect x={0} y={2} w={w} h={4} r={2} fill="raised" /><Rect x={0} y={0} w={Math.max(8, Math.min(1, j.f * mark) * w)} h={8} r={4} fill={ink} motion="smooth" /><Rect x={w * mark - 1} y={0} w={2} h={8} fill="text" /></>}</Draw>
          </Col>
          <Button icon="check" kind={j.f >= 1 ? 'primary' : 'outline'} off={j.last === t} label={`Did it today: ${j.name}`} onPress={() => done(j)}>{n ? undefined : 'Did it'}</Button>
        </Row>
        {on && <Row w="fill" gap={n ? 12 : 28} pad={[4, 0, 18, 0]} align="start" wrap enter="fade">
          <Col grow minW={260} gap={4}><Text color="muted">{j.last ? `Last on ${nice(j.last)}.` : 'Never written down.'} {u ? `You usually leave it ${span(u)}.` : ''}</Text><Row gap={6} wrap>{j.did.slice(-8).map((d, i) => <Text key={i} size="sm" color="muted">{nice(d)}{i < Math.min(8, j.did.length) - 1 ? ',' : ''}</Text>)}</Row></Col>
          <Row gap={8} wrap><Text>Every {span(j.every)}</Text><Button size="sm" icon="minus" label="More often" off={j.every <= 1} onPress={() => jobs.put(j.id, { every: j.every > 60 ? j.every - 30 : j.every > 14 ? j.every - 7 : Math.max(1, j.every - 1) })} /><Button size="sm" icon="plus" label="Less often" onPress={() => jobs.put(j.id, { every: j.every >= 60 ? j.every + 30 : j.every >= 14 ? j.every + 7 : j.every + 1 })} /><Button size="sm" onPress={() => { if (j.last !== today(-1) && j.last !== t) jobs.put(j.id, { did: [...j.did, today(-1)] }) }}>It was yesterday</Button><Button size="sm" kind="danger" icon="trash" label={`Remove ${j.name}`} onPress={() => { jobs.remove(j.id); setOpen(null); if (undo?.id === j.id) setUndo(null) }} /></Row>
        </Row>}
      </Col>)
  }
  return (
    <Col w="fill" minH={screen.height} pad={n ? [16, 20] : [48, 40]} gap={n ? 14 : 22}>
      <Row w="fill" gap={14} align="end" wrap={n}><Col grow minW={n ? 340 : undefined} gap={2}><Text size={n ? 28 : 44} weight={700} leading={1.1}>{late.length ? `${late[0].name} ${ago(late[0].k)}` : list.length ? 'Everything is recent enough' : 'What did you just do?'}</Text><Text color="muted">{late.length > 1 ? `${late.length} are past their usual time` : late.length ? 'The only one past its time' : `${list.length} kept here`}</Text></Col>
        <Input w={n ? '100%' : 320} h={46} label="Just did" placeholder="Cleaned the oven every 3 months" value={name} onChange={setName} onEnter={add} end={<Icon name="plus" size={18} label="Add" color={name.trim() ? 'accent' : 'muted'} onPress={add} />} /></Row>
      <Col w="fill" gap={0} border="line" borders="t">{list.map(row)}</Col>
      {undo && <Row gap={12}><Text color="muted">{undo.name}, written down for today.</Text><Text color="accent" underline onPress={() => { jobs.put(undo.id, { did: undo.did }); setUndo(null) }}>Undo</Text></Row>}
    </Col>
  )
}
