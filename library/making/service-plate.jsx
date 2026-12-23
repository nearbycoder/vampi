export const page = { title: 'Service plate', icon: 'wrench', about: 'What the van needs next, stamped in metal', style: {
  dark: false, colors: { bg: '#5e2a22', surface: '#c8ccce', raised: '#b4b9bc', line: '#858c90', text: '#16191b', muted: '#454c50', accent: '#a5281b', onAccent: '#ffffff', bad: '#a5281b' },
  fonts: { body: 'condensed', title: 'condensed' }, radius: { control: 3, card: 6 }, sizes: { sm: 15, md: 17, lg: 20 } } }
const J = (what, km, months, atKm, on) => ({ what, km, months, atKm, on })
export const samples = { './jobs': [J('Engine oil and filter', 15000, 12, 171200, today(-214)), J('Air filter', 30000, 24, 158400, today(-420)), J('Diesel filter', 40000, 36, 158400, today(-420)), J('Brake fluid', 0, 24, 142000, today(-744)), J('Timing belt', 120000, 72, 96500, today(-1480)), J('Coolant', 100000, 60, 96500, today(-1480)), J('Tyres, front to rear', 10000, 0, 176900, today(-96)), J('Gearbox oil', 80000, 60, 130200, today(-930))] }
const days = d => (Date.parse(d) - Date.parse(today())) / 864e5,
  say = d => new Date(typeof d === 'string' ? d + 'T12:00' : d + 432e5).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })

function Num({ value, onChange, label, w = 92, size = 17, h = 34 }) {
  const [t, setT] = useState('')
  return <Entry label={label} type="number" w={w} h={h} size={size} weight={600} align="end" value={t !== '' && Number(t) === value ? t : value ? String(value) : ''} onChange={v => { setT(v); onChange(Math.max(0, Math.min(2e6, Math.round(Number(v) || 0)))) }} />
}
const Stamp = ({ l, children, w }) => <Col w={w} grow={!w} gap={0} minW={120} border="line" borders="b"><Text size={13} upper track={1} color="muted">{l}</Text>{children}</Col>
const Rivet = ({ x, y }) => <Stack x={x} y={y} w={18} h={18} radius={9} bg={{ from: '#f2f4f5', to: '#7b8286', angle: 140 }} shadow={{ y: 1, blur: 2, color: '#00000066' }} align="center" justify="center"><Col w={9} h={2} bg="#6b7276" /></Stack>

