export const page = { title: 'Gallery Hang', icon: 'image', about: 'Hang the works to scale and mark what is sold', style: {
  dark: false, colors: { bg: '#ecebe8', surface: '#f8f7f5', raised: '#dedcd7', line: '#c9c6bf', text: '#201f1c', muted: '#68655d', accent: '#201f1c', onAccent: '#f8f7f5', dot: '#d62b1f', floor: '#a98a68', board: '#95775a' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { sm: 13, md: 14 }, radius: { control: 0, card: 0 } } }
// Centimetres: x is the left edge on a wall of 900 by 300.
export const samples = { './works': [
  { name: 'Field, before', by: 'Ilse Marten', year: 2024, w: 140, h: 110, price: 4800, x: 50, art: 0, inks: ['#d9b24a', '#3d5a45', '#e9e1cd'], state: 'sold' }, { name: 'Two chairs', by: 'Ilse Marten', year: 2025, w: 60, h: 80, price: 1900, x: 225, art: 1, inks: ['#c4502e', '#f0dfc6', '#1f2a3a'], state: '' },
  { name: 'Low sun, no. 3', by: 'Tomas Reuel', year: 2023, w: 100, h: 100, price: 3200, x: 330, art: 2, inks: ['#1d3557', '#ef8354', '#f3e9dc'], state: 'held' }, { name: 'Partition', by: 'Tomas Reuel', year: 2025, w: 180, h: 120, price: 7400, x: 480, art: 3, inks: ['#2a2a2a', '#b8b0a2', '#c33c2f'], state: '' },
  { name: 'Letter to the sea', by: 'Ama Boateng', year: 2026, w: 50, h: 70, price: 1450, x: 705, art: 4, inks: ['#26566b', '#e6eef0', '#f2c14e'], state: 'sold' }, { name: 'Letter to the hill', by: 'Ama Boateng', year: 2026, w: 50, h: 70, price: 1450, x: 790, art: 4, inks: ['#5c6b3c', '#f1ecd8', '#cf5c36'], state: '' }] }
const WALL = 900, HIGH = 300, EYE = 155, STATE = { '': 'For sale', held: 'On hold', sold: 'Sold' }, eur = n => '€' + n.toLocaleString('en-GB')

// Five ways to fill a canvas.
function Canvas({ k, x, y, s, on }) {
  const w = k.w * s, h = k.h * s, [a, b, c] = k.inks, f = 2.5 * s
  return (
    <>
      <Rect x={x + 3} y={y + 5} w={w} h={h} fill="#000000" opacity={0.18} /><Rect x={x - f} y={y - f} w={w + 2 * f} h={h + 2 * f} fill={on ? 'text' : '#ffffff'} /><Rect x={x} y={y} w={w} h={h} fill={c} />
      {k.art === 0 && <><Rect x={x} y={y + h * 0.55} w={w} h={h * 0.45} fill={a} /><Path d={`M${x} ${y + h * 0.6}Q${x + w * 0.3} ${y + h * 0.36} ${x + w * 0.55} ${y + h * 0.52}T${x + w} ${y + h * 0.44}V${y + h * 0.66}H${x}Z`} fill={b} /><Path d={[0.72, 0.8, 0.9].map(v => `M${x} ${y + h * v}H${x + w}`).join('')} stroke={b} strokeW={1} opacity={0.6} /></>}
      {k.art === 1 && <><Rect x={x} y={y + h * 0.66} w={w} h={h * 0.34} fill={b} /><Rect x={x} y={y} w={w} h={h * 0.66} fill={a} />{[0.16, 0.56].map(v => <Path key={v} d={`M${x + w * v} ${y + h * 0.3}V${y + h * 0.86}M${x + w * v} ${y + h * 0.6}H${x + w * (v + 0.27)}V${y + h * 0.88}`} stroke={c} strokeW={Math.max(2, w * 0.06)} cap="butt" />)}</>}
      {k.art === 2 && <><Rect x={x} y={y} w={w} h={h * 0.7} fill={a} /><Path d={`M${x + w * 0.2} ${y + h * 0.7}A${w * 0.3} ${w * 0.3} 0 0 1 ${x + w * 0.8} ${y + h * 0.7}Z`} fill={b} /><Path d={[0.78, 0.85, 0.92].map((v, i) => `M${x + w * (0.25 + i * 0.05)} ${y + h * v}H${x + w * (0.75 - i * 0.05)}`).join('')} stroke={b} strokeW={2.5} /></>}
      {k.art === 3 && <><Rect x={x} y={y} w={w * 0.38} h={h} fill={a} /><Rect x={x + w * 0.38} y={y} w={w * 0.4} h={h * 0.62} fill={b} /><Rect x={x + w * 0.78} y={y + h * 0.3} w={w * 0.22} h={h * 0.7} fill={a} /><Rect x={x + w * 0.46} y={y + h * 0.7} w={w * 0.18} h={h * 0.16} fill={b} /></>}
      {k.art === 4 && <><Rect x={x} y={y} w={w} h={h} fill={b} />{Array.from({ length: 7 }, (_, i) => <Path key={i} d={`M${x + w * 0.12} ${y + h * (0.18 + i * 0.1)}q${w * 0.1} ${-h * 0.04} ${w * 0.19} 0t${w * 0.19} 0t${w * 0.19} 0t${w * (i % 3 ? 0.19 : 0.05)} 0`} stroke={a} strokeW={Math.max(1.4, w * 0.03)} />)}<Circle cx={x + w * 0.8} cy={y + h * 0.86} r={w * 0.07} fill={c} /></>}
      {k.state && <Circle cx={x + w + f + 6} cy={y + h - 4} r={4.5} fill={k.state === 'sold' ? 'dot' : undefined} stroke="dot" strokeW={2} />}
    </>
  )
}

export default function GalleryHang() {
  const works = useRecords('./works').by('x')
  const [at, setAt] = useState(null)
  const [drag, setDrag] = useState(null)
  const narrow = screen.narrow, cur = works.get(at), s = narrow ? 1.35 : screen.width / WALL, ww = WALL * s, wh = HIGH * s, fl = narrow ? 56 : 74
  const hit = e => works.find(k => e.x >= k.x * s && e.x <= (k.x + k.w) * s && Math.abs(e.y - (HIGH - EYE) * s) <= k.h * s / 2)
  const pull = e => { if (e.phase === 'start') { const k = hit(e); setAt(k?.id ?? null); setDrag(k ? { id: k.id, off: e.x / s - k.x } : null) } else if (drag) { const k = works.get(drag.id); if (k) works.put(k.id, { x: Math.round(Math.max(0, Math.min(WALL - k.w, e.x / s - drag.off))) }); if (e.phase === 'end') setDrag(null) } }
  const even = () => { const gap = (WALL - works.reduce((a, k) => a + k.w, 0)) / (works.length + 1); let x = gap; for (const k of works) { works.put(k.id, { x: Math.round(x) }); x += k.w + gap } }
  const sold = works.filter(k => k.state === 'sold'), sum = l => l.reduce((a, k) => a + k.price, 0), i = works.findIndex(k => k.id === at), gapTo = cur && works[i + 1] ? works[i + 1].x - cur.x - cur.w : null
  const wall = (
    <Draw w={ww} h={wh + fl} label="The wall, drag a work along it" onDrag={pull} onPress={e => setAt(hit(e)?.id ?? null)} cursor="grab">
      <Rect x={0} y={0} w={ww} h={wh} fill={{ from: '#fbfaf8', to: '#e9e7e2', angle: 180 }} /><Rect x={0} y={wh - 6} w={ww} h={6} fill="#ffffff" /><Rect x={0} y={wh} w={ww} h={fl} fill="floor" />
      <Path d={Array.from({ length: 12 }, (_, k) => { const x = ww * (k + 0.5) / 12; return `M${x} ${wh}L${ww / 2 + (x - ww / 2) * 1.25} ${wh + fl}` }).join('') + `M0 ${wh + fl * 0.4}H${ww}`} stroke="board" strokeW={1.5} />
      {cur && <Line x1={0} x2={ww} y1={(HIGH - EYE) * s} y2={(HIGH - EYE) * s} stroke="dot" strokeW={1} dash={[4, 6]} opacity={0.7} />}
      {works.map(k => <Canvas key={k.id} k={k} s={s} x={k.x * s} y={(HIGH - EYE - k.h / 2) * s} on={k.id === at} />)}
      {gapTo !== null && gapTo > 0 && <Label x={(cur.x + cur.w + gapTo / 2) * s} y={(HIGH - EYE) * s - 8} anchor="center" size={12} weight={600} color="dot">{gapTo}</Label>}
      <Path d={(X => { const y = v => wh + fl * 0.35 - v * s; return `M${X} ${y(171)}a${8.5 * s} ${10 * s} 0 1 1 0.1 0M${X - 21 * s} ${y(100)}Q${X - 24 * s} ${y(146)} ${X - 8 * s} ${y(148)}H${X + 8 * s}Q${X + 24 * s} ${y(146)} ${X + 21 * s} ${y(100)}L${X + 14 * s} ${y(92)}L${X + 12 * s} ${y(0)}H${X + 2 * s}L${X} ${y(80)}L${X - 2 * s} ${y(0)}H${X - 12 * s}L${X - 14 * s} ${y(92)}Z` })(ww * 0.735)} fill="#201f1c" opacity={0.14} />
    </Draw>
  )
  const card = cur ? (
    <Row w="fill" gap={narrow ? 14 : 36} align="end" wrap={narrow} enter="fade">
      <Col grow minW={narrow ? 340 : 0} gap={1}><Text weight={600} size={narrow ? 22 : 26} leading={1.2} italic>{cur.name}</Text><Text>{cur.by}, {cur.year}. {cur.w} × {cur.h} cm</Text></Col>
      <Row gap={2}><Text size={20} weight={600}>€</Text><Entry w={90} size={20} weight={600} type="number" label="Price" value={String(cur.price)} onChange={v => works.put(cur.id, { price: Math.max(0, parseFloat(v) || 0) })} /></Row>
      <Choice value={cur.state} options={Object.entries(STATE).map(([value, label]) => ({ value, label }))} onChange={v => works.put(cur.id, { state: v })} /><Button kind="quiet" icon="trash" label="Take it down" onPress={() => works.remove(cur.id)} />
    </Row>
  ) : (
    <Row w="fill" gap={narrow ? 14 : 40} align="end" wrap={narrow}>
      <Col grow minW={narrow ? 340 : 0} gap={1}><Text weight={600} size={narrow ? 22 : 26} leading={1.2}>{sold.length} of {works.length} sold, {eur(sum(sold))}</Text><Text color="muted">{eur(sum(works.filter(k => k.state === 'held')))} on hold. Every work hangs with its middle at {EYE} cm.</Text></Col>
      <Button onPress={even}>Even gaps</Button><Button icon="plus" onPress={() => { const n = works.length; setAt(works.add({ name: 'Untitled', by: 'Unknown', year: +today().slice(0, 4), w: 70, h: 90, price: 1200, x: Math.min(WALL - 70, (works.at(-1)?.x ?? 0) + (works.at(-1)?.w ?? 0) + 20), art: n % 5, inks: ['#7a3b52', '#e8ddd0', '#c9a227'], state: '' })) }}>Hang another</Button>
    </Row>
  )
  const list = (
    <Grid cols={narrow ? 1 : 3} gap={[40, 0]}>
      {works.map((k, n) => <Row key={k.id} w="fill" gap={10} h={38} border="line" borders="t" onPress={() => setAt(k.id)} label={k.name}><Text w={16} color="muted">{n + 1}</Text><Text grow lines={1} weight={k.id === at ? 700 : 400}>{k.name}</Text>{k.state && <Col w={9} h={9} radius={5} bg={k.state === 'sold' ? 'dot' : undefined} border="dot" borderW={2} />}<Text color={k.state === 'sold' ? 'muted' : 'text'}>{eur(k.price)}</Text></Row>)}
    </Grid>
  )
  return <Col w="fill" minH={screen.height} gap={0}>{narrow ? <Scroll dir="x" w="fill" h={wh + fl}>{wall}</Scroll> : wall}<Col w="fill" pad={narrow ? [18, 20] : [48, 26]} gap={narrow ? 22 : 24}>{card}{list}</Col></Col>
}
