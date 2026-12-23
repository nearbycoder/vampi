export const page = { title: 'Sun on the floor', icon: 'sun', about: 'Where the light falls in a room, hour by hour', style: {
  dark: false, colors: { bg: '#f3e6d2', surface: '#fbf3e4', raised: '#e8d5b8', line: '#d3bb97', text: '#3a2414', muted: '#7d6148', accent: '#c25a1c', onAccent: '#fff6e8', bad: '#a8321f' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 99, card: 0 }, sizes: { sm: 14, md: 16 } } }
const MON = 'January February March April May June July August September October November December'.split(' '), DIRS = ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'], RAD = Math.PI / 180
// Height and bearing of the sun, in degrees, at a sun time of the 21st of a month.
const sunAt = (month, hour, lat) => {
  const dec = 23.44 * Math.sin(2 * Math.PI * (284 + month * 30.4 + 21) / 365) * RAD, f = lat * RAD, t = (hour - 12) * 15 * RAD
  const alt = Math.asin(Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(t))
  return { alt: alt / RAD, bearing: 180 + Math.atan2(Math.sin(t), Math.cos(t) * Math.sin(f) - Math.tan(dec) * Math.cos(f)) / RAD }
}
// The patch of light: the four corners of the window, carried down to the floor. The window is in the wall at the top.
const patch = (r, sun) => {
  const d = (sun.bearing - r.faces * 45) * RAD; if (sun.alt < 1 || Math.cos(d) < 0.03) return null
  const k = 1 / Math.tan(sun.alt * RAD), at = (x, z) => [x - z * k * Math.sin(d), z * k * Math.cos(d)], a = r.at - r.win / 2, b = r.at + r.win / 2
  return [at(a, r.sill), at(b, r.sill), at(b, r.head), at(a, r.head)]
}
const holds = (p, x, y) => { let odd = false; for (let i = 0, j = 3; i < 4; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) odd = !odd; return odd }
const clock = h => `${Math.floor(h)}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}`, STEPS = Array.from({ length: 65 }, (_, i) => 5 + i / 4)

