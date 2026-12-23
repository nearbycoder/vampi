export const page = { title: 'Plates', icon: 'dumbbell', about: 'What goes on each side of the bar', style: {
  dark: false, colors: { bg: '#eceef0', surface: '#ffffff', raised: '#dde1e5', line: '#c3c9cf', text: '#14181c', muted: '#5b656f', accent: '#14181c', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 10, card: 14 } } }
const PLATES = [[25, '#cf2e2e', 210, 30], [20, '#2458c5', 210, 25], [15, '#f0b91d', 188, 22], [10, '#2c8f4e', 160, 20], [5, '#fbfbfb', 122, 16], [2.5, '#3a4149', 96, 13], [1.25, '#8f99a3', 78, 10]]
const load = (total, bar, have) => {
  let left = (total - bar) / 2; const side = []
  for (const [kg] of PLATES) for (let n = have[kg] ?? 0; n > 0 && left >= kg - 1e-9; n--) { side.push(kg); left -= kg }
  return { side, short: Math.round(left * 200) / 100 }
}

function Bar({ side, bar }) {
  const small = screen.narrow
  return (
    <Draw w="fill" h={small ? 230 : 300} label="Loaded bar">{({ w, h }) => {
      const k = small ? 0.86 : 1.2, y = h / 2, sleeve = small ? 60 : w * 0.34, parts = []
      let x = sleeve + 12
      for (const [i, kg] of side.entries()) { const [, color, high, wide] = PLATES.find(p => p[0] === kg); parts.push({ i, kg, color, high: high * k, wide: wide * k, x }); x += wide * k + 2 }
      return <>
        <Rect x={0} y={y - 5} w={sleeve} h={10} fill={{ from: '#d8dde2', via: '#aab3bc', to: '#89939d' }} />
        {Array.from({ length: Math.floor((sleeve - 20) / 9) }, (_, i) => <Line key={i} x1={i * 9} x2={i * 9 + 6} y1={y + 4} y2={y - 4} stroke="#7c868f" strokeW={1} />)}
        <Rect x={sleeve} y={y - 17} w={10} h={34} r={3} fill="#89939d" />
        <Rect x={sleeve + 10} y={y - 10} w={Math.max(x + 60, w * 0.86) - sleeve - 10} h={20} r={2} fill={{ from: '#eef1f3', via: '#bcc4cb', to: '#949ea8' }} />
        {parts.map(p => <Fragment key={p.i}>
          <Rect x={p.x} y={y - p.high / 2} w={p.wide} h={p.high} r={4} fill={p.color} stroke="#00000033" strokeW={1} motion="spring" />
          <Rect x={p.x + 3} y={y - p.high / 2 + 6} w={2.5} h={p.high - 12} r={1} fill="#ffffff55" />
        </Fragment>)}
        {parts.length > 0 && <Rect x={x + 2} y={y - 15} w={13} h={30} r={3} fill="#14181c" />}
        <Label x={0} y={y - 18} size={12} color="muted">{`${bar} kg bar`}</Label>
      </>
    }}</Draw>
  )
}

export default function Plates() {
  const [total, setTotal] = useSaved('total', 102.5)
  const [bar, setBar] = useSaved('bar', 20)
  const [have, setHave] = useSaved('have', { 25: 2, 20: 2, 15: 1, 10: 2, 5: 2, 2.5: 1, 1.25: 1 })
  const { side, short } = load(total, bar, have), small = screen.narrow
  const counts = PLATES.map(([kg, color]) => ({ kg, color, n: side.filter(s => s === kg).length }))
  const set = v => setTotal(Math.max(bar, Math.min(500, v)))
  useKey('up', () => set(total + 2.5)); useKey('down', () => set(total - 2.5))
  return (
    <Col w="fill" minH={screen.height} justify="between" pad={small ? [0, 20] : [0, 44]} gap={small ? 22 : 30}>
      <Row w="fill" align="start" pad={[small ? 18 : 56, 0]} gap={20} wrap={small}>
        <Col grow gap={6} minW={300}>
          <Row gap={10} align="baseline"><Entry value={String(total)} type="number" onChange={v => { const n = Number(v); if (n >= 0) setTotal(Math.min(500, n)) }} size={small ? 82 : 128} weight={600} w={small ? 230 : 350} h={small ? 92 : 136} label="Weight on the bar" /><Text size={28} color="muted">kg</Text></Row>
          <Text size="lg" color={short ? '#b3261e' : 'muted'}>{total < bar ? 'Lighter than the bar itself.' : short ? `These plates come ${short} kg short.` : side.length ? `Each side: ${counts.filter(c => c.n).map(c => (c.n > 1 ? `${c.n} × ${c.kg}` : c.kg)).join(' + ')}` : 'Just the bar.'}</Text>
        </Col>
        <Row gap={small ? 6 : 8} w={small ? '100%' : 'hug'}>{[-10, -2.5, 2.5, 10].map(d => <Button key={d} size={small ? 'md' : 'lg'} grow={small} onPress={() => set(total + d)}>{d > 0 ? `+${d}` : String(d).replace('-', '−')}</Button>)}</Row>
      </Row>
      <Bar side={side} bar={bar} />
      <Col pad={[small ? 18 : 56, 0]} gap={14}>
        <Row w="fill" gap={12} wrap={small}><Text weight={600} grow>Plates you have, for each side</Text><Choice value={bar} options={[20, 15, 10].map(v => ({ value: v, label: `${v} kg bar` }))} onChange={b => { setBar(b); if (total < b) setTotal(b) }} /></Row>
        <Grid cols={small ? 2 : 7} gap={small ? [18, 10] : 14}>
          {counts.map(({ kg, color, n }) => (
            <Row key={kg} w="fill" gap={8} pad={[0, 10]} border="line" borders="t">
              <Stack w={18} h={18} radius={9} bg={color} border="#00000022" />
              <Text weight={600} grow>{kg}</Text>
              <Text size={20} color="muted" w={22} align="center" onPress={() => setHave({ ...have, [kg]: Math.max(0, (have[kg] ?? 0) - 1) })} label={`One ${kg} less`}>−</Text>
              <Text weight={n ? 700 : 400}>{have[kg] ?? 0}</Text>
              <Text size={20} color="muted" w={22} align="center" onPress={() => setHave({ ...have, [kg]: Math.min(9, (have[kg] ?? 0) + 1) })} label={`One ${kg} more`}>+</Text>
            </Row>
          ))}
        </Grid>
      </Col>
    </Col>
  )
}
