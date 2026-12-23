export const page = { title: 'Baton patterns', icon: 'music', about: 'The path of the hand for every bar you conduct', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#f5f5f3', raised: '#ebebe8', line: '#d9d9d5', text: '#111111', muted: '#6e6e6a', accent: '#e4002b', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'geo' }, sizes: { md: 15 }, radius: { control: 30, card: 0 } } }
// Where each beat lands, and the turn of the hand on the way to the next. Seen from behind the conductor.
const BEATS = {
  1: { pts: [[50, 84]], via: [[62, -34]], say: ['down'] },
  2: { pts: [[46, 84], [66, 70]], via: [[86, 66], [54, -14]], say: ['down', 'up'] },
  3: { pts: [[50, 86], [80, 72], [66, 58]], via: [[44, 34], [92, 36], [48, -12]], say: ['down', 'right', 'up'] },
  4: { pts: [[50, 86], [20, 72], [82, 70], [64, 58]], via: [[52, 36], [30, 24], [94, 34], [48, -12]], say: ['down', 'left', 'right', 'up'] },
  5: { pts: [[50, 86], [32, 76], [12, 68], [84, 70], [64, 58]], via: [[48, 42], [24, 44], [28, 14], [96, 34], [48, -12]], say: ['down', 'left', 'left', 'right', 'up'] },
  6: { pts: [[50, 86], [32, 78], [12, 70], [70, 76], [90, 68], [64, 56]], via: [[46, 44], [24, 46], [30, 18], [80, 46], [92, 26], [46, -12]], say: ['down', 'left', 'left', 'right', 'right', 'up'] } }
const SIZES = { Quiet: 0.6, Medium: 0.9, Loud: 1.16 }
export const samples = { './pieces': [{ name: 'Slow movement', beats: 4, bpm: 60, size: 'Medium' }, { name: 'Waltz', beats: 3, bpm: 132, size: 'Medium' }, { name: 'March', beats: 2, bpm: 116, size: 'Loud' }, { name: 'Pastorale', beats: 6, bpm: 88, size: 'Quiet' }] }
const curve = (a, c, b, u) => [0, 1].map(i => (1 - u) * (1 - u) * a[i] + 2 * u * (1 - u) * c[i] + u * u * b[i])

export default function BatonPatterns() {
  const pieces = useRecords('./pieces'), n = screen.narrow, Box = n ? Col : Row, size = n ? 340 : 640
  const [open, setOpen] = useSaved('open', 's1')
  const [since, setSince] = useState(null)
  const [t, setT] = useState(0)
  const p = pieces.get(open) ?? pieces[0], beats = p?.beats ?? 4, { pts, via, say } = BEATS[beats], k = SIZES[p?.size] ?? 0.9, bpm = p?.bpm ?? 60
  useInterval(() => setT((now() - since) / 60000 * bpm), since === null ? null : 25)
  const go = () => { if (since === null) setSince(now()); else { setSince(null); setT(0) } }
  useKey('space', go)
  const put = f => { if (p) { pieces.put(p.id, f); setSince(null); setT(0) } }
  const fit = ([x, y]) => [(50 + (x - 50) * k) * size / 100, (62 + (y - 62) * k) * size / 100 * 0.98]
  const P = pts.map(fit), V = via.map(fit), at = Math.floor(t) % beats, u0 = t % 1, u = 0.35 * u0 + 0.65 * (0.5 + 4 * (u0 - 0.5) ** 3), dot = curve(P[at], V[at], P[(at + 1) % beats], u)
  const tail = since === null ? [] : Array.from({ length: 14 }, (_, i) => { const v = Math.max(0, t - i * 0.025), a = Math.floor(v) % beats, w = v % 1, q = 0.35 * w + 0.65 * (0.5 + 4 * (w - 0.5) ** 3); return curve(P[a], V[a], P[(a + 1) % beats], q) })
  return (
    <Box w="fill" minH={screen.height} gap={n ? 12 : 40} pad={n ? [22, 20] : [72, 0]} align="center">
      <Draw w={size} h={size} onPress={go} cursor="pointer" label="Path of the baton">
        {P.map((a, i) => { const b = P[(i + 1) % beats], c = V[i]; return <Path key={i} d={`M${a}Q${c} ${b}`.replace(/,/g, ' ')} stroke={i === at && since !== null ? 'text' : '#a9a9a4'} strokeW={i === at && since !== null ? 2.4 : 1.4} /> })}
        <Line x1={size * 0.04} x2={size * 0.96} y1={P[0][1] + 1} y2={P[0][1] + 1} stroke="line" strokeW={1} />
        {tail.map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={(n ? 8 : 12) * (1 - i / 14)} fill="accent" opacity={0.22} />)}
        {P.map(([x, y], i) => { const on = i === at && since !== null, side = pts[i][0] < 45 ? -1 : 1; return <Fragment key={i}><Circle cx={x} cy={y} r={on ? 7 : 4.5} fill={on ? 'accent' : 'text'} /><Label x={x + side * (n ? 16 : 26)} y={y + (n ? 18 : 30)} anchor="center" base="middle" size={n ? 24 : 40} font="geo" color={on ? 'accent' : 'text'}>{i + 1}</Label></Fragment> })}
        {since !== null && <Circle cx={dot[0]} cy={dot[1]} r={n ? 9 : 13} fill="accent" />}
      </Draw>
      <Col grow={!n} w={n ? 'fill' : undefined} gap={n ? 16 : 30}>
        <Row w="fill" gap={6}>{p ? <Entry grow label="Name of the piece" value={p.name} onChange={name => pieces.put(p.id, { name })} font="geo" weight={300} size={n ? 34 : 52} /> : <Text grow font="geo" weight={300} size={n ? 34 : 52}>Any bar</Text>}</Row>
        <Text size="lg" color="muted">{say.join(', ')}</Text>
        <Row w="fill" gap={n ? 4 : 8}>{[1, 2, 3, 4, 5, 6].map(b => <Col key={b} w={n ? 50 : 54} h={n ? 50 : 54} radius={30} align="center" justify="center" bg={b === beats ? 'text' : undefined} border={b === beats ? 'text' : 'line'} onPress={() => put({ beats: b })} label={`${b} in a bar`}><Text size={20} color={b === beats ? 'bg' : 'text'}>{b}</Text></Col>)}</Row>
        <Row w="fill" gap={14}><Choice value={p?.size ?? 'Medium'} options={Object.keys(SIZES)} onChange={v => put({ size: v })} /></Row>
        <Row w="fill" gap={14}><Col grow><Slider min={40} max={180} value={bpm} onChange={v => put({ bpm: v })} label="Beats a minute" /></Col><Text w={46} size={24} font="geo" weight={300}>{bpm}</Text></Row>
        <Button w={n ? 'fill' : 200} size="lg" kind="primary" icon={since === null ? 'play' : 'stop'} onPress={go}>{since === null ? 'Give the beat' : 'Stop'}</Button>
        <Col w="fill" gap={0}>{pieces.map(x => <Row key={x.id} w="fill" gap={12} pad={[0, 10]} border="line" borders="b" onPress={() => { setOpen(x.id); setSince(null); setT(0) }} label={`Conduct ${x.name}`}><Text grow weight={x.id === p?.id ? 700 : 400}>{x.name || 'Untitled'}</Text><Text color="muted">{x.beats} in a bar, {x.bpm}</Text><Icon name="minus" size={16} color="muted" label={`Remove ${x.name}`} onPress={() => pieces.remove(x.id)} /></Row>)}
          <Button kind="quiet" icon="plus" onPress={() => { setOpen(pieces.add({ name: 'New piece', beats, bpm, size: p?.size ?? 'Medium' })); setSince(null) }}>Add a piece</Button></Col>
      </Col>
    </Box>
  )
}