export default function SunOnTheFloor() {
  const [r, setR] = useSaved('room', { w: 420, d: 360, at: 230, win: 180, sill: 60, head: 220, faces: 4, lat: 51 })
  const [chair, setChair] = useSaved('chair', { x: 290, y: 255 })
  const [month, setMonth] = useState(+today().slice(5, 7) - 1)
  const [hour, setHour] = useState(11)
  const [run, setRun] = useState(false)
  useInterval(() => setHour(h => h >= 21 ? 5 : h + 0.25), run ? 140 : null)
  const sun = sunAt(month, hour, r.lat), light = patch(r, sun), day = STEPS.map(h => ({ h, p: patch(r, sunAt(month, h, r.lat)), up: sunAt(month, h, r.lat).alt > 0 }))
  const inRoom = p => p && p.some((_, i) => { const x = (p[i][0] + p[(i + 2) % 4][0]) / 2, y = Math.min(p[0][1], p[2][1]); return y < r.d && x > -r.win && x < r.w + r.win }), warm = day.filter(s => s.p && holds(s.p, chair.x, chair.y)), lit = day.filter(s => inRoom(s.p))
  const wide = screen.narrow ? screen.width - 32 : Math.min(690, (screen.height - 240) * r.w / r.d), s = wide / r.w, high = r.d * s, night = sun.alt < 0, now0 = light && holds(light, chair.x, chair.y)
  const from = warm[0]?.h, until = warm.at(-1)?.h, set = v => setR({ ...r, ...v })
  const move = e => setChair({ x: Math.max(25, Math.min(r.w - 25, e.x / e.w * r.w)), y: Math.max(25, Math.min(r.d - 25, (e.y - 16) / (e.h - 16) * r.d)) })
  const room = (
    <Col w={wide} gap={18}>
      <Draw w={wide} h={high + 16} onDrag={move} onPress={move} label="The room from above, with a chair" cursor="pointer">
        <Rect x={0} y={16} w={wide} h={high} fill={night ? '#5b4a44' : '#cf9f68'} motion="smooth" />
        <Path d={Array.from({ length: Math.floor(r.w / 20) }, (_, i) => `M${(i + 1) * 20 * s} 16V${high + 16}`).join('') + Array.from({ length: 42 }, (_, i) => `M${(i % 21) * 20 * s} ${16 + ((i * 83) % 100) / 100 * high}h${20 * s}`).join('')} stroke={night ? '#4c3d38' : '#ba8a55'} strokeW={1} />
        {light && <Poly closed points={light.map(([x, y]) => [x * s, 16 + y * s])} fill="#fff0b8" opacity={0.82} />}
        {light && <Path d={`M${(light[0][0] + light[1][0]) / 2 * s} ${16 + light[0][1] * s}L${(light[2][0] + light[3][0]) / 2 * s} ${16 + light[2][1] * s}M${(light[0][0] + light[3][0]) / 2 * s} ${16 + (light[0][1] + light[3][1]) / 2 * s}L${(light[1][0] + light[2][0]) / 2 * s} ${16 + (light[1][1] + light[2][1]) / 2 * s}`} stroke="#cf9f68" strokeW={4 * s} />}
        <Rect x={0} y={0} w={wide} h={16} fill="text" /><Rect x={(r.at - r.win / 2) * s} y={3} w={r.win * s} h={10} fill={night ? '#8fa3b8' : '#fff0b8'} />
        <Rect x={(chair.x - 30) * s} y={16 + (chair.y - 30) * s} w={60 * s} h={60 * s} r={12 * s} fill={now0 ? 'accent' : '#7a4a2a'} motion="smooth" /><Rect x={(chair.x - 20) * s} y={16 + (chair.y - 18) * s} w={40 * s} h={42 * s} r={7 * s} fill="#ffffff2e" />
      </Draw>
      <Draw w={wide} h={64} label="Hour of the day" onPress={e => { setRun(false); setHour(Math.round((5 + e.x / e.w * 16) * 4) / 4) }} onDrag={e => setHour(Math.max(5, Math.min(21, Math.round((5 + e.x / e.w * 16) * 4) / 4)))} cursor="pointer">
        {day.map(q => { const x = (q.h - 5) / 16 * wide; return <Rect key={q.h} x={x} y={18} w={wide / 64 + 0.5} h={18} fill={warm.includes(q) ? 'accent' : lit.includes(q) ? '#f0b64e' : q.up ? 'raised' : '#8b7568'} /> })}
        {[6, 9, 12, 15, 18].map(h => <Label key={h} x={(h - 5) / 16 * wide} y={56} anchor="center" size={13} color="muted">{h}</Label>)}
        <Rect x={(hour - 5) / 16 * wide - 2} y={8} w={4} h={36} r={2} fill="text" />
      </Draw>
    </Col>
  )
  const Flow = screen.narrow ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={screen.narrow ? 22 : 64} pad={screen.narrow ? [16, 20] : [40, 28]}>
      {room}
      <Col w={screen.narrow ? 'fill' : 330} gap={screen.narrow ? 18 : 24}>
        <Row w="fill" align="end" gap={12}><Text grow size={screen.narrow ? 60 : 84} weight={300} leading={1} track={-3}>{clock(hour)}</Text><Button size="lg" icon={run ? 'pause' : 'play'} label={run ? 'Stop' : 'Run the day'} onPress={() => setRun(!run)} /></Row>
        <Text size={19} leading={1.35}>{warm.length ? `The chair is in the sun from ${clock(from)} to ${clock(until + 0.25)}.` : lit.length ? 'The sun comes in, but never reaches the chair.' : 'No sun comes through this window all day.'}{sun.alt > 0 ? ` The sun stands ${Math.round(sun.alt)}° high.` : ' The sun is down.'}</Text>
        <Grid cols={6} gap={4}>{MON.map((m, i) => <Stack key={m} h={screen.narrow ? 40 : 34} radius={99} align="center" justify="center" bg={i === month ? 'text' : undefined} onPress={() => setMonth(i)} label={m}><Text size="sm" weight={500} color={i === month ? 'bg' : 'text'}>{m.slice(0, 3)}</Text></Stack>)}</Grid>
        <Col w="fill" gap={10}>
          <Row w="fill"><Text grow>Window faces</Text><Select value={r.faces} options={DIRS.map((label, value) => ({ value, label }))} onChange={faces => set({ faces })} /></Row>
          {[['win', 'Window, cm wide', 40, r.w - 20, 10], ['at', 'Its middle, cm in', 30, r.w - 30, 10], ['w', 'Room, cm wide', 200, 800, 10], ['d', 'Room, cm deep', 200, 800, 10], ['lat', 'Degrees north', 0, 66, 1]].map(([k, l, min, max, step]) => <Row key={k} w="fill"><Text grow>{l}</Text><Stepper value={r[k]} min={min} max={max} step={step} onChange={v => set({ [k]: v })} /></Row>)}
        </Col>
      </Col>
    </Flow>
  )
}
