export const page = { title: 'Oven', icon: 'flame', about: 'Celsius, Fahrenheit and gas on one tape', style: {
  dark: false, colors: { bg: '#a9d5c5', surface: '#f8fbf4', raised: '#dcefe6', line: '#6fa793', text: '#12332a', muted: '#3d6457', accent: '#d63a26', onAccent: '#ffffff' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 8, card: 14 }, sizes: { md: 16, sm: 14 } } }
export const samples = { './bakes': [
  { name: 'Meringues', c: 100, mins: 90 }, { name: 'Shoulder of lamb', c: 150, mins: 240 }, { name: 'Victoria sponge', c: 180, mins: 25 }, { name: 'Roast potatoes', c: 200, mins: 55 }, { name: 'Tray of vegetables', c: 220, mins: 35 }, { name: 'White loaf', c: 230, mins: 35 }, { name: 'Pizza', c: 270, mins: 8 }] }

const GAS = [[110, '¼'], [120, '½'], [140, '1'], [150, '2'], [160, '3'], [180, '4'], [190, '5'], [200, '6'], [220, '7'], [230, '8'], [240, '9']]
const WORDS = [[0, 'Just warm'], [110, 'Very cool'], [140, 'Cool'], [160, 'Moderate'], [190, 'Fairly hot'], [210, 'Hot'], [235, 'Very hot'], [260, 'Fierce']]
const LO = 60, HI = 300, far = c => Math.round((c * 1.8 + 32) / 5) * 5
const gas = c => c < 105 ? 'below ¼' : c > 250 ? 'above 9' : [...GAS].sort((a, b) => Math.abs(a[0] - c) - Math.abs(b[0] - c))[0][1]

