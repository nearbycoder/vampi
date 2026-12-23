export const page = { title: 'In and out', icon: 'drop', about: 'A bladder diary, drinks above, trips below', style: {
  dark: false, colors: { bg: '#fbfbfa', surface: '#ffffff', raised: '#eef0f2', line: '#d6dadd', text: '#16202b', muted: '#64707c', accent: '#1f6fd1', onAccent: '#ffffff', warn: '#c98a12' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19 }, radius: { control: 4, card: 4 } } }

const D = [[0, 420, 'in', 250], [0, 435, 'out', 380], [0, 510, 'in', 200], [0, 555, 'out', 210], [1, 90, 'out', 260], [1, 425, 'in', 250], [1, 440, 'out', 410], [1, 560, 'in', 200], [1, 640, 'out', 220], [1, 750, 'in', 330], [1, 830, 'out', 280], [1, 940, 'in', 200], [1, 1010, 'out', 190], [1, 1130, 'in', 400], [1, 1200, 'out', 240], [1, 1290, 'in', 150], [1, 1370, 'out', 300], [2, 200, 'out', 240], [2, 430, 'in', 250], [2, 450, 'out', 350], [2, 800, 'in', 500], [2, 900, 'out', 330], [2, 1180, 'in', 300], [2, 1300, 'out', 260]]
export const samples = { './log': D.map(([ago, at, way, ml]) => ({ day: today(-ago), at, way, ml, leak: false, urge: ml < 215 ? 2 : 1 })) }
const clock = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, URGE = ['No urge', 'Normal', 'Strong']

