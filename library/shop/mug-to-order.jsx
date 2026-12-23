export const page = { title: 'Mug to Order', icon: 'cup', about: 'Choose shape, clay and glaze, then dip it yourself', style: {
  dark: false, colors: { bg: '#d9cfc6', surface: '#ebe4dc', raised: '#cbbeb3', line: '#b3a396', text: '#2b211b', muted: '#67574c', accent: '#2b211b', onAccent: '#f3ede6', table: '#c4b5a8' },
  fonts: { body: 'geo', title: 'serif' }, sizes: { sm: 14, md: 16, lg: 19 }, radius: { control: 24, card: 16 }, control: { h: 42, touch: 48, pad: 20 } } }
export const samples = { './orders': [{ who: 'Ines', shape: 'round', clay: 'white', glaze: 'sea', dip: 0.62, handle: true, word: 'INES', n: 2, state: 0, day: today(-9) }, { who: 'Café Lumen', shape: 'tall', clay: 'black', glaze: 'bone', dip: 0.4, handle: false, word: '', n: 24, state: 1, day: today(-20) }] }
const SHAPES = { straight: ['Straight', 26, [120, 120, 118], 190], round: ['Round', 28, [112, 142, 92], 176], tall: ['Tall', 30, [104, 98, 92], 240] }, CLAY = { white: ['White stoneware', '#e9e2d3', '#cfc5b0'], red: ['Red earth', '#b4684a', '#944f35'], black: ['Black clay', '#3a3431', '#221e1c'] }
const GLAZE = { sea: ['Sea', '#4f8a8b', '#2f6466'], bone: ['Bone', '#f3ead6', '#d8caaa'], iron: ['Iron', '#7a3b22', '#4f2412'], moss: ['Moss', '#7d8a4b', '#59652f'], ink: ['Ink', '#27365a', '#141f3a'], blush: ['Blush', '#e0a59a', '#c07f73'] }, STATES = ['On the wheel', 'In the kiln', 'Ready'], price = m => SHAPES[m.shape][1] + (m.handle ? 4 : 0) + (m.word ? 3 : 0) + (m.dip > 0.85 ? 2 : 0)

// The wall is a curve through three half widths, from the lip to the foot.
function Mug({ m, w, h, onDip }) {
  const [, , [a, b, c], tall] = SHAPES[m.shape], s = Math.min(w / 400, h / 340), cx = w / 2 - (m.handle ? 24 * s : 0), y0 = (h - tall * s) / 2, y1 = y0 + tall * s, ym = (y0 + y1) / 2, A = a * s, B = (b * 2 - (a + c) / 2) * s, C = c * s, e = 0.17
  const at = t => (1 - t) ** 2 * A + 2 * t * (1 - t) * B + t * t * C, cut = (t0, t1) => { const n = 14, l = []; for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; l.push([at(t), y0 + (y1 - y0) * t]) } const r0 = l[0][0], r1 = l[n][0]; return `M${cx - r0} ${l[0][1]}` + l.map(([r, y]) => `L${cx - r} ${y}`).join('') + `A${r1} ${r1 * e} 0 0 0 ${cx + r1} ${l[n][1]}` + l.toReversed().map(([r, y]) => `L${cx + r} ${y}`).join('') + `A${r0} ${r0 * e} 0 0 1 ${cx - r0} ${l[0][1]}Z` }
  const [, cl, cd] = CLAY[m.clay], [, gl, gd] = GLAZE[m.glaze], side = (l, d) => ({ from: d, via: l, to: d, angle: 90 }), drop = Math.max(0.03, m.dip), hr = tall * 0.24 * s, hx = cx + at(0.45) - 4 * s, pull = ev => onDip?.(Math.max(0.08, Math.min(1, +((ev.y - y0) / (y1 - y0)).toFixed(2))))
  return (
    <Draw w={w} h={h} label="Drag up or down to dip it in the glaze" onDrag={onDip ? pull : undefined} onPress={onDip ? pull : undefined} cursor={onDip ? 'row-resize' : undefined}>
      <Path d={`M${cx - C * 1.25} ${y1 + 4 * s}a${C * 1.25} ${C * 0.24} 0 1 0 ${C * 2.5} 0a${C * 1.25} ${C * 0.24} 0 1 0 ${-C * 2.5} 0`} fill="#2b211b" opacity={0.18} />
      {m.handle && <><Path d={`M${hx} ${ym - hr}C${hx + 92 * s} ${ym - hr - 14 * s} ${hx + 92 * s} ${ym + hr + 6 * s} ${hx - 2 * s} ${ym + hr}`} stroke={drop > 0.62 ? gd : cd} strokeW={25 * s} cap="butt" /><Path d={`M${hx} ${ym - hr - 3 * s}C${hx + 90 * s} ${ym - hr - 17 * s} ${hx + 90 * s} ${ym + hr + 3 * s} ${hx - 2 * s} ${ym + hr - 3 * s}`} stroke={drop > 0.62 ? gl : cl} strokeW={14 * s} cap="butt" /></>}
      <Path d={cut(0, 1)} fill={side(cl, cd)} /><Path d={cut(0, drop)} fill={side(gl, gd)} />
      <Path d={`M${cx - A} ${y0}a${A} ${A * e} 0 1 0 ${A * 2} 0a${A} ${A * e} 0 1 0 ${-A * 2} 0`} fill={gl} /><Path d={`M${cx - A * 0.91} ${y0 + 2 * s}a${A * 0.91} ${A * e * 0.83} 0 1 0 ${A * 1.82} 0a${A * 0.91} ${A * e * 0.83} 0 1 0 ${-A * 1.82} 0`} fill={gd} />
      <Path d={`M${cx - A * 0.72} ${y0 + 36 * s}Q${cx - at(0.4) * 0.76} ${ym} ${cx - at(0.7) * 0.74} ${y0 + tall * s * 0.72}`} stroke="#ffffff" strokeW={9 * s} opacity={0.22} />
      {m.word && <Label x={cx} y={y0 + tall * s * 0.87} anchor="center" size={17 * s} weight={600} track={3} font="serif" color={drop > 0.84 ? (m.glaze === 'bone' ? '#5c4a35' : '#ffffff') : m.clay === 'white' ? '#5c4a35' : '#f3ead6'}>{m.word}</Label>}
    </Draw>
  )
}

