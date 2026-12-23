export const page = { title: 'Bend', icon: 'activity', about: 'Measure how far a joint bends, week by week', style: {
  dark: true, colors: { bg: '#143f75', surface: '#1a4a86', raised: '#235797', line: '#4b7bb3', text: '#ffffff', muted: '#b4cdea', accent: '#ffe071', onAccent: '#10325d' },
  fonts: { body: 'mono', title: 'mono' }, sizes: { xs: 11, sm: 12, md: 13, lg: 16 }, radius: { control: 0, card: 0 } } }

const JOINTS = { Knee: [150, 'heel to seat'], Elbow: [150, 'hand to shoulder'], Hip: [125, 'knee to chest'] }
const row = (ago, bend, rest) => ({ day: today(-ago), joint: 'Knee', side: 'Left', bend, rest })
export const samples = { './angles': [row(38, 62, 18), row(33, 71, 15), row(28, 78, 13), row(24, 84, 12), row(19, 92, 9), row(14, 97, 8), row(9, 104, 6), row(5, 109, 5), row(2, 112, 4)] }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const short = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`

export default function Bend() {
  const angles = useRecords('./angles')
  const [joint, setJoint] = useSaved('joint', 'Knee')
  const [side, setSide] = useSaved('side', 'Left')
  const [aim, setAim] = useSaved('aim', 120)
  const [part, setPart] = useState('bend')
  const [value, setValue] = useState({ bend: 114, rest: 3 })
  const narrow = screen.narrow, W = screen.width, H = narrow ? 390 : screen.height, max = JOINTS[joint][0], list = angles.where({ joint, side }).by('day'), last = list.at(-1), first = list[0]
  // The upper limb comes in from the left and ends in the joint. Straight is 0 degrees, bent swings down and back.
  const cx = narrow ? W * 0.5 : W * 0.64, cy = narrow ? 150 : H * 0.36, R = narrow ? 170 : Math.min(H * 0.5, W * 0.33), dir = a => { const r = a * Math.PI / 180; return [cx + Math.cos(r) * R, cy + Math.sin(r) * R] }
  const along = (a, k) => { const [x, y] = dir(a); return [cx + (x - cx) * k, cy + (y - cy) * k] }
  const turn = e => { const a = Math.atan2(e.y - cy, e.x - cx) * 180 / Math.PI, v = Math.round(Math.max(0, Math.min(max, a < -90 ? max : a))); setValue({ ...value, [part]: v }) }
  const now1 = value[part], [ex, ey] = dir(now1), a = now1 * Math.PI / 180, nx = -Math.sin(a), ny = Math.cos(a), th = narrow ? 24 : 38
  const save = () => { const had = list.find(r => r.day === today()), f = { day: today(), joint, side, bend: Math.max(value.bend, value.rest), rest: Math.min(value.bend, value.rest) }; if (had) angles.put(had.id, f); else angles.add(f) }
  const grid = narrow ? 26 : 40
  const words = <>
    <Row gap={6} wrap>{Object.keys(JOINTS).map(j => <Button key={j} kind={j === joint ? 'primary' : 'outline'} onPress={() => setJoint(j)}>{j}</Button>)}<Button kind="outline" onPress={() => setSide(side === 'Left' ? 'Right' : 'Left')}>{side}</Button></Row>
    <Col gap={2}><Text size={narrow ? 72 : 120} weight={500} leading={1} track={-5}>{now1}°</Text><Text color="muted">{part === 'bend' ? `Furthest bend. Full is ${max}°, ${JOINTS[joint][1]}` : 'As straight as it goes. Flat is 0°'}</Text></Col>
    <Row w={narrow ? 'fill' : 'hug'} wrap gap={6}>{[['bend', 'Bent'], ['rest', 'Straight']].map(([k, n]) => <Button key={k} kind={part === k ? 'primary' : 'outline'} onPress={() => setPart(k)}>{n} {value[k]}°</Button>)}<Button icon="check" onPress={save}>Keep</Button></Row></>
  const history = (
    <Col w={narrow ? 'fill' : 330} gap={8}>
      <Row w="fill"><Text grow>{last && first !== last ? `${last.bend < first.bend ? '−' : '+'}${Math.abs(last.bend - first.bend)}° since ${short(first.day)}` : 'No earlier measures'}</Text></Row>
      <Draw w="fill" h={110} label="Range over time">{({ w }) => { const n = list.length, x = i => 5 + i * (w - 10) / Math.max(1, n - 1), y = v => 104 - v / max * 98; return <>
        <Line x1={0} x2={w} y1={y(aim)} y2={y(aim)} stroke="accent" strokeW={1.2} dash={[5, 5]} />
        {list.map((r, i) => <Line key={r.id} x1={x(i)} x2={x(i)} y1={y(r.bend)} y2={y(r.rest)} stroke="text" strokeW={narrow ? 5 : 7} cap="butt" />)}
        <Line x1={0} x2={w} y1={104} y2={104} stroke="muted" strokeW={1} /></> }}</Draw>
      <Row w="fill" gap={8}><Text grow color="accent">Aim {aim}°</Text><Button size="sm" kind="quiet" icon="minus" label="Lower aim" onPress={() => setAim(Math.max(20, aim - 5))} /><Button size="sm" kind="quiet" icon="plus" label="Higher aim" onPress={() => setAim(Math.min(max, aim + 5))} />{last && <Button size="sm" kind="quiet" icon="undo" onPress={() => angles.remove(last.id)}>Last</Button>}</Row>
    </Col>)
  return (
    <Stack w="fill" minH={screen.height}>
      <Col w="fill">
        {narrow && <Col w="fill" gap={14} pad={[16, 18]}>{words}</Col>}
        <Draw w={W} h={H} onPress={turn} onDrag={turn} label="Protractor" cursor="pointer">
          {Array.from({ length: Math.ceil(W / grid) }, (_, i) => <Line key={'v' + i} x1={i * grid} x2={i * grid} y1={0} y2={H} stroke="line" strokeW={i % 5 ? 0.4 : 0.9} opacity={0.55} />)}
          {Array.from({ length: Math.ceil(H / grid) }, (_, i) => <Line key={'h' + i} x1={0} x2={W} y1={i * grid} y2={i * grid} stroke="line" strokeW={i % 5 ? 0.4 : 0.9} opacity={0.55} />)}
          <Path d={`M${cx} ${cy}L${along(0, 1).join(' ')}A${R} ${R} 0 0 1 ${along(max, 1).join(' ')}Z`} fill="surface" opacity={0.7} />
          {Array.from({ length: max / 5 + 1 }, (_, i) => { const [x1, y1] = along(i * 5, 1), [x2, y2] = along(i * 5, i % 2 ? 0.96 : 0.92), [lx, ly] = along(i * 5, 1.07); return <Fragment key={i}><Line x1={x1} y1={y1} x2={x2} y2={y2} stroke="text" strokeW={i % 2 ? 0.8 : 1.6} />{i % 6 === 0 && <Label x={lx} y={ly} anchor="center" base="middle" size={12} color="muted">{i * 5}</Label>}</Fragment> })}
          {list.slice(-9).map((r, i) => { const [x, y] = along(r[part], 0.9); return <Line key={r.id} x1={cx} y1={cy} x2={x} y2={y} stroke="text" strokeW={1} opacity={0.2 + i * 0.06} /> })}
          {(() => { const [x, y] = along(aim, 1), [x0, y0] = along(aim, 0.3); return <Line x1={x0} y1={y0} x2={x} y2={y} stroke="accent" strokeW={1.6} dash={[8, 6]} /> })()}
          <Path d={`M-10 ${cy - th * 1.35}L${cx} ${cy - th}A${th} ${th} 0 0 1 ${cx} ${cy + th}L-10 ${cy + th * 1.5}Z`} fill="bg" stroke="text" strokeW={2.2} />
          <Path d={`M${cx - nx * th} ${cy - ny * th}L${ex - nx * th * 0.6} ${ey - ny * th * 0.6}A${th * 0.6} ${th * 0.6} 0 0 1 ${ex + nx * th * 0.6} ${ey + ny * th * 0.6}L${cx + nx * th} ${cy + ny * th}A${th} ${th} 0 0 1 ${cx - nx * th} ${cy - ny * th}Z`} fill="bg" stroke="text" strokeW={2.2} />
          <Circle cx={cx} cy={cy} r={th * 0.62} fill="bg" stroke="text" strokeW={2.2} /><Circle cx={cx} cy={cy} r={4} fill="accent" />
          {now1 > 1 && <Arc cx={cx} cy={cy} r={R * 0.34} from={0} to={now1} stroke="accent" strokeW={2.5} />}
          <Circle cx={ex} cy={ey} r={9} fill="accent" />
        </Draw>
        {narrow && <Col w="fill" pad={[16, 16, 24, 16]}>{history}</Col>}
      </Col>
      {!narrow && <Col x={56} y={H - 330} gap={22} w={470}>{words}</Col>}
      {!narrow && <Col x={W - 386} y={40} w={330}>{history}</Col>}
    </Stack>
  )
}
