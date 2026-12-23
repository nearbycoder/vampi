export const page = { title: 'Satellite passes', icon: 'satellite', about: 'One dish, three satellites: choose which passes to take. Sample orbits', style: {
  dark: false, colors: { bg: '#fdfdfb', surface: '#ffffff', raised: '#eceef4', line: '#c7ccdb', text: '#16224f', muted: '#5d6789', accent: '#2036a8', onAccent: '#ffffff', good: '#1f7a55', warn: '#a35a00', bad: '#c8322b' },
  fonts: { body: 'mono', title: 'mono' }, sizes: { xs: 11, sm: 12, md: 13, lg: 16, xl: 20, title: 26, hero: 52 }, radius: { control: 0, card: 0 } } }
// Name, minutes for one orbit, first pass, gigabytes gathered in an hour, how much fits aboard.
const SATS = [['Heron 2', 97, 22, 0.8, 9, '#2036a8'], ['Merlin 1', 101, 61, 0.6, 8, '#d0562a'], ['Curlew 4', 94, 8, 0.95, 10, '#1f7a55']]
const RAD = Math.PI / 180, wave = (k, s) => Math.sin(k * 0.62 + s * 1.9)
// A satellite is seen on some of its orbits only: the higher the pass, the longer it lasts and the more comes down.
const PASSES = SATS.flatMap(([, period, first], s) => Array.from({ length: 15 }, (_, k) => { const top = Math.round(8 + 80 * wave(k, s)); return { id: `${s}-${k}`, s, top, mid: first + k * period, len: Math.round(4 + 8.5 * Math.sqrt(Math.max(0, top) / 90)), az: Math.round(20 + 40 * Math.sin(k * 1.7 + s)), east: (k + s) % 2 === 0 } })).filter(p => p.top >= 12 && p.mid < 1430).sort((a, b) => a.mid - b.mid).map(p => ({ ...p, from: p.mid - p.len / 2, to: p.mid + p.len / 2, gb: +(p.len * 0.055 * (0.6 + p.top / 60) * 6).toFixed(1) }))
const clash = (a, b) => a.id !== b.id && a.from < b.to + 3 && b.from < a.to + 3, time = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`
// What each satellite carries through the day: it fills steadily and empties during a pass that is taken.
const memory = (s, take) => { let v = 2 + s, lost = 0, down = 0; const pts = []; for (let m = 0; m <= 1440; m += 4) { v += SATS[s][3] / 15; if (v > SATS[s][4]) { lost += v - SATS[s][4]; v = SATS[s][4] } const p = PASSES.find(q => q.s === s && take.includes(q.id) && m >= q.from && m < q.from + 4); if (p) { const g = Math.min(v, p.gb); v -= g; down += g } pts.push([m, v]) } return { pts, lost, down } }
const auto = () => { const out = []; for (const p of [...PASSES].sort((a, b) => b.gb - a.gb)) if (!out.some(id => clash(p, PASSES.find(q => q.id === id)))) out.push(p.id); return out }

export default function Passes() {
  const n = screen.narrow
  const [take, setTake] = useSaved('take', PASSES.filter((_, i) => i % 3 === 0).map(p => p.id))
  const [pick, setPick] = useState(PASSES[3].id)
  const t = useNow(20000), day = new Date(t), at = day.getUTCHours() * 60 + day.getUTCMinutes(), p = PASSES.find(q => q.id === pick), mem = SATS.map((_, s) => memory(s, take)), lost = mem.reduce((a, m) => a + m.lost, 0), down = mem.reduce((a, m) => a + m.down, 0), next = PASSES.find(q => take.includes(q.id) && q.from > at)
  const toggle = q => { setPick(q.id); if (take.includes(q.id)) { setTake(take.filter(x => x !== q.id)); return } const hit = PASSES.filter(o => take.includes(o.id) && clash(o, q)); setTake([...take.filter(x => !hit.some(o => o.id === x)), q.id]); if (hit.length) app.notify(`The dish cannot follow two. ${SATS[hit[0].s][0]} at ${time(hit[0].from)} was let go`) }
  const S = n ? 300 : 340, c = S / 2, R = c - 24
  const spot = (alt, az) => [c + Math.sin(az * RAD) * R * (1 - alt / 90), c - Math.cos(az * RAD) * R * (1 - alt / 90)]
  // The track over the sky: from one horizon to the other, bent past the highest point.
  const track = q => { const a = spot(0, q.az), b = spot(0, q.az + 180), m = spot(q.top, q.az + (q.east ? 90 : 270)), k = [2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2]; return { d: `M${a.join(' ')}Q${k.join(' ')} ${b.join(' ')}`, a, b, m } }, tr = track(p)
  const X = (m, w, L) => L + m / 1440 * (w - L)
  return (
    <Col w="fill" minH={screen.height} pad={n ? 14 : [48, 34]} gap={n ? 20 : 28} justify="center">
      <Row w="fill" wrap={n} gap={n ? 18 : 56} align="start">
        <Draw w={S} h={S} label="The sky over the dish">
          {[0, 30, 60].map(a => <Circle key={a} cx={c} cy={c} r={R * (1 - a / 90)} stroke={a ? 'line' : 'text'} strokeW={a ? 1 : 2} />)}{[0, 45, 90, 135].map(a => { const [x, y] = spot(0, a), [u, v] = spot(0, a + 180); return <Line key={a} x1={x} y1={y} x2={u} y2={v} stroke="line" strokeW={1} /> })}
          {['N', 'E', 'S', 'W'].map((w, i) => { const [x, y] = spot(-11, i * 90); return <Label key={w} x={x} y={y} anchor="center" base="middle" size={14} weight={600} color="text">{w}</Label> })}
          <Label x={c - R * 0.667 + 4} y={c - 5} size={11} color="muted">30°</Label><Label x={c - R * 0.333 + 4} y={c - 5} size={11} color="muted">60°</Label>
          {PASSES.filter(q => q.s === p.s && take.includes(q.id) && q.id !== pick).map(q => <Path key={q.id} d={track(q).d} stroke={SATS[q.s][5]} strokeW={1} opacity={0.35} />)}
          <Path d={tr.d} stroke={SATS[p.s][5]} strokeW={4} /><Circle cx={tr.a[0]} cy={tr.a[1]} r={6} fill="bg" stroke={SATS[p.s][5]} strokeW={3} /><Circle cx={tr.b[0]} cy={tr.b[1]} r={6} fill={SATS[p.s][5]} />
        </Draw>
        <Col grow gap={14} minW={n ? 300 : 0}>
          <Text size={n ? 24 : 34} weight={500} leading={1.15} track={-1}>{lost > 0.05 ? `${lost.toFixed(1)} GB will be lost` : 'Nothing will be lost'}</Text>
          <Text size="lg" color="muted">{down.toFixed(1)} GB come down in {take.length} passes. {next ? `Next: ${SATS[next.s][0]} at ${time(next.from)}.` : ''}</Text>
          <Col w="fill" gap={0} border="text" borders="t" borderW={2} pad={[12, 0, 0, 0]}>
            <Row w="fill"><Text grow size="xl" weight={600} color={SATS[p.s][5]}>{SATS[p.s][0]}</Text><Text size="lg">{time(p.from)} to {time(p.to)}</Text></Row>
            <Text color="muted">Rises at {Math.round((p.az + 360) % 360)}°, stands {p.top}° high, {p.len} minutes, up to {p.gb} GB.</Text>
            <Row gap={8} pad={[12, 0, 0, 0]} wrap><Button kind={take.includes(p.id) ? 'outline' : 'primary'} onPress={() => toggle(p)}>{take.includes(p.id) ? 'Let it go' : 'Take this pass'}</Button><Button kind="outline" onPress={() => setTake(auto())}>Take the longest</Button><Button kind="quiet" onPress={() => setTake([])}>None</Button></Row>
          </Col>
          <Text size="sm" color="muted">Filled bars are taken, hollow ones are not. The taller the bar, the higher the pass. Times are UTC.</Text>
        </Col>
      </Row>
      <Scroll dir="x" w="fill"><Draw w={n ? 860 : screen.width - 96} h={330} label="A day of passes, and what each satellite carries">{({ w }) => { const L = 78, row = 100; return (<>
        {Array.from({ length: 9 }, (_, i) => i * 180).map(m => <Fragment key={m}><Line x1={X(m, w, L)} x2={X(m, w, L)} y1={0} y2={308} stroke="line" strokeW={1} /><Label x={X(m, w, L) + (m === 1440 ? -2 : 4)} y={324} anchor={m === 1440 ? 'end' : 'start'} size={12} color="muted">{time(m)}</Label></Fragment>)}
        {SATS.map(([name, , , , full, ink], s) => { const y = s * row + 8, Y = v => y + 88 - v / full * 40; return (<Fragment key={name}>
          <Label x={0} y={y + 24} size={13} weight={600} color={ink}>{name}</Label><Label x={0} y={y + 66} size={12} color={mem[s].lost > 0.05 ? 'bad' : 'muted'}>{mem[s].lost > 0.05 ? 'overflows' : 'aboard'}</Label>
          <Line x1={L} x2={w} y1={Y(full)} y2={Y(full)} stroke={mem[s].lost > 0.05 ? 'bad' : 'line'} strokeW={1} dash={[3, 3]} /><Path d={mem[s].pts.map(([m, v], i) => `${i ? 'L' : 'M'}${X(m, w, L).toFixed(1)} ${Y(v).toFixed(1)}`).join('') + `L${w} ${Y(0)}L${L} ${Y(0)}Z`} fill={ink} opacity={0.22} />
          {PASSES.filter(q => q.s === s).map(q => { const hh = 8 + q.top / 90 * 28, x = X(q.mid, w, L), on = take.includes(q.id); return <Fragment key={q.id}><Rect x={x - 5} y={y + 36 - hh} w={10} h={hh} fill={on ? ink : 'bg'} stroke={ink} strokeW={q.id === pick ? 3.5 : 1.5} /><Rect x={x - 13} y={y - 4} w={26} h={44} fill="#ffffff" opacity={0.01} onPress={() => q.id === pick ? toggle(q) : setPick(q.id)} /></Fragment> })}</Fragment>) })}
        <Line x1={X(at, w, L)} x2={X(at, w, L)} y1={0} y2={308} stroke="bad" strokeW={2} /></>) }}</Draw></Scroll>
    </Col>
  )
}
