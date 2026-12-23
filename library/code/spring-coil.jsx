export const page = { title: 'Spring coil', icon: 'activity', about: 'Tune a spring by pulling it, and take it to CSS', style: {
  dark: false, colors: { bg: '#ff7a5c', surface: '#ff8d72', raised: '#ff9c84', line: '#d9563a', text: '#1c0b07', muted: '#58210f', accent: '#1c0b07', onAccent: '#ffe9df' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 14, md: 16, lg: 20, xl: 28, title: 40, hero: 72 }, radius: { control: 999, card: 0 } } }
export const samples = { './springs': [{ name: 'Drawer', k: 210, d: 26, m: 1 }, { name: 'Button', k: 520, d: 22, m: 1 }, { name: 'Heavy sheet', k: 120, d: 24, m: 2.4 }, { name: 'Jelly', k: 180, d: 7, m: 1 }] }
// Where a spring let go at 1 stands after t seconds, on its way to 0. One line for each of its three characters.
function place({ k, d, m }, t) {
  const w = Math.sqrt(k / m), z = d / (2 * Math.sqrt(k * m)); if (t <= 0) return 1
  if (z < 0.9999) { const q = w * Math.sqrt(1 - z * z); return Math.exp(-z * w * t) * (Math.cos(q * t) + z * w / q * Math.sin(q * t)) }
  if (z < 1.0001) return Math.exp(-w * t) * (1 + w * t)
  const q = w * Math.sqrt(z * z - 1), a = -z * w + q, b = -z * w - q; return (a * Math.exp(b * t) - b * Math.exp(a * t)) / (a - b)
}
// The last moment at which it is still more than half a percent away.
function rest(s) { for (let t = 6; t > 0; t -= 0.01) if (Math.abs(place(s, t)) > 0.005) return Math.round(t * 100) / 100 + 0.01; return 0.01 }
const Dial = ({ name, say, value, min, max, step, onChange }) => <Col w="fill" gap={2}><Row w="fill"><Text grow weight={600}>{name}</Text><Text weight={600}>{value}</Text></Row><Slider label={name} min={min} max={max} step={step} value={value} onChange={onChange} /><Text size="sm" color="muted">{say}</Text></Col>

