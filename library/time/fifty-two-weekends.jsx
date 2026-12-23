export const page = { title: 'Fifty-two weekends', icon: 'calendar', about: 'Every weekend of the year as two halves to fill', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#ececf2', line: '#d4d4de', text: '#101014', muted: '#5f5f6b', accent: '#ff4b1f', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 12, sm: 13, md: 15, lg: 20, xl: 30 }, radius: { control: 0, card: 0 } } }
const SAT = '#ff4b1f', SUN = '#1c3fff', DAY = 864e5, iso = t => new Date(t).toISOString().slice(0, 10), sat0 = (Date.parse(today()) - ((new Date(Date.parse(today())).getUTCDay() + 1) % 7) * DAY)
export const samples = { './plans': [[-21, 'Leeds, Tomasz'], [-20, 'Leeds, Tomasz'], [-14, 'Tree'], [-6, 'Long lunch'], [0, 'Skating'], [7, 'Everyone to ours'], [8, 'Do nothing'], [22, 'Paint the hall'], [23, 'Paint the hall'], [35, 'Mum’s'], [50, 'Swim meet'], [57, 'Whitby'], [56, 'Whitby'], [84, 'Allotment opens'], [99, 'Half marathon'], [126, 'Ghent'], [127, 'Ghent']].map(([k, what]) => ({ id: iso(sat0 + k * DAY), what })) }

const MONTHS = 'January February March April May June July August September October November December'.split(' '), nice = d => `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]}`

export default function Weekends() {
  const n = screen.narrow, plans = useRecords('./plans'), t = today(), Y = +t.slice(0, 4)
  // The next fifty-two weekends, or a calendar year of them. A weekend belongs to the year of its Saturday.
  const [span, setSpan] = useSaved('span', 'next')
  const this6 = iso(Date.parse(t) - (new Date(Date.parse(t)).getUTCDay() === 0 ? DAY : -((6 - new Date(Date.parse(t)).getUTCDay()) % 7) * DAY))
  const from = span === 'next' ? Date.parse(this6) : Date.UTC(+span, 0, 1) + ((6 - new Date(Date.UTC(+span, 0, 1)).getUTCDay()) % 7) * DAY
  const all = Array.from({ length: 53 }, (_, i) => iso(from + i * 7 * DAY)).filter((d, i) => span === 'next' ? i < 52 : d.slice(0, 4) === span), sunOf = d => iso(Date.parse(d) + DAY)
  const [pick, setPick] = useState(this6)
  const sel = all.includes(pick) ? pick : all[0], sel2 = sunOf(sel), k = all.indexOf(sel), a = plans.get(sel)?.what ?? '', b = plans.get(sel2)?.what ?? ''
  const ahead = all.filter(d => sunOf(d) >= t), free = ahead.filter(d => !plans.get(d) && !plans.get(sunOf(d))).length
  const put = (id, what) => what ? plans.put(id, { what }) : plans.remove(id)
  useKey('left', () => k > 0 && setPick(all[k - 1])); useKey('right', () => k < all.length - 1 && setPick(all[k + 1]))
  const cols = n ? 5 : 13, rows = Math.ceil(all.length / cols), W = screen.width - (n ? 32 : 88), uw = W / cols, uh = n ? uw + 20 : Math.min(uw + 46, (screen.height - 250) / rows), r = Math.min(uw * 0.44, (uh - 24) / 2)
  const press = e => { const i = Math.floor(e.y / uh) * cols + Math.floor(e.x / uw); if (all[i]) setPick(all[i]) }
  const half = (x, y, left) => `M${x} ${y - r}A${r} ${r} 0 0 ${left ? 0 : 1} ${x} ${y + r}Z`
  const disc = (d, i) => {
    const x = (i % cols + 0.5) * uw, y = Math.floor(i / cols) * uh + r + 3, s = plans.get(d), u = plans.get(sunOf(d)), past = sunOf(d) < t, on = d === sel, newM = i === 0 || all[i - 1].slice(5, 7) !== d.slice(5, 7)
    return <Fragment key={d}>
      <Path d={half(x - 1, y, true)} fill={s ? SAT : 'raised'} opacity={past ? 0.35 : 1} /><Path d={half(x + 1, y, false)} fill={u ? SUN : 'raised'} opacity={past ? 0.35 : 1} />
      {on && <Circle cx={x} cy={y} r={r + 1.5} stroke="text" strokeW={3} />}
      <Label x={x - r * 0.46} y={y} anchor="center" base="middle" size={n ? 15 : 17} weight={600} color={s ? '#ffffff' : 'text'}>{+d.slice(8)}</Label><Label x={x + r * 0.46} y={y} anchor="center" base="middle" size={n ? 15 : 17} weight={600} color={u ? '#ffffff' : 'text'}>{+sunOf(d).slice(8)}</Label>
      {newM && <Label x={x} y={y + r + 15} anchor="center" size={13} weight={700}>{MONTHS[+d.slice(5, 7) - 1].slice(0, 3)}</Label>}</Fragment>
  }
  const day = (id, name, what, color) => (
    <Col grow={!n} w={n ? '100%' : undefined} gap={2} border={color} borders="t" borderW={6} pad={[10, 0, 0, 0]}>
      <Row w="fill" gap={8}><Text grow size="sm" color="muted">{name} {nice(id)}</Text>{what !== '' && <Icon name="close" size={15} color="muted" label={`Free ${name}`} onPress={() => put(id, '')} />}</Row>
      <Entry w="fill" size={n ? 24 : 30} weight={700} label={`Plan for ${name}`} placeholder="Free" value={what} onChange={v => put(id, v)} />
    </Col>)
  return (
    <Col w="fill" minH={screen.height} pad={n ? [16, 18] : [44, 30]} gap={n ? 18 : 24}>
      <Row w="fill" gap={14} wrap={n}><Text grow minW={n ? 340 : undefined} size={n ? 30 : 44} weight={700} track={-1} leading={1.1}>{free} of {ahead.length} weekends free</Text><Choice value={span} options={[{ value: 'next', label: 'From now' }, { value: String(Y), label: String(Y) }, { value: String(Y + 1), label: String(Y + 1) }]} onChange={setSpan} /></Row>
      {n && <Col w="fill" gap={12}>{day(sel, 'Saturday', a, SAT)}{day(sel2, 'Sunday', b, SUN)}</Col>}
      <Draw w={W} h={rows * uh} label="Weekends: press one" cursor="pointer" onPress={press}>{all.map(disc)}</Draw>
      {!n && <><Space /><Row w="fill" gap={20} align="start">{day(sel, 'Saturday', a, SAT)}{day(sel2, 'Sunday', b, SUN)}</Row></>}
    </Col>
  )
}
