export const page = { title: 'Bent light', icon: 'glasses', about: 'Aim a beam at water, glass or diamond', style: {
  dark: true, colors: { bg: '#050607', surface: '#0d1114', raised: '#171d22', line: '#2a343c', text: '#f2f6f8', muted: '#8d9ba6', accent: '#ff3b3b', onAccent: '#1a0000' },
  fonts: { body: 'mono', title: 'mono' }, sizes: { xs: 11, sm: 12, md: 13, lg: 15, xl: 20, title: 28, hero: 64 }, radius: { control: 0, card: 0 } } }

const STUFF = { Air: [1.0003, '#050607'], Ice: [1.31, '#0f2a38'], Water: [1.333, '#0a2f4a'], Oil: [1.47, '#3a3110'], Glass: [1.52, '#17323a'], Diamond: [2.417, '#2a2540'] }
const RAD = Math.PI / 180
// Snell for the angle, Fresnel for how much light turns back, averaged over both ways light can swing.
function cross(n1, n2, deg) {
  const a = deg * RAD, s = n1 / n2 * Math.sin(a)
  if (s >= 1) return { out: null, back: 1 }
  const b = Math.asin(s), ca = Math.cos(a), cb = Math.cos(b), r1 = (n1 * ca - n2 * cb) / (n1 * ca + n2 * cb), r2 = (n1 * cb - n2 * ca) / (n1 * cb + n2 * ca)
  return { out: b / RAD, back: (r1 * r1 + r2 * r2) / 2 }
}