export default function ServicePlate() {
  const n = screen.narrow, jobs = useRecords('./jobs'),
    [van, setVan] = useSaved('van', 'Transit 2.2, 2014'),
    [reg, setReg] = useSaved('plate', 'KV 41 806'), [km, setKm] = useSaved('km', 184300), [pace, setPace] = useSaved('pace', 1600),
    [draft, setDraft] = useState(null)
  const list = jobs.map(j => { const left = j.km ? j.atKm + j.km - km : Infinity, byKm = j.km ? left / Math.max(1, pace) * 30.4 : Infinity, byDay = j.months ? days(j.on) + j.months * 30.4 : Infinity, wait = Math.min(byKm, byDay), part = Math.max(j.km ? (km - j.atKm) / j.km : 0, j.months ? -days(j.on) / (j.months * 30.4) : 0); return { ...j, left, wait: isFinite(wait) ? wait : 9999, part, clock: byDay < byKm } }).sort((a, b) => a.wait - b.wait),
    over = list.filter(j => j.wait < 0), next = list.find(j => j.wait >= 0)
  const save = () => { if (draft.what.trim() && (draft.km || draft.months)) { jobs.add({ ...draft, what: draft.what.trim() }); setDraft(null) } }
  const W = n ? screen.width - 20 : Math.min(1060, screen.width - 96)
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" pad={n ? [10, 12] : [48, 36]}>
      <Stack w={W} radius={14} bg={{ from: '#dfe2e3', via: '#bcc1c4', to: '#d3d7d9', angle: 115 }} shadow={{ y: 10, blur: 34, color: '#00000077' }}>
        <Col w="fill" pad={n ? [22, 38] : [56, 40]} gap={n ? 18 : 24}>
          <Row w="fill" wrap={n} align="end" gap={18} pad={[0, 0, 12, 0]} border="text" borders="b" borderW={3}>
            <Col grow minW={240} gap={0}><Text size={14} upper track={3}>Service record</Text>
              <Entry label="Vehicle" value={van} onChange={setVan} size={n ? 34 : 52} weight={700} h={n ? 44 : 62} /></Col>
            <Col gap={0} align={n ? 'start' : 'end'} w="hug"><Text size={n ? 30 : 46} weight={700} leading={1} color={over.length ? 'bad' : 'text'}>{over.length ? `${over.length} overdue` : 'In order'}</Text>
              <Text>{next ? `Next: ${next.what.toLowerCase()}` : 'Nothing waits'}</Text></Col>
          </Row>
          <Row w="fill" wrap gap={n ? 16 : 30}><Stamp l="Registration"><Entry label="Registration" value={reg} onChange={setReg} size={26} weight={700} h={40} w={150} /></Stamp>
            <Stamp l="Kilometres now"><Num label="Kilometres now" value={km} onChange={setKm} w={120} size={26} h={40} /></Stamp>
            <Stamp l="Km in a month"><Num label="Kilometres in a month" value={pace} onChange={setPace} w={90} size={26} h={40} /></Stamp></Row>
          <Col gap={0}>
            {!n && <Row w="fill" h={30} gap={18} border="line" borders="b">{[['Part', 0], ['Every', 170], ['Worn', 150], ['Due', 190], ['', 74]].map(([l, w], i) => <Text key={i} size={13} upper track={1} color="muted" w={w || undefined} grow={!w}>{l}</Text>)}</Row>}
            {list.map(j => { const bad = j.wait < 0, when = bad ? (j.clock ? `since ${say(Date.parse(today()) + j.wait * 864e5)}` : `${Math.round(-j.left).toLocaleString('en-GB')} km ago`) : j.wait > 3000 ? 'no date' : j.clock ? say(Date.parse(today()) + j.wait * 864e5) : `in ${Math.round(j.left).toLocaleString('en-GB')} km`, every = [j.km && `${j.km.toLocaleString('en-GB')} km`, j.months && `${j.months} months`].filter(Boolean).join(' or ')
              const bar = <Draw w={n ? 'fill' : 150} h={14}>{({ w }) => <><Path d={Array.from({ length: 21 }, (_, i) => `M${1 + i * (w - 2) / 20} ${i % 5 ? 5 : 0}V14`).join('')} stroke="line" strokeW={1.2} />
                <Rect x={0} y={8} w={w * Math.min(1, Math.max(0, j.part))} h={6} fill={bad ? 'bad' : 'text'} /></>}</Draw>
              return <Row key={j.id} w="fill" minH={n ? 66 : 48} gap={n ? 10 : 18} border="line" borders="b">
                {n ? <Col grow gap={3} pad={[0, 6]}><Row w="fill"><Text grow weight={600} size={19}>{j.what}</Text>
                  <Text weight={600} color={bad ? 'bad' : 'text'}>{when}</Text></Row>{bar}</Col> : <><Text grow weight={600} size={20}>{j.what}</Text>
                  <Text w={170} color="muted">{every}</Text>{bar}<Text w={190} size={19} weight={600} color={bad ? 'bad' : 'text'}>{when}</Text></>}
                <Button size="sm" onPress={() => jobs.put(j.id, { atKm: km, on: today() })}>Done</Button>
                  <Icon name="close" size={14} color="muted" label={`Remove ${j.what}`} onPress={() => jobs.remove(j.id)} /></Row> })}
            {!list.length && <Empty icon="wrench" title="A blank plate">Stamp the first job into it.</Empty>}
          </Col>
          <Row w="fill" gap={14} wrap><Button kind="primary" icon="plus" onPress={() => setDraft({ what: '', km: 20000, months: 12, atKm: km, on: today() })}>Stamp a job</Button>
            <Text grow minW={220} color="muted" leading={1.35}>Whichever comes first, distance or time. The maker’s handbook has the true intervals.</Text></Row>
        </Col>
        {[[n ? 8 : 16, n ? 8 : 16], [W - (n ? 26 : 34), n ? 8 : 16]].map(([x, y]) => <Rivet key={x} x={x} y={y} />)}
      </Stack>
      {draft && <Dialog title="Stamp a job" onClose={() => setDraft(null)} actions={<Button kind="primary" off={!draft.what.trim()} onPress={save}>Stamp it</Button>}><Field label="Job" focus value={draft.what} onChange={what => setDraft({ ...draft, what })} />
        <Row w="fill"><Text grow>Every, km</Text><Stepper value={draft.km} step={5000} max={200000} onChange={x => setDraft({ ...draft, km: x })} /></Row><Row w="fill"><Text grow>Or every, months</Text>
        <Stepper value={draft.months} step={6} max={120} onChange={x => setDraft({ ...draft, months: x })} /></Row></Dialog>}
    </Col>
  )
}
