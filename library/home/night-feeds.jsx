export const page = { title: 'Night feeds', icon: 'baby', about: 'Feeds, sleep and nappies, with one thumb in the dark', style: {
  dark: true, colors: { bg: '#17110f', surface: '#211916', raised: '#2e2420', line: '#43352f', text: '#f0dfd2', muted: '#b39c8d', accent: '#e8a06a', onAccent: '#22140b', good: '#8fae9a', warn: '#d8bd7a', bad: '#e58c7c' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 22, card: 26 }, sizes: { sm: 14, md: 16 } } }
const T = (d, h, m) => new Date(`${today(d)}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`).getTime()
export const samples = { './log': [
  { kind: 'sleep', at: T(-1, 19, 40), end: T(-1, 23, 5) }, { kind: 'feed', at: T(-1, 23, 10), side: 'Left' }, { kind: 'sleep', at: T(-1, 23, 40), end: T(0, 3, 15) }, { kind: 'feed', at: T(0, 3, 20), side: 'Right' }, { kind: 'nappy', at: T(0, 3, 40), what: 'Wet' },
  { kind: 'sleep', at: T(0, 3, 55), end: T(0, 6, 50) }, { kind: 'feed', at: T(0, 7, 0), side: 'Left' }, { kind: 'nappy', at: T(0, 7, 25), what: 'Both' }, { kind: 'sleep', at: T(0, 8, 35), end: T(0, 9, 10) },
  { kind: 'feed', at: T(-1, 12, 15), side: 'Left' }, { kind: 'feed', at: T(-1, 15, 30), side: 'Right' }, { kind: 'sleep', at: T(-1, 13, 10), end: T(-1, 15, 0) }, { kind: 'nappy', at: T(-1, 15, 50), what: 'Wet' }, { kind: 'feed', at: T(-1, 18, 50), side: 'Left' }] }
