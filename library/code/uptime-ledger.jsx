export const page = { title: 'Uptime ledger', icon: 'activity', about: 'Ninety days of every service, and what is broken now', style: {
  dark: false, colors: { bg: '#f4f5f2', surface: '#ffffff', raised: '#e8eae4', line: '#d3d7cd', text: '#101410', muted: '#5f675e', accent: '#101410', onAccent: '#ffffff', good: '#1c8a4a', warn: '#e0a100', bad: '#d8342b' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34, hero: 72 }, radius: { control: 20, card: 0 } } }
export const samples = {
  './services': [{ id: 'web', name: 'Web app' }, { id: 'api', name: 'Public API' }, { id: 'pay', name: 'Payments' }, { id: 'mail', name: 'Mail delivery' }, { id: 'search', name: 'Search' }],
  './incidents': [
    { service: 'mail', title: 'Messages leave 10 minutes late', level: 'slow', day: '2026-12-23', minutes: 0, open: true, notes: ['Queue is three times its usual length', 'A second worker is running'] },
    { service: 'api', title: 'Requests refused after a release', level: 'down', day: '2026-12-08', minutes: 47, notes: ['Release rolled back'] }, { service: 'search', title: 'Results two hours old', level: 'slow', day: '2026-11-30', minutes: 126, notes: ['Index rebuilt'] },
    { service: 'pay', title: 'Card provider unreachable', level: 'down', day: '2026-11-12', minutes: 22, notes: ['Provider recovered'] }, { service: 'web', title: 'Slow pages in the evening', level: 'slow', day: '2026-10-19', minutes: 95, notes: ['Cache enlarged'] }, { service: 'search', title: 'Search down during a disk swap', level: 'down', day: '2026-10-06', minutes: 64, notes: ['Disk replaced'] }] }
const SAY = { down: 'Down', slow: 'Slow' }, ink = i => i?.level === 'down' ? 'bad' : i ? 'warn' : 'good'
const back = d => Math.round((new Date(today()).getTime() - new Date(d).getTime()) / 864e5), spell = d => { const x = new Date(d); return `${x.getUTCDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][x.getUTCMonth()]}` }
// Only time that was down counts against a service. Slow time is shown and not counted.
const share = l => { const lost = l.filter(i => i.level === 'down' && back(i.day) < 90).reduce((a, i) => a + (+i.minutes || 0), 0); return Math.max(0, 100 - lost / (90 * 1440) * 100) }

