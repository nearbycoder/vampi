export const page = { title: 'Point of sail', icon: 'navigation', about: 'Turn the wind and the boat, see speed and tacks', style: {
  dark: false, colors: { bg: '#f1eee4', surface: '#fffdf6', raised: '#e2dccb', line: '#c5bda6', text: '#14233f', muted: '#5e6679', accent: '#d9322b', onAccent: '#fff8f0', good: '#1b6f5a', warn: '#93610c', bad: '#b8281f' },
  fonts: { body: 'geo', title: 'condensed' }, radius: { control: 22, card: 10 } } }
export const samples = { './marks': [{ name: 'Fairway buoy', bearing: 20, miles: 3.2 }, { name: 'Kestrel Head', bearing: 74, miles: 11.5 }, { name: 'Home mooring', bearing: 215, miles: 6.8 }] }
// Boat speed as a part of the wind, by the angle between them, for a cruising yacht.
const POLAR = [[0, 0], [30, .05], [38, .36], [45, .5], [60, .61], [90, .67], [110, .68], [135, .6], [150, .5], [180, .42]]
const NAMES = [[35, 'In irons'], [55, 'Close hauled'], [78, 'Close reach'], [102, 'Beam reach'], [155, 'Broad reach'], [181, 'Running']]
const drive = a => { const i = Math.max(1, POLAR.findIndex(p => p[0] >= a)), [x, u] = POLAR[i - 1], [y, v] = POLAR[i]; return u + (v - u) * (a - x) / (y - x || 1) }
const speed = (a, wind) => Math.min(7.4, wind * drive(a) * (wind > 14 ? 14 / wind + (1 - 14 / wind) * .35 : 1))
const RAD = Math.PI / 180
const wrap = d => ((d % 360) + 360) % 360, gap = (a, b) => { const d = Math.abs(wrap(a) - wrap(b)); return d > 180 ? 360 - d : d }, deg = d => String(Math.round(wrap(d)) % 360).padStart(3, '0') + '°'

