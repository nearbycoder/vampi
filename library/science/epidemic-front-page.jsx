export const page = { title: 'Epidemic, front page', icon: 'newspaper', about: 'Change the numbers and read the story', style: {
  dark: false, colors: { bg: '#f6f1e6', surface: '#fbf8f0', raised: '#e9e1d0', line: '#c9bea6', text: '#1a1813', muted: '#635c4d', accent: '#a3242b', onAccent: '#ffffff' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 14, md: 15, lg: 17, xl: 22, title: 40, hero: 66 }, radius: { control: 0, card: 0 } } }

const DAYS = 180
// Susceptible, infected, recovered, as parts of one, in steps of a quarter day.
function spread({ r0, sick, safe, from, less }) {
  let s = 1 - safe / 100 - 0.0005, i = 0.0005, fresh = 0, peak = { i: 0, day: 0 }
  const days = []
  for (let d = 0; d <= DAYS; d++) {
    days.push({ s, i, r: 1 - s - i })
    if (i > peak.i) peak = { i, day: d }
    const b = r0 / sick * (d >= from ? 1 - less / 100 : 1)
    for (let q = 0; q < 4; q++) { const caught = b * s * i / 4, over = i / sick / 4; s -= caught; i += caught - over; fresh += caught }
  }
  return { days, peak, total: fresh * 100, last: days.at(-1).i }
}
const headline = (o, x) => o.total < 1.5 ? 'It never takes hold' : x.last > 0.004 ? 'Still spreading after half a year' : o.total > 75 ? `${Math.round(o.total)} in every 100 fall ill` : o.peak.i * 100 > 12 ? `One in ${Math.round(1 / o.peak.i)} ill on the worst day` : `A long, low wave reaches ${Math.round(o.total)} in 100`

function Curve({ o, from, beds, high, onDay }) {
  return (
    <Draw w="fill" h={high} label="Drag to choose the day distance begins" cursor="ew-resize" onPress={onDay} onDrag={onDay}>
      {({ w, h }) => {
        const foot = h - 26, top = Math.max(0.12, o.peak.i * 1.25), X = d => d / DAYS * w, Y = i => foot - i / top * (foot - 14)
        const line = o.days.map((d, k) => `L${X(k).toFixed(1)} ${Y(d.i).toFixed(1)}`).join(''), px = X(o.peak.day), right = px > w * 0.68
        const over = o.days.filter(d => d.i * 0.05 * 1000 > beds).length, limit = Y(beds / 50)
        return (
          <>
            {[0.25, 0.5, 0.75].map(p => <Line key={p} x1={0} x2={w} y1={14 + (foot - 14) * p} y2={14 + (foot - 14) * p} stroke="line" strokeW={0.8} />)}
            <Path d={`M0 ${foot}${line}L${w} ${foot}Z`} fill="accent" opacity={0.88} />
            {limit > 14 && <><Line x1={0} x2={w} y1={limit} y2={limit} stroke="text" strokeW={1.4} dash={[6, 4]} /><Label x={w} y={limit - 7} anchor="end" size={12} italic>{over ? `Hospitals full for ${over} days` : 'Hospital beds'}</Label></>}
            <Path d={`M${px} ${Y(o.peak.i)}V14H${right ? px - 14 : px + 14}`} stroke="text" strokeW={1} />
            <Label x={right ? px - 20 : px + 20} y={15} base="middle" anchor={right ? 'end' : 'start'} size={14} weight={600}>Day {o.peak.day}: {(o.peak.i * 100).toFixed(1)} % ill at once</Label>
            <Path d={`M${X(from)} ${foot}V${foot * 0.45}`} stroke="text" strokeW={2} /><Circle cx={X(from)} cy={foot * 0.45} r={7} fill="bg" stroke="text" strokeW={2} />
            <Rect x={X(from) + 9} y={foot * 0.45 - 12} w={102} h={24} fill="bg" /><Label x={X(from) + 15} y={foot * 0.45} base="middle" size={13} italic>Distance begins</Label>
            <Line x1={0} x2={w} y1={foot} y2={foot} stroke="text" strokeW={1.6} />
            {[0, 30, 60, 90, 120, 150].map(d => <Label key={d} x={X(d) + (d ? 0 : 1)} y={h - 6} anchor={d ? 'center' : 'start'} size={12} color="muted">{d ? d : 'Day 0'}</Label>)}
          </>
        )
      }}
    </Draw>
  )
}

