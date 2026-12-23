export const page = { title: 'Station clock', icon: 'train', about: 'The time in large, and when you have to be out of the door', style: {
  dark: false, colors: { bg: '#dfe2e3', surface: '#1b3a8a', raised: '#24479f', line: '#4a69b8', text: '#111315', muted: '#5a6166', accent: '#d8121b', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19, xl: 24 }, radius: { control: 2, card: 2 } } }
export const samples = { './trips': [{ at: 612, to: 'Market, before it packs up', walk: 12 }, { at: 678, to: '11:18 to Leeds, platform 4', walk: 18 }, { at: 800, to: 'Lunch with Ada, Kirkgate', walk: 9 }, { at: 955, to: 'Fetch Nils from skating', walk: 22 }, { at: 1170, to: 'Rehearsal, St Olave’s hall', walk: 14 }] }

const clock = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const until = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`
const read = t => { const m = t.trim().match(/^(\d{1,2})[:.]?(\d{2})$/); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null }

function Face({ size }) {
  const d = new Date(useNow(100)), s = d.getSeconds() + d.getMilliseconds() / 1000, c = size / 2, k = size / 200
  // As at Swiss stations: the second hand is round in 58.5 seconds, then waits for the minute, which jumps.
  const hand = Math.min(1, s / 58.5) * 360, min = d.getMinutes() * 6, hour = (d.getHours() % 12) * 30 + d.getMinutes() / 2
  const ray = (deg, from, to, w, ink) => { const a = (deg - 90) * Math.PI / 180; return <Line x1={c + Math.cos(a) * from * k} y1={c + Math.sin(a) * from * k} x2={c + Math.cos(a) * to * k} y2={c + Math.sin(a) * to * k} stroke={ink} strokeW={w * k} cap="butt" /> }
  const tip = (hand - 90) * Math.PI / 180
  return (
    <Draw w={size} h={size} label={`The time is ${clock(d.getHours() * 60 + d.getMinutes())}`}>
      <Circle cx={c} cy={c + 2 * k} r={98 * k} fill="#9aa1a5" /><Circle cx={c} cy={c} r={97 * k} fill="#c9ced0" /><Circle cx={c} cy={c} r={92 * k} fill="#ffffff" />
      {Array.from({ length: 60 }, (_, i) => <Fragment key={i}>{ray(i * 6, i % 5 ? 81 : 64, 87, i % 5 ? 2.6 : 6.4, '#111315')}</Fragment>)}
      {ray(hour, -20, 55, 11.5, '#111315')}{ray(min, -20, 83, 9.4, '#111315')}{ray(hand, -28, 54, 2.6, '#d8121b')}
      <Circle cx={c + Math.cos(tip) * 54 * k} cy={c + Math.sin(tip) * 54 * k} r={9.5 * k} fill="#d8121b" /><Circle cx={c} cy={c} r={3.4 * k} fill="#d8121b" />
    </Draw>
  )
}

export default function StationClock() {
  const n = screen.narrow, trips = useRecords('./trips'), d = new Date(useNow(5000)), now1 = d.getHours() * 60 + d.getMinutes()
  const [open, setOpen] = useState(null)
  const [draft, setDraft] = useState({ at: '', to: '', walk: 10 })
  // Leave in so many minutes; what has gone today comes again tomorrow.
  const list = trips.map(t => { const go = (t.at - t.walk - now1 + 2880) % 1440, gone = t.at < now1, late = !gone && t.at - t.walk < now1; return { ...t, go: late ? 0 : go, late, gone } }).sort((a, b) => (a.gone - b.gone) || (a.late ? -1 : b.late ? 1 : a.go - b.go))
  const at = read(draft.at), ready = at !== null && draft.to.trim(), start = t => { setOpen(t?.id ?? 'new'); setDraft(t ? { at: clock(t.at), to: t.to, walk: t.walk } : { at: '', to: '', walk: 10 }) }
  const save = () => { if (!ready) return; const r = { at, to: draft.to.trim(), walk: draft.walk }; open === 'new' ? trips.add(r) : trips.put(open, r); setOpen(null) }
  const next = list.find(t => !t.gone), size = n ? screen.width - 60 : Math.min(620, screen.height - 110, screen.width * 0.5), Side = n ? Col : Row
  return (
    <Side w="fill" minH={screen.height} align="center" justify={n ? 'start' : 'center'} gap={n ? 24 : 60} pad={n ? [24, 0, 0, 0] : [44, 40]}>
      <Face size={size} />
      <Col w={n ? '100%' : undefined} grow={!n} maxW={n ? undefined : 520} minH={n ? 440 : undefined} bg="surface" color="#ffffff" radius={n ? 0 : 3} pad={n ? [18, 20] : [26, 24]} gap={0}>
        <Text size={n ? 30 : 38} weight={700} track={-0.8} leading={1.1}>{!next ? 'Nothing more today' : next.go === 0 ? 'Leave now' : `Leave in ${until(next.go)}`}</Text>
        <Text color="#c5d2f3">{next ? `for ${next.to}` : 'Tomorrow’s list is below.'}</Text>
        <Space h={18} />
        {list.map(t => (
          <Row key={t.id} w="fill" minH={n ? 56 : 58} gap={14} border="line" borders="t" onPress={() => start(t)} label={`Change ${t.to}`} hover={{ bg: 'raised' }}>
            <Text w={60} size={n ? 19 : 21} weight={600} color={t.gone ? '#a9bbea' : '#ffffff'}>{clock(t.at)}</Text>
            <Col grow gap={0}><Text weight={500} lines={1} color={t.gone ? '#a9bbea' : '#ffffff'}>{t.to}</Text><Text size="sm" color="#c5d2f3">{t.walk} minutes there</Text></Col>
            <Text weight={600} color={t.go <= 10 && !t.gone ? '#ffd84a' : t.gone ? '#a9bbea' : '#ffffff'}>{t.gone ? 'tomorrow' : t.go === 0 ? 'now' : until(t.go)}</Text>
          </Row>))}
        <Row w="fill" h={52} gap={8} border="line" borders="t" onPress={() => start(null)} label="Add something to leave for"><Icon name="plus" size={18} color="#ffffff" /><Text weight={500}>Something to leave for</Text></Row>
      </Col>
      {open !== null && (
        <Styled with={{ colors: { surface: '#ffffff', raised: '#eceff0', line: '#c3c9cc' } }}>
          <Dialog title={open === 'new' ? 'Something to leave for' : 'Change it'} onClose={() => setOpen(null)} actions={<>{open !== 'new' && <Button kind="danger" onPress={() => { trips.remove(open); setOpen(null) }}>Remove</Button>}<Button kind="primary" off={!ready} onPress={save}>Keep</Button></>}>
            <Row w="fill" gap={8}><Input w={92} placeholder="14:30" value={draft.at} onChange={v => setDraft({ ...draft, at: v })} /><Input grow placeholder="Where to" value={draft.to} onChange={to => setDraft({ ...draft, to })} onEnter={save} /></Row>
            <Row w="fill"><Text grow>Minutes to get there</Text><Stepper value={draft.walk} min={0} max={240} step={1} onChange={walk => setDraft({ ...draft, walk })} /></Row>
          </Dialog>
        </Styled>)}
    </Side>
  )
}