export default function Sail() {
  const marks = useRecords('./marks'), small = screen.narrow
  const [wind, setWind] = useSaved('wind', 340)
  const [knots, setKnots] = useSaved('knots', 12)
  const [head, setHead] = useSaved('head', 34)
  const [goal, setGoal] = useSaved('goal', 's2')
  const [what, setWhat] = useState('head')
  const [draft, setDraft] = useState(null)
  const D = small ? screen.width - 16 : Math.min(screen.height - 40, screen.width - 460), C = D / 2, R = C - 34, off = gap(wind, head), side = wrap(wind - head) < 180 ? 1 : -1, v = speed(off, knots), name = NAMES.find(n => off < n[0])[1]
  const at = (d, r) => [C + Math.sin(d * RAD) * r, C - Math.cos(d * RAD) * r], mark = marks.get(goal) ?? marks[0]
  // The quickest way to the mark: straight there, or by the best two tacks.
  const plan = mark && (() => { const a = gap(wind, mark.bearing), straight = speed(a, knots), best = Array.from({ length: 15 }, (_, i) => 32 + i * 2).map(x => [x, speed(x, knots) * Math.cos(x * RAD)]).sort((p, q) => q[1] - p[1])[0]
    if (a > best[0] - 2) return { hours: mark.miles / Math.max(.1, straight), say: `Lay it in one, steering ${deg(mark.bearing)}` }
    const x = best[0] * RAD, b = a * RAD, long = mark.miles * Math.sin(x + b) / Math.sin(2 * x), short = mark.miles * Math.sin(x - b) / Math.sin(2 * x), s = wrap(mark.bearing - wind) < 180 ? 1 : -1
    return { hours: (long + short) / speed(best[0], knots), say: `Beat: ${long.toFixed(1)} miles on ${deg(wind + s * best[0])}, then ${short.toFixed(1)} on ${deg(wind - s * best[0])}` } })()
  const curve = Array.from({ length: 73 }, (_, i) => at(i * 5, speed(gap(wind, i * 5), knots) / 7.4 * R * .8)), boom = side * Math.max(8, Math.min(82, off * .52 - 12)), k = D / 640
  const steer = e => { const d = Math.round(wrap(Math.atan2(e.x - C, C - e.y) * 180 / Math.PI) / 2) * 2, far = Math.hypot(e.x - C, e.y - C) > R * .84, it = e.phase === 'start' || !e.phase ? (far ? 'wind' : 'head') : what; setWhat(it); it === 'wind' ? setWind(d) : setHead(d) }
  // The boat is drawn with its bow up and turned point by point.
  const turn = (x, y, d = head) => { const a = d * RAD; return `${(C + (x * Math.cos(a) - y * Math.sin(a)) * k).toFixed(1)} ${(C + (x * Math.sin(a) + y * Math.cos(a)) * k).toFixed(1)}` }
  const cloth = (x, y, len, d) => { const r = d * RAD, ex = x - Math.sin(r) * len, ey = y + Math.cos(r) * len, belly = side * len * .17, mx = (x + ex) / 2 - Math.cos(r) * belly, my = (y + ey) / 2 + Math.sin(r) * belly; return `M${turn(x, y)}Q${turn(mx, my)} ${turn(ex, ey)}` }
  const save = () => { const f = { name: draft.name.trim(), bearing: wrap(Number(draft.bearing) || 0), miles: Math.max(.1, Number(draft.miles) || 1) }; if (!f.name) return; const id = draft.id ?? `m${now()}`; marks.put(id, f); setGoal(id); setDraft(null) }
  return (
    <Row w="fill" minH={screen.height} wrap={small} justify="center" align={small ? 'start' : 'center'} gap={small ? 8 : 48} pad={small ? 8 : 20}>
      <Draw w={D} h={D} onDrag={steer} onPress={steer} label="Compass. Drag the rim for the wind, inside for the boat" cursor="grab">
        <Circle cx={C} cy={C} r={R} fill="surface" stroke="text" strokeW={2} />
        {Array.from({ length: 72 }, (_, i) => { const [a, b] = at(i * 5, R), [c, d] = at(i * 5, R - (i % 6 ? 7 : 16)); return <Line key={i} x1={a} y1={b} x2={c} y2={d} stroke="text" strokeW={i % 6 ? 1 : 2} /> })}
        {['N', '30', '60', 'E', '120', '150', 'S', '210', '240', 'W', '300', '330'].map((l, i) => { const [x, y] = at(i * 30, R - 32); return <Label key={l} x={x} y={y} anchor="center" base="middle" size={i % 3 ? 13 : 22} weight={i % 3 ? 500 : 700} color={i % 3 ? 'muted' : 'text'}>{l}</Label> })}
        <Poly closed points={curve} fill="#3f78b5/18" stroke="#3f78b5" strokeW={2} />
        <Poly closed points={[[C, C], at(wind - 35, R * .8), at(wind - 12, R * .84), at(wind + 12, R * .84), at(wind + 35, R * .8)]} fill="accent/10" />
        {mark && <><Line x1={C} y1={C} x2={at(mark.bearing, R)[0]} y2={at(mark.bearing, R)[1]} stroke="good" strokeW={2} dash={[3, 8]} /><Circle cx={at(mark.bearing, R)[0]} cy={at(mark.bearing, R)[1]} r={8} fill="good" stroke="bg" strokeW={3} /></>}
        <Poly closed points={[at(wind, R - 22), at(wind - 5.5, R + 24), at(wind, R + 14), at(wind + 5.5, R + 24)]} fill="accent" />
        <Path d={`M${turn(0, -118)}C${turn(46, -60)} ${turn(48, 40)} ${turn(30, 104)}L${turn(-30, 104)}C${turn(-48, 40)} ${turn(-46, -60)} ${turn(0, -118)}Z`} fill="text" /><Path d={`M${turn(0, -84)}C${turn(26, -40)} ${turn(28, 30)} ${turn(18, 84)}L${turn(-18, 84)}C${turn(-28, 30)} ${turn(-26, -40)} ${turn(0, -84)}Z`} fill="#c99a5b" />
        <Path d={cloth(0, -28, 122, boom)} stroke="surface" strokeW={7 * k + 2} /><Path d={cloth(0, -112, 84, boom * .8)} stroke="surface" strokeW={5 * k + 2} /><Path d={cloth(0, -28, 122, boom)} stroke="accent" strokeW={3} /><Path d={cloth(0, -112, 84, boom * .8)} stroke="accent" strokeW={3} />
      </Draw>
      <Col w={small ? 'fill' : 370} gap={24} pad={small ? 12 : 0}>
        <Col gap={0}><Text font="title" size={small ? 48 : 60} weight={600} leading={1} color={off < 35 ? 'accent' : 'text'}>{name}</Text><Text size={17} color="muted">{Math.round(off)}° off the wind, on {side > 0 ? 'starboard' : 'port'} tack</Text></Col>
        <Row w="fill" gap={28}>{[[v.toFixed(1), 'knots'], [deg(head), 'heading'], [deg(wind), 'wind from']].map(([a, b]) => <Col key={b} gap={0} w="hug"><Text font="title" size={38} weight={600} leading={1.1}>{a}</Text><Text color="muted">{b}</Text></Col>)}</Row>
        <Col gap={6}><Row w="fill"><Text grow color="muted">True wind</Text><Text weight={600}>{knots} knots</Text></Row><Slider label="Wind speed" value={knots} min={3} max={34} onChange={setKnots} color="text" /></Col>
        <Row gap={8}><Button icon="refresh" onPress={() => setHead(wrap(2 * wind - head))}>{off < 90 ? 'Tack' : 'Gybe'}</Button>{mark && <Button icon="target" onPress={() => setHead(mark.bearing)}>Point at the mark</Button>}</Row>
        <Col gap={0}>
          {marks.map(m => <Row key={m.id} w="fill" minH={44} gap={10} border="line" borders="t" onPress={() => setGoal(m.id)} label={`Sail to ${m.name}`}><Stack w={12} h={12} radius={6} bg={m === mark ? 'good' : undefined} border="good" borderW={2} />
            <Text grow weight={m === mark ? 600 : 400} size={16}>{m.name}</Text><Text color="muted">{deg(m.bearing)}, {m.miles} mi</Text><Icon name="edit" size={15} color="muted" label={`Change ${m.name}`} onPress={() => setDraft(m)} /></Row>)}
          {plan && <Text size={16} leading={1.5} color="good" weight={500}>{plan.say}. About {Math.floor(plan.hours + 1 / 120)} h {Math.round(plan.hours * 60) % 60} min.</Text>}
          <Row pad={[0, 10]}><Button kind="outline" icon="plus" onPress={() => setDraft({ name: '', bearing: head, miles: 5 })}>Add a mark</Button></Row>
        </Col>
      </Col>
      {draft && <Dialog title={draft.id ? 'Change mark' : 'New mark'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { marks.remove(draft.id); setDraft(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Field label="Name" value={draft.name} onChange={x => setDraft({ ...draft, name: x })} focus /><Row w="fill" gap={12}><Field grow type="number" label="Bearing, degrees" value={String(draft.bearing)} onChange={x => setDraft({ ...draft, bearing: x })} /><Field grow type="number" label="Miles" value={String(draft.miles)} onChange={x => setDraft({ ...draft, miles: x })} /></Row></Dialog>}
    </Row>
  )
}
