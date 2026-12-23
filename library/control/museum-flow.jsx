export const page = { title: 'Museum flow', icon: 'users', about: 'Visitors room by room, and the doors that steer them. A simulation', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#ededed', line: '#d2d2d2', text: '#0a0a0a', muted: '#666666', accent: '#1230ff', onAccent: '#ffffff', good: '#0a7a4a', warn: '#a35a00', bad: '#e0251b' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34, hero: 120 }, radius: { control: 0, card: 0 } } }
// x, y, width, height on a plan of 100 by 62; how strongly a room draws people; how many it holds.
const ROOMS = [['Entrance', 26, 48, 36, 14, 0.4, 60], ['Stones', 0, 40, 26, 22, 1, 70], ['Portraits', 0, 14, 26, 26, 1.4, 50], ['Silver', 0, 0, 26, 14, 0.7, 25], ['The Whale', 26, 14, 36, 34, 3.2, 90], ['Maps', 26, 0, 36, 14, 0.8, 35], ['Clocks', 62, 0, 38, 20, 1.6, 45], ['New rooms', 62, 20, 38, 24, 1.1, 60], ['Café', 62, 44, 38, 18, 1.2, 55]]
const DOORS = [[0, 1, 26, 55], [0, 8, 62, 54], [0, 4, 44, 48], [1, 2, 12, 40], [2, 3, 12, 14], [2, 4, 26, 27], [3, 5, 26, 7], [4, 5, 44, 14], [5, 6, 62, 9], [4, 7, 62, 33], [6, 7, 82, 20], [7, 8, 82, 44]], rnd = n => { const x = Math.sin(n * 71.7 + 3) * 43758.5453; return x - Math.floor(x) }
const FIRST = { t: 0, in: [31, 38, 44, 14, 97, 18, 33, 29, 34], came: 612, shut: [], hist: ROOMS.map((r, i) => Array.from({ length: 36 }, (_, k) => Math.max(2, Math.round([31, 38, 44, 14, 97, 18, 33, 29, 34][i] * (0.55 + 0.45 * k / 35 + 0.12 * Math.sin(k / 3 + i)))))) }
const step = gate => s => {
  const t = s.t + 1, now9 = [...s.in], come = Math.floor(gate / 6 + rnd(t * 3.3)); now9[0] += come
  s.in.forEach((many, i) => { let go = 0; for (let k = 0; k < many; k++) if (rnd(t * 13.7 + i * 101 + k) < 0.09 / Math.sqrt(ROOMS[i][5])) go++; const next = DOORS.map((d, k) => [d, k]).filter(([d, k]) => !s.shut.includes(k) && (d[0] === i || d[1] === i)).map(([d]) => d[0] === i ? d[1] : d[0]); if (!next.length) return
    const sum = next.reduce((a, j) => a + ROOMS[j][5], 0) + (i === 0 ? 2.4 : 0); for (let k = 0; k < go; k++) { let v = rnd(t * 5.1 + i * 7 + k * 3) * sum, to = -1; for (const j of next) { if (v < ROOMS[j][5]) { to = j; break } v -= ROOMS[j][5] } now9[i]--; if (to >= 0) now9[to]++ } })
  return { ...s, t, in: now9, came: s.came + come, hist: t % 4 ? s.hist : s.hist.map((l, i) => [...l.slice(1), now9[i]]) }
}

export default function MuseumFlow() {
  const n = screen.narrow
  const [s, setS] = useState(FIRST)
  const [gate, setGate] = useState(9)
  const [pick, setPick] = useState(4)
  useInterval(() => setS(step(gate)), 700)
  const all = s.in.reduce((a, v) => a + v, 0), full = ROOMS.map((r, i) => s.in[i] / r[6]), worst = full.indexOf(Math.max(...full))
  const toggle = k => setS(q => ({ ...q, shut: q.shut.includes(k) ? q.shut.filter(x => x !== k) : [...q.shut, k] }))
  const plan = ({ w, h }) => {
    const k = Math.min(w / 101, h / 63), X = v => v * k + 2, Y = v => v * k + 2
    return (<>
      {ROOMS.map(([name, x, y, a, b, , hold], i) => { const tight = Math.max(0, full[i] - 0.55); return (
        <Fragment key={name}><Rect x={X(x)} y={Y(y)} w={a * k} h={b * k} fill={full[i] > 1 ? 'bad' : 'accent'} opacity={Math.min(0.3, 0.03 + tight * 0.45)} motion="smooth" /><Rect x={X(x)} y={Y(y)} w={a * k} h={b * k} stroke="text" strokeW={i === pick ? 6 : 3} fill="#ffffff00" onPress={() => setPick(i)} />
          {Array.from({ length: Math.min(s.in[i], 130) }, (_, j) => { const px = rnd(i * 200 + j), py = rnd(i * 300 + j + 0.5), go = Math.sin(s.t / 5 + j * 1.7) * 0.02; return <Circle key={j} cx={X(x + a * (0.05 + (px + go + 0.02) * 0.86))} cy={Y(y + b * (n ? 0.38 : 0.32)) + b * k * 0.6 * py} r={n ? 2 : 3.1} fill={full[i] > 1 ? 'bad' : 'accent'} motion="smooth" /> })}
          <Label x={X(x) + (n ? 5 : 11)} y={Y(y) + (n ? 14 : 22)} size={n ? 11 : 16} weight={600} color="text">{n && a < 27 ? name.slice(0, 9) : name}</Label>{!n && <Label x={X(x + a) - 11} y={Y(y) + 22} anchor="end" size={14} color="text">{s.in[i]}</Label>}</Fragment>) })}
      {DOORS.map(([a, b, x, y], i) => { const up = [ROOMS[a], ROOMS[b]].some(r => Math.abs(r[1] - x) < 0.1 || Math.abs(r[1] + r[3] - x) < 0.1) && ![ROOMS[a], ROOMS[b]].some(r => (Math.abs(r[2] - y) < 0.1 || Math.abs(r[2] + r[4] - y) < 0.1)), shut = s.shut.includes(i), L = 3 * k; return (
        <Fragment key={i}><Line x1={X(x) - (up ? 0 : L)} x2={X(x) + (up ? 0 : L)} y1={Y(y) - (up ? L : 0)} y2={Y(y) + (up ? L : 0)} stroke={shut ? 'bad' : '#ffffff'} strokeW={shut ? 7 : 6} cap="butt" />{!shut && [-1, 1].map(d => <Line key={d} x1={X(x) + (up ? -5 : d * L)} x2={X(x) + (up ? 5 : d * L)} y1={Y(y) + (up ? d * L : -5)} y2={Y(y) + (up ? d * L : 5)} stroke="text" strokeW={2} />)}<Circle cx={X(x)} cy={Y(y)} r={L + 4} fill="#ffffff" opacity={0.01} onPress={() => toggle(i)} /></Fragment>) })}
      <Path d={`M${X(41)} ${Y(62)}H${X(47)}`} stroke="#ffffff" strokeW={7} cap="butt" />
    </>)
  }
  const most = Math.max(...s.hist.flat())
  return (
    <Row w="fill" minH={screen.height} wrap={n} gap={n ? 20 : 48} pad={n ? 12 : [36, 32]} align={n ? 'start' : 'center'}>
      <Col grow={!n} w={n ? '100%' : undefined} gap={16}><Draw w="fill" h={n ? 232 : 476} label="Plan of the museum. Press a door to shut it">{plan}</Draw>
        <Grid cols={n ? 3 : 9} gap={n ? 12 : 10}>{ROOMS.map(([name, , , , , , hold], i) => <Col key={name} gap={4} onPress={() => setPick(i)} label={name}><Text size={12} lines={1} weight={i === pick ? 700 : 400}>{name}</Text><Draw w="fill" h={44} label={`${name} over the last hour`}>{({ w, h }) => { const Y = v => h - 2 - v / Math.max(most, 110) * (h - 6); return <><Line x1={0} x2={w} y1={Y(hold)} y2={Y(hold)} stroke="bad" strokeW={1} dash={[2, 3]} /><Path d={s.hist[i].map((v, k) => `${k ? 'L' : 'M'}${(k / 35 * w).toFixed(1)} ${Y(v).toFixed(1)}`).join('') + `L${w} ${h}L0 ${h}Z`} fill={full[i] > 1 ? 'bad' : i === pick ? 'accent' : 'text'} opacity={i === pick || full[i] > 1 ? 1 : 0.22} /></> }}</Draw></Col>)}</Grid></Col>
      <Col w={n ? '100%' : 310} gap={22}>
        <Col gap={0}><Text size={n ? 96 : 136} weight={700} leading={0.9} track={-7}>{all}</Text><Text size="lg">people inside, {s.came} came today</Text></Col>
        <Text size="xl" weight={600} leading={1.2} color={full[worst] > 1 ? 'bad' : 'text'}>{full[worst] > 1 ? `${ROOMS[worst][0]} is over its limit by ${s.in[worst] - ROOMS[worst][6]}` : `Fullest: ${ROOMS[worst][0]}, ${Math.round(full[worst] * 100)}%`}</Text>
        <Row w="fill" border="text" borders="tb" borderW={2} pad={[0, 12]}><Text grow weight={600}>{ROOMS[pick][0]}</Text><Text>{s.in[pick]} of {ROOMS[pick][6]}</Text></Row>
        <Col w="fill" gap={4}><Row w="fill"><Text grow>Let in at the front</Text><Text weight={600}>{gate} a minute</Text></Row><Slider label="Let in at the front" min={0} max={30} value={gate} onChange={setGate} /></Col>
        <Text color="muted">Press a door on the plan to shut it. The dashed line in each small chart is what the room may hold.</Text>
        {s.shut.length > 0 && <Button wide kind="primary" onPress={() => setS(q => ({ ...q, shut: [] }))}>Open {s.shut.length === 1 ? 'the door' : `all ${s.shut.length} doors`}</Button>}
      </Col>
    </Row>
  )
}
