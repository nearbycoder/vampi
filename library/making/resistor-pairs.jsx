export const page = { title: 'Resistor pairs', icon: 'cpu', about: 'The value you lack, from two that are in the drawer', style: {
  dark: false, colors: { bg: '#cfe3df', surface: '#e8f2ef', raised: '#b9d3ce', line: '#7fa7a0', text: '#102a2b', muted: '#3f6163', accent: '#d4482e', onAccent: '#fff6f0' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 4, card: 6 } } }
const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82], TENS = [1, 10, 100, 1000, 10000]
const BAND = ['#161412', '#6f3f1f', '#c8261d', '#e27a1c', '#e9c62a', '#3b8a45', '#2b57a5', '#7c4a9c', '#8b8d90', '#f3f2ec']
const ohm = v => (v >= 1e6 ? +(v / 1e6).toPrecision(3) + ' MΩ' : v >= 1000 ? +(v / 1000).toPrecision(3) + ' kΩ' : +v.toPrecision(3) + ' Ω')
const short = v => { const [d, u] = v >= 1e6 ? [1e6, 'M'] : v >= 1000 ? [1000, 'k'] : [1, '']; const s = String(+(v / d).toPrecision(2)); return u ? s + u : s }
// Reads 4k7, 4.7k, 4700, 1M5 and 330R alike.
const read = t => { const m = String(t).trim().replace(',', '.').match(/^(\d*\.?\d*)\s*([kKmMrRΩ]?)(\d*)/); if (!m || (!m[1] && !m[3])) return 0; const x = { k: 1e3, m: 1e6 }[m[2].toLowerCase()] ?? 1; return Number(m[1] + (m[3] ? '.' + m[3] : '')) * x || 0 }

