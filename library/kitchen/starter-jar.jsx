export const page = { title: 'Starter', icon: 'sprout', about: 'Fed when, risen how far, ready at', style: {
  dark: false, colors: { bg: '#b9d3e6', surface: '#e4eef6', raised: '#cfe0ed', line: '#83a5bf', text: '#14283a', muted: '#41607a', accent: '#d9482b', onAccent: '#ffffff' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 10, card: 12 }, sizes: { md: 16, sm: 14 } } }
export const samples = { './feeds': [
  { at: now() - 53.5 * 36e5, keep: 20, ratio: 5, warm: 22, top: 2.3 }, { at: now() - 29 * 36e5, keep: 20, ratio: 5, warm: 23, top: 2.6 }, { at: now() - 4.6 * 36e5, keep: 20, ratio: 3, warm: 24, top: 1.9, seen: [{ h: 2, x: 1.2 }, { h: 3.5, x: 1.6 }] }] }
const FLOURS = ['White', 'Wholemeal', 'Rye'], two = n => String(n).padStart(2, '0'), hm = t => `${two(new Date(t).getHours())}:${two(new Date(t).getMinutes())}`
// Hours to the top: more food takes longer, a warm kitchen hurries it.
const peakOf = f => (3.1 + Math.log2(f.ratio) * 1.35) * Math.pow(2, (24 - f.warm) / 8.5) * (f.flour === 'Rye' ? 0.8 : f.flour === 'Wholemeal' ? 0.88 : 1)
const riseAt = (f, h, top = 2.5) => { const p = peakOf(f), k = h / p; return k <= 1 ? 1 + (top - 1) * (3 * k * k - 2 * k * k * k) : Math.max(1.15, top - (top - 1) * 0.55 * Math.min(1.3, k - 1)) }