export default function UptimeLedger() {
  const n = screen.narrow, services = useRecords('./services'), incidents = useRecords('./incidents'), days = n ? 45 : 90
  const [pick, setPick] = useState(null)
  const [form, setForm] = useState(null)
  const [note, setNote] = useState('')
  const [name, setName] = useState('')
  const open = incidents.filter(i => i.open), worst = open.find(i => i.level === 'down') ?? open[0], sheet = incidents.get(pick), nameOf = id => services.get(id)?.name ?? 'A removed service'
  const report = () => { if (form.title.trim()) incidents.add({ ...form, title: form.title.trim(), day: today(), minutes: 0, open: true, at: now(), notes: [] }); setForm(null) }
  const close = i => incidents.put(i.id, { open: false, minutes: i.at ? Math.max(1, Math.round((now() - i.at) / 60000)) : +i.minutes || 30 })
  const past = incidents.filter(i => !i.open).toSorted((a, b) => b.day.localeCompare(a.day))
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Col w="fill" bg={ink(worst)} color={worst && worst.level !== 'down' ? '#231a00' : '#ffffff'} pad={n ? [18, 22] : [48, 36]} gap={n ? 14 : 20}>
        <Row w="fill" gap={24} align="end" wrap={n}>
          <Col grow gap={6} minW={n ? 340 : 0}><Text size={n ? 34 : 58} weight={700} leading={1.02} track={-1.2}>{worst ? `${nameOf(worst.service)} is ${worst.level === 'down' ? 'down' : 'slow'}` : 'Everything works'}</Text><Text size={n ? 'md' : 'lg'}>{worst ? `${worst.title}. ${worst.notes?.at(-1) ?? 'Nobody has written about it yet'}.` : `${services.length} services, no open incident`}</Text></Col>
          <Button kind="outline" border={worst && worst.level !== 'down' ? '#231a00' : '#ffffff'} color={worst && worst.level !== 'down' ? '#231a00' : '#ffffff'} onPress={() => setForm({ service: services[0]?.id, title: '', level: 'down' })}>Report a problem</Button>
        </Row>
      </Col>
      <Col w="fill" pad={n ? [18, 20] : [48, 28]} gap={n ? 22 : 18}>
        {services.map(s => { const mine = incidents.filter(i => i.service === s.id), live = mine.find(i => i.open), pc = share(mine); return (
          <Row key={s.id} w="fill" gap={n ? 8 : 28} wrap={n}>
            <Row w={n ? '100%' : 170} gap={10}><Col w={10} h={10} radius={5} bg={ink(live)} /><Text grow weight={600} size="lg" lines={1}>{s.name}</Text>{n && <Text weight={600}>{pc.toFixed(2)} %</Text>}</Row>
            <Draw w={n ? '100%' : undefined} grow={!n} h={n ? 38 : 44} label={`Days of ${s.name}`} onPress={e => { const d = days - 1 - Math.floor(e.x / e.w * days), i = mine.find(x => back(x.day) === d); setPick(i ? i.id : null) }}>{({ w, h }) => Array.from({ length: days }, (_, k) => { const i = mine.find(x => back(x.day) === days - 1 - k); return <Rect key={k} x={k * w / days} y={i ? 0 : 6} w={w / days - (n ? 1.5 : 2.5)} h={i ? h : h - 12} r={1.5} fill={i ? ink(i) : 'good'} opacity={i ? 1 : 0.55} /> })}</Draw>
            {!n && <Text w={86} align="end" size="lg" weight={600}>{pc.toFixed(2)} %</Text>}
            {!n && <Icon name="close" size={14} color="muted" label={`Remove ${s.name}`} onPress={() => services.remove(s.id)} />}
          </Row>) })}
        <Row w="fill" gap={8}><Text size="sm" color="muted" grow>{days} days ago</Text><Entry w={190} size="sm" align="center" label="Add a service" placeholder="Add a service" value={name} onChange={setName} onEnter={() => { if (name.trim()) services.add({ name: name.trim() }); setName('') }} border="line" radius={14} pad={[12, 5]} /><Text grow size="sm" color="muted" align="end">today</Text></Row>
      </Col>
      <Grid cols={n ? 1 : 3} gap={[40, 22]} pad={n ? [18, 20] : [48, 28]} border="line" borders="t">
        {[...open, ...past].slice(0, 12).map(i => (
          <Col key={i.id} w="fill" gap={4} border={ink(i)} borders="t" borderW={3} pad={[0, 10]} label={i.title} onPress={() => { setPick(i.id); setNote('') }}>
            <Row w="fill"><Text grow size="sm" weight={600}>{nameOf(i.service)}</Text><Text size="sm" color="muted">{i.open ? 'open' : `${spell(i.day)}, ${i.minutes} min`}</Text></Row><Text lines={2}>{i.title}</Text></Col>))}
        {!incidents.length && <Text color="muted">No incident has been written down.</Text>}
      </Grid>
      <Dialog open={!!form} title="Report a problem" onClose={() => setForm(null)} actions={<Button kind="primary" off={!form?.title.trim() || !form?.service} onPress={report}>Open the incident</Button>}>
        {form && <><Select w="fill" label="Service" value={form.service} options={services.map(s => ({ value: s.id, label: s.name }))} onChange={v => setForm({ ...form, service: v })} /><Choice wide value={form.level} options={[{ value: 'down', label: 'Down' }, { value: 'slow', label: 'Slow' }]} onChange={v => setForm({ ...form, level: v })} /><Input label="What is wrong" placeholder="What people notice" value={form.title} onChange={v => setForm({ ...form, title: v })} onEnter={report} /></>}
      </Dialog>
      <Dialog open={!!sheet} title={sheet?.title} onClose={() => setPick(null)} actions={sheet && <><Button kind="danger" onPress={() => { incidents.remove(sheet.id); setPick(null) }}>Remove</Button>{sheet.open && <Button kind="primary" onPress={() => close(sheet)}>It works again</Button>}</>}>
        {sheet && <><Text color="muted">{nameOf(sheet.service)}, {SAY[sheet.level].toLowerCase()} on {spell(sheet.day)}{sheet.open ? ', still open' : ` for ${sheet.minutes} minutes`}</Text>{(sheet.notes ?? []).map((t, k) => <Row key={k} w="fill" gap={10} align="start"><Text w={18} color="muted">{k + 1}</Text><Text grow>{t}</Text></Row>)}
          <Input label="Update" placeholder="Write what happened next" value={note} onChange={setNote} onEnter={() => { if (note.trim()) incidents.put(sheet.id, { notes: [...(sheet.notes ?? []), note.trim()] }); setNote('') }} /></>}
      </Dialog>
    </Col>
  )
}
