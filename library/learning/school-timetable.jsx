export const page = { title: 'Timetable', icon: 'table', about: 'The school week as one wall of colour', style: {
  dark: false, colors: { bg: '#fffdf8', surface: '#ffffff', raised: '#f1ece1', line: '#ddd6c8', text: '#1b1a22', muted: '#77727a', accent: '#1b1a22', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 8, card: 0 }, sizes: { md: 15 } } }

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
const SUB = (id, name, ink, dark, room) => ({ id, name, ink, dark, room })
const L = (day, from, long, sub) => ({ day, from, long, sub })
export const samples = {
  './subjects': [SUB('ma', 'Mathematics', '#2f5bd7', 1, '204'), SUB('en', 'English', '#f2b705', 0, '110'), SUB('sc', 'Science', '#1f9e78', 1, 'Lab 2'), SUB('hi', 'History', '#c9502e', 1, '117'), SUB('ar', 'Art', '#f3a6bd', 0, 'Studio'), SUB('pe', 'Sport', '#8fd0e8', 0, 'Hall'), SUB('fr', 'French', '#5b3a8c', 1, '208'), SUB('mu', 'Music', '#cfd86a', 0, '012')],
  './lessons': [L(0, 510, 90, 'ma'), L(0, 615, 45, 'en'), L(0, 660, 60, 'hi'), L(0, 780, 90, 'ar'), L(1, 510, 45, 'fr'), L(1, 555, 45, 'mu'), L(1, 615, 105, 'sc'), L(1, 780, 60, 'en'), L(2, 510, 90, 'en'), L(2, 615, 60, 'ma'), L(2, 675, 45, 'fr'), L(2, 780, 45, 'hi'), L(3, 555, 45, 'hi'), L(3, 615, 45, 'ma'), L(3, 660, 60, 'fr'), L(3, 780, 105, 'pe'), L(4, 510, 90, 'sc'), L(4, 615, 105, 'ma'), L(4, 780, 45, 'en'), L(4, 825, 60, 'mu')] }
const hm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
const START = 495, END = 900