function Jar({ w, h, level, peak, hours, onSet }) {
  const l = w * 0.1, r = w * 0.76, foot = h - 14, top = h * 0.13, unit = (foot - top - 24) / 3.1, y = v => foot - 6 - v * unit, set = e => onSet(Math.round(Math.max(0.8, Math.min(3, (foot - 6 - e.y) / unit)) * 10) / 10)
  return (
    <Draw w={w} h={h} onDrag={set} onPress={set} label={`Risen to ${level.toFixed(1)} times`} cursor="ns-resize">
      <Rect x={l - 6} y={h * 0.03} w={r - l + 12} h={h * 0.075} r={8} fill="#f5f8fa" stroke="line" strokeW={1.5} />
      <Rect x={l} y={top - h * 0.03} w={r - l} h={foot - top + h * 0.03} r={26} fill="#f2f8fc" opacity={0.75} />
      <Path d={`M${l + 6} ${y(level) + 5}Q${(l + r) / 2} ${y(level) - Math.min(18, level * 6)} ${r - 6} ${y(level) + 5}V${foot - 24}Q${r - 6} ${foot - 6} ${r - 26} ${foot - 6}H${l + 26}Q${l + 6} ${foot - 6} ${l + 6} ${foot - 24}Z`} fill={{ from: '#f6ead0', to: '#e3cda2' }} motion="smooth" />
      {Array.from({ length: Math.round(level * 13) }, (_, i) => { const a = (i * 0.7549) % 1, b = (i * 0.5698 + 0.1) % 1; return <Circle key={i} cx={l + 20 + a * (r - l - 40)} cy={y(level) + 20 + b * (foot - y(level) - 40)} r={2 + (i * 7 % 5) * Math.min(1.7, level * 0.7)} fill="#c9ad79" opacity={0.42} /> })}
      <Rect x={l} y={top - h * 0.03} w={r - l} h={foot - top + h * 0.03} r={26} stroke="line" strokeW={3} />
      <Rect x={l - 3} y={y(1) - 5} w={r - l + 6} h={9} r={3} fill="accent" />
      <Label x={r + 14} y={y(1)} base="middle" size={14} color="accent">fed here</Label><Line x1={r + 6} x2={r + 26} y1={y(peak)} y2={y(peak)} stroke="muted" strokeW={2} dash={[3, 4]} /><Label x={r + 14} y={y(peak) - 10} size={14} color="muted">peak</Label>
      <Line x1={l + 18} x2={l + 18} y1={top + 18} y2={foot - 60} stroke="#ffffff" strokeW={7} opacity={0.65} />
    </Draw>
  )
}
export default function Starter() {
  const feeds = useRecords('./feeds', { sort: 'at' }), time = useNow(30000), small = screen.narrow
  const [name, setName] = useSaved('name', 'Otto')
  const [keep, setKeep] = useSaved('keep', 20)
  const [ratio, setRatio] = useSaved('ratio', 3)
  const [warm, setWarm] = useSaved('warm', 23)
  const [flour, setFlour] = useSaved('flour', 'White')
  const f = feeds.at(-1), hours = f ? (time - f.at) / 36e5 : 0, usual = feeds.length > 1 ? feeds.slice(0, -1).reduce((a, x) => a + x.top, 0) / (feeds.length - 1) : 2.5, seen = f?.seen?.at(-1)
  const level = f ? (seen && hours - seen.h < 0.75 ? seen.x : Math.max(0.9, riseAt(f, hours, usual) + (seen ? seen.x - riseAt(f, seen.h, usual) : 0))) : 1, p = f ? peakOf(f) : 0, left = p - hours
  const say = !f ? 'Feed it to begin' : left > 0.4 ? `Ready about ${hm(f.at + p * 36e5)}` : left > -1.5 ? 'Bake with it now' : left > -8 ? 'Past its peak' : 'Hungry', next = { keep, ratio, warm, flour, at: now(), top: 1, seen: [] }, Flow = small ? Col : Row
  const mark = x => f && feeds.put(f.id, { top: Math.max(f.top, x), seen: [...(f.seen ?? []).filter(s => hours - s.h > 0.3), { h: +hours.toFixed(2), x }] })
  const chips = (list, v, set, say1 = x => x) => <Row gap={6}>{list.map(x => <Row key={x} h={40} pad={[13, 0]} radius="control" bg={x === v ? 'text' : 'surface'} onPress={() => set(x)}><Text weight={600} size="sm" color={x === v ? 'surface' : 'text'}>{say1(x)}</Text></Row>)}</Row>
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={small ? 14 : 70} pad={small ? [18, 18] : [56, 34]}>
      <Jar w={small ? 300 : 430} h={small ? 380 : Math.min(700, screen.height - 70)} level={level} peak={usual} hours={hours} onSet={mark} />
      <Col w={small ? 'fill' : 520} gap={small ? 16 : 22}>
        <Col gap={2}><Entry label="Its name" value={name} color="muted" size={20} weight={600} onChange={setName} /><Text size={small ? 40 : 62} weight={700} leading={1.02} track={-1}>{say}</Text>
          {f && <Text size={18} color="muted" leading={1.5}>{hours < 1 ? 'Fed just now' : `Fed ${Math.floor(Math.round(hours * 60) / 60)} h ${two(Math.round(hours * 60) % 60)} ago`}, now {level.toFixed(1)} times its height. Drag the jar to what you see.</Text>}</Col>
        {f && <Draw w="fill" h={small ? 84 : 110} label="The rise so far, and to come">{({ w, h }) => { const span = Math.max(p * 1.8, hours + 1), x = v => v / span * w, y = v => h - 22 - (v - 0.9) / 2.2 * (h - 34), line = Array.from({ length: 41 }, (_, i) => span * i / 40).map((v, i) => `${i ? 'L' : 'M'}${x(v).toFixed(1)} ${y(riseAt(f, v, usual)).toFixed(1)}`).join(''); return <><Path d={line} stroke="line" strokeW={3} /><Line x1={x(p)} x2={x(p)} y1={2} y2={h - 18} stroke="muted" strokeW={1} dash={[3, 4]} />{(f.seen ?? []).map(s => <Circle key={s.h} cx={x(s.h)} cy={y(s.x)} r={5} fill="text" />)}<Circle cx={x(hours)} cy={y(level)} r={8} fill="accent" /><Label x={0} y={h - 3} size={12} color="muted">{hm(f.at)}</Label><Label x={x(p)} y={h - 3} anchor="center" size={12} color="muted">{hm(f.at + p * 36e5)}</Label></> }}</Draw>}
        <Col gap={12} border="text" borders="t" borderW={2} pad={[16, 0, 0, 0]}>
          <Text size={small ? 20 : 24} weight={600} leading={1.35}>Keep {keep} g, add {keep * ratio} g of flour and {keep * ratio} g of water. Ready in about {peakOf(next).toFixed(0)} hours.</Text>
          <Row w="fill" gap={12}>{chips([1, 3, 5, 10], ratio, setRatio, x => `1 : ${x} : ${x}`)}</Row>
          <Row w="fill" gap={14} wrap>{chips(FLOURS, flour, setFlour)}<Row gap={8}><Text size="sm">Keep</Text><Stepper value={keep} min={5} max={200} step={5} onChange={setKeep} /></Row></Row>
          <Row w="fill" gap={12}><Text size="sm" w={64}>{warm} °C</Text><Col grow><Slider value={warm} min={4} max={32} onChange={setWarm} label="Kitchen temperature" /></Col></Row>
          <Row gap={8}><Button size="lg" kind="primary" onPress={() => feeds.add(next)}>Fed it now</Button>{f && <Button size="lg" kind="quiet" icon="undo" label="Take back the last feed" onPress={() => feeds.remove(f.id)} />}{feeds.length > 1 && <Text size="sm" color="muted">Usually rises {usual.toFixed(1)} times</Text>}</Row>
        </Col>
      </Col>
    </Flow>
  )
}
