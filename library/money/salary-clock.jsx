export const page = { title: 'Salary Clock', icon: 'hourglass', about: 'What you have earned since you sat down', style: {
  dark: true, colors: { bg: '#000000', surface: '#0c0c0c', raised: '#1a1a1a', line: '#2c2c2c', text: '#ffffff', muted: '#8a8a8a', accent: '#c8ff00', onAccent: '#000000' },
  fonts: { body: 'geo', title: 'display' }, radius: { control: 0, card: 0 } } }
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const mins = t => { const [h, m] = String(t).split(':').map(Number); return (h || 0) * 60 + (m || 0) }, clock = m => `${Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, '0')}`

export default function SalaryClock() {
  const t = useNow(200)
  const [year, setYear] = useSaved('year', 52000)
  const [from, setFrom] = useSaved('from', '9:00')
  const [to, setTo] = useSaved('to', '17:30')
  const [rest, setRest] = useSaved('rest', 45)
  const [days, setDays] = useSaved('days', [0, 1, 2, 3, 4])
  const [edit, setEdit] = useState(false)
  const [what, setWhat] = useSaved('want', { name: 'New headphones', price: 279 })
  const narrow = screen.narrow, d = new Date(t), a = mins(from), b = Math.max(a + 1, mins(to))
  const zone = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60 + d.getMilliseconds() / 60000
  const works = days.includes((d.getDay() + 6) % 7), part = works ? Math.max(0, Math.min(1, (zone - a) / (b - a))) : 0
  const day = year / 52 / Math.max(1, days.length), hour = day / (Math.max(1, b - a - rest) / 60), got = day * part
  const [whole, dec] = got.toFixed(narrow ? 2 : 3).split('.')
  const state = !works ? 'Not a working day' : part === 0 ? `Starts at ${from}` : part === 1 ? 'Done for today' : `${clock(b - zone)} to go`
  const cells = Math.ceil((b - a) / 15), hoursFor = what.price / (hour || 1)
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [18, 22] : [48, 36]} gap={0}>
      <Row w="fill" gap={16}><Text size={narrow ? 16 : 20} weight={600} grow>{state}</Text><Button kind="outline" icon="sliders" onPress={() => setEdit(!edit)}>{edit ? 'Close' : 'Pay and hours'}</Button></Row>
      <Col grow justify="center" gap={0} minH={narrow ? 250 : 360}>
        <Text font="title" size={narrow ? 128 : 330} leading={1.05} color="accent" lines={1}>{whole}<Text size={narrow ? 60 : 130} color="text">.{dec}</Text></Text>
        <Text size={narrow ? 16 : 20} color="muted">of {day.toFixed(2)} today, at {hour.toFixed(2)} an hour of work</Text>
      </Col>
      <Draw w="fill" h={narrow ? 74 : 96} label="The working day in quarters of an hour">
        {({ w, h }) => { const s = w / cells; return <>
          {Array.from({ length: cells }, (_, i) => { const f = Math.max(0, Math.min(1, part * cells - i)); return <Fragment key={i}><Rect x={i * s} y={0} w={s - (narrow ? 2 : 4)} h={h - 26} fill="raised" />{f > 0 && <Rect x={i * s} y={(h - 26) * (1 - f)} w={s - (narrow ? 2 : 4)} h={(h - 26) * f} fill="accent" />}</Fragment> })}
          {Array.from({ length: cells }, (_, i) => (a + i * 15) % 60 === 0 && (!narrow || (a / 60 + i / 4) % 2 === 1) ? <Label key={i} x={i * s} y={h - 4} size={13} color="muted">{(a + i * 15) / 60}</Label> : null)}
        </> }}
      </Draw>
      {edit ? (
        <Grid cols={narrow ? 2 : 5} gap={narrow ? 14 : 24} pad={[0, 24, 0, 0]} align="end">
          <Field label="Pay in a year" type="number" value={String(year)} onChange={v => setYear(Math.max(0, parseInt(v) || 0))} />
          <Field label="From" value={from} onChange={setFrom} /><Field label="To" value={to} onChange={setTo} />
          <Field label="Unpaid break, minutes" type="number" value={String(rest)} onChange={v => setRest(Math.max(0, parseInt(v) || 0))} />
          <Row gap={4}>{DAYS.map((x, i) => { const on = days.includes(i); return <Stack key={i} w={narrow ? 22 : 28} h={38} bg={on ? 'accent' : 'raised'} align="center" justify="center" label={`Day ${i + 1}`} onPress={() => setDays(on ? days.filter(q => q !== i) : [...days, i])}><Text size="sm" weight={600} color={on ? 'onAccent' : 'muted'}>{x}</Text></Stack> })}</Row>
        </Grid>
      ) : (
        <Row w="fill" gap={narrow ? 10 : 20} pad={[0, narrow ? 22 : 30, 0, 0]} align="end">
          <Col grow gap={0}><Entry w="fill" label="Something you want" size={narrow ? 17 : 24} weight={500} value={what.name} onChange={v => setWhat({ ...what, name: v })} /><Row gap={0}><Text color="muted">costs </Text><Entry w={80} type="number" label="Its price" color="muted" value={String(what.price)} onChange={v => setWhat({ ...what, price: parseFloat(v) || 0 })} /></Row></Col>
          <Col align="end" gap={0}><Text font="title" size={narrow ? 38 : 56} leading={1.1}>{hoursFor < 100 ? hoursFor.toFixed(1) : Math.round(hoursFor)}</Text><Text color="muted">hours of your work</Text></Col>
        </Row>
      )}
    </Col>
  )
}
