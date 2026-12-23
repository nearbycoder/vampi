export const page = { title: 'Train graph', icon: 'train', about: 'A single-track line as one drawing: towns down, hours across, every slope a train. A made-up line', style: {
  dark: false, colors: { bg: '#f1ead8', surface: '#f8f3e6', raised: '#e4dac0', line: '#c9bc9c', text: '#2a2118', muted: '#74664f', accent: '#9c2a1d', onAccent: '#fff9ec', good: '#2f5d4a', warn: '#9c2a1d', bad: '#9c2a1d' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 13, md: 16, lg: 19, xl: 24, title: 34, hero: 60 }, radius: { control: 0, card: 0 } } }
// Towns with their distance in kilometres; trains can pass one another only where there is a second track.
const TOWNS = [['Aubry', 0, true], ['Sainte-Foy', 14, true], ['Le Moulin', 23, false], ['Corvel', 38, true], ['Haute-Rive', 52, false], ['Marnes', 61, true], ['Pont-Vieux', 79, true], ['Orsenne', 92, true]], FROM = 6, TO = 14, END = 92
const r = (no, name, leave, down, speed, stops) => ({ no, name, leave, down, speed, stops }) // leave in hours, stops: minutes in each town
export const samples = { './trains': [r(1, 'Express', 6.3333, true, 62, [0, 3, 0, 5, 0, 3, 3, 0]), r(2, 'Mail', 6.5833, false, 58, [0, 10, 0, 15, 0, 5, 15, 0]), r(11, 'Slow train', 7.1667, true, 38, [0, 3, 3, 10, 3, 15, 15, 0]), r(12, 'Slow train', 9.25, false, 38, [0, 5, 3, 5, 3, 5, 20, 0]), r(3, 'Express', 10.5, true, 62, [0, 3, 0, 3, 0, 5, 10, 0]), r(14, 'Milk train', 10.5, false, 33, [0, 3, 3, 3, 3, 20, 3, 0]), r(71, 'Goods', 8.75, true, 27, [0, 5, 0, 20, 0, 20, 10, 0])] }
const clock = h => { const m = Math.round(h * 60); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}` }
// Every train as a list of [hour, km, town] corners.
const path = q => { const order = TOWNS.map((_, i) => q.down ? i : 7 - i), out = []; let t = q.leave; order.forEach((i, k) => { if (k) t += Math.abs(TOWNS[i][1] - TOWNS[order[k - 1]][1]) / q.speed; out.push([t, TOWNS[i][1], i]); const wait = q.stops[i] / 60; if (wait && k && k < 7) { t += wait; out.push([t, TOWNS[i][1], i]) } }); return out }
const meets = (a, b) => { const out = []; for (let i = 1; i < a.length; i++) for (let j = 1; j < b.length; j++) { const [t0, y0] = a[i - 1], [t1, y1] = a[i], [u0, z0] = b[j - 1], [u1, z1] = b[j], lo = Math.max(t0, u0), hi = Math.min(t1, u1); if (hi <= lo) continue; const at = (t, p, q, u, v) => q === p ? u : u + (t - p) / (q - p) * (v - u), d0 = at(lo, t0, t1, y0, y1) - at(lo, u0, u1, z0, z1), d1 = at(hi, t0, t1, y0, y1) - at(hi, u0, u1, z0, z1); if (d0 * d1 <= 0 && d0 !== d1) { const t = lo + (hi - lo) * d0 / (d0 - d1), y = at(t, t0, t1, y0, y1); if (!TOWNS.some(q => q[2] && Math.abs(q[1] - y) < 0.4)) out.push([t, y]) } } return out }

export default function TrainGraph() {
  const n = screen.narrow, all = useRecords('./trains'), paths = all.map(q => ({ q, p: path(q) }))
  const [sel, setSel] = useState('s4')
  const [at, setAt] = useState(10.2)
  const clash = []; paths.forEach((a, i) => paths.slice(i + 1).forEach(b => meets(a.p, b.p).forEach(m => clash.push({ m, a: a.q, b: b.q }))))
  const me = all.get(sel), mine = me && path(me), put = c => all.put(sel, c), kmAt = p => { const i = p.findIndex(c => c[0] > at); return i <= 0 ? null : p[i - 1][1] + (at - p[i - 1][0]) / (p[i][0] - p[i - 1][0] || 1) * (p[i][1] - p[i - 1][1]) }
  const L = n ? 74 : 104, first = clash[0], town = y => TOWNS.reduce((a, q) => Math.abs(q[1] - y) < Math.abs(a[1] - y) ? q : a)[0]
  const X = (w, t) => L + (t - FROM) / (TO - FROM) * (w - L - 2), Y = (h, km) => 28 + km / END * (h - 40)
  const press = e => { const t = FROM + (e.x - L) / (e.w - L - 2) * (TO - FROM), km = (e.y - 28) / (e.h - 40) * END; let best = null; for (const { q, p } of paths) for (let i = 1; i < p.length; i++) { const [t0, y0] = p[i - 1], [t1, y1] = p[i], k = Math.max(0, Math.min(1, ((t - t0) * (t1 - t0) * 3600 + (km - y0) * (y1 - y0)) / ((t1 - t0) ** 2 * 3600 + (y1 - y0) ** 2 || 1))), d = Math.hypot((t0 + k * (t1 - t0) - t) * 60, y0 + k * (y1 - y0) - km); if (!best || d < best[0]) best = [d, q.id] } if (best && best[0] < 9) setSel(best[1]); setAt(Math.max(FROM, Math.min(TO, t))) }
  const graph = ({ w, h }) => (<>
    {Array.from({ length: (TO - FROM) * 6 + 1 }, (_, i) => <Line key={i} x1={X(w, FROM + i / 6)} x2={X(w, FROM + i / 6)} y1={28} y2={h - 12} stroke={i % 6 ? 'line' : 'muted'} strokeW={i % 6 ? i % 3 ? 0.4 : 0.8 : 1} opacity={n && i % 3 ? 0 : 1} />)}
    {Array.from({ length: TO - FROM + 1 }, (_, i) => <Label key={i} x={X(w, FROM + i)} y={18} anchor={i === TO - FROM ? 'end' : 'center'} size={n ? 13 : 16} font="didone" color="text">{FROM + i}</Label>)}
    {TOWNS.map(([name, km, two]) => <Fragment key={name}><Line x1={L} x2={w - 2} y1={Y(h, km)} y2={Y(h, km)} stroke="text" strokeW={two ? 1.4 : 0.6} />{two && <Line x1={L} x2={w - 2} y1={Y(h, km) + 3} y2={Y(h, km) + 3} stroke="text" strokeW={0.6} />}<Label x={L - 8} y={Y(h, km) + 1} anchor="end" base="middle" size={n ? 12 : 15} italic={!two} color="text">{name}</Label></Fragment>)}
    {paths.map(({ q, p }) => <Poly key={q.id} points={p.map(([t, km]) => [X(w, t), Y(h, km)])} stroke={q.id === sel ? 'accent' : 'text'} strokeW={q.id === sel ? 3 : q.speed > 50 ? 2 : 1.2} dash={q.no === 71 ? [7, 4] : undefined} />)}
    {paths.map(({ q, p }) => { const [t, km] = p[0]; return <Label key={q.id} x={X(w, t) - 5} y={Y(h, km) + (q.down ? 17 : -8)} anchor="end" size={12} weight={600} color={q.id === sel ? 'accent' : 'text'}>{q.no}</Label> })}
    <Line x1={X(w, at)} x2={X(w, at)} y1={28} y2={h - 12} stroke="good" strokeW={1.5} />{paths.map(({ q, p }) => { const km = kmAt(p); return km === null ? null : <Circle key={q.id} cx={X(w, at)} cy={Y(h, km)} r={5} fill={q.id === sel ? 'accent' : 'good'} /> })}
    {clash.map((c, i) => <Circle key={i} cx={X(w, c.m[0])} cy={Y(h, c.m[1])} r={10} stroke="accent" strokeW={2} />)}</>)
  return (
    <Col w="fill" minH={screen.height} pad={n ? [12, 18] : [44, 28]} gap={n ? 14 : 18} justify="center">
      <Row w="fill" wrap={n} align="end" gap={n ? 8 : 40}><Text grow minW={n ? 340 : 0} font="didone" size={n ? 28 : 44} leading={1.12}>{first ? `Trains ${first.a.no} and ${first.b.no} would meet near ${town(first.m[1])} at ${clock(first.m[0])}.` : 'Every train meets the others where there are two tracks.'}</Text><Text color="muted" italic>Aubry to Orsenne, {END} kilometres{n ? '' : '\n'}{n ? ', ' : ''}{clash.length} to put right</Text></Row>
      <Draw w="fill" h={n ? 380 : 500} label="Distance against time. Press a line to choose a train" onPress={press}>{graph}</Draw>
      {me && <Row w="fill" wrap={n} gap={n ? 14 : 36} align="start" border="text" borders="t" pad={[12, 0, 0, 0]}>
        <Col w={n ? '100%' : 200} gap={0}><Text font="didone" size={26} leading={1.2} color="accent">{me.name} {me.no}</Text><Text color="muted">{me.down ? 'Aubry to Orsenne' : 'Orsenne to Aubry'}</Text></Col>
        <Col gap={5} w={n ? '100%' : 190}><Text size="sm" color="muted">Leaves at {clock(me.leave)}, arrives {clock(mine.at(-1)[0])}</Text><Row gap={8}><Button onPress={() => put({ leave: Math.max(FROM, me.leave - 1 / 12) })}>Earlier</Button><Button onPress={() => put({ leave: Math.min(12, me.leave + 1 / 12) })}>Later</Button></Row></Col>
        <Col grow gap={5} minW={n ? 340 : 0}><Text size="sm" color="muted">Minutes it waits; press to add five, again past thirty for none</Text><Row gap={6} wrap>{TOWNS.slice(1, 7).map(([name, , two], i) => <Row key={name} h={n ? 40 : 34} pad={[10, 0]} gap={7} border={two ? 'text' : 'line'} onPress={() => put({ stops: me.stops.map((v, k) => k === i + 1 ? v + 5 > 30 ? 0 : v + 5 : v) })} label={`${name}, ${me.stops[i + 1]} minutes`} hover={{ bg: 'raised' }}><Text size="sm" italic={!two}>{name}</Text><Text size="sm" weight={700} color="accent">{me.stops[i + 1]}</Text></Row>)}</Row></Col>
      </Row>}
    </Col>
  )
}
