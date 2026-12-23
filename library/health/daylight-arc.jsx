export const page = { title: 'Daylight', icon: 'sun', about: 'Mark the part of the day you were outside', style: {
  dark: false, colors: { bg: '#f7dfb4', surface: '#fff4dc', raised: '#f0cf98', line: '#d8b06e', text: '#2c2140', muted: '#6d5a68', accent: '#e8622c', onAccent: '#fff7ea' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { sm: 13, md: 15, lg: 18 }, radius: { control: 20, card: 20 } } }

export const samples = { './walks': [{ day: today(), from: 515, to: 545 }, { day: today(-1), from: 720, to: 765 }, { day: today(-1), from: 905, to: 925 }, { day: today(-2), from: 500, to: 520 }, { day: today(-3), from: 660, to: 800 }, { day: today(-4), from: 750, to: 780 }, { day: today(-6), from: 600, to: 735 }] }
const clock = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`
const long = x => { const m = Math.round(x); return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m} min` }
// Length of the day from the date and how far north one lives, by the sun's own clock.
const sun = (day, north) => {
  const n = Math.round((new Date(day + 'T12:00:00Z') - new Date(day.slice(0, 4) + '-01-01T12:00:00Z')) / 864e5) + 1, tilt = -23.44 * Math.cos((n + 10) * 2 * Math.PI / 365) * Math.PI / 180
  const c = Math.max(-1, Math.min(1, -Math.tan(north * Math.PI / 180) * Math.tan(tilt))), half = Math.acos(c) * 720 / Math.PI
  return [Math.max(0, 720 - half), Math.min(1439, 720 + half), 90 - Math.abs(north - tilt * 180 / Math.PI)]
}