export default function InAndOut() {
  const log = useRecords('./log')
  const [back, setBack] = useState(0)
  const [id, setId] = useState(null)
  const [cup, setCup] = useState(200)
  const [jug, setJug] = useState(250)
  const [bed, setBed] = useSaved('bed', 1380)
  const narrow = screen.narrow, day = today(-back), list = log.where({ day }).by('at'), one = list.find(e => e.id === id), before = log.where({ day: today(-back - 1) }), d = new Date(now()), minute = d.getUTCHours() * 60 + d.getUTCMinutes()
  const sum = way => list.filter(e => e.way === way).reduce((a, e) => a + e.ml, 0), outs = list.filter(e => e.way === 'out'), nights = outs.filter(e => e.at < 360 || e.at >= bed).length
  const W = screen.width - (narrow ? 24 : 100), H = narrow ? 330 : 420, mid = H / 2, x = m => 30 + m / 1440 * (W - 34), high = ml => Math.min(1, ml / 600) * (mid - 34)
  const press = e => { const near = list.map(l => [l.id, Math.abs(x(l.at) - e.x) + ((l.way === 'in') === (e.y < mid) ? 0 : 60)]).sort((a, b) => a[1] - b[1])[0]; setId(near && near[1] < 24 ? near[0] : null) }
  const add = (way, ml) => setId(log.add({ day, at: back ? 720 : minute, way, ml, leak: false, urge: 1 }))
  const running = way => { let s = 0; return [[x(0), mid], ...list.filter(e => e.way === way).flatMap(e => { const a = [x(e.at), mid + (way === 'in' ? -1 : 1) * Math.min(1, s / 2600) * (mid - 34)]; s += e.ml; return [a, [x(e.at), mid + (way === 'in' ? -1 : 1) * Math.min(1, s / 2600) * (mid - 34)]] }), [x(back ? 1440 : minute), mid + (way === 'in' ? -1 : 1) * Math.min(1, s / 2600) * (mid - 34)], [x(back ? 1440 : minute), mid]] }
  const side = (way, ml, set, ink) => (
    <Row grow={!narrow} w={narrow ? 'fill' : undefined} gap={12} pad={[14, 12]} border={ink} borders="t" borderW={3} bg="surface">
      <Col grow gap={4}>
        <Row w="fill"><Text grow weight={600}>{way === 'in' ? 'Drank' : 'Passed'}</Text><Text size="xl" weight={600} color={ink}>{ml} ml</Text></Row>
        <Slider label={way === 'in' ? 'Drink' : 'Trip'} min={50} max={700} step={10} value={ml} color={ink} onChange={set} />
      </Col>
      <Button size="lg" bg={ink} color="#ffffff" border={ink} onPress={() => add(way, ml)}>{way === 'in' ? 'Add drink' : 'Add trip'}</Button>
    </Row>)
  const Flow = narrow ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [12, 18] : [50, 34]} gap={narrow ? 14 : 20}>
      <Row w="fill" gap={8}>
        <Text grow size={narrow ? 24 : 30} weight={600}>{back === 0 ? 'Today' : back === 1 ? 'Yesterday' : `${back} days ago`}</Text>
        <Button kind="outline" icon="chevron-left" label="Day before" onPress={() => { setBack(back + 1); setId(null) }} />
        <Button kind="outline" icon="chevron-right" label="Day after" off={!back} onPress={() => { setBack(back - 1); setId(null) }} />
      </Row>
      <Flow w="fill" gap={narrow ? 2 : 60} align={narrow ? 'start' : 'end'}>
        <Row gap={10} align="baseline"><Text size={narrow ? 54 : 88} weight={300} leading={1} color="accent">{sum('in')}</Text><Text color="muted">ml in</Text></Row>
        <Row gap={10} align="baseline"><Text size={narrow ? 54 : 88} weight={300} leading={1} color="warn">{sum('out')}</Text><Text color="muted">ml out, {outs.length} {outs.length === 1 ? 'trip' : 'trips'}, {nights} at night</Text></Row>
      </Flow>
      <Draw w={W} h={H} onPress={press} label="Drinks and trips through the day" cursor="pointer">
        <Rect x={x(0)} y={0} w={x(360) - x(0)} h={H} fill="raised" /><Rect x={x(bed)} y={0} w={x(1440) - x(bed)} h={H} fill="raised" />
        <Path d={'M' + running('in').map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z'} fill="accent/12" /><Path d={'M' + running('out').map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z'} fill="warn/15" />
        {[200, 400, 600].flatMap(v => [-1, 1].map(s => <Label key={`${v}${s}`} x={22} y={mid + s * high(v)} anchor="end" base="middle" size={12} color="muted">{v}</Label>))}
        {before.map(e => <Rect key={'b' + e.id} x={x(e.at) - (narrow ? 2 : 4)} y={e.way === 'in' ? mid - high(e.ml) : mid} w={narrow ? 4 : 8} h={high(e.ml)} r={2} fill="line" />)}
        {list.map(e => { const s = e.way === 'in' ? -1 : 1, ink = e.way === 'in' ? 'accent' : 'warn', w = narrow ? 7 : 14; return <Fragment key={e.id}><Rect x={x(e.at) - w / 2} y={s < 0 ? mid - high(e.ml) : mid} w={w} h={high(e.ml)} r={2} fill={ink} motion="smooth" />
          {(e.id === id || !narrow) && <Label x={x(e.at)} y={mid + s * (high(e.ml) + 12)} anchor="center" base="middle" size={12} weight={e.id === id ? 700 : 500} color={e.id === id ? 'text' : 'muted'}>{e.ml}</Label>}{e.leak && <Circle cx={x(e.at)} cy={mid + s * (high(e.ml) - 7)} r={3} fill="#ffffff" />}</Fragment> })}
        <Line x1={x(0)} x2={W} y1={mid} y2={mid} stroke="text" strokeW={1.6} />{!back && <Line x1={x(minute)} x2={x(minute)} y1={mid - 30} y2={mid + 30} stroke="text" strokeW={1.6} />}
        {[6, 12, 18].map(h => <Fragment key={h}><Rect x={x(h * 60) - 21} y={mid - 10} w={42} h={20} r={10} fill="bg" stroke="line" strokeW={1} /><Label x={x(h * 60)} y={mid} anchor="center" base="middle" size={12} color="text">{`${h}:00`}</Label></Fragment>)}
      </Draw>
      {one ? <Row w="fill" gap={8} minH={48} wrap>
        <Text weight={600} size="lg">{one.way === 'in' ? 'Drink' : 'Trip'}, {one.ml} ml</Text>
        <Button size="sm" icon="minus" label="Five minutes earlier" onPress={() => log.put(id, { at: Math.max(0, one.at - 5) })} /><Text w={46} align="center">{clock(one.at)}</Text><Button size="sm" icon="plus" label="Five minutes later" onPress={() => log.put(id, { at: Math.min(1435, one.at + 5) })} />
        {one.way === 'out' && <><Button size="sm" onPress={() => log.put(id, { urge: (one.urge + 1) % 3 })}>{URGE[one.urge]}</Button><Button size="sm" kind={one.leak ? 'primary' : 'outline'} onPress={() => log.put(id, { leak: !one.leak })}>Leak</Button></>}
        <Button size="sm" kind="quiet" icon="trash" onPress={() => { log.remove(id); setId(null) }}>Remove</Button></Row>
        : <Row w="fill" minH={48} gap={10} wrap>
          <Text color="muted" grow minW={200}>Grey bars are the day before, the tint is the running total. Press a bar to change it.</Text>
          <Text color="muted">Bed at {clock(bed)}</Text><Button size="sm" kind="quiet" icon="minus" label="Earlier bed" onPress={() => setBed(Math.max(1200, bed - 15))} /><Button size="sm" kind="quiet" icon="plus" label="Later bed" onPress={() => setBed(Math.min(1425, bed + 15))} /></Row>}
      <Flow w="fill" gap={narrow ? 10 : 20}>{side('in', cup, setCup, 'accent')}{side('out', jug, setJug, 'warn')}</Flow>
    </Col>
  )
}