// A tape that slides under a fixed needle, like the glass of an old wireless.
function Tape({ c, onSet }) {
  const start = useRef(c), each = screen.narrow ? 4.4 : 7, h = screen.narrow ? 250 : 300
  const pull = e => { if (e.phase === 'start') start.current = c; onSet(Math.round(Math.max(LO, Math.min(HI, start.current - e.dx / each)) / 5) * 5) }
  return (
    <Draw w="fill" h={h} label={`${c} degrees Celsius`} cursor="grab" onDrag={pull} onPress={e => onSet(Math.round(Math.max(LO, Math.min(HI, c + (e.x - e.w / 2) / each)) / 5) * 5)}>{({ w }) => {
      const x = v => w / 2 + (v - c) * each, on = v => x(v) > -40 && x(v) < w + 40, all = Array.from({ length: 49 }, (_, i) => LO + i * 5).filter(on), a = h * 0.36, b = h * 0.66
      const fs = Array.from({ length: 18 }, (_, i) => 150 + i * 25).filter(f => on((f - 32) / 1.8))
      return <>
        <Rect x={0} y={0} w={w} h={h} fill={{ from: '#ffffff', via: '#f6faee', to: '#e2efdf' }} />
        {all.map(v => <Fragment key={v}><Line x1={x(v)} x2={x(v)} y1={a} y2={a - (v % 20 === 0 ? 24 : v % 10 === 0 ? 15 : 8)} stroke="text" strokeW={v % 20 ? 1.2 : 2.2} />{v % 20 === 0 && x(v) > 28 && x(v) < w - 28 && <Label x={x(v)} y={a - 34} anchor="center" size={v === c ? 28 : 22} weight={700}>{String(v)}</Label>}</Fragment>)}
        <Line x1={0} x2={w} y1={a} y2={a} stroke="text" strokeW={1.5} />
        {fs.map(f => { const p = x((f - 32) / 1.8); return <Fragment key={f}><Line x1={p} x2={p} y1={b} y2={b - (f % 50 ? 8 : 16)} stroke="muted" strokeW={1.5} />{f % 50 === 0 && p > 20 && p < w - 20 && <Label x={p} y={b - 24} anchor="center" size={16} color="muted">{String(f)}</Label>}</Fragment> })}
        <Line x1={0} x2={w} y1={b} y2={b} stroke="muted" strokeW={1} />
        {GAS.filter(g => on(g[0])).map(([v, g]) => <Fragment key={g}><Circle cx={x(v)} cy={h - 36} r={screen.narrow ? 16 : 19} fill={gas(c) === g ? 'accent' : 'raised'} stroke={gas(c) === g ? 'accent' : 'line'} strokeW={1} /><Label x={x(v)} y={h - 36} anchor="center" base="middle" size={16} weight={700} color={gas(c) === g ? 'onAccent' : 'text'}>{g}</Label></Fragment>)}
        {[['°C', a - 8], ['°F', b - 8], ['Gas', h - 60]].map(([n, y]) => <Fragment key={n}><Rect x={0} y={y - 20} w={48} h={27} fill="text" /><Label x={24} y={y - 6} anchor="center" base="middle" size={14} weight={700} color="surface">{n}</Label></Fragment>)}
        <Rect x={w / 2 - 1.5} y={a - 25} w={3} h={h - 37 - a} fill="accent" /><Poly closed fill="accent" points={[[w / 2 - 10, 0], [w / 2 + 10, 0], [w / 2, 14]]} />
      </>
    }}</Draw>
  )
}
export default function Oven() {
  const bakes = useRecords('./bakes', { sort: 'c' }), small = screen.narrow
  const [c, setC] = useSaved('c', 180)
  const [fan, setFan] = useSaved('fan', false)
  const [name, setName] = useState('')
  const [mins, setMins] = useState('30')
  const pad = small ? 18 : 64, real = fan ? c - 20 : c
  useKey('left', () => setC(Math.max(LO, c - 5))); useKey('right', () => setC(Math.min(HI, c + 5)))
  const keep = () => { if (name.trim()) { bakes.add({ name: name.trim(), c, mins: Math.max(1, parseInt(mins) || 30) }); setName('') } }
  const facts = [[`${real}°`, fan ? 'Celsius, fan on' : 'Celsius'], [`${far(real)}°`, 'Fahrenheit'], [gas(c), 'Gas mark']]
  return (
    <Col w="fill" minH={screen.height} gap={small ? 20 : 34} pad={[0, small ? 22 : 44]}>
      <Row w="fill" pad={[pad, 0]} align="end" gap={20}><Text size={small ? 42 : 72} weight={700} leading={0.95} track={-1} grow>{WORDS.findLast(w => c >= w[0])[1]}</Text><Switch checked={fan} onChange={setFan}>{small ? 'Fan' : 'Fan oven'}</Switch></Row>
      <Col w="fill" border="text" borders="tb" borderW={5}><Tape c={c} onSet={setC} /></Col>
      <Row w="fill" pad={[pad, 0]} gap={small ? 20 : 64}>{facts.map(([v, n]) => <Col key={n} w="hug" gap={0}><Text size={small ? 32 : 50} weight={700} leading={1.1}>{v}</Text><Text size="sm" color="muted">{n}</Text></Col>)}</Row>
      <Col w="fill" pad={[pad, 0]} gap={12}>
        <Row w="fill" gap={8} wrap>
          {bakes.map(b => <Row key={b.id} h={small ? 46 : 52} gap={10} pad={[14, 0]} radius="control" bg={b.c === c ? 'text' : 'surface'} onPress={() => setC(b.c)} motion="smooth"><Text weight={700} color={b.c === c ? 'surface' : 'text'}>{b.name}</Text><Text size="sm" color={b.c === c ? 'surface' : 'muted'}>{b.c}°, {b.mins >= 90 ? `${+(b.mins / 60).toFixed(1)} h` : `${b.mins} min`}</Text>{b.c === c && <Icon name="close" size={14} color="surface" label={`Remove ${b.name}`} onPress={() => bakes.remove(b.id)} />}</Row>)}
        </Row>
        <Row gap={8} w={small ? 'fill' : 460}><Input grow placeholder={`What bakes at ${c}°?`} value={name} onChange={setName} onEnter={keep} /><Input w={108} type="number" label="Minutes" value={mins} onChange={setMins} end={<Text size="sm" color="muted">min</Text>} /><Button kind="primary" icon="plus" label="Keep it" onPress={keep} /></Row>
      </Col>
    </Col>
  )
}