export default function Timetable() {
  const subjects = useRecords('./subjects')
  const lessons = useRecords('./lessons')
  const t = new Date(useNow(30000)), wd = (t.getDay() + 6) % 7, mins = t.getHours() * 60 + t.getMinutes()
  const [day, setDay] = useState(Math.min(wd, 4))
  const [at, setAt] = useState(null)
  const [name, setName] = useState('')
  const cur = lessons.get(at), narrow = screen.narrow, left = narrow ? 46 : 60, top = narrow ? 8 : 58
  const H = narrow ? 560 : Math.max(520, screen.height - 150), W = narrow ? screen.width : screen.width - 56, cols = narrow ? 1 : 5, cw = (W - left) / cols, y = m => top + (m - START) / (END - START) * (H - top - 6)
  const today_ = wd < 5 ? lessons.filter(l => l.day === wd).sort((a, b) => a.from - b.from) : [], live = today_.find(l => mins >= l.from && mins < l.from + l.long), next = today_.find(l => l.from > mins), nameOf = l => subjects.get(l?.sub)?.name ?? 'Free'
  const clash = (d, from, long, but) => lessons.some(l => l.id !== but && l.day === d && l.from < from + long && l.from + l.long > from)
  const press = e => {
    const d = narrow ? day : Math.floor((e.x - left) / cw), m = Math.floor((START + (e.y - top) / (H - top - 6) * (END - START)) / 15) * 15
    if (e.x < left || d < 0 || d > 4) return
    const hit = lessons.find(l => l.day === d && m >= l.from - 5 && m < l.from + l.long)
    if (hit) setAt(hit.id)
    else { const long = [45, 30, 15].find(x => !clash(d, m, x) && m + x <= END && m >= START); if (long && subjects[0]) setAt(lessons.add({ day: d, from: m, long, sub: subjects[0].id })) }
  }
  const move = (from, long) => { if (from >= START && long >= 15 && from + long <= END && !clash(cur.day, from, long, cur.id)) lessons.put(cur.id, { from, long }) }
  const drawn = narrow ? lessons.filter(l => l.day === day) : lessons
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" h={narrow ? undefined : 84} gap={20} pad={narrow ? [16, 14] : [28, 0]} wrap={narrow}>
        <Text grow minW={narrow ? 300 : 200} size={narrow ? 24 : 32} weight={600} leading={1.15}>{live ? `${nameOf(live)} until ${hm(live.from + live.long)}` : next ? `${nameOf(next)} at ${hm(next.from)}` : 'No lessons left today'}</Text>
        <Text color="muted">{live && next ? `then ${nameOf(next)}, room ${subjects.get(next.sub)?.room}` : `${Math.round(lessons.reduce((s, l) => s + l.long, 0) / 6) / 10} hours in the week`}</Text>
      </Row>
      {narrow && <Row w="fill" gap={0}>{DAYS.map((d, i) => <Col key={d} grow align="center" pad={[0, 10]} bg={i === day ? 'text' : undefined} onPress={() => { setDay(i); setAt(null) }} label={d}><Text weight={600} color={i === day ? 'bg' : 'text'}>{d.slice(0, 3)}</Text></Col>)}</Row>}
      <Draw w={narrow ? W : W + 28} h={H} onPress={press} label="The week" cursor="pointer">
        {!narrow && DAYS.map((d, i) => <Label key={d} x={left + i * cw + 14} y={40} size={18} weight={i === wd ? 700 : 500} color={i === wd ? 'text' : 'muted'}>{d}</Label>)}
        {[540, 600, 660, 720, 780, 840, 900].map(m => <Fragment key={m}><Line x1={left} x2={left + cols * cw} y1={y(m)} y2={y(m)} stroke="line" strokeW={1} /><Label x={left - 10} y={y(m)} anchor="end" base="middle" size={12} color="muted">{hm(m)}</Label></Fragment>)}
        {drawn.map(l => { const s = subjects.get(l.sub), x = left + (narrow ? 0 : l.day) * cw, a = y(l.from), h = y(l.from + l.long) - a, ink = s?.dark ? '#ffffff' : '#1b1a22', on = l.id === at; return <Fragment key={l.id}>
          <Rect x={x} y={a} w={cw} h={h} fill={s?.ink ?? '#999999'} motion="smooth" />{on && <Rect x={x + 3} y={a + 3} w={cw - 6} h={h - 6} stroke={ink} strokeW={3} />}
          <Label x={x + 14} y={a + (h < 50 ? h / 2 : 26)} base={h < 50 ? 'middle' : undefined} size={narrow ? 20 : 19} weight={600} color={ink}>{s?.name ?? 'Lesson'}</Label>
          {h > 58 && <Label x={x + 14} y={a + 46} size={13} color={ink} opacity={0.85}>{`${hm(l.from)} to ${hm(l.from + l.long)}`}</Label>}{h > 74 && <Label x={x + cw - 12} y={a + h - 12} anchor="end" size={13} color={ink} opacity={0.85}>{s?.room}</Label>}
        </Fragment> })}
        {wd < 5 && mins > START && mins < END && (!narrow || day === wd) && <><Line x1={left + (narrow ? 0 : wd) * cw} x2={left + (narrow ? 1 : wd + 1) * cw} y1={y(mins)} y2={y(mins)} stroke="text" strokeW={3} /><Circle cx={left + (narrow ? 0 : wd) * cw} cy={y(mins)} r={6} fill="text" /></>}
      </Draw>
      <Row w="fill" minH={66} gap={8} wrap pad={narrow ? [16, 12] : [28, 10]}>
        {cur ? <>
          {subjects.map(s => <Row key={s.id} w="hug" h={36} pad={[12, 0]} radius={8} bg={s.ink} opacity={s.id === cur.sub ? 1 : 0.55} onPress={() => lessons.put(cur.id, { sub: s.id })}><Text size="sm" weight={600} color={s.dark ? '#ffffff' : '#1b1a22'}>{s.name}</Text></Row>)}
          <Button icon="arrow-up" label="Earlier" onPress={() => move(cur.from - 15, cur.long)} /><Button icon="arrow-down" label="Later" onPress={() => move(cur.from + 15, cur.long)} /><Button icon="minus" label="Shorter" onPress={() => move(cur.from, cur.long - 15)} /><Button icon="plus" label="Longer" onPress={() => move(cur.from, cur.long + 15)} />
          <Button icon="trash" label="Remove this lesson" onPress={() => { lessons.remove(cur.id); setAt(null) }} /><Button kind="primary" onPress={() => setAt(null)}>Done</Button>
        </> : <><Text color="muted" grow minW={220}>Tap a lesson to change it, or an empty hour to add one.</Text><Input w={210} value={name} onChange={setName} placeholder="New subject" end={<Icon name="plus" label="Add the subject" onPress={() => { if (name.trim() && subjects.length < 12) subjects.add({ name: name.trim(), ink: ['#7a8b99', '#e58a3c', '#3d7f8c', '#b0b7c3'][subjects.length % 4], dark: 0, room: '' }); setName('') }} />} /></>}
      </Row>
    </Col>
  )
}