function Resistor({ v, x, y, k }) {
  const tens = Math.floor(Math.log10(v)) - 1, two = Math.round(v / 10 ** tens),
    bands = [BAND[Math.floor(two / 10)], BAND[two % 10], BAND[Math.max(0, tens)], '#b8923a']
  return <><Line x1={x - 92 * k} y1={y} x2={x + 92 * k} y2={y} stroke="#8c979b" strokeW={4 * k} />
    <Path d={`M${x - 58 * k} ${y}c0 -${26 * k} ${8 * k} -${27 * k} ${20 * k} -${27 * k}c${10 * k} 0 ${10 * k} ${5 * k} ${20 * k} ${5 * k}h${36 * k}c${10 * k} 0 ${10 * k} -${5 * k} ${20 * k} -${5 * k}c${12 * k} 0 ${20 * k} ${1 * k} ${20 * k} ${27 * k}c0 ${26 * k} -${8 * k} ${27 * k} -${20 * k} ${27 * k}c-${10 * k} 0 -${10 * k} -${5 * k} -${20 * k} -${5 * k}h-${36 * k}c-${10 * k} 0 -${10 * k} ${5 * k} -${20 * k} ${5 * k}c-${12 * k} 0 -${20 * k} -${1 * k} -${20 * k} -${27 * k}Z`} fill="#e3c99b" stroke="#b89b66" strokeW={1.2} />
    {bands.map((c, i) => <Rect key={i} x={x + [-44, -20, -2, 34][i] * k} y={y - [26.5, 22, 22, 26.5][i] * k} w={9 * k} h={[53, 44, 44, 53][i] * k} fill={c} />)}
    <Label x={x} y={y + 50 * k + 6} anchor="center" size={16} weight={700}>{ohm(v)}</Label></>
}
export default function ResistorPairs() {
  const n = screen.narrow, out = useRecords('./out'), [text, setText] = useSaved('want', '2k'),
    [mode, setMode] = useSaved('mode', 'value'),
    [vin, setVin] = useSaved('in', 12), [vout, setVout] = useSaved('out', 3.3), [pick, setPick] = useState(0)
  const want = read(text),
    stock = useMemo(() => TENS.flatMap(t => E12.map(e => e * t)).filter(v => !out.get(`r${v}`)), [out])
  const best = useMemo(() => {
    const l = []
    if (mode === 'split') { const goal = Math.max(.01, Math.min(vin - .01, vout)); for (const a of stock) for (const b of stock) if (a + b >= 2000 && a + b <= 100000) l.push({ how: 'Divider', a, b, r: vin * b / (a + b), goal }) }
    else if (want) for (let i = 0; i < stock.length; i++) { l.push({ how: 'Alone', a: stock[i], r: stock[i], goal: want }); for (let j = i; j < stock.length; j++) { const a = stock[j], b = stock[i]; l.push({ how: 'In a row', a, b, r: a + b, goal: want }, { how: 'Side by side', a, b, r: a * b / (a + b), goal: want }) } }
    return l.map(x => ({ ...x, off: x.r / x.goal - 1 })).sort((x, y) => Math.abs(x.off) - Math.abs(y.off) || (x.b ? 1 : 0) - (y.b ? 1 : 0)).slice(0, 5)
  }, [stock, want, mode, vin, vout])
  const it = best[pick] ?? best[0],
    unit = v => (mode === 'split' ? `${v.toFixed(2)} V` : ohm(v)),
    wide = n ? screen.width - 32 : screen.width - 96,
    cw = wide / (n ? 6 : 12), ch = n ? 38 : 48
  return (
    <Col w="fill" minH={screen.height} pad={n ? [16, 18] : [48, 32]} gap={n ? 16 : 22}>
      <Row w="fill" wrap={n} align="end" gap={n ? 10 : 36}>
        <Col minW={n ? 280 : 340} gap={0}><Text color="muted" size={15}>{mode === 'split' ? 'Volts out' : 'Resistance you need'}</Text>
          {mode === 'split' ? <Entry label="Volts out" type="number" value={String(vout)} onChange={v => setVout(Math.max(0, Number(v) || 0))} size={n ? 60 : 88} weight={700} h={n ? 72 : 100} w={n ? 280 : 340} /> : <Entry label="Resistance you need" value={text} onChange={v => { setText(v); setPick(0) }} size={n ? 60 : 88} weight={700} h={n ? 72 : 100} w={n ? 280 : 340} placeholder="4k7" />}</Col>
        <Col grow minW={280} gap={10} pad={[0, 0, 10, 0]}><Row wrap gap={12}><Choice value={mode} options={[{ value: 'value', label: 'A value' }, { value: 'split', label: 'A voltage divider' }]} onChange={m => { setMode(m); setPick(0) }} />{mode === 'split' && <Row gap={8}><Text>from, V</Text>
          <Stepper value={vin} min={1} max={48} onChange={setVin} /></Row>}</Row>
          <Text size={18} leading={1.4}>{!it ? 'Write a value such as 4k7, 330 or 1M5.' : `${it.how}: ${unit(it.r)}, ${Math.abs(it.off) < .0005 ? 'exactly right' : `${Math.abs(it.off * 100).toFixed(1)}% ${it.off > 0 ? 'over' : 'under'}`}.${mode === 'split' ? ` It draws ${(vin / (it.a + it.b) * 1000).toFixed(2)} mA.` : ''}`}</Text></Col>
      </Row>
      <Row w="fill" wrap={n} gap={n ? 12 : 28} align="stretch">
        <Draw w={n ? wide : wide - 330} h={n ? 210 : 230} bg="surface" radius={6} label="How to wire them">
          {({ w, h }) => { if (!it) return null; const k = n ? .72 : 1.15, y = h / 2, wire = d => <Path d={d} stroke="#8c979b" strokeW={4 * k} />
            if (it.how === 'Alone') return <>{wire(`M20 ${y}H${w - 20}`)}<Resistor v={it.a} x={w / 2} y={y} k={k * 1.2} /></>
            if (it.how === 'Side by side') return <>{wire(`M20 ${y}H${w / 2 - 92 * k}V${y - 50 * k}M${w / 2 - 92 * k} ${y}V${y + 42 * k}M${w - 20} ${y}H${w / 2 + 92 * k}V${y - 50 * k}M${w / 2 + 92 * k} ${y}V${y + 42 * k}`)}<Resistor v={it.a} x={w / 2} y={y - 56 * k} k={k * .8} />
              <Resistor v={it.b} x={w / 2} y={y + 34 * k} k={k * .8} />{wire(`M${w / 2 - 92 * k} ${y - 56 * k}h${20 * k}M${w / 2 + 72 * k} ${y - 56 * k}h${20 * k}M${w / 2 - 92 * k} ${y + 34 * k}v10M${w / 2 - 92 * k} ${y + 34 * k}h${20 * k}M${w / 2 + 72 * k} ${y + 34 * k}h${20 * k}`)}</>
            const d = it.how === 'Divider'; return <>{wire(`M20 ${y}H${w - 20}${d ? `M${w / 2} ${y}V${h - 34}` : ''}`)}<Resistor v={it.a} x={w * .27} y={y} k={k} />
              <Resistor v={it.b} x={w * .73} y={y} k={k} />{d && <><Circle cx={w / 2} cy={y} r={6} fill="text" />
              <Label x={w / 2} y={h - 12} anchor="center" size={16} weight={700} color="accent">{`${it.r.toFixed(2)} V`}</Label><Label x={20} y={y - 14} size={14}>{`${vin} V`}</Label>
              <Label x={w - 20} y={y - 14} anchor="end" size={14}>0 V</Label></>}</> }}
        </Draw>
        <Col w={n ? 'fill' : 302} gap={0}>{best.map((b, i) => <Row key={i} w="fill" h={n ? 42 : 46} gap={10} pad={[10, 0]} radius={4} bg={b === it ? 'text' : undefined} color={b === it ? '#e8f2ef' : 'text'} onPress={() => setPick(i)} label={`${b.how} ${ohm(b.a)}`}><Text weight={600} grow lines={1}>{b.b ? `${short(b.a)} ${b.how === 'In a row' ? '+' : b.how === 'Divider' ? 'over' : '∥'} ${short(b.b)}` : short(b.a)}</Text>
          <Text>{unit(b.r)}</Text><Text w={52} align="end" size="sm">{Math.abs(b.off * 100).toFixed(1)}%</Text></Row>)}</Col>
      </Row>
      <Draw w={wide} h={(n ? 10 : 5) * ch + 12} bg="#2f6a6c" radius={6} label="The drawers. Tap one that is empty" onPress={e => { const c = Math.min(n ? 5 : 11, Math.floor((e.x - 6) / ((wide - 12) / (n ? 6 : 12)))), r = Math.floor((e.y - 6) / ch), i = r * (n ? 6 : 12) + c, v = E12[i % 12] * TENS[Math.floor(i / 12)]; if (v) out.get(`r${v}`) ? out.remove(`r${v}`) : out.put(`r${v}`, { v }) }}>
        {TENS.flatMap(t => E12.map(e => e * t)).map((v, i) => { const c = n ? 6 : 12, w = (wide - 12) / c, x = 6 + (i % c) * w, y = 6 + Math.floor(i / c) * ch, gone = !!out.get(`r${v}`), hit = it && (it.a === v || it.b === v)
          return <Fragment key={v}><Rect x={x + 2} y={y + 2} w={w - 4} h={ch - 4} r={3} fill={gone ? '#234f51' : hit ? '#d4482e' : '#468688'} />
            <Rect x={x + w * .14} y={y + ch * .16} w={w * .72} h={ch * .42} r={2} fill={gone ? '#3a6a6c' : '#f6f0df'} />
            <Label x={x + w / 2} y={y + ch * .38} anchor="center" base="middle" size={n ? 12 : 14} weight={600} color={gone ? '#a9c6c5' : '#102a2b'}>{short(v)}</Label>{!gone && <Circle cx={x + w / 2} cy={y + ch * .77} r={3} fill="#d9e6e3" />}</Fragment> })}
      </Draw>
      <Text size="sm" color="muted">Tap a drawer when it is empty, and it is left out of the sums. Most resistors are true to 1% or 5%, so a miss of less than that is no miss.</Text>
    </Col>
  )
}
