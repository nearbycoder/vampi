export const page = { title: 'Ninety days up', icon: 'activity', about: 'A status page you can write: services, days and incidents. Sample services' }
const SERVICES = ['Website', 'Sign-in', 'Payments', 'Search', 'Mail', 'Files'], day = back => today(-back), KIND = { slow: ['warn', 'Slow'], down: ['bad', 'Down'] }
const x = (service, back, min, kind, title, notes, open) => ({ service, day: day(back), min, kind, title, notes: notes ?? [], open: !!open })
export const samples = { './incidents': [x('Payments', 0, 34, 'slow', 'Card payments take up to a minute', ['09:07  We see card payments wait at the bank’s side.', '09:22  Retries are on. Most payments pass at the second try.'], true), x('Search', 3, 52, 'down', 'Search gave no results', ['The index was rebuilt from a copy. No data was lost.']), x('Website', 17, 11, 'slow', 'Slow first page', ['A cache had been emptied by hand.']), x('Mail', 21, 190, 'down', 'Mail was not sent', ['All letters went out by 16:40, in order.']), x('Files', 34, 25, 'slow', 'Slow uploads'), x('Payments', 41, 18, 'down', 'Payments refused', ['A certificate had run out. We now renew them a month early.']), x('Sign-in', 58, 7, 'down', 'Codes did not arrive'), x('Search', 63, 40, 'slow', 'Slow search'), x('Files', 77, 74, 'down', 'Files could not be opened', ['A disk was replaced.'])] }