export default function Daylight() {
  const walks = useRecords('./walks')
  const [north, setNorth] = useSaved('north', 51)
  const [back, setBack] = useState(0)
  const [draft, setDraft] = useState(null)
  const day = today(-back), [rise, set, high] = sun(day, north), narrow = screen.narrow, W = screen.width, H = narrow ? 480 : Math.min(560, screen.height - 210), ground = H - 74
  const list = walks.where({ day }).by('from'), light = l => l.reduce((a, w) => a + Math.max(0, Math.min(w.to, set) - Math.max(w.from, rise)), 0), sum = light(list), d = new Date(now()), minute = d.getHours() * 60 + d.getMinutes()
  const x = m => W * 0.04 + (m - 300) / 960 * W * 0.92, tall = (ground - (narrow ? 170 : 150)) * Math.min(1, 0.35 + Math.max(0, high) / 90)
  const y = m => { const mid = (rise + set) / 2, half = Math.max(1, (set - rise) / 2), k = (m - mid) / half; return Math.abs(k) <= 1 ? ground - tall * Math.cos(k * Math.PI / 2) : ground + Math.min(60, (Math.abs(k) - 1) * 90) }
  const line = (a, b) => { const n = Math.max(2, Math.ceil((b - a) / 10)); return Array.from({ length: n + 1 }, (_, i) => { const m = a + (b - a) * i / n; return [x(m), y(m)] }) }
  const minuteAt = e => Math.round(Math.max(300, Math.min(1260, 300 + (e.x - W * 0.04) / (W * 0.92) * 960)) / 5) * 5
  const drag = e => {
    const m = minuteAt(e)
    if (e.phase === 'start') setDraft([m, m]); else if (e.phase === 'move') setDraft(s => [s ? s[0] : m, m])
    else { const [a, b] = [Math.min(draft?.[0] ?? m, m), Math.max(draft?.[0] ?? m, m)]; if (b - a >= 5) { const touch = list.filter(w => w.from <= b && w.to >= a); touch.forEach(w => walks.remove(w.id)); walks.add({ day, from: Math.min(a, ...touch.map(w => w.from)), to: Math.max(b, ...touch.map(w => w.to)) }) } setDraft(null) }
  }
  const here = back ? null : Math.max(300, Math.min(1260, minute)), week = Array.from({ length: 7 }, (_, i) => light(walks.where({ day: today(i - 6) })))
  const hill = (base, amp, k) => `M0 ${H}` + Array.from({ length: 25 }, (_, i) => `L${(i / 24 * W).toFixed(0)} ${(base + Math.sin(i / 24 * k + k) * amp).toFixed(1)}`).join('') + `L${W} ${H}Z`
  const a = draft && Math.min(...draft), b = draft && Math.max(...draft)
  return (
    <Col w="fill" minH={screen.height}>
      <Stack w="fill" h={H} clip bg={{ from: '#8cc4e8', via: '#fbe3b0', to: '#f6b97a', angle: 180 }}>
        <Draw x={0} y={0} w={W} h={H} onDrag={drag} label="The sun's path. Drag along it to mark time outside" cursor="pointer">
          <Poly points={line(300, 1260)} stroke="#ffffff" strokeW={2} dash={[2, 9]} opacity={0.9} />
          <Poly points={line(Math.max(300, rise), Math.min(1260, set))} stroke="#ffffff" strokeW={narrow ? 12 : 16} opacity={0.65} />
          {list.map(w => <Poly key={w.id} points={line(w.from, w.to)} stroke="accent" strokeW={narrow ? 12 : 16} />)}
          {draft && b > a && <Poly points={line(a, b)} stroke="accent" strokeW={narrow ? 20 : 26} opacity={0.6} />}
          {here !== null && <><Circle cx={x(here)} cy={y(here)} r={narrow ? 34 : 48} fill="#ffffff" opacity={0.35} /><Circle cx={x(here)} cy={y(here)} r={narrow ? 21 : 30} fill="#fffbe8" stroke="accent" strokeW={3} /></>}
          <Path d={hill(ground, 9, 5)} fill="#5f8a6b" /><Path d={hill(ground + 26, 8, 8)} fill="#3f6b5a" />
          {[360, 540, 720, 900, 1080].map(m => <Label key={m} x={x(m)} y={H - 14} anchor="center" size={13} weight={700} color="#ffffff">{clock(m)}</Label>)}
          {set > rise && [rise, set].map((m, i) => m > 300 && m < 1260 && <Label key={i} x={x(m)} y={ground - (narrow ? 26 : 30)} anchor={i ? 'start' : 'end'} size={13} weight={700} color="text">{` ${clock(m)} `}</Label>)}
          {draft && <Label x={x((a + b) / 2)} y={Math.min(y(a), y(b)) - 34} anchor="center" size={16} weight={800} color="text">{`${clock(a)} to ${clock(b)}`}</Label>}
        </Draw>
        <Col x={narrow ? 18 : 60} y={narrow ? 18 : 34} gap={0}><Text size={narrow ? 50 : 84} weight={800} leading={1} track={-2}>{long(sum)}</Text><Text weight={700}>of daylight outside {back ? (back === 1 ? 'yesterday' : `${back} day${back === 1 ? '' : 's'} ago`) : 'today'}</Text></Col>
      </Stack>
      <Row w="fill" gap={narrow ? 18 : 60} pad={narrow ? [16, 20] : [60, 28]} wrap align="start">
        <Row gap={narrow ? 8 : 14} align="end">{week.map((v, i) => { const r = 8 + Math.min(1, v / 150) * (narrow ? 32 : 46), on = i === 6 - back; return (
          <Col key={i} w={narrow ? 42 : 62} h={narrow ? 74 : 92} align="center" justify="between" onPress={() => setBack(6 - i)} label={`${6 - i} day${(6 - i) === 1 ? '' : 's'} ago, ${long(v)}`}><Stack w={narrow ? 42 : 62} h={narrow ? 48 : 62} align="center" justify="center"><Col w={r} h={r} radius={40} bg={on ? 'accent' : v ? '#f2a03c' : 'line'} motion="spring" /></Stack><Text size="sm" weight={on ? 800 : 600} color={on ? 'text' : 'muted'}>{'SMTWTFS'[new Date(today(i - 6) + 'T12:00:00Z').getUTCDay()]}</Text></Col>) })}</Row>
        <Col grow minW={narrow ? 350 : 260} gap={10}>
          <Row w="fill" gap={8} wrap>{list.map(w => <Row key={w.id} h={40} gap={8} pad={[14, 0]} radius={20} bg="surface" onPress={() => walks.remove(w.id)} label={`Remove ${clock(w.from)}`}><Text weight={700} size="sm">{clock(w.from)} to {clock(w.to)}</Text><Icon name="trash" size={14} color="muted" /></Row>)}{!list.length && <Text color="muted">Drag along the sun's path to mark when you were out.</Text>}</Row>
          <Row w="fill" gap={12}><Text size="sm" color="muted" w={210} tip="The sun's own time. Summer time and your place in the time zone can move it by an hour or two">Home at {Math.abs(north)}° {north < 0 ? 'south' : 'north'}, by sun time</Text><Col grow><Slider label="Latitude" min={-60} max={66} value={north} onChange={setNorth} /></Col></Row>
        </Col>
      </Row>
    </Col>
  )
}
