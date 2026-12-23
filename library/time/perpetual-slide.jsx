export const page = { title: 'Perpetual slide', icon: 'columns', about: 'A brass calendar that is right for every month there is', style: {
  dark: true, colors: { bg: '#12332c', surface: '#1b443b', raised: '#25564b', line: '#3d7467', text: '#f3e6c2', muted: '#a9c1ae', accent: '#d9b565', onAccent: '#1d1606' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19, xl: 25 }, radius: { control: 3, card: 3 } } }
export const samples = { './engraved': [{ id: '12-23', what: 'Our wedding day', since: 2011 }, { id: '12-06', what: 'St Nicholas, shoes by the door' }, { id: '02-29', what: 'Clem’s real birthday', since: 1996 }, { id: '06-21', what: 'Longest day' }, { id: '01-17', what: 'Grandfather came to Hull', since: 1949 }] }

const MONTHS = 'January February March April May June July August September October November December'.split(' '), DAYS = 'Mon Tue Wed Thu Fri Sat Sun'.split(' '), INK = '#3a2a0c'
const leadOf = (y, m) => (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7, daysIn = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), key = (m, d) => `${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`

export default function PerpetualSlide() {
  const n = screen.narrow, marks = useRecords('./engraved'), [Y0, M0, D0] = today().split('-').map(Number)
  const [ym, setYm] = useState(Y0 * 12 + M0 - 1)
  const [pick, setPick] = useState(D0)
  const [words, setWords] = useState('')
  const [slip, setSlip] = useState(null)
  const y = Math.floor(ym / 12), m = ym % 12, long = daysIn(y, m), lead = leadOf(y, m), day = Math.min(pick, long), mark = marks.get(key(m, day))
  const u = n ? Math.floor((screen.width - 60) / 7) : 74, v = n ? 50 : 66, W = u * 7, strip = n ? 44 : 52
  const go = t => setYm(Math.max(1583 * 12, Math.min(4000 * 12 + 11, t))), when = d => (lead + d - 1) % 7
  // Numbers never move. The strip of weekdays slides over them until the first stands under its day.
  const x = (slip ?? lead) * -u
  const slide = e => {
    const to = Math.max(0, Math.min(6, lead - e.dx / u)); if (e.phase === 'move') setSlip(to)
    if (e.phase === 'end') { setSlip(null); const want = Math.round(to); if (want !== lead) { let t = ym; for (let i = 1; i < 60; i++) if (leadOf(Math.floor((ym + i) / 12), (ym + i) % 12) === want) { t = ym + i; break } go(t) } }
  }
  const twins = []; for (let i = 1; twins.length < 5 && i < 400; i++) { const t = ym + i; if (leadOf(Math.floor(t / 12), t % 12) === lead && daysIn(Math.floor(t / 12), t % 12) === long) twins.push(t) }
  const keep = () => { if (words.trim()) marks.put(key(m, day), { what: words.trim(), since: y }); setWords('') }
  const dial = (label, value, less, more) => (
    <Row w="fill" h={n ? 52 : 60} bg={{ from: '#c79d48', via: '#efd593', to: '#b98d3a', angle: 90 }} radius={4} color={INK}>
      <Row w={48} h="fill" justify="center" label={`${label} before`} onPress={less}><Icon name="chevron-left" size={20} color={INK} stroke={2} /></Row>
      <Text grow align="center" size={n ? 24 : 29} font="didone" weight={700} color={INK}>{value}</Text>
      <Row w={48} h="fill" justify="center" label={`Next ${label.toLowerCase()}`} onPress={more}><Icon name="chevron-right" size={20} color={INK} stroke={2} /></Row>
    </Row>)
  const screw = (x, y) => <Fragment key={`${x} ${y}`}><Circle cx={x} cy={y} r={5} fill="#a67c2c" stroke="#6f4f17" strokeW={1} /><Line x1={x - 3} y1={y - 3} x2={x + 3} y2={y + 3} stroke="#5a3f10" strokeW={1.3} /></Fragment>
  const P = n ? 14 : 26, plateW = W + P * 2, plateH = v * 5 + strip + P * 2 + 8, Side = n ? Col : Row
  const plate = (
    <Stack w={plateW} h={plateH} radius={6} bg={{ from: '#e6c77d', via: '#cfa654', to: '#a87d31', angle: 145 }} shadow={{ y: 14, blur: 34, color: '#00000077' }}>
      <Draw x={0} y={0} w={plateW} h={plateH}><Rect x={5} y={5} w={plateW - 10} h={plateH - 10} r={3} stroke="#7d5a1c" strokeW={1} />{n ? [] : [[14, 14], [plateW - 14, 14], [14, plateH - 14], [plateW - 14, plateH - 14]].map(([a, b]) => screw(a, b))}</Draw>
      <Stack x={P} y={P} w={W} h={strip} clip radius={2} bg="#12332c">
        <Row x={x} y={0} w={u * 13} h={strip} motion={slip === null ? 'spring' : undefined} cursor="ew-resize" label="Weekdays: drag the strip" onDrag={slide}>
          {Array.from({ length: 13 }, (_, i) => <Col key={i} w={u} h={strip} align="center" justify="center" border="#3d7467" borders="r"><Text size={n ? 14 : 18} weight={600} color={i % 7 > 4 ? '#ffb39a' : '#f3e6c2'}>{DAYS[i % 7]}</Text></Col>)}
        </Row>
      </Stack>
      {Array.from({ length: 31 }, (_, i) => {
        const d = i + 1, gone = d > long, on = d === day, k = marks.get(key(m, d)), now = ym === Y0 * 12 + M0 - 1 && d === D0
        return (
          <Stack key={d} x={P + (i % 7) * u} y={P + strip + 8 + Math.floor(i / 7) * v} w={u} h={v} align="center" justify="center" radius={3} bg={gone ? '#a87d31' : on ? INK : undefined} onPress={gone ? undefined : () => { setPick(d); setWords('') }} label={gone ? undefined : `${DAYS[when(d)]} ${d}`}>
            {!gone && <Text size={n ? 25 : 34} font="didone" weight={700} color={on ? '#f0d797' : now ? '#8c1f12' : INK}>{d}</Text>}
            {k && !gone && <Col x={u / 2 - 3} y={v - 9} w={6} h={6} radius={3} bg={on ? '#f0d797' : '#8c1f12'} />}
          </Stack>)
      })}
      {!n && <Text x={P + u * 3 + 16} y={P + strip + 8 + v * 4 + 14} w={u * 4 - 20} size="sm" italic color="#4d3810">{long === 31 ? 'All thirty-one uncovered' : `${31 - long} covered for a month of ${long}`}</Text>}
    </Stack>)
  return (
    <Side w="fill" minH={screen.height} pad={n ? 16 : 40} gap={n ? 18 : 68} align="center" justify="center">
      <Col w={plateW} gap={14}>
        <Grid cols={n ? 1 : [plateW * 0.6, 'fill']} gap={10}>{dial('Month', MONTHS[m], () => go(ym - 1), () => go(ym + 1))}{dial('Year', y, () => go(ym - 12), () => go(ym + 12))}</Grid>
        {plate}
      </Col>
      <Col w={n ? '100%' : 360} gap={n ? 16 : 22}>
        <Col gap={2}><Text size={n ? 30 : 40} font="didone" leading={1.15}>{['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][when(day)]} {day} {MONTHS[m]}</Text><Text color="muted" onPress={() => { go(Y0 * 12 + M0 - 1); setPick(D0) }}>{ym === Y0 * 12 + M0 - 1 && day === D0 ? 'Today' : 'Back to today'}</Text></Col>
        {mark ? <Row w="fill" gap={12} align="start" pad={[0, 14]} border="line" borders="tb"><Col grow gap={2}><Text size="lg">{mark.what}</Text>{mark.since && y > mark.since && <Text color="muted">{y - mark.since} years since {mark.since}</Text>}</Col><Icon name="trash" size={17} color="muted" label="Rub out" onPress={() => marks.remove(key(m, day))} /></Row>
          : <Input placeholder="Engrave for every year" value={words} onChange={setWords} onEnter={keep} end={<Icon name="plus" size={18} label="Engrave" onPress={keep} />} />}
        <Col gap={8}><Text color="muted">The same plate serves again in</Text><Row w="fill" gap={8} wrap>{twins.map(t => <Button key={t} size="sm" kind="outline" onPress={() => go(t)}>{MONTHS[t % 12].slice(0, 3)} {Math.floor(t / 12)}</Button>)}</Row></Col>
        <Text size="sm" color="muted">Drag the weekdays sideways to jump to the next month that begins on that day.</Text>
      </Col>
    </Side>
  )
}
