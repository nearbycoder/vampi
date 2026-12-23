export const page = { title: 'Jam labels', icon: 'tag', about: 'Weigh the fruit, fill the jars, print the labels', style: {
  dark: false, colors: { bg: '#fbd3da', surface: '#fff7f3', raised: '#f8dfe0', line: '#dba3ab', text: '#3c0f1c', muted: '#84505c', accent: '#b3173c', onAccent: '#ffffff' },
  fonts: { body: 'slab', title: 'script' }, radius: { control: 8, card: 8 }, sizes: { md: 16, sm: 14 } } }
export const samples = { './batches': [{ day: today(-102), fruit: 'Damson', words: 'Damson', n: 4, jar: 340 }, { day: today(-172), fruit: 'Strawberry', words: 'Strawberry', n: 2, jar: 340 }] }
// Sugar to a kilo of fruit, how well it sets by itself, and the colours of the jam and of its lid.
const FRUIT = { Strawberry: [800, 'low', '#c8203c', '#e2476a'], Raspberry: [900, 'medium', '#a3123d', '#c9205a'], Apricot: [750, 'medium', '#ee8a1d', '#f2a33a'], Blackberry: [850, 'medium', '#3b1236', '#6b2a62'], Damson: [1000, 'high', '#5a1235', '#83305a'], Orange: [1400, 'high', '#ea6a12', '#ef8b2e'], Rhubarb: [900, 'low', '#d9647a', '#e78a98'], Quince: [900, 'high', '#d1582f', '#de7b4f'] }
const JARS = [[190, 'Small'], [340, 'Standard'], [450, 'Large']], SHAPES1 = ['Oval', 'Ticket', 'Round'], MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const kilo = n => n >= 1000 ? `${+(n / 1000).toFixed(2)} kg` : `${Math.round(n / 10) * 10} g`

