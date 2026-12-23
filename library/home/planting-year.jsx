export const page = { title: 'Planting year', icon: 'calendar', about: 'Sow, plant out and pick, moved by your last frost', style: {
  dark: false, colors: { bg: '#f6f1df', surface: '#fffcf0', raised: '#e8e2c8', line: '#cfc8a8', text: '#1f3326', muted: '#5d6b55', accent: '#1f3326', onAccent: '#f6f1df', bad: '#a83a22' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 0, card: 0 }, sizes: { sm: 15, md: 16 } } }
// Weeks from the last frost: sown under glass, sown outside, planted out, picked.
const crop = (name, glass, soil, out, pick) => ({ name, glass, soil, out, pick })
export const samples = { './crops': [crop('Tomatoes', [-8, -5], null, [2, 4], [12, 23]), crop('Peas', null, [-7, 4], null, [6, 15]), crop('Courgettes', [-4, -1], [2, 5], [2, 5], [9, 22]), crop('Carrots', null, [-5, 12], null, [8, 28]),
  crop('French beans', [-2, 2], [2, 10], [2, 6], [11, 23]), crop('Leeks', [-10, -5], [-6, 0], [5, 12], [24, 46]), crop('Lettuce', [-9, -4], [-4, 18], [-3, 14], [4, 27]), crop('Garlic', null, [24, 30], null, [9, 14]), crop('Potatoes', null, [-5, 1], null, [8, 24])] }
const KINDS = [['glass', 'Sow under glass', '#d9a441'], ['soil', 'Sow outside', '#8a5a35'], ['out', 'Plant out', '#6f9455'], ['pick', 'Pick', '#b8412a']]
const MON = 'January February March April May June July August September October November December'.split(' '), START = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334, 365]
const dayOf = d => START[+d.slice(5, 7) - 1] + +d.slice(8) - 1, named = n => { const d = ((Math.round(n) % 365) + 365) % 365, m = START.findLastIndex(s => s <= d); return `${d - START[m] + 1} ${MON[m]}` }
// The parts of a span that lie inside one year; one that runs over New Year comes in two.
const parts = (span, frost) => { const a = frost + span[0] * 7, b = frost + span[1] * 7; return [[a - 365, b - 365], [a, b], [a + 365, b + 365]].map(([x, y]) => [Math.max(0, x), Math.min(365, y)]).filter(([x, y]) => y > x) }

