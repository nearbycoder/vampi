export const page = { title: 'Candle pour', icon: 'flame', about: 'Wax, scent and wick for the glass you have', style: {
  dark: true, colors: { bg: '#2a1730', surface: '#3a2242', raised: '#4b2f54', line: '#6b4a75', text: '#fbeee0', muted: '#c9aebf', accent: '#ffb65c', onAccent: '#2a1204', bad: '#ff9d8c' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 22, card: 16 }, sizes: { sm: 14, md: 16, lg: 19 } } }
const WAX = { Soy: [.9, 8, '#f6ead0', 55], Beeswax: [.96, 3, '#e8b64a', 70], Paraffin: [.88, 8, '#f3e9ea', 75], Rapeseed: [.91, 10, '#f2ecd4', 60] }
// Where to begin testing a cotton wick, by the width of the glass in millimetres.
const WICKS = [[45, 'CD 4'], [52, 'CD 6'], [60, 'CD 8'], [68, 'CD 10'], [76, 'CD 14'], [84, 'CD 18'], [92, 'CD 20'], [100, 'CD 22']]
export const samples = { './pours': [{ name: 'Fig leaf', wax: 'Soy', d: 74, h: 78, scent: 8, day: today(-12), n: 6 }, { name: 'Plain beeswax', wax: 'Beeswax', d: 52, h: 60, scent: 0, day: today(-3), n: 4 }] }