export default function StatusPage() {
  const n = screen.narrow, all = useRecords('./incidents'), days = n ? 45 : 90
  const [pick, setPick] = useState('s1')
  const [writing, setWriting] = useState(null)
  const [note, setNote] = useState('')
  const open = all.filter(q => q.open), worst = open.some(q => q.kind === 'down') ? 'bad' : open.length ? 'warn' : 'good', chosen = all.get(pick)
  const on = (service, d) => all.filter(q => q.service === service && q.day === d), up = service => 100 - all.filter(q => q.service === service).reduce((a, q) => a + q.min * (q.kind === 'down' ? 1 : 0.25), 0) / (90 * 1440) * 100
  const time = () => { const d = new Date(now()); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }
  const say = () => { if (note.trim()) all.put(chosen.id, { notes: [...chosen.notes, `${time()}  ${note.trim()}`] }); setNote('') }
  const report = () => { if (!writing.title.trim()) { app.notify('Say what is wrong in a few words'); return } setPick(all.add({ ...writing, title: writing.title.trim(), day: today(), min: 5, notes: [], open: true })); setWriting(null) }
  const when = d => { const back = Math.round((Date.parse(today()) - Date.parse(d)) / 864e5); return back === 0 ? 'Today' : back === 1 ? 'Yesterday' : `${back} days ago` }
  return (
    <Col w="fill" align="center" minH={screen.height} pad={n ? [14, 22] : [40, 48]}>
      <Col w="fill" maxW={920} gap={n ? 26 : 34}>
        <Row w="fill" gap={16} align="start"><Col w={n ? 14 : 18} h={n ? 34 : 50} radius={9} bg={worst} motion="smooth" /><Col grow gap={6}><Text size={n ? 30 : 46} weight={600} leading={1.08} track={-1}>{!open.length ? 'Everything runs.' : open.length === 1 ? `${open[0].service} ${open[0].kind === 'down' ? 'is down.' : 'is slow.'}` : `${open.length} things need care.`}</Text><Text color="muted">{open.length ? 'All the rest runs.' : 'No open incidents.'} Looked at {time()}.</Text></Col>
          {!n && <Button icon="alert" onPress={() => setWriting({ service: 'Website', kind: 'slow', title: '' })}>Report a fault</Button>}</Row>
        {n && <Button wide icon="alert" onPress={() => setWriting({ service: 'Website', kind: 'slow', title: '' })}>Report a fault</Button>}
        {writing && <Col w="fill" gap={12} pad={18} border="line" radius="card" bg="surface" enter="rise"><Input focus placeholder="What do people notice?" value={writing.title} onChange={title => setWriting({ ...writing, title })} onEnter={report} /><Row w="fill" gap={8} wrap><Select value={writing.service} options={SERVICES} onChange={service => setWriting({ ...writing, service })} /><Choice value={writing.kind} options={[{ value: 'slow', label: 'Slow' }, { value: 'down', label: 'Down' }]} onChange={kind => setWriting({ ...writing, kind })} /><Space /><Button kind="quiet" onPress={() => setWriting(null)}>Cancel</Button><Button kind="primary" onPress={report}>Publish</Button></Row></Col>}
        <Col w="fill" gap={n ? 18 : 15}>{SERVICES.map(service => { const now5 = open.find(q => q.service === service); return (
          <Col key={service} w="fill" gap={6}><Row w="fill" gap={10}><Text weight={600} grow>{service}</Text><Text size="sm" color={now5 ? KIND[now5.kind][0] : 'muted'}>{now5 ? KIND[now5.kind][1] : ''}</Text><Text size="sm" color="muted" w={62} align="end">{up(service).toFixed(2)}%</Text></Row>
            <Draw w="fill" h={n ? 38 : 32} label={`${service}, the last ${days} days`} onPress={e => { const d = day(days - 1 - Math.max(0, Math.min(days - 1, Math.floor(e.x / e.w * days)))), l = on(service, d); if (l.length) setPick(l[0].id); else app.notify(`${service} ran all day, ${when(d).toLowerCase()}`) }}>{({ w, h }) => Array.from({ length: days }, (_, i) => { const l = on(service, day(days - 1 - i)), bad = l.find(q => q.kind === 'down') ?? l[0], part = bad ? Math.max(0.3, Math.min(1, bad.min / 120)) : 0, s = w / days, sel = l.some(q => q.id === pick); return <Fragment key={i}><Rect x={i * s} y={0} w={s - (n ? 2 : 3)} h={h} r={1.5} fill="good" opacity={bad ? 0.25 : 0.65} />{bad && <Rect x={i * s} y={h * (1 - part)} w={s - (n ? 2 : 3)} h={h * part} r={1.5} fill={KIND[bad.kind][0]} />}{sel && <Rect x={Math.min(i * s - 2.5, w - s - 3)} y={0.5} w={s + 2} h={h - 1} r={3} stroke="text" strokeW={1.6} />}</Fragment> })}</Draw></Col>) })}
          <Row w="fill"><Text size="sm" color="muted" grow>{days} days ago</Text><Text size="sm" color="muted">Today</Text></Row></Col>
        <Row w="fill" gap={n ? 26 : 48} wrap={n} align="start">
          <Col w={n ? '100%' : 330} gap={0}>{all.by('-day').slice(0, 8).map(q => <Row key={q.id} w="fill" minH={44} gap={10} border="line" borders="b" onPress={() => setPick(q.id)} label={q.title}><Dot tone={KIND[q.kind][0]} size={8} /><Text grow lines={1} weight={q.id === pick ? 600 : 400}>{q.title}</Text><Text size="sm" color="muted">{when(q.day)}</Text></Row>)}{!all.length && <Text color="muted">No incidents in ninety days.</Text>}</Col>
          {chosen && <Col grow gap={12} minW={n ? 340 : 0}>
            <Col gap={2}><Text size="xl" weight={600} leading={1.25}>{chosen.title}</Text><Text color="muted">{chosen.service}, {when(chosen.day).toLowerCase()}, {chosen.min} minutes{chosen.open ? ' so far' : ''}</Text></Col>
            {chosen.notes.map((t, i) => <Text key={i} leading={1.5}>{t}</Text>)}
            {chosen.open ? <><Input placeholder="Tell people what you know" value={note} onChange={setNote} onEnter={say} /><Row gap={8} wrap><Button kind="primary" onPress={say}>Add this</Button><Button icon="check" onPress={() => all.put(chosen.id, { open: false, notes: [...chosen.notes, `${time()}  It is over.`] })}>It is over</Button><Button kind="quiet" onPress={() => all.put(chosen.id, { min: chosen.min + 10 })}>+10 minutes</Button></Row></>
              : <Button kind="quiet" icon="trash" onPress={() => { all.remove(chosen.id); setPick(null) }}>Remove from the record</Button>}
          </Col>}
        </Row>
      </Col>
    </Col>
  )
}