export default function SpringCoil() {
  const n = screen.narrow, springs = useRecords('./springs')
  const [s, setS] = useSaved('spring', { k: 300, d: 12, m: 1 })
  const [pull, setPull] = useState(null)
  const [free, setFree] = useState(null)
  const [name, setName] = useState('')
  const time = useNow(free ? 16 : 60000), end = rest(s), gone = free ? (time - free.at) / 1000 : 0, z = s.d / (2 * Math.sqrt(s.k * s.m)), same = q => q.k === s.k && q.d === s.d && q.m === s.m, known = springs.find(same)
  useEffect(() => { if (free && gone > end + 0.4) setFree(null) }, [time])
  const off = pull ?? (free ? free.from * place(s, gone) : 0), H = n ? 200 : 270, set = f => { setS({ ...s, ...f }); setFree({ at: now(), from: -0.6 }) }
  const over = Math.max(0, ...Array.from({ length: 300 }, (_, i) => -place(s, i * end / 300))), turns = z < 1 ? Array.from({ length: 300 }, (_, i) => [place(s, i * end / 300), place(s, (i + 1) * end / 300)]).filter(([a, b]) => a * b < 0).length : 0
  const drag = e => { const v = Math.max(-0.85, Math.min(0.85, (e.x - e.w * 0.62) / (e.w * 0.34))); if (e.phase === 'end') { setPull(null); setFree({ at: now(), from: v }) } else setPull(v) }
  // A CSS curve of straight pieces: a point wherever a line would miss the true way by more than a little.
  const points = [0]; for (let i = 1, a = 0; i <= 100; i++) { const y = t => 1 - place(s, t / 100 * end), bad = Array.from({ length: i - a }, (_, q) => a + q).some(q => Math.abs(y(a) + (y(i) - y(a)) * (q - a) / (i - a) - y(q)) > 0.012); if (bad) { points.push(i - 1); a = i - 1 } } points.push(100)
  const css = `linear(${points.map(t => `${+(1 - place(s, t / 100 * end)).toFixed(3)}${t === 0 || t === 100 ? '' : ` ${t}%`}`).join(', ').replace(/[\d.]+$/, '1')})`, ms = Math.round(end * 1000)
  const says = z < 0.35 ? 'Loose' : z < 0.75 ? 'Lively' : z < 1 ? 'Firm' : z < 1.3 ? 'Exact' : 'Slow'
  return (
    <Col w="fill" minH={screen.height} pad={n ? [0, 18] : [0, 34]} gap={n ? 18 : 24} justify="between">
      <Row w="fill" pad={[n ? 16 : 48, 0]} gap={n ? 6 : 30} align="end" wrap={n}><Text size={n ? 46 : 84} weight={700} leading={0.95} track={-2} minW={n ? 340 : 0}>{known?.name ?? says}</Text><Text grow size={n ? 'md' : 'lg'} color="muted" minW={n ? 340 : 0}>{turns ? `Goes ${Math.round(over * 100)} % too far, passes its place ${turns} ${turns === 1 ? 'time' : 'times'}, and is still after ${ms} ms.` : `Never goes too far, and is still after ${ms} ms.`}</Text></Row>
      <Draw w="fill" h={H} label="Pull the block and let go" cursor="move" onDrag={drag}>{({ w }) => {
        const y = H * 0.48, home = w * 0.62, x = home + off * w * 0.34, B = (n ? 34 : 52) * Math.sqrt(0.7 + s.m * 0.3), coils = 13, a = n ? 6 : 20, len = x - B - a, amp = n ? 22 : 38, wire = 3 + s.k / 130
        const coil = `M${a} ${y}h${len * 0.05}` + Array.from({ length: coils }, (_, i) => { const u = a + len * 0.05 + len * 0.9 * i / coils, q = len * 0.9 / coils; return `C${u + q * 0.1} ${y - amp * 1.35} ${u + q * 0.95} ${y - amp * 1.35} ${u + q * 0.75} ${y}C${u + q * 0.6} ${y + amp * 1.35} ${u + q * 0.3} ${y + amp * 1.35} ${u + q} ${y}` }).join('') + `H${x - B}`
        return (<><Rect x={0} y={y + B + 4} w={w} h={3} fill="line" /><Rect x={0} y={y - 60} w={a} h={120} fill="text" /><Line x1={home} x2={home} y1={y + B + 7} y2={y + B + 26} stroke="text" strokeW={3} /><Label x={home} y={y + B + 44} anchor="center" size={13} color="muted">home</Label>
          <Path d={coil} stroke="text" strokeW={wire} /><Rect x={x - B} y={y - B} w={B * 2} h={B * 2} r={n ? 10 : 14} fill="#fff3ec" stroke="text" strokeW={4} /><Label x={x} y={y} anchor="center" base="middle" size={n ? 14 : 18} weight={700}>{s.m} kg</Label></>) }}</Draw>
      <Row w="fill" pad={[n ? 16 : 48, 0]} gap={n ? 20 : 48} align="start" wrap={n}>
        <Col w={n ? '100%' : 300} gap={12}><Dial name="Stiffness" say="Thicker wire pulls harder" value={s.k} min={20} max={900} step={10} onChange={v => set({ k: v })} /><Dial name="Damping" say={`Still at once from ${Math.round(2 * Math.sqrt(s.k * s.m))} on`} value={s.d} min={1} max={80} step={1} onChange={v => set({ d: v })} /><Dial name="Mass" say="A heavy block answers late" value={s.m} min={0.2} max={6} step={0.1} onChange={v => set({ m: v })} /></Col>
        <Col w={n ? '100%' : undefined} grow={!n} gap={8}><Draw w="fill" h={n ? 130 : 190} label="The way it goes over time">{({ w, h }) => { const Y = v => h * 0.36 + v * h * 0.6, d = Array.from({ length: 141 }, (_, i) => `${i ? 'L' : 'M'}${(i / 140 * w).toFixed(1)} ${Y(place(s, i / 140 * end)).toFixed(1)}`).join(''); return <><Line x1={0} x2={w} y1={Y(0)} y2={Y(0)} stroke="line" strokeW={2} /><Path d={d} stroke="text" strokeW={5} />{free && gone < end && <Circle cx={gone / end * w} cy={Y(place(s, gone))} r={9} fill="#fff3ec" stroke="text" strokeW={3} />}<Label x={w * 0.07} y={h - 6} size={13} color="muted">let go</Label><Label x={w} y={Y(0) + 18} anchor="end" size={13} color="muted">{ms} ms</Label></> }}</Draw>
          <Row w="fill" gap={12} align="start"><Text grow font="mono" size={12} lines={3} color="muted">{`${ms}ms ${css}`}</Text><Button size="sm" kind="primary" icon="copy" onPress={() => app.copy(`transition: transform ${ms}ms ${css};`)}>Copy CSS</Button></Row></Col>
        <Col w={n ? '100%' : 250} gap={0}>{springs.map(q => <Row key={q.id} w="fill" minH={42} gap={10} border="line" borders="b" borderW={2}><Row grow gap={8} label={q.name} onPress={() => set({ k: q.k, d: q.d, m: q.m })}><Text grow weight={same(q) ? 700 : 500} lines={1}>{q.name}</Text><Text size="sm" color="muted">{q.k} / {q.d} / {q.m}</Text></Row><Icon name="close" size={14} label={`Remove ${q.name}`} onPress={() => springs.remove(q.id)} /></Row>)}
          <Entry w="fill" h={44} label="Name this spring" placeholder="Name this spring to keep it" value={name} onChange={setName} onEnter={() => { if (name.trim()) springs.add({ ...s, name: name.trim() }); setName('') }} pad={0} /></Col>
      </Row>
    </Col>
  )
}