export default function MugToOrder() {
  const orders = useRecords('./orders')
  const [m, setM] = useSaved('mug', { shape: 'round', clay: 'red', glaze: 'bone', dip: 0.55, handle: true, word: 'MORNING', n: 2 })
  const [who, setWho] = useState('')
  const narrow = screen.narrow, set = f => setM({ ...m, ...f }), each = price(m), sum = each * m.n * (m.n >= 12 ? 0.85 : 1), weeks = 4 + Math.ceil(orders.filter(o => o.state < 2).reduce((a, o) => a + o.n, 0) / 20)
  const order = () => { if (!who.trim()) return; orders.add({ ...m, who: who.trim(), state: 0, day: today() }); setWho('') }
  const Swatches = ({ from, k }) => <Row gap={10}>{Object.entries(from).map(([v, [t, l, d]]) => <Stack key={v} w={46} h={46} radius={23} border={m[k] === v ? 'text' : 'bg'} borderW={2} align="center" justify="center" onPress={() => set({ [k]: v })} label={t} tip={t}><Col w={34} h={34} radius={17} bg={{ from: l, to: d, angle: 160 }} /></Stack>)}</Row>
  const Part = ({ t, now: n0, children }) => <Col w="fill" gap={8}><Row w="fill"><Text weight={500} grow>{t}</Text><Text color="muted">{n0}</Text></Row>{children}</Col>
  const choices = (
    <Col w={narrow ? 'fill' : 380} gap={narrow ? 20 : 22}>
      <Part t="Shape" now={`${{ straight: 300, round: 340, tall: 380 }[m.shape]} ml`}><Choice wide value={m.shape} options={Object.entries(SHAPES).map(([value, [label]]) => ({ value, label }))} onChange={v => set({ shape: v })} /></Part>
      <Part t="Clay" now={CLAY[m.clay][0]}><Swatches from={CLAY} k="clay" /></Part>
      <Part t="Glaze" now={`${GLAZE[m.glaze][0]}, dipped ${Math.round(m.dip * 100)}%`}><Swatches from={GLAZE} k="glaze" /></Part>
      <Row w="fill" gap={16}><Switch checked={m.handle} onChange={v => set({ handle: v })}>Handle</Switch><Input placeholder="Stamped word" grow value={m.word} onChange={v => set({ word: v.toUpperCase().slice(0, 10) })} /></Row>
      <Row w="fill" align="end" gap={14}><Col grow gap={0}><Text font="title" size={44} leading={1.1}>€{sum.toFixed(sum % 1 ? 2 : 0)}</Text><Text color="muted" size="sm">€{each} each{m.n >= 12 ? ', 15% off a dozen' : ''}, ready in {weeks} weeks</Text></Col><Stepper value={m.n} min={1} max={60} onChange={v => set({ n: v })} /></Row>
      <Row w="fill" gap={8}><Input placeholder="Ordered by" grow value={who} onChange={setWho} onEnter={order} /><Button kind="primary" size="lg" off={!who.trim()} onPress={order}>Order</Button></Row>
    </Col>
  )
  const book = (
    <Scroll dir="x" w="fill" gap={narrow ? 12 : 16}>
      {orders.toReversed().map(o => <Row key={o.id} w={290} gap={12} bg="surface" radius={16} pad={[14, 10]}>
        <Mug m={o} w={74} h={70} /><Col grow gap={0}><Text weight={600} lines={1}>{o.n} for {o.who}</Text><Text size="sm" color="muted" underline={o.state < 2} onPress={() => o.state < 2 && orders.put(o.id, { state: o.state + 1 })} label={`Move on: ${STATES[o.state]}`}>{STATES[o.state]}</Text></Col>
        <Icon name={o.state === 2 ? 'check' : 'close'} size={18} color="muted" label={o.state === 2 ? 'Handed over' : 'Cancel this order'} onPress={() => orders.remove(o.id)} /></Row>)}
      {!orders.length && <Text color="muted">No orders yet. The next mug is the first on the wheel.</Text>}
    </Scroll>
  )
  const mug = <Stack w={narrow ? 354 : 620} h={narrow ? 320 : 540} align="center" justify="center"><Mug m={m} w={narrow ? 354 : 620} h={narrow ? 320 : 540} onDip={v => set({ dip: v })} /></Stack>
  return <Col w="fill" minH={screen.height} pad={narrow ? [18, 18] : [56, 36]} gap={narrow ? 20 : 28} justify="between">{narrow ? <>{mug}{choices}</> : <Row w="fill" gap={48} align="center" justify="between">{mug}{choices}</Row>}{book}</Col>
}