const Flow = screen.narrow ? Col : Row
export default function PlantingYear() {
  const crops = useRecords('./crops')
  const [frost, setFrost] = useSaved('frost', 120)
  const [month, setMonth] = useState(+today().slice(5, 7) - 1)
  const [pick, setPick] = useState(null)
  const [name, setName] = useState('')
  const now0 = dayOf(today()), one = crops.get(pick), RH = screen.narrow ? 46 : 44
  const busy = KINDS.map(([k, l, c]) => [k, l, c, crops.filter(o => o[k] && parts(o[k], frost).some(([a, b]) => a < START[month + 1] && b > START[month]))])
  const tap = e => { const i = Math.floor((e.y - 52) / RH); if (e.y < 46) setMonth(Math.min(11, Math.max(0, Math.floor(e.x / e.w * 12)))); else if (crops[i]) setPick(crops[i].id) }
  const chart = (
    <Draw grow w="fill" h={52 + crops.length * RH + 8} onPress={tap} label="The year, crop by crop" cursor="pointer">
      {({ w, h }) => {
        const x = d => d / 365 * w
        return (
          <>
            <Rect x={x(START[month])} y={0} w={x(START[month + 1] - START[month])} h={h} fill="raised" />
            {MON.map((m, i) => <Fragment key={m}><Label x={x(START[i]) + (screen.narrow ? x(15) : 8)} anchor={screen.narrow ? 'center' : 'start'} y={20} size={screen.narrow ? 13 : 15} weight={i === month ? 700 : 400}>{screen.narrow ? m[0] : m.slice(0, 3)}</Label><Line x1={x(START[i])} x2={x(START[i])} y1={0} y2={h} stroke="line" strokeW={1} /></Fragment>)}
            {crops.map((c, i) => {
              const y = 52 + i * RH
              return (
                <Fragment key={c.id}>
                  <Line x1={0} x2={w} y1={y} y2={y} stroke="text" strokeW={c.id === pick ? 2.5 : 0.8} />
                  {KINDS.map(([k, , ink], n) => c[k] && parts(c[k], frost).map(([a, b], j) => <Rect key={k + j} x={x(a)} y={y + 7 + (k === 'pick' ? 0 : n * 8)} w={x(b - a)} h={k === 'pick' ? RH - 14 : 8} fill={ink} motion="smooth" />))}
                </Fragment>
              )
            })}
            <Line x1={x(frost)} x2={x(frost)} y1={30} y2={h} stroke="#3f7da6" strokeW={2} dash={[2, 5]} />
            <Line x1={x(now0)} x2={x(now0)} y1={30} y2={h} stroke="text" strokeW={2} /><Circle cx={x(now0)} cy={34} r={5} fill="text" />
          </>
        )
      }}
    </Draw>
  )
  return (
    <Col w="fill" minH={screen.height} pad={screen.narrow ? [16, 22] : [52, 38]} gap={screen.narrow ? 18 : 24}>
      <Text size={screen.narrow ? 38 : 60} weight={700} leading={0.95} track={-1.5}>{MON[month]}</Text>
      <Grid w="fill" cols={screen.narrow ? 1 : 4} gap={[24, screen.narrow ? 4 : 10]}>
        {busy.map(([k, l, c, list]) => (
          <Row key={k} gap={10} align="start">
            <Col w={18} h={k === 'pick' ? 18 : 9} bg={c} />
            <Text grow><Text weight={700}>{l}: </Text>{list.length ? list.map(o => o.name.toLowerCase()).join(', ') : 'nothing'}</Text>
          </Row>
        ))}
      </Grid>
      <Row w="fill" align="start" gap={0}>
        <Col w={screen.narrow ? 96 : 150} gap={0} pad={[52, 0, 0, 0]}>
          {crops.map(c => <Row key={c.id} w="fill" h={RH} border="text" borders="t" borderW={c.id === pick ? 2 : 1} onPress={() => setPick(pick === c.id ? null : c.id)}><Text weight={c.id === pick ? 700 : 500} size={screen.narrow ? 15 : 18} lines={1}>{c.name}</Text></Row>)}
        </Col>
        {chart}
      </Row>
      <Flow w="fill" gap={screen.narrow ? 14 : 40} align="center">
        <Col w={screen.narrow ? 'fill' : 420} gap={4}><Row w="fill"><Text grow>Last frost where you live</Text><Text weight={700} color="#2f6b92">{named(frost)}</Text></Row><Slider label="Last frost" min={45} max={180} value={frost} onChange={setFrost} color="#3f7da6" /></Col>
        {!screen.narrow && <Space />}
        <Input w={screen.narrow ? undefined : 230} placeholder="Add a crop" value={name} onChange={setName} onEnter={() => { if (name.trim()) setPick(crops.add(crop(name.trim(), [-6, -3], null, [1, 4], [10, 18]))); setName('') }} />
      </Flow>
      {one && (
        <Sheet title={one.name} onClose={() => setPick(null)}>
          {KINDS.map(([k, l, c]) => (
            <Col key={k} w="fill" gap={8} pad={[0, 10]} border="line" borders="b">
              <Row w="fill" gap={10} onPress={() => crops.put(one.id, { [k]: one[k] ? null : [0, 4] })} label={`${l}, ${one[k] ? 'on' : 'off'}`}><Col w={18} h={18} border={c} borderW={2} bg={one[k] ? c : undefined} /><Text weight={700} grow>{l}</Text></Row>
              {one[k] && [0, 1].map(i => <Row key={i} w="fill"><Text grow>{i ? 'Until' : 'From'} {named(frost + one[k][i] * 7)}</Text><Stepper value={one[k][i]} min={i ? one[k][0] + 1 : -30} max={i ? 50 : one[k][1] - 1} onChange={v => crops.put(one.id, { [k]: one[k].map((x, j) => j === i ? v : x) })} /></Row>)}
            </Col>
          ))}
          <Text color="muted">Counted in weeks from the last frost, so the whole year moves with it.</Text>
          <Button kind="danger" icon="trash" onPress={() => { crops.remove(one.id); setPick(null) }}>Remove this crop</Button>
        </Sheet>
      )}
    </Col>
  )
}