function Jar({ w, size, ink, lid, shape, title, line }) {
  const k = { 190: 0.78, 340: 1, 450: 1.14 }[size], jw = w * 0.86 * Math.min(1, k + 0.06), h = w * 1.28 * k, x = (w - jw) / 2, H = w * 1.6, y = H - h, c = w / 2, my = y + h * 0.58, lw = jw * 0.74, lh = h * 0.42, big = Math.min(w * 0.13, lw / Math.max(6, title.length) * 1.55)
  return (
    <Draw w={w} h={H}>
      <Path d={`M${x + jw * 0.08} ${y + h * 0.17}Q${x} ${y + h * 0.22} ${x} ${y + h * 0.32}V${H - 14}Q${x} ${H - 3} ${x + 12} ${H - 3}H${x + jw - 12}Q${x + jw} ${H - 3} ${x + jw} ${H - 14}V${y + h * 0.32}Q${x + jw} ${y + h * 0.22} ${x + jw * 0.92} ${y + h * 0.17}Z`} fill={ink} />
      <Rect x={x + jw * 0.06} y={y + h * 0.3} w={jw * 0.05} h={h * 0.56} r={4} fill="#ffffff" opacity={0.3} />
      <Path d={`M${x + jw * 0.04} ${y + h * 0.04}Q${c} ${y - h * 0.03} ${x + jw * 0.96} ${y + h * 0.04}L${x + jw * 1.02} ${y + h * 0.2}` + Array.from({ length: 7 }, (_, i) => `q${-jw * 0.074} ${h * 0.045} ${-jw * 1.04 / 7} 0`).join('') + 'Z'} fill="#fffaf6" />
      {Array.from({ length: 6 }, (_, i) => <Path key={i} d={`M${x + jw * (0.1 + i * 0.155)} ${y + h * 0.025}L${x + jw * (0.075 + i * 0.165)} ${y + h * 0.2}h${jw * 0.075}L${x + jw * (0.17 + i * 0.155)} ${y + h * 0.025}Z`} fill={lid} opacity={0.6} />)}
      {[0.06, 0.13].map(v => <Rect key={v} x={x + jw * 0.03} y={y + h * v} w={jw * 0.94} h={h * 0.034} fill={lid} opacity={0.6} />)}
      <Rect x={x + jw * 0.02} y={y + h * 0.165} w={jw * 0.96} h={h * 0.022} r={2} fill="text" opacity={0.7} />
      {shape === 'Ticket' ? <><Rect x={c - lw / 2} y={my - lh / 2} w={lw} h={lh} r={4} fill="surface" /><Rect x={c - lw / 2 + 4} y={my - lh / 2 + 4} w={lw - 8} h={lh - 8} r={2} stroke={ink} strokeW={1} /></>
        : [[0, 'surface'], [4, null]].map(([d, f]) => { const a = (shape === 'Round' ? Math.min(lw, lh * 1.2) * 0.5 : lw / 2) - d, b = (shape === 'Round' ? a : lh / 2 - d); return <Path key={d} d={`M${c - a} ${my}A${a} ${b} 0 1 0 ${c + a} ${my}A${a} ${b} 0 1 0 ${c - a} ${my}Z`} fill={f ?? undefined} stroke={f ? undefined : ink} strokeW={1} /> })}
      <Label x={c} y={my - lh * 0.02} anchor="center" size={big} font="script" color={ink}>{title}</Label>
      {w > 120 && <Label x={c} y={my + lh * 0.22} anchor="center" size={Math.max(11, w * 0.068)} color="#3c0f1c">{line}</Label>}
    </Draw>
  )
}
export default function Jam() {
  const small = screen.narrow, batches = useRecords('./batches', { sort: '-day' })
  const [fruit, setFruit] = useSaved('fruit', 'Raspberry')
  const [grams, setGrams] = useSaved('grams', 1500)
  const [jar, setJar] = useSaved('jar', 340)
  const [shape, setShape] = useSaved('shape', 'Oval')
  const [title, setTitle] = useSaved('title', null)
  const [per, set, ink, lid] = FRUIT[fruit], sugar = grams * per / 1000, yields = (grams + sugar) * 0.86, n = Math.max(1, Math.round(yields / jar)), words = title ?? fruit, d = today(), when = `${MONTHS[+d.slice(5, 7) - 1].slice(0, 3)} ${d.slice(0, 4)}`
  const show = Math.min(n, small ? 6 : 12), W = small ? screen.width - 32 : screen.width - 470 - 90, per1 = small ? 3 : show <= 3 ? 3 : show <= 8 ? 4 : 5, w = Math.min(small ? 200 : 168, (W - 14 * (per1 - 1)) / per1), Flow = small ? Col : Row
  const pick = f => { setFruit(f); setTitle(null) }
  return (
    <Flow w="fill" minH={screen.height} align="stretch" gap={0}>
      <Col grow={!small} pad={small ? [16, 22] : [44, 36]} justify="center" gap={18} align="center">
        <Row w="fill" gap={14} wrap align="end" justify="center">{Array.from({ length: show }, (_, i) => <Jar key={i} w={w} size={jar} ink={ink} lid={lid} shape={shape} title={words || ' '} line={when} />)}</Row>
        <Text color="muted">{n > show ? `and ${n - show} more like these` : `${n} ${n === 1 ? 'jar' : 'jars'} of ${jar} g`}</Text>
      </Col>
      <Col w={small ? 'fill' : 470} bg="surface" pad={small ? [18, 24] : [44, 40]} gap={small ? 16 : 20} justify="center">
        <Text size={small ? 36 : 50} font="title" color="accent" leading={1.35}>{fruit} jam</Text>
        <Grid cols={3} gap={12}>{[[kilo(sugar), 'sugar'], [set === 'high' ? 'None' : `${Math.round(grams / 1000 * (set === 'low' ? 2 : 1) * 2) / 2} lemons`, set === 'high' ? 'sets by itself' : 'to help it set'], [`${n} jar${n === 1 ? '' : 's'}`, 'from this pan']].map(([v, l]) => <Col key={l} gap={0}><Text size={small ? 22 : 26} weight={700} lines={1}>{v}</Text><Text size="sm" color="muted">{l}</Text></Col>)}</Grid>
        <Col gap={4}><Text>{kilo(grams)} of {fruit === 'Orange' ? 'bitter oranges' : 'fruit'}</Text><Slider value={grams} min={250} max={5000} step={50} onChange={setGrams} label="Fruit" /></Col>
        <Row w="fill" gap={6} wrap>{Object.keys(FRUIT).map(f => <Row key={f} h={40} gap={8} pad={[12, 0]} radius="control" bg={f === fruit ? 'accent' : 'raised'} onPress={() => pick(f)}><Col w={12} h={12} radius={6} bg={FRUIT[f][2]} border="surface"><Text> </Text></Col><Text weight={600} size="sm" color={f === fruit ? 'onAccent' : 'text'}>{f}</Text></Row>)}</Row>
        <Input label="Words on the label" placeholder="Words on the label" value={words} onChange={setTitle} />
        <Row w="fill" gap={8} wrap><Choice value={jar} options={JARS.map(([v, l]) => ({ value: v, label: l }))} onChange={setJar} /><Choice value={shape} options={SHAPES1} onChange={setShape} /></Row>
        <Row w="fill" gap={8}><Button size="lg" kind="primary" onPress={() => batches.put(d + fruit, { day: d, fruit, n, jar, words: words || fruit })}>Potted today</Button><Text size="sm" color="muted" grow>Keeps a year in the dark</Text></Row>
        {batches.slice(0, 3).map(b => <Row key={b.id} w="fill" gap={10} border="line" borders="t" pad={[0, 8]}><Text grow>{b.words}, {b.day.slice(8)}.{b.day.slice(5, 7)}.{b.day.slice(2, 4)}</Text><Text color="muted" size="sm">{b.n} left</Text><Button size="sm" kind="quiet" icon="minus" label={`Open a jar of ${b.words}`} onPress={() => b.n > 1 ? batches.put(b.id, { n: b.n - 1 }) : batches.remove(b.id)} /></Row>)}
      </Col>
    </Flow>
  )
}