export default function EpidemicFrontPage() {
  const [x, setX] = useSaved('numbers', { r0: 2.6, sick: 8, safe: 10, from: 48, less: 35, beds: 4 })
  const n = screen.narrow, o = useMemo(() => spread(x), [x]), free = useMemo(() => spread({ ...x, less: 0 }), [x]), set = k => v => setX({ ...x, [k]: v })
  const need = x.r0 > 1 ? (1 - 1 / x.r0) * 100 : 0, spared = free.total - o.total
  const Knob = ({ name, id, min, max, step, show, about }) => (
    <Col gap={4} pad={[12, 0, 0, 0]} border="text" borders="t">
      <Row w="fill" align="baseline"><Text grow weight={600}>{name}</Text><Text size="xl" font="didone">{show}</Text></Row>
      <Slider label={name} min={min} max={max} step={step} value={x[id]} onChange={set(id)} /><Text size="sm" color="muted" italic>{about}</Text>
    </Col>
  )
  return (
    <Col w="fill" align="center" pad={n ? 18 : [40, 26]}>
      <Col w="fill" maxW={1100} gap={n ? 16 : 18}>
        <Row w="fill" gap={12} pad={[0, 7]} border="text" borders="tb"><Text grow italic size="sm">A model of one city</Text><Text italic size="sm">{Math.round(o.total)} % infected in all</Text></Row>
        <Text w="fill" align={n ? 'start' : 'center'} size={n ? 42 : 74} font="didone" weight={700} leading={1.02} track={-1}>{headline(o, { last: o.last })}</Text>
        <Curve o={o} from={x.from} beds={x.beds} high={n ? 260 : 330} onDay={e => set('from')(Math.max(0, Math.min(DAYS, Math.round(e.x / e.w * DAYS))))} />
        <Grid cols={n ? 1 : 3} gap={n ? 18 : 30}>
          <Knob name="Each case infects" id="r0" min={0.8} max={6} step={0.1} show={x.r0.toFixed(1)} about="with nobody immune and nobody careful" />
          <Knob name="Immune at the start" id="safe" min={0} max={95} step={1} show={`${x.safe} %`} about={need ? `from ${Math.ceil(need)} % it cannot spread` : 'it cannot spread at all'} />
          <Knob name="Contacts given up" id="less" min={0} max={90} step={5} show={`${x.less} %`} about={`from day ${x.from}; drag the pin in the chart`} />
        </Grid>
        <Row w="fill" gap={n ? 14 : 30} align="start" wrap={n} pad={[4, 0]}>
          <Text grow minW={300} size="lg" leading={1.55}>{spared > 1 ? `Keeping apart spares ${Math.round(spared)} people in every 100, and ${o.peak.day > free.peak.day ? `moves the worst day back by ${o.peak.day - free.peak.day} days` : 'lowers the worst day'}.` : 'Keeping apart changes little here: either it comes too late, or there is no wave to stop.'} Of those who are ill, one in 20 is taken to need a bed.</Text>
          <Row grow gap={28} minW={300}>
            <Col gap={4}><Text size="sm" color="muted" italic>Days ill</Text><Stepper value={x.sick} min={2} max={20} onChange={set('sick')} /></Col>
            <Col gap={4}><Text size="sm" color="muted" italic>Beds per 1000</Text><Stepper value={x.beds} min={1} max={20} onChange={set('beds')} /></Col>
          </Row>
        </Row>
      </Col>
    </Col>
  )
}
