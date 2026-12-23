export const page = { title: 'Dome night', icon: 'telescope', about: 'Plan which star to follow at which hour, from 45 degrees north', style: {
  dark: true, colors: { bg: '#0b0203', surface: '#170506', raised: '#2a090a', line: '#4a1212', text: '#ff6a55', muted: '#c04a3c', accent: '#ff3b2a', onAccent: '#0b0203', good: '#ff6a55', warn: '#ff8a70', bad: '#ff3b2a' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19, xl: 24, title: 32, hero: 80 }, radius: { control: 2, card: 2 } } }
// Right ascension in hours, declination in degrees.
const SKY = [['Andromeda galaxy', 0.712, 41.27], ['Double Cluster', 2.33, 57.13], ['Pleiades', 3.79, 24.12], ['Orion nebula', 5.588, -5.39], ['Crab nebula', 5.575, 22.01], ['Beehive', 8.67, 19.67], ['Leo triplet', 11.31, 13.1], ['Whirlpool', 13.5, 47.2], ['Hercules cluster', 16.695, 36.46]]
const RAD = Math.PI / 180, LAT = 45, FROM = 17, HOURS = 14, turn = (v, m) => ((v % m) + m) % m
const DAY = Date.parse(today()) / 864e5, J = DAY - 10957.5 // days since J2000 at midnight of today
// Sidereal time at an hour of local mean time, on the zero meridian.
const lst = h => turn(6.697374558 + 0.06570982441908 * (J + 0.5) + 1.00273790935 * h, 24)
const place = (ra, dec, h) => { const H = (lst(h) - ra) * 15 * RAD, d = dec * RAD, p = LAT * RAD, alt = Math.asin(Math.sin(d) * Math.sin(p) + Math.cos(d) * Math.cos(p) * Math.cos(H)), az = Math.atan2(-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(p) - Math.cos(d) * Math.sin(p) * Math.cos(H)); return { alt: alt / RAD, az: turn(az / RAD, 360) } }
const sun = h => { const n = J + 0.5 + h / 24, L = (280.46 + 0.9856474 * n) * RAD, g = (357.528 + 0.9856003 * n) * RAD, l = L + (1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD; return place(turn(Math.atan2(Math.cos(23.44 * RAD) * Math.sin(l), Math.cos(l)) / RAD / 15, 24), Math.asin(Math.sin(23.44 * RAD) * Math.sin(l)) / RAD, h).alt }
const air = alt => alt < 3 ? 20 : 1 / (Math.sin(alt * RAD) + 0.50572 * (alt + 6.07995) ** -1.6364), clock = h => `${String(Math.floor(turn(h, 24))).padStart(2, '0')}:${String(Math.floor(turn(h, 1) * 60 + 0.01)).padStart(2, '0')}`

export default function DomeNight() {
  const n = screen.narrow
  const [plan, setPlan] = useSaved('plan', { 19: 0, 20: 0, 21: 2, 22: 4, 23: 3 })
  const [pick, setPick] = useState(3)
  const [h, setH] = useState(22.5)
  const [open, setOpen] = useState(true)
  const slots = Array.from({ length: HOURS }, (_, i) => FROM + i), dark = x => sun(x + 0.5) < -12, up = place(SKY[pick][1], SKY[pick][2], h)
  const kept = slots.filter(x => plan[x] !== undefined && plan[x] !== null), quality = kept.length ? kept.reduce((a, x) => a + 1 / air(place(SKY[plan[x]][1], SKY[plan[x]][2], x + 0.5).alt), 0) / kept.length : 0
  const put = x => { if (plan[x] === pick) { setPlan({ ...plan, [x]: null }); return } const alt = place(SKY[pick][1], SKY[pick][2], x + 0.5).alt; if (alt < 15) { app.notify(`${SKY[pick][0]} stands at ${Math.round(alt)}° then, behind the trees`); return } setPlan({ ...plan, [x]: pick }); setH(x + 0.5) }
  const best = () => { const next = {}; slots.filter(dark).forEach(x => { const l = SKY.map((s, i) => [place(s[1], s[2], x + 0.5).alt - Object.values(next).filter(v => v === i).length * 14, i]).sort((a, b) => b[0] - a[0]); next[x] = l[0][1] }); setPlan(next) }
  const move = e => setH(Math.max(FROM, Math.min(FROM + HOURS, FROM + (e.x - 38) / (e.w - 40) * HOURS)))
  const chart = ({ w, h: tall }) => {
    const L = 38, B = tall - 26, X = v => L + (v - FROM) / HOURS * (w - L - 2), Y = a => B - a / 90 * (B - 8), steps = Array.from({ length: 85 }, (_, i) => FROM + i / 6)
    return (<>
      {slots.map(x => <Rect key={x} x={X(x)} y={8} w={X(x + 1) - X(x) + 0.5} h={B - 8} fill="accent" opacity={Math.max(0, Math.min(0.32, (sun(x + 0.5) + 18) / 60))} />)}
      {[0, 30, 60, 90].map(a => <Fragment key={a}><Line x1={L} x2={w} y1={Y(a)} y2={Y(a)} stroke="line" strokeW={a ? 1 : 2} /><Label x={L - 7} y={Y(a) + (a === 90 ? 5 : 0)} anchor="end" base="middle" size={13} color="muted">{a}°</Label></Fragment>)}
      <Rect x={L} y={Y(15)} w={w - L} h={Y(0) - Y(15)} fill="line" opacity={0.45} /><Label x={w - 8} y={Y(5)} anchor="end" size={13} color="muted">trees</Label>
      {slots.map((x, i) => (!n || i % 3 === 0) && <Label key={x} x={X(x)} y={tall - 6} anchor={i ? 'center' : 'start'} size={13} color="muted">{turn(x, 24)}h</Label>)}
      {SKY.map(([name, ra, dec], i) => i !== pick && <Path key={name} d={steps.map((v, j) => `${j ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(Math.max(-3, place(ra, dec, v).alt)).toFixed(1)}`).join('')} stroke="muted" strokeW={1} opacity={0.55} />)}
      <Path d={steps.map((v, j) => `${j ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(Math.max(-3, place(SKY[pick][1], SKY[pick][2], v).alt)).toFixed(1)}`).join('')} stroke="accent" strokeW={3.5} />
      {kept.map(x => <Line key={x} x1={X(x) + 2} x2={X(x + 1) - 2} y1={Y(Math.max(0, place(SKY[plan[x]][1], SKY[plan[x]][2], x + 0.5).alt))} y2={Y(Math.max(0, place(SKY[plan[x]][1], SKY[plan[x]][2], x + 0.5).alt))} stroke="text" strokeW={7} cap="butt" />)}
      <Line x1={X(h)} x2={X(h)} y1={8} y2={B} stroke="text" strokeW={1.5} /><Circle cx={X(h)} cy={Y(Math.max(0, up.alt))} r={7} fill="bg" stroke="text" strokeW={3} />
    </>)
  }
  const S = n ? 230 : 290, c = S / 2, R = c - 18, sky = (alt, az) => [c - Math.sin(az * RAD) * R * (1 - alt / 90), c - Math.cos(az * RAD) * R * (1 - alt / 90)], [sx, sy] = sky(Math.max(0, up.alt), up.az)
  return (
    <Col w="fill" minH={screen.height} pad={n ? 12 : [40, 28]} gap={n ? 16 : 22} justify="center">
      <Row w="fill" gap={n ? 16 : 48} wrap={n} justify="center">
        <Draw w={S} h={S} label="The sky above the dome">
          <Circle cx={c} cy={c} r={R} fill="surface" stroke="muted" strokeW={2} />{[30, 60].map(a => <Circle key={a} cx={c} cy={c} r={R * (1 - a / 90)} stroke="line" strokeW={1} />)}
          {open && up.alt > 0 && <Path d={`M${c} ${c}L${c - Math.sin((up.az - 11) * RAD) * R} ${c - Math.cos((up.az - 11) * RAD) * R}A${R} ${R} 0 0 0 ${c - Math.sin((up.az + 11) * RAD) * R} ${c - Math.cos((up.az + 11) * RAD) * R}Z`} fill="raised" />}
          {SKY.map(([name, ra, dec], i) => { const p = place(ra, dec, h); if (p.alt < 0) return null; const [x, y] = sky(p.alt, p.az); return <Fragment key={name}><Circle cx={x} cy={y} r={3.5} fill="muted" /><Circle cx={x} cy={y} r={14} fill="bg" opacity={0.01} onPress={() => setPick(i)} /></Fragment> })}
          {up.alt > 0 && <Circle cx={sx} cy={sy} r={8} stroke="text" strokeW={3} />}
          {['N', 'E', 'S', 'W'].map((w, i) => <Label key={w} x={c + [0, -1, 0, 1][i] * (c - 7)} y={c + [-1, 0, 1, 0][i] * (c - 8)} anchor="center" base="middle" size={14} color="muted">{w}</Label>)}
        </Draw>
        <Col grow gap={8} minW={n ? 320 : 0}>
          <Row w="fill" align="end" gap={14}><Text size={n ? 64 : 96} weight={500} leading={0.95}>{clock(h)}</Text><Text color="muted" size="lg">{sun(h) > -0.8 ? 'day' : sun(h) > -12 ? 'twilight' : sun(h) > -18 ? 'nearly dark' : 'dark'}</Text></Row>
          <Text size={n ? 26 : 34} weight={500} leading={1.1}>{SKY[pick][0]}</Text>
          <Text size="lg" color="muted">{up.alt > 0 ? `${Math.round(up.alt)}° high towards ${Math.round(up.az)}°. Its light crosses ${up.alt < 3 ? 'far too much air' : `${air(up.alt).toFixed(2)} airs`}.` : 'Under the horizon at this hour.'}</Text>
          <Row gap={8} wrap><Button kind="primary" onPress={best}>Plan the best hours</Button><Button kind="outline" onPress={() => setPlan({})}>Clear the plan</Button><Button kind="outline" onPress={() => setOpen(!open)}>{open ? 'Close the slit' : 'Open the slit'}</Button></Row>
        </Col>
        <Col w={n ? '100%' : 250} gap={0}>{SKY.map(([name], i) => <Row key={name} w="fill" minH={n ? 40 : 30} pad={[8, 0]} bg={i === pick ? 'raised' : undefined} onPress={() => setPick(i)} label={name}><Text grow color={i === pick ? 'text' : 'muted'} lines={1}>{name}</Text><Text color="muted">{slots.filter(x => plan[x] === i).length || ''}{slots.some(x => plan[x] === i) ? ' h' : ''}</Text></Row>)}</Col>
      </Row>
      <Draw w="fill" h={n ? 230 : 280} label="Height over the night. Drag through the hours" cursor="ew-resize" onPress={move} onDrag={move}>{chart}</Draw>
      <Grid cols={n ? 7 : HOURS} gap={4}>{slots.map(x => { const v = plan[x], has = v !== undefined && v !== null; return <Col key={x} h={62} pad={[6, 5]} justify="between" border={v === pick ? 'text' : dark(x) ? 'line' : 'line/40'} bg={has ? 'raised' : undefined} onPress={() => put(x)} label={`${turn(x, 24)}h, ${has ? SKY[v][0] : 'free'}`}><Text size="sm" color="muted">{turn(x, 24)}h</Text><Text size={12} leading={1.05} lines={2} weight={500}>{has ? SKY[v][0].split(' ')[0] : ''}</Text></Col> })}</Grid>
      <Text color="muted">{kept.length ? `${kept.length} hours planned, at ${Math.round(quality * 100)}% of the light of a star overhead.` : 'Choose a star, then press the hours you will follow it.'}</Text>
    </Col>
  )
}
