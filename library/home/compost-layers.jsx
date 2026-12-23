export const page = { title: 'Compost layers', icon: 'layers', about: 'Greens and browns, bucket by bucket', style: {
  dark: false, colors: { bg: '#f9f8f3', surface: '#ffffff', raised: '#ece9dd', line: '#d5d0bd', text: '#251b12', muted: '#6d6350', accent: '#251b12', onAccent: '#f9f8f3', bad: '#a83d1c' },
  fonts: { body: 'grotesk', title: 'black' }, radius: { control: 99, card: 0 }, sizes: { sm: 14, md: 16 } } }
// Carbon for each part of nitrogen, kilos in a bucket, colour, speck, pattern.
const STUFF = { 'Kitchen peelings': [18, 6, '#8d9a3c', '#d98a35', 0], 'Grass cuttings': [17, 3, '#5f8f3a', '#9cc05c', 1], 'Coffee grounds': [20, 5, '#3f281a', '#6b4a32', 2], Weeds: [25, 3, '#74904d', '#4c6a30', 1], Manure: [22, 8, '#6a4a2b', '#a58350', 2], 'Dry leaves': [55, 1.5, '#b9783a', '#8a4f22', 3], Straw: [80, 1.2, '#dcbd6d', '#b8923e', 1], Cardboard: [350, 1, '#c4a57c', '#a78458', 4], 'Wood chips': [400, 4, '#a9835b', '#7e5c3a', 4] }
export const samples = { './layers': [['Wood chips', 1, -96], ['Dry leaves', 5, -90], ['Grass cuttings', 4, -82], ['Kitchen peelings', 2, -70], ['Straw', 2, -61], ['Manure', 1, -48], ['Dry leaves', 4, -31], ['Kitchen peelings', 3, -20], ['Cardboard', 1, -12], ['Coffee grounds', 1, -5], ['Kitchen peelings', 1, -2]].map(([what, n, d]) => ({ what, n, on: today(d) })) }
const age = d => Math.round((Date.parse(today()) - Date.parse(d)) / 864e5)

// The band of one layer, over the whole width, with what is in it scattered about.
function Band({ l, y, h, w, k }) {
  const [, , c, d, look] = STUFF[l.what], bits = Math.min(90, Math.round(w * h / 900)), wave = (o, a) => `M0 ${y + o}` + Array.from({ length: 8 }, (_, i) => `Q${(i + 0.5) * w / 8} ${y + o + Math.sin(i * 2.3 + k * 1.7) * a} ${(i + 1) * w / 8} ${y + o}`).join('')
  let marks = ''
  for (let i = 0; i < bits; i++) {
    const x = (i * 137.5 + k * 61) % w, v = y + 5 + (i * 61.8 + k * 23) % Math.max(4, h - 8), r = 3 + (i * 7) % 5
    marks += look === 0 ? `M${x} ${v}q${r} ${-r * 1.6} ${r * 2.4} 0q${-r} ${-r * 0.4} ${-r * 2.4} 0Z` : look === 1 ? `M${x} ${v}l${r * 3} ${(i % 3 - 1) * 3}` : look === 2 ? `M${x} ${v}h.1` : look === 3 ? `M${x} ${v}q${r} ${-r} ${r * 2.4} 0q${-r} ${r} ${-r * 2.4} 0Z` : `M${x} ${v}h${r * 3.4}v${r * 0.8}h${-r * 3.4}Z`
  }
  const line = look === 1 || look === 2
  return <><Path d={`${wave(0, 5)}V${y + h + 7}H0Z`} fill={c} motion="smooth" />
    <Path d={marks} fill={line ? 'none' : d} stroke={line ? d : 'none'} strokeW={look === 2 ? 4 : 2} opacity={0.8} /></>
}

