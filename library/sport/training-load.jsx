export const page = { title: 'Training load', icon: 'activity', about: 'Six weeks of effort, and whether it is too much' }
// A session is minutes times how hard it felt, one to ten.
const WEEKS = [[0, 40, 0, 55, 0, 30, 70], [0, 45, 30, 50, 0, 0, 80], [30, 50, 0, 60, 0, 40, 75], [0, 45, 0, 0, 0, 30, 60], [35, 60, 30, 55, 0, 45, 90], [40, 65, 0]]
const HARD = [3, 7, 4, 6, 3, 5, 4]
const back = n => new Date(Date.UTC(2026, 11, 23) - n * 864e5).toISOString().slice(0, 10)
export const samples = { './sessions': WEEKS.flat().map((mins, i) => ({ day: back(37 - i), mins, felt: HARD[i % 7] })).filter(s => s.mins) }
const FELT = ['', 'Nothing', 'Very easy', 'Easy', 'Steady', 'Working', 'Hard', 'Very hard', 'Racing', 'Nearly all', 'All I had']

export default function TrainingLoad() {
  const sessions = useRecords('./sessions')
  const [day, setDay] = useState(today())
  const [mins, setMins] = useState(45)
  const [felt, setFelt] = useState(5)
  const small = screen.narrow
  const loadOf = d => sessions.where({ day: d }).reduce((a, s) => a + s.mins * s.felt, 0), sum = (from, to) => Array.from({ length: to - from }, (_, i) => loadOf(today(-from - i))).reduce((a, b) => a + b, 0)
  const acute = sum(0, 7), chronic = sum(0, 28) / 4, ratio = chronic ? acute / chronic : 0
  const [tone, say] = !chronic ? ['muted', 'Add a session to begin.'] : ratio < 0.8 ? ['warn', 'Less than you are used to. Room for more.'] : ratio <= 1.3 ? ['good', 'About what your body knows. Carry on.'] : ratio <= 1.5 ? ['warn', 'A steep week. Sleep, and keep the next one easy.'] : ['bad', 'Far more than you are used to. Take days off.']
  const now1 = new Date(today() + 'T12:00:00Z'), since = (now1.getUTCDay() + 6) % 7, cells = Array.from({ length: 42 }, (_, i) => i - 35 - since), W = small ? screen.width - 32 : 610, c = W / 7, H = small ? 330 : 520, rh = H / 6
  const most = Math.max(...cells.map(n => (n > 0 ? 0 : loadOf(today(n)))), 1), list = sessions.where({ day }), nice = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
  const gauge = (
    <Draw w="fill" h={64} label={`Ratio ${ratio.toFixed(2)}`}>{({ w }) => { const X = v => Math.max(0, Math.min(1, v / 2)) * w; return <>
      <Rect x={0} y={26} w={w} h={12} r={6} fill="raised" /><Rect x={X(0.8)} y={26} w={X(1.3) - X(0.8)} h={12} fill="good" /><Rect x={X(1.3)} y={26} w={X(1.5) - X(1.3)} h={12} fill="warn" /><Rect x={X(1.5)} y={26} w={w - X(1.5)} h={12} r={6} fill="bad" />
      <Rect x={X(ratio) - 3} y={16} w={6} h={32} r={3} fill="text" stroke="bg" strokeW={3} motion="spring" />
      {[0.8, 1.3, 1.5].map(v => <Label key={v} x={X(v)} y={60} anchor="center" size={12} color="muted">{v}</Label>)}</> }}</Draw>
  )
  const Two = small ? Col : Row
  return (
    <Two w="fill" minH={screen.height} align={small ? 'start' : 'center'} justify="center" gap={small ? 24 : 72} pad={small ? [16, 20] : 40}>
      <Col w={W} gap={8}>
        <Row w="fill" gap={0}>{[...'MTWTFSS'].map((d, i) => <Text key={i} w={c} align="center" size="sm" color="muted">{d}</Text>)}</Row>
        <Draw w={W} h={H} label="Six weeks. Tap a day" cursor="pointer" onPress={e => { const n = cells[Math.min(5, Math.floor(e.y / e.h * 6)) * 7 + Math.min(6, Math.floor(e.x / e.w * 7))]; if (n <= 0) setDay(today(n)) }}>
          {cells.map((n, i) => { const d = today(n), l = n > 0 ? 0 : loadOf(d), x = (i % 7 + 0.5) * c, y = (Math.floor(i / 7) + 0.5) * rh, r = Math.sqrt(l / most) * Math.min(c, rh) * 0.47, week = n > -7 && n <= 0; return <Fragment key={i}>
            {l > 0 ? <Circle cx={x} cy={y} r={Math.max(5, r)} fill={week ? 'accent' : 'muted'} opacity={week ? 1 : 0.4} motion="spring" /> : <Circle cx={x} cy={y} r={2.5} fill={n > 0 ? 'line' : 'muted'} />}
            {d === day && <Circle cx={x} cy={y} r={Math.min(c, rh) * 0.48} stroke="text" strokeW={2} />}</Fragment> })}
        </Draw>
      </Col>
      <Col w={small ? 'fill' : 380} gap={small ? 20 : 28}>
        <Col gap={0}><Text size={small ? 88 : 128} weight={600} leading={0.95} track={-5}>{ratio.toFixed(2)}</Text><Text color={tone} size="lg">{say}</Text></Col>
        {gauge}
        <Text color="muted">{`This week ${acute}, a usual week ${Math.round(chronic)}. Minutes times how hard they felt.`}</Text>
        <Col gap={12} border="line" borders="t" pad={[0, 18]}>
          <Text weight={600}>{nice(day)}</Text>
          {list.map(s => <Row key={s.id} w="fill" gap={8}><Text grow>{`${s.mins} min, ${FELT[s.felt].toLowerCase()}`}</Text><Text color="muted">{s.mins * s.felt}</Text><Button size="sm" kind="quiet" icon="trash" label="Remove session" onPress={() => sessions.remove(s.id)} /></Row>)}
          <Row w="fill"><Text grow>{mins} minutes</Text><Text color="muted">{FELT[felt]}</Text></Row>
          <Slider value={mins} min={5} max={180} step={5} onChange={setMins} label="Minutes" /><Slider value={felt} min={1} max={10} onChange={setFelt} label="How hard it felt" />
          <Button wide kind="primary" off={list.length > 2} onPress={() => sessions.add({ day, mins, felt })}>Add session</Button>
        </Col>
      </Col>
    </Two>
  )
}