export default function SnellProtractor() {
  const n = screen.narrow, high = n ? 500 : screen.height
  const [from, setFrom] = useSaved('from', 'Air')
  const [into, setInto] = useSaved('into', 'Water')
  const [deg, setDeg] = useSaved('angle', 52)
  const n1 = STUFF[from][0], n2 = STUFF[into][0], { out, back } = cross(n1, n2, deg), edge = n1 > n2 ? Math.asin(n2 / n1) / RAD : null, still = Math.atan(n2 / n1) / RAD
  const aim = e => { const cx = e.w * (n ? 0.5 : 0.42), a = Math.atan2(cx - e.x, Math.abs(e.h / 2 - e.y)) / RAD; setDeg(Math.max(0, Math.min(89, Math.round(Math.abs(a) * 2) / 2))) }
  const table = ({ w, h }) => {
    const cx = w * (n ? 0.5 : 0.42), cy = h / 2, R = Math.min(w * (n ? 0.4 : 0.34), h * 0.4), L = Math.hypot(w, h), at = (a, q) => [cx + Math.sin(a * RAD) * q, cy - Math.cos(a * RAD) * q], to = (a, q) => at(a, q).map(v => v.toFixed(1)).join(' ')
    const beam = (a, light, key) => light > 0.004 && <Fragment key={key}><Path d={`M${cx} ${cy}L${to(a, L)}`} stroke="accent" strokeW={18} opacity={0.12 * light} cap="butt" /><Path d={`M${cx} ${cy}L${to(a, L)}`} stroke="accent" strokeW={8} opacity={0.35 * light} cap="butt" /><Path d={`M${cx} ${cy}L${to(a, L)}`} stroke="#ffd9d2" strokeW={2.6} opacity={0.15 + 0.85 * light} cap="butt" /></Fragment>
    const ring = Array.from({ length: 180 }, (_, i) => { const a = i * 2; return `M${to(a, R)}L${to(a, R - (a % 30 === 0 ? 18 : a % 10 === 0 ? 11 : 6))}` }).join('')
    const wedge = (a, b, q, ink) => Math.abs(b - a) > 1 && <Arc cx={cx} cy={cy} r={q} from={Math.min(a, b) - 90} to={Math.max(a, b) - 90} stroke={ink} strokeW={2} />
    return (
      <>
        <Rect x={0} y={0} w={w} h={cy} fill={STUFF[from][1]} /><Rect x={0} y={cy} w={w} h={h - cy} fill={STUFF[into][1]} />
        <Circle cx={cx} cy={cy} r={R} stroke="muted" strokeW={1} opacity={0.6} /><Path d={ring} stroke="muted" strokeW={1} opacity={0.75} />
        {[-60, -30, 30, 60].map(a => <Fragment key={a}><Label x={at(a, R + 17)[0]} y={at(a, R + 17)[1]} anchor="center" base="middle" size={11} color="muted">{Math.abs(a)}</Label><Label x={at(180 - a, R + 17)[0]} y={at(180 - a, R + 17)[1]} anchor="center" base="middle" size={11} color="muted">{Math.abs(a)}</Label></Fragment>)}
        <Line x1={cx} x2={cx} y1={cy - R - 8} y2={cy + R + 8} stroke="text" strokeW={1} dash={[2, 6]} opacity={0.7} /><Line x1={0} x2={w} y1={cy} y2={cy} stroke="text" strokeW={1} opacity={0.5} />
        {edge && [-edge, edge].map(a => <Line key={a} x1={at(a, R * 0.74)[0]} y1={at(a, R * 0.74)[1]} x2={at(a, R - 20)[0]} y2={at(a, R - 20)[1]} stroke="#ffd257" strokeW={2} />)}
        {beam(-deg, 1, 'in')}{beam(deg, back, 'back')}{out !== null && beam(180 - out, 1 - back, 'out')}
        {wedge(-deg, 0, R * 0.3, 'text')}{out !== null && wedge(180 - out, 180, R * 0.3, 'text')}
        <Label x={at(-deg / 2, R * 0.42)[0]} y={at(-deg / 2, R * 0.42)[1]} anchor="center" base="middle" size={15} weight={700}>{deg.toFixed(1)}°</Label>
        {out !== null && <Label x={at(180 - out / 2, R * 0.42)[0]} y={at(180 - out / 2, R * 0.42)[1]} anchor="center" base="middle" size={15} weight={700}>{out.toFixed(1)}°</Label>}
        <Label x={18} y={cy - 16} size={13} color="muted">{from}, {n1.toFixed(3)}</Label><Label x={18} y={cy + 27} size={13} color="muted">{into}, {n2.toFixed(3)}</Label>
      </>
    )
  }
  const Pick = ({ name, value, onChange }) => <Col w="fill" gap={8}><Text color="muted">{name}</Text><Grid cols={3} gap={4}>{Object.keys(STUFF).map(k => <Button key={k} size="sm" wide kind={k === value ? 'primary' : 'outline'} onPress={() => onChange(k)}>{k}</Button>)}</Grid></Col>
  return (
    <Stack w="fill">
      <Draw w="fill" h={high} label="Table: drag the beam" cursor="grab" onPress={aim} onDrag={aim}>{table}</Draw>
      <Col x={n ? 0 : screen.width - 352} y={n ? high : 0} w={n ? screen.width : 352} minH={n ? undefined : screen.height} pad={n ? 18 : [30, 40]} gap={24} bg="bg" border="line" borders={n ? 't' : 'l'}>
        <Text size={n ? 28 : 34} weight={700} leading={1.12} track={-1.5}>{out === null ? 'No light gets through' : n1 === n2 ? 'Nothing to bend it' : out < deg ? 'Bent towards the upright' : 'Bent away from the upright'}</Text>
        <Col w="fill" gap={0} border="line" borders="t">{[['turned back', `${(back * 100).toFixed(1)} %`], ['goes on', `${((1 - back) * 100).toFixed(1)} %`], ['speed below', `${Math.round(299792 / n2).toLocaleString('en-US')} km/s`]].map(([a, b]) => <Row key={a} w="fill" minH={32} border="line" borders="b"><Text grow color="muted">{a}</Text><Text weight={700}>{b}</Text></Row>)}</Col>
        <Pick name="The beam comes from" value={from} onChange={setFrom} /><Pick name="and meets" value={into} onChange={setInto} />
        <Row gap={6} wrap><Button size="sm" kind="outline" icon="refresh" onPress={() => { setFrom(into); setInto(from) }}>Swap</Button>{edge && <Button size="sm" kind="outline" onPress={() => setDeg(Math.ceil(edge * 2) / 2)}>To the edge, {edge.toFixed(1)}°</Button>}{n1 !== n2 && <Button size="sm" kind="outline" onPress={() => setDeg(Math.round(still * 2) / 2)}>Least glare, {still.toFixed(1)}°</Button>}</Row>
        <Text color="muted" leading={1.55}>{edge ? `Past ${edge.toFixed(1)}° all of it turns back. This is what holds light in a glass fibre${from === 'Diamond' ? ' and makes a diamond glitter' : ''}.` : `At ${still.toFixed(1)}° the light that turns back swings one way only, so a polarising filter can remove it.`}</Text>
      </Col>
      {n && <Space h={high + 480} />}
    </Stack>
  )
}