export default function CompostLayers() {
  const layers = useRecords('./layers', { sort: 'on' })
  const [turned, setTurned] = useSaved('turned', today(-24))
  const [wet, setWet] = useSaved('wet', 1)
  const [pick, setPick] = useState(null)
  const kilos = l => STUFF[l.what][1] * l.n, mass = layers.reduce((a, l) => a + kilos(l), 0)
  // Each kilo brings its own ratio; carbon and nitrogen are added up apart. Browns are about 45% carbon, greens less, as they are wet.
  const carbon = l => kilos(l) * (STUFF[l.what][0] > 40 ? 0.42 : 0.12), c = layers.reduce((a, l) => a + carbon(l), 0), n = layers.reduce((a, l) => a + carbon(l) / STUFF[l.what][0], 0), ratio = n ? c / n : 0
  const since = age(turned), heat = !mass ? 8 : Math.round(8 + 50 * Math.max(0, 1 - Math.abs(ratio - 28) / 28) * Math.min(1, mass / 60) * Math.max(0.12, 1 - since / 45) * [0.55, 1, 0.6][wet])
  const word = !mass ? 'Start with twigs' : wet === 2 ? 'Too wet' : wet === 0 ? 'Too dry' : ratio < 22 ? 'Add browns' : ratio > 36 ? 'Add greens' : since > 28 ? 'Turn it' : 'Cooking well'
  const why = !mass ? 'A layer of wood chips lets air in from below.' : wet === 2 ? 'Mix in cardboard or straw and lift it with a fork.' : wet === 0 ? 'Give it a can of water, then cover it.' : ratio < 22 ? 'It will go slimy and smell. Leaves, straw or torn cardboard balance it.' : ratio > 36 ? 'It will sit there for years. Peelings, grass or coffee wake it up.' : since > 28 ? `It has not had air for ${since} days.` : 'Leave it alone and keep the lid on.'
  const sizes = layers.map(l => 24 + Math.min(5, l.n) * 9), whole = sizes.reduce((a, b) => a + b, 0), room = screen.narrow ? Math.max(300, Math.min(430, whole)) : Math.min(screen.height - 380, whole), k = whole ? room / whole : 1, one = layers.get(pick)
  const add = what => { const top = layers.at(-1);
    if (top?.what === what && top.on === today()) layers.put(top.id, { n: top.n + 1 }); else layers.add({ what, n: 1, on: today() }) }
  return (
    <Col w="fill" minH={screen.height} justify="between" gap={0}>
      <Col w="fill" gap={screen.narrow ? 18 : 26} pad={screen.narrow ? [16, 20] : [52, 36]}>
        <Row w="fill" gap={30} align="start">
          <Col grow gap={8}><Text font="black" size={screen.narrow ? 40 : 86} leading={0.98} track={screen.narrow ? -1 : -3}>{word}</Text>
            <Text size={screen.narrow ? 16 : 20} maxW={600}>{why}</Text></Col>
          {!screen.narrow && <Col gap={2} align="end"><Text size={44} weight={600} leading={1.05}>{ratio.toFixed(0)} : 1</Text>
            <Text color="muted">carbon to nitrogen</Text><Text size={26} weight={600}>about {heat}°</Text></Col>}
        </Row>
        {screen.narrow && <Text weight={600}>{ratio.toFixed(0)} carbon to 1 nitrogen, about {heat}°</Text>}
        <Row w="fill" gap={8} wrap>{Object.entries(STUFF).map(([s, [r, , col]]) => <Row key={s} h={screen.narrow ? 40 : 36} gap={8} pad={[13, 0]} radius={99} border={(ratio > 36 && r < 40) || (ratio < 22 && r > 40) ? 'text' : 'line'} borderW={1.5} onPress={() => add(s)} label={`Add a bucket of ${s.toLowerCase()}`} hover={{ bg: 'raised' }}><Col w={11} h={11} radius={6} bg={col} />
          <Text size="sm" weight={500}>{s}</Text></Row>)}</Row>
        <Row w="fill" gap={screen.narrow ? 10 : 22} wrap align="center"><Choice value={wet} options={['Dry', 'Moist', 'Wet'].map((label, value) => ({ value, label }))} onChange={setWet} />
          <Text color="muted">{since < 1 ? 'Turned today' : `Turned ${since} ${since === 1 ? 'day' : 'days'} ago`}</Text>{since > 0 && <Button size="sm" icon="refresh" onPress={() => setTurned(today())}>Turned it</Button>}</Row>
      </Col>
      <Draw w="fill" h={room + 14} label="The heap, cut through" cursor="pointer" onPress={e => { let y = e.h;
        const i = sizes.findIndex(s => (y -= s * k) <= e.y); setPick(layers[i]?.id ?? null) }}>
        {({ w }) => { let y = room + 14; return layers.map((l, i) => { const h = sizes[i] * k; y -= h;
          return { l, y, h, i } }).reverse().map(({ l, y: top, h, i }) => (
          <Fragment key={l.id}><Band l={l} y={top} h={h + (i ? 0 : 10)} w={w} k={i} />{h > 17 && <><Rect x={screen.narrow ? 10 : 44} y={top + h / 2 - 8} w={`${l.what}, ${l.n}`.length * 7.5 + 26} h={21} r={10} fill="#f9f8f3" opacity={0.92} />
            <Label x={screen.narrow ? 20 : 56} y={top + h / 2 + 3} base="middle" size={13} weight={600}>{`${l.what}, ${l.n}`}</Label></>}</Fragment>)) }}
      </Draw>
      {one && <Dialog title={one.what} onClose={() => setPick(null)} actions={<><Button kind="danger" onPress={() => { layers.remove(one.id);
        setPick(null) }}>Take it out</Button><Space /><Button kind="primary" onPress={() => setPick(null)}>Done</Button></>}>
        <Row w="fill"><Text grow>Buckets</Text><Stepper value={one.n} min={1} max={30} onChange={v => layers.put(one.id, { n: v })} /></Row>
          <Text color="muted">{kilos(one)} kg, put on {age(one.on) ? `${age(one.on)} ${age(one.on) === 1 ? 'day' : 'days'} ago` : 'today'}. {STUFF[one.what][0]} parts carbon to one of nitrogen.</Text></Dialog>}
    </Col>
  )
}
