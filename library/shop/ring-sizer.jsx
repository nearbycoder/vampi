export const page = { title: 'Ring Sizer', icon: 'ruler', about: 'Finger to millimetres, metal to grams, grams to a price', style: {
  dark: true, colors: { bg: '#0d2420', surface: '#143029', raised: '#1c3d35', line: '#2f5a4f', text: '#f3efe4', muted: '#9db5aa', accent: '#e8c987', onAccent: '#1d1706' },
  fonts: { body: 'geo', title: 'serif' }, sizes: { sm: 14, md: 16, lg: 20 }, radius: { control: 22, card: 12 }, control: { h: 42, touch: 48, pad: 20 } } }
export const samples = { './rings': [{ who: 'Leonie', size: 54, metal: 'yellow', wide: 3.5, thick: 1.6, stone: 3, words: 'since the ferry', due: today(12), done: false }, { who: 'Andrei', size: 63, metal: 'white', wide: 5, thick: 1.8, stone: 0, words: '', due: today(12), done: false }, { who: 'Fumiko', size: 50, metal: 'silver', wide: 2, thick: 1.4, stone: 2, words: '', due: today(-1), done: true }] }
// Grams in a cubic centimetre, price of a gram, and the light and dark of each metal.
const METAL = { yellow: ['Yellow gold', 15.4, 74, '#f0cd7c', '#a87625'], rose: ['Rose gold', 15, 72, '#eebba0', '#a5623f'], white: ['White gold', 15.7, 80, '#eceae2', '#8c8d88'], silver: ['Silver', 10.4, 1.2, '#f2f4f5', '#7f888c'], platinum: ['Platinum', 20.1, 42, '#dfe5e8', '#6d777c'] }
const work = r => { const d = r.size / Math.PI, vol = Math.PI * (d + r.thick) * r.thick * r.wide / 1000, [, dens, per] = METAL[r.metal], g = vol * dens * 1.12, stone = r.stone ? r.stone ** 3 * 0.0037 : 0; return { d, g, carat: stone, sum: Math.round((g * per + 180 + stone * 2400 + r.words.trim().length * 3) / 5) * 5 } }
const us = s => Math.round((s - 36.5) / 2.55 * 2) / 2, days = iso => Math.round((Date.parse(iso) - Date.parse(today())) / 864e5), when = n => n < 0 ? `${-n} day${n < -1 ? 's' : ''} late` : n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`

function Ring({ r, size, small, onSize }) {
  const [, , , hi, lo] = METAL[r.metal], w = work(r), mm = size / 34, c = size / 2, cy = c + (r.stone ? r.stone * mm * 0.35 : 0), R = (w.d / 2 + r.thick / 2) * mm, st = r.stone * mm * (small ? 1.3 : 1), top = cy - R - r.thick * mm / 2
  const pull = e => onSize(Math.max(42, Math.min(72, Math.round((Math.hypot(e.x - c, e.y - cy) / mm - r.thick / 2) * 2 * Math.PI))))
  return (
    <Draw w={size} h={size} label="The ring, drag its edge to change the size" onDrag={onSize && pull} cursor={onSize && 'nesw-resize'}>
      {!small && Array.from({ length: 31 }, (_, i) => { const a = (150 + i * 8) * Math.PI / 180, s = 42 + i, on = s === r.size, a0 = c * 0.93, a1 = a0 - (s % 5 === 0 || on ? 16 : 8); return <Fragment key={i}><Line x1={c + Math.cos(a) * a0} y1={c + Math.sin(a) * a0} x2={c + Math.cos(a) * a1} y2={c + Math.sin(a) * a1} stroke={on ? 'accent' : 'line'} strokeW={on ? 4 : 1.5} />{s % 5 === 0 && <Label x={c + Math.cos(a) * (a1 - 14)} y={c + Math.sin(a) * (a1 - 14)} base="middle" anchor="center" size={13} color="muted">{s}</Label>}</Fragment> })}
      <Circle cx={c} cy={cy} r={R} stroke={lo} strokeW={r.thick * mm} /><Circle cx={c} cy={cy} r={R + r.thick * mm * 0.12} stroke={hi} strokeW={r.thick * mm * 0.5} /><Arc cx={c} cy={cy} r={R + r.thick * mm * 0.2} from={205} to={250} stroke="#ffffff" strokeW={r.thick * mm * 0.22} cap="round" opacity={0.75} />
      {r.stone > 0 && <><Path d={`M${c - st * 0.42} ${top + 1}L${c - st * 0.56} ${top - st * 0.42}M${c + st * 0.42} ${top + 1}L${c + st * 0.56} ${top - st * 0.42}`} stroke={lo} strokeW={Math.max(1.5, mm * 0.35)} cap="round" /><Poly closed points={[[c - st / 2, top - st * 0.4], [c - st * 0.3, top - st * 0.62], [c + st * 0.3, top - st * 0.62], [c + st / 2, top - st * 0.4], [c, top + st * 0.12]]} fill="#dff3f4" /><Path d={`M${c - st / 2} ${top - st * 0.4}H${c + st / 2}M${c - st * 0.3} ${top - st * 0.62}L${c - st * 0.17} ${top - st * 0.4}L${c} ${top + st * 0.12}L${c + st * 0.17} ${top - st * 0.4}L${c + st * 0.3} ${top - st * 0.62}`} stroke="#6fa3a8" strokeW={1} /></>}
      {!small && <><Line x1={c - w.d / 2 * mm} x2={c + w.d / 2 * mm} y1={cy} y2={cy} stroke="muted" strokeW={1} dash={[3, 5]} /><Rect x={c - 52} y={cy - 16} w={104} h={32} fill="bg" /><Label x={c} y={cy + 1} base="middle" anchor="center" size={20} color="text">{w.d.toFixed(1)} mm</Label></>}
    </Draw>
  )
}

export default function RingSizer() {
  const rings = useRecords('./rings').by('due')
  const [at, setAt] = useSaved('at', null)
  const narrow = screen.narrow, r = rings.get(at) ?? rings.find(x => !x.done) ?? rings[0], fresh = () => setAt(rings.add({ who: 'New ring', size: 54, metal: 'yellow', wide: 3, thick: 1.6, stone: 0, words: '', due: today(21), done: false }))
  if (!r) return <Col w="fill" minH={screen.height} align="center" justify="center" gap={20}><Text font="title" size={36}>The bench is clear</Text><Button kind="primary" size="lg" onPress={fresh}>Measure a finger</Button></Col>
  const w = work(r), put = o => rings.put(r.id, o), line = (t, about, el) => <Row w="fill" gap={12} pad={[0, 9]} border="line" borders="b"><Col grow gap={0}><Text>{t}</Text><Text size="sm" color="muted">{about}</Text></Col>{el}</Row>
  const form = (
    <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={narrow ? 14 : 18}>
      <Row w="fill" align="end" gap={12}><Entry grow font="title" size={narrow ? 36 : 52} h={narrow ? 54 : 76} label="Whose ring" value={r.who} onChange={v => put({ who: v })} /><Text font="title" size={narrow ? 36 : 52} leading={1.45} color="accent">€{w.sum}</Text></Row>
      <Row gap={10}>{Object.entries(METAL).map(([k, [t, , , hi, lo]]) => <Stack key={k} w={46} h={46} radius={23} border={r.metal === k ? 'accent' : 'bg'} borderW={2} align="center" justify="center" onPress={() => put({ metal: k })} label={t} tip={t}><Col w={34} h={34} radius={17} bg={{ from: hi, to: lo, angle: 145 }} /></Stack>)}<Text color="muted">{METAL[r.metal][0]}</Text></Row>
      <Col w="fill" gap={0}>
        {line('Size', `US ${us(r.size)}, ${r.size} mm around`, <Stepper value={r.size} min={42} max={72} onChange={v => put({ size: v })} />)}
        {line('Width', r.wide >= 5 ? 'Wide bands sit tight, take a size more' : `${r.wide} mm`, <Stepper value={r.wide} min={1.5} max={10} step={0.5} onChange={v => put({ wide: v })} />)}
        {line('Thickness', `${w.g.toFixed(1)} grams with waste`, <Stepper value={r.thick} min={1} max={3} step={0.1} onChange={v => put({ thick: Math.round(v * 10) / 10 })} />)}
        {line('Stone', r.stone ? `${r.stone} mm, ${w.carat.toFixed(2)} carat` : 'None', <Stepper value={r.stone} min={0} max={8} step={0.5} onChange={v => put({ stone: v })} />)}
        {line('Ready', when(days(r.due)), <Stepper value={days(r.due)} min={-30} max={120} onChange={v => put({ due: today(v) })} />)}
      </Col>
      <Row w="fill" gap={10}><Input grow placeholder="Words inside the band" value={r.words} onChange={v => put({ words: v.slice(0, Math.floor(r.size / 2)) })} /><Button kind={r.done ? undefined : 'primary'} onPress={() => put({ done: !r.done })}>{r.done ? 'Back to the bench' : 'Finished'}</Button></Row>
    </Col>
  )
  const tray = (
    <Scroll dir="x" w="fill" gap={10}>
      {rings.map(x => <Row key={x.id} gap={8} pad={[6, 16, 6, 8]} radius={12} bg={x.id === r.id ? 'raised' : 'surface'} onPress={() => setAt(x.id)} label={x.who}><Ring r={x} size={56} small /><Col gap={0}><Text weight={500}>{x.who}</Text><Text size="sm" color="muted">{x.done ? 'Finished' : when(days(x.due))}</Text></Col><Icon name="close" size={14} color="muted" label={`Remove ${x.who}`} onPress={() => { rings.remove(x.id); setAt(null) }} /></Row>)}
      <Row h={68} align="center"><Button icon="plus" onPress={fresh}>Another ring</Button></Row>
    </Scroll>
  )
  const big = <Ring r={r} size={narrow ? screen.width - 40 : Math.min(560, screen.height - 210)} onSize={v => put({ size: v })} />
  return <Col w="fill" minH={screen.height} pad={narrow ? [20, 16] : [56, 36]} gap={narrow ? 18 : 28} justify="between">{narrow ? <>{big}{form}</> : <Row w="fill" gap={64} align="center">{big}{form}</Row>}{tray}</Col>
}