export default function CandlePour() {
  const n = screen.narrow, pours = useRecords('./pours'), [d, setD] = useSaved('across', 74),
    [h, setH] = useSaved('deep', 78),
    [wax, setWax] = useSaved('wax', 'Soy'), [scent, setScent] = useSaved('scent', 7), [count, setCount] = useSaved('count', 6),
    [burnt, setBurnt] = useState(0), [name, setName] = useState('')
  const [rho, most, ink, pour] = WAX[wax] ?? WAX.Soy, s = Math.min(scent, most),
    ml = Math.PI * (d / 20) ** 2 * h / 10,
    fill = ml * rho,
    oil = fill * s / (100 + s), body = fill - oil, two = d > 100, each = two ? d / 2 + 6 : d,
    wick = WICKS.reduce((a, b) => (Math.abs(b[0] - each) < Math.abs(a[0] - each) ? b : a))[1]
  // A well-wicked candle eats roughly a gram an hour for each centimetre of its width, and should melt to the edge in as many hours as it is inches wide.
  const life = fill / (d / 10 * .95), first = d / 25.4, left = Math.max(0, 1 - burnt / life),
    W = n ? screen.width : screen.width - 560,
    H = n ? 400 : screen.height, k = Math.min((H - (n ? 170 : 330)) / 150, (W - 110) / 130)
  const drag = e => { setD(Math.max(45, Math.min(130, Math.round(Math.abs(e.x - e.w / 2) * 2 / k)))); setBurnt(0) }
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="stretch" justify="center">
      <Draw w={W} h={H} label="The candle. Drag the edge of the glass" cursor="grab" onDrag={drag}>
        {({ w, h: H_ }) => { const cx = w / 2, base = H_ - (n ? 44 : 110), gw = d * k, full = h * k, rim = base - full - 18 * k, level = base - full * left, wicks = two ? [-gw * .22, gw * .22] : [0], fy = level - 26 * k, on = left > 0
          return <>
            {on && [2.6, 1.9, 1.25, .75].map((q, i) => <Circle key={i} cx={cx} cy={fy} r={Math.min(w * .62, 66 * k * q)} fill="#ffb65c" opacity={[.04, .06, .09, .14][i]} />)}
            <Rect x={0} y={base} w={w} h={H_ - base} fill="#1c0e21" />
            <Rect x={cx - gw / 2} y={level} w={gw} h={Math.max(0, base - level)} fill={{ from: on ? '#fff3d6' : ink, to: ink, angle: 180 }} r={3} />
            {burnt > 0 && on && <Rect x={cx - gw / 2} y={level} w={gw * 1} h={5 * k} fill="#ffdf9e" opacity={.8} />}
            <Path d={`M${cx - gw / 2 - 3} ${rim}V${base - 8}q0 11 11 11H${cx + gw / 2 - 8}q11 0 11 -11V${rim}`} stroke="#fbeee0" strokeW={3} opacity={.75} />
              <Path d={`M${cx - gw / 2 + 9} ${rim + 14}V${base - 20}`} stroke="#ffffff" strokeW={4} opacity={.35} />
            {wicks.map(x => <Fragment key={x}><Line x1={cx + x} y1={level + 2} x2={cx + x} y2={level - 9 * k} stroke="#3a2114" strokeW={3} />{on && <><Path d={`M${cx + x} ${level - 52 * k}C${cx + x + 15 * k} ${level - 28 * k} ${cx + x + 13 * k} ${level - 8 * k} ${cx + x} ${level - 6 * k}C${cx + x - 13 * k} ${level - 8 * k} ${cx + x - 15 * k} ${level - 28 * k} ${cx + x} ${level - 52 * k}Z`} fill={{ from: '#fff6d9', to: '#ff9a34', angle: 180 }} />
              <Path d={`M${cx + x} ${level - 30 * k}C${cx + x + 6 * k} ${level - 18 * k} ${cx + x + 6 * k} ${level - 9 * k} ${cx + x} ${level - 7 * k}C${cx + x - 6 * k} ${level - 9 * k} ${cx + x - 6 * k} ${level - 18 * k} ${cx + x} ${level - 30 * k}Z`} fill="#fffdf2" /></>}</Fragment>)}
            <Path d={`M${cx - gw / 2} ${base + 16}v8m0 -4H${cx + gw / 2}m0 -4v8`} stroke="muted" strokeW={1.5} />
              <Label x={cx} y={base + 38} anchor="center" size={15} color="muted">{`${d} mm across`}</Label></> }}
      </Draw>
      <Col w={n ? 'fill' : 560} minW={280} justify="center" gap={n ? 18 : 24} pad={n ? [18, 22] : [30, 40]}>
        <Text size={n ? 40 : 58} weight={600} leading={1.02} track={-1}>{Math.round(body)} g of {wax.toLowerCase()} wax{oil >= .5 ? `, ${oil.toFixed(0)} g of scent` : ''}</Text>
        <Text size={18} leading={1.5} color="muted">Try {two ? 'two wicks' : 'a wick'} {wick} first. Pour near {pour} °C. It should burn about {Math.round(life)} hours; the first time, let it melt to the glass, {first.toFixed(1)} hours.</Text>
        <Col gap={8}><Row w="fill"><Text grow>Burn it for</Text><Text weight={600}>{Math.round(burnt)} h</Text></Row>
          <Slider label="Hours burnt" value={Math.min(burnt, life)} min={0} max={Math.round(life)} onChange={setBurnt} /></Col>
        <Grid cols={n ? 1 : 2} gap={[36, 14]}>
          <Row w="fill"><Text grow>Glass, mm</Text><Stepper value={d} min={45} max={130} onChange={setD} /></Row><Row w="fill"><Text grow>Wax deep, mm</Text>
            <Stepper value={h} min={25} max={120} step={5} onChange={setH} /></Row>
          <Row w="fill"><Text grow>Scent, %</Text><Stepper value={s} max={most} onChange={setScent} /></Row><Row w="fill"><Text grow>How many</Text>
            <Stepper value={count} min={1} max={96} onChange={setCount} /></Row>
        </Grid>
        <Row w="fill" gap={8}>{Object.entries(WAX).map(([w, v]) => <Col key={w} grow align="center" gap={7} pad={[4, 10]} radius={12} bg={w === wax ? 'raised' : undefined} onPress={() => setWax(w)} label={w}><Col w={30} h={30} radius={15} bg={v[2]} />
          <Text size={14} color={w === wax ? 'text' : 'muted'}>{w}</Text></Col>)}</Row>
        <Text leading={1.5}>For all {count}: {(body * count / 1000).toFixed(2)} kg of wax{oil >= .5 ? ` and ${Math.round(oil * count)} g of scent` : ''}.</Text>
        <Col gap={0} border="line" borders="t">{pours.map(p => { const age = Math.round((Date.parse(today()) - Date.parse(p.day)) / 864e5), wait = (p.wax === 'Soy' || p.wax === 'Rapeseed' ? 14 : 5) - age; return <Row key={p.id} w="fill" minH={46} gap={10} border="line" borders="b" onPress={() => { setD(p.d); setH(p.h); setWax(p.wax); setScent(p.scent); setCount(p.n); setBurnt(0) }} label={`Open ${p.name}`}><Text grow weight={600}>{p.name}</Text>
          <Text color={wait > 0 ? 'muted' : 'accent'} size="sm">{wait > 0 ? `cures ${wait} more days` : 'ready to burn'}</Text>
          <Icon name="close" size={14} color="muted" label={`Remove ${p.name}`} onPress={() => pours.remove(p.id)} /></Row> })}
          <Row w="fill" gap={8} pad={[0, 10]}><Input grow placeholder="Poured today, name" value={name} onChange={setName} />
            <Button icon="plus" label="Keep this pour" onPress={() => { if (name.trim()) { pours.add({ name: name.trim(), wax, d, h, scent: s, day: today(), n: count }); setName('') } }} /></Row></Col>
        <Text size="sm" color="muted" leading={1.45}>Rules of thumb. Burn a test candle for every new glass, wick or scent, and stay in the room with it.</Text>
      </Col>
    </Row>
  )
}
