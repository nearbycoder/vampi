export const page = { title: 'Noise dose', icon: 'headphones', about: 'How much of the day\'s loudness is used', style: {
  dark: true, colors: { bg: '#0b0c0a', surface: '#161814', raised: '#22251e', line: '#3a3f33', text: '#e6ead9', muted: '#969c86', accent: '#c4f13a', onAccent: '#0f1405', bad: '#ff5b3a' },
  fonts: { body: 'mono', title: 'terminal' }, sizes: { xs: 11, sm: 12, md: 13, lg: 16 }, radius: { control: 4, card: 6 } } }

const SOUNDS = [['Open office', 62], ['Vacuum', 75], ['City bus', 80], ['Headphones, half', 78], ['Headphones, high', 94], ['Hair dryer', 88], ['Motorway ride', 91], ['Gym class', 97], ['Drill', 100], ['Concert', 105]]
export const samples = { './heard': [{ day: today(), name: 'City bus', db: 80, min: 35 }, { day: today(), name: 'Headphones, high', db: 94, min: 20 }, { day: today(-1), name: 'Gym class', db: 97, min: 45 }, { day: today(-2), name: 'City bus', db: 80, min: 70 }, { day: today(-3), name: 'Concert', db: 105, min: 12 }, { day: today(-5), name: 'Vacuum', db: 75, min: 30 }] }
const span = x => { const m = Math.round(x); return m >= 1440 ? 'all day' : m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}` : x >= 1 ? `${m} min` : `${Math.round(x * 60)} s` }

// The needle runs on a scale that gets wider towards the end, as on an old meter.
function Meter({ w, h, share }) {
  const cx = w / 2, cy = h * 1.12, R = Math.min(h * 0.92, w * 0.56), A = 52, at = v => (-90 - A + Math.pow(Math.min(1.5, v) / 1.5, 0.62) * A * 2), p = (v, r) => { const a = at(v) * Math.PI / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] }
  const [nx, ny] = p(share, R * 0.98), marks = [0, 0.05, 0.1, 0.25, 0.5, 0.75, 1, 1.25, 1.5]
  return <>
    <Arc cx={cx} cy={cy} r={R} from={at(0)} to={at(1)} stroke="text" strokeW={2} cap="butt" /><Arc cx={cx} cy={cy} r={R} from={at(1)} to={at(1.5)} stroke="bad" strokeW={9} cap="butt" />
    {Array.from({ length: 31 }, (_, i) => i / 20).map(v => { const [a, b] = p(v, R), [c, d] = p(v, R + 9); return <Line key={v} x1={a} y1={b} x2={c} y2={d} stroke={v > 1 ? 'bad' : 'text'} strokeW={1} /> })}
    {marks.map(v => { const [a, b] = p(v, R), [c, d] = p(v, R + 18), [x, y] = p(v, R + 34); return <Fragment key={v}><Line x1={a} y1={b} x2={c} y2={d} stroke={v > 1 ? 'bad' : 'text'} strokeW={2.4} /><Label x={Math.max(12, Math.min(w - 12, x))} y={y} anchor="center" base="middle" size={w < 500 ? 11 : 14} color={v > 1 ? 'bad' : 'text'}>{Math.round(v * 100)}</Label></Fragment> })}
    <Line x1={cx} y1={cy} x2={nx} y2={ny} stroke="accent" strokeW={3} motion="smooth" />
    <Rect x={0} y={h - 6} w={w} h={6} fill="line" />
  </>
}

export default function NoiseDose() {
  const heard = useRecords('./heard')
  const [limit, setLimit] = useSaved('limit', 85)
  const [min, setMin] = useState(30)
  const [db, setDb] = useState(90)
  const narrow = screen.narrow, list = heard.where({ day: today() })
  // At the limit eight hours fill the day; three decibels more halve the time.
  const allowed = l => 480 / Math.pow(2, (l - limit) / 3), dose = l => l.reduce((a, s) => a + s.min / allowed(s.db), 0), share = dose(list)
  const week = Array.from({ length: 7 }, (_, i) => dose(heard.where({ day: today(i - 6) }))), left = Math.max(0, 1 - share)
  const add = (name, level) => heard.add({ day: today(), name, db: level, min })
  const W = screen.width - (narrow ? 28 : 100), h = narrow ? 220 : 350, Flow = narrow ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [14, 16] : [50, 34]} gap={narrow ? 16 : 22}>
      <Stack w="fill" h={h} bg={{ from: '#23271a', to: '#12140f', angle: 180 }} border="line" radius="card" clip align="center" justify="end">
        <Draw x={0} y={0} w={W} h={h} label={`${Math.round(share * 100)} percent of the day used`}><Meter w={W} h={h} share={share} /></Draw>
        <Row w="hug" gap={10} align="baseline" pad={[14, 4]} bg="bg" radius={4}><Text font="title" size={narrow ? 54 : 76} leading={1} color={share > 1 ? 'bad' : 'accent'}>{Math.round(share * 100)}%</Text><Text color="muted">of the day</Text></Row>
      </Stack>
      <Flow w="fill" gap={narrow ? 18 : 40} align="start">
        <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={12}>
          <Row w="fill" gap={8} wrap><Text grow minW={110}>What did you hear, for {span(min)}?</Text><Choice size="sm" value={min} options={[5, 15, 30, 60, 120].map(value => ({ value, label: value < 60 ? `${value}m` : `${value / 60}h` }))} onChange={setMin} /></Row>
          <Grid cols={narrow ? 2 : 5} gap={8}>
            {SOUNDS.map(([n, l]) => (
              <Col key={n} h={narrow ? 64 : 84} pad={[10, 8]} justify="between" bg="surface" border="line" radius={4} hover={{ border: 'accent' }} onPress={() => add(n, l)} label={`Add ${n}`}>
                <Text size={12} lines={2} leading={1.25}>{n}</Text><Row w="fill">
                  <Text grow font="title" size={24} leading={1} color={l > limit ? 'bad' : 'accent'}>{l}</Text>
                  <Text size={11} color="muted">{span(allowed(l))}</Text>
                </Row>
              </Col>))}
          </Grid>
          <Row w="fill" gap={12}><Text w={52} weight={600}>{db} dB</Text><Col grow><Slider label="Loudness" min={60} max={115} value={db} onChange={setDb} /></Col><Text w={66} size="sm" color="muted" align="right">{span(allowed(db))}</Text><Button size="sm" onPress={() => add('Measured', db)}>Add</Button></Row>
        </Col>
        <Col w={narrow ? 'fill' : 330} gap={12}>
          <Row w="fill"><Text grow color="muted">Today</Text><Text>{left ? `${span(left * 480)} left at ${limit} dB` : 'The day is full'}</Text></Row>
          <Col w="fill" gap={0}>{list.map(s => <Row key={s.id} w="fill" gap={8} minH={38} border="line" borders="t"><Text grow lines={1}>{s.name}</Text><Text color="muted">{s.db} dB, {span(s.min)}</Text><Button kind="quiet" size="sm" icon="trash" label={`Remove ${s.name}`} onPress={() => heard.remove(s.id)} /></Row>)}{!list.length && <Text color="muted">Quiet so far.</Text>}</Col>
          <Row w="fill" gap={4} align="end" h={58}>{week.map((v, i) => <Col key={i} grow h={3 + Math.min(54, v * 36)} bg={v > 1 ? 'bad' : i === 6 ? 'accent' : 'muted'} motion="smooth" />)}</Row>
          <Row w="fill"><Text grow size="sm" color="muted">Eight hours allowed at</Text><Stepper value={limit} min={75} max={90} onChange={setLimit} /></Row>
        </Col>
      </Flow>
    </Col>
  )
}