const INK = { feed: 'accent', sleep: '#7f8fc9', nappy: 'good' }, DAY = 864e5
const clock = t => { const d = new Date(t); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }
const span = ms => { const m = Math.max(0, Math.round(ms / 6e4)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ''}`.trim() }
const angle = t => { const d = new Date(t); return (d.getHours() * 60 + d.getMinutes()) / 4 - 90 }

function Clock({ log, t, asleep, size, children }) {
  const c = size / 2, r = c - 34, p = (a, q) => [c + Math.cos(a * Math.PI / 180) * q, c + Math.sin(a * Math.PI / 180) * q]
  return (
    <Stack w={size} h={size} align="center" justify="center">
      <Draw x={0} y={0} w={size} h={size} label="The last 24 hours">
        <Circle cx={c} cy={c} r={r} stroke="raised" strokeW={26} />
        {log.filter(e => e.kind === 'sleep').map(e => { const a = Math.max(e.at, t - DAY + 6e5), b = e.end ?? t; return b > a && <Arc key={e.id} cx={c} cy={c} r={r} from={angle(a)} to={angle(a) + Math.min(359, (b - a) / DAY * 360)} stroke={INK.sleep} strokeW={26} cap="butt" opacity={e.end ? 0.8 : 1} /> })}
        {log.filter(e => e.kind !== 'sleep').map(e => { const [x, y] = p(angle(e.at), e.kind === 'feed' ? r : r - 24); return <Circle key={e.id} cx={x} cy={y} r={e.kind === 'feed' ? 7 : 4} fill={INK[e.kind]} stroke="bg" strokeW={2} /> })}
        {[0, 3, 6, 9, 12, 15, 18, 21].map(h => { const [x, y] = p(h * 15 - 90, c - 9); return <Label key={h} x={x} y={y} anchor="center" base="middle" size={13} color="muted">{h}</Label> })}
        <Line x1={p(angle(t), r - 18)[0]} y1={p(angle(t), r - 18)[1]} x2={p(angle(t), r + 18)[0]} y2={p(angle(t), r + 18)[1]} stroke="text" strokeW={2.5} />
      </Draw>
      {children}
    </Stack>
  )
}

export default function NightFeeds() {
  const log = useRecords('./log', { sort: '-at' })
  const t = useNow(15000)
  const [open, setOpen] = useState(null)
  const recent = log.filter(e => (e.end ?? t) > t - DAY), sleeping = log.find(e => e.kind === 'sleep' && !e.end), woke = log.find(e => e.kind === 'sleep' && e.end)
  const fed = log.find(e => e.kind === 'feed'), next = fed?.side === 'Left' ? 'Right' : 'Left', slept = recent.filter(e => e.kind === 'sleep').reduce((a, e) => a + (e.end ?? t) - Math.max(e.at, t - DAY), 0)
  const one = log.get(open), move = min => log.put(one.id, { at: one.at + min * 6e4, ...(one.end && one.end < one.at + min * 6e4 ? { end: one.at + min * 6e4 } : {}) })
  const doze = () => sleeping ? log.put(sleeping.id, { end: t }) : log.add({ kind: 'sleep', at: t })
  const size = screen.narrow ? Math.min(350, screen.width - 32) : 480
  const Big = ({ icon, words, about, ink, onPress }) => (
    <Row w="fill" grow={1} minH={screen.narrow ? 74 : 88} gap={16} pad={[22, 12]} bg="surface" radius={24} onPress={onPress} hover={{ bg: 'raised' }} label={words}>
      <Icon name={icon} size={26} color={ink} /><Col grow gap={0}><Text size={19} weight={700}>{words}</Text><Text size="sm" color="muted" lines={1}>{about}</Text></Col><Icon name="plus" size={20} color="muted" />
    </Row>
  )
  return (
    <Row w="fill" minH={screen.height} wrap={screen.narrow} justify="center" align="center" gap={screen.narrow ? 20 : 70} pad={screen.narrow ? [16, 16] : 40}>
      <Clock log={recent} t={t} size={size}>
        <Col w="hug" align="center" gap={0}>
          <Text color="muted">{sleeping ? 'Asleep for' : 'Awake for'}</Text>
          <Text size={screen.narrow ? 40 : 54} weight={800} leading={1.1} color={sleeping ? INK.sleep : 'text'}>{span(t - (sleeping?.at ?? woke?.end ?? t))}</Text>
          <Text color="muted">{fed ? `Fed ${span(t - fed.at)} ago` : 'No feed yet'}</Text>
        </Col>
      </Clock>
      <Col w={screen.narrow ? 'fill' : 430} gap={12}>
        <Big icon="drop" ink={INK.feed} words={`Feed, ${next.toLowerCase()} side`} about={fed ? `Last on the ${fed.side.toLowerCase()} at ${clock(fed.at)}` : 'Sides take turns'} onPress={() => log.add({ kind: 'feed', at: t, side: next })} />
        <Big icon={sleeping ? 'sun' : 'moon'} ink={INK.sleep} words={sleeping ? 'Awake now' : 'Asleep now'} about={`${span(slept)} of sleep in the last day`} onPress={doze} />
        <Big icon="baby" ink={INK.nappy} words="Nappy" about={`${recent.filter(e => e.kind === 'nappy').length} in the last day`} onPress={() => setOpen(log.add({ kind: 'nappy', at: t, what: 'Wet' }))} />
        <Col w="fill" gap={0} pad={[10, 6, 0, 6]}>
          {log.slice(0, 5).map(e => (
            <Row key={e.id} w="fill" h={42} gap={14} onPress={() => setOpen(e.id)} label={`Change ${e.kind} at ${clock(e.at)}`}>
              <Col w={8} h={8} radius={4} bg={INK[e.kind]} /><Text w={50}>{clock(e.at)}</Text>
              <Text grow lines={1}>{e.kind === 'feed' ? `Feed, ${e.side.toLowerCase()}` : e.kind === 'nappy' ? `Nappy, ${e.what.toLowerCase()}` : e.end ? `Slept ${span(e.end - e.at)}` : 'Asleep'}</Text><Icon name="chevron-right" size={15} color="muted" />
            </Row>
          ))}
        </Col>
      </Col>
      {one && (
        <Dialog title={{ feed: 'Feed', sleep: 'Sleep', nappy: 'Nappy' }[one.kind]} onClose={() => setOpen(null)} actions={<><Button kind="danger" icon="trash" onPress={() => { log.remove(one.id); setOpen(null) }}>Remove</Button><Space /><Button kind="primary" onPress={() => setOpen(null)}>Done</Button></>}>
          <Row w="fill" gap={8} wrap><Text size={34} weight={800} grow minW={104}>{clock(one.at)}</Text>{[-15, -5, 5].map(m => <Button key={m} onPress={() => move(m)}>{m > 0 ? `+${m}` : `${m}`.replace('-', '−')} min</Button>)}</Row>
          {one.kind === 'feed' && <Choice wide value={one.side} options={['Left', 'Right', 'Bottle']} onChange={side => log.put(one.id, { side })} />}
          {one.kind === 'nappy' && <Choice wide value={one.what} options={['Wet', 'Dirty', 'Both']} onChange={what => log.put(one.id, { what })} />}
          {one.end && <Text color="muted">Until {clock(one.end)}, {span(one.end - one.at)}</Text>}
        </Dialog>
      )}
    </Row>
  )
}
