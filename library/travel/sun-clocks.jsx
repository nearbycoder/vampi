export const page = { title: 'Sun clocks', icon: 'globe', about: 'Slide one hour across every city', style: {
  dark: true, colors: { bg: '#0d1420', surface: '#152033', raised: '#1e2c44', line: '#2c3c58', text: '#f6efe0', muted: '#9fadc4', accent: '#ffb454', onAccent: '#241500', bad: '#ff8a78' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 8, card: 14 } } }
export const samples = { './cities': [{ name: 'Lisbon', off: 0, rule: 'eu', n: 1 }, { name: 'Nairobi', off: 180, rule: '', n: 2 }, { name: 'Mumbai', off: 330, rule: '', n: 3 }, { name: 'Tokyo', off: 540, rule: '', n: 4 }, { name: 'Sydney', off: 600, rule: 'au', n: 5 }, { name: 'New York', off: -300, rule: 'us', n: 0 }] }
const HOUR = 36e5, DAY = 864e5, NAMES = 'Sun Mon Tue Wed Thu Fri Sat'.split(' ')
// The n-th Sunday of a month (0 is the last), and whether summer time is on there.
const sunday = (y, m, n) => { const d = new Date(Date.UTC(y, n ? m : m + 1, n ? 1 : 0)), w = d.getUTCDay(); return d.getTime() + (n ? ((7 - w) % 7 + (n - 1) * 7) : -w) * DAY }
const summer = (rule, t) => { const y = new Date(t).getUTCFullYear()
  return rule === 'eu' ? t >= sunday(y, 2, 0) + HOUR && t < sunday(y, 9, 0) + HOUR : rule === 'us' ? t >= sunday(y, 2, 2) + 7 * HOUR && t < sunday(y, 10, 1) + 6 * HOUR : rule === 'au' ? t < sunday(y, 3, 1) - 8 * HOUR || t >= sunday(y, 9, 1) - 8 * HOUR : false }
const there = (c, t) => new Date(t + (c.off + (summer(c.rule, t) ? 60 : 0)) * 6e4)
const two = n => String(n).padStart(2, '0')
const SKY = [[0, '#101a33'], [5, '#1c2b52'], [6, '#7a5a86'], [7, '#f0a36b'], [8.5, '#9ed0e6'], [12, '#cfeaf2'], [16.5, '#a9d3e4'], [18, '#f2a065'], [19, '#8a4f7d'], [20.5, '#22305a'], [24, '#101a33']]
const RULES = [{ value: '', label: 'No summer time' }, { value: 'eu', label: 'Europe’s dates' }, { value: 'us', label: 'North America’s dates' }, { value: 'au', label: 'South-east Australia’s dates' }]

function Band({ start, w, h }) {
  // From the hour it is there at the left edge: the pieces of sky between, each its own fade.
  const from = start.getUTCHours() + start.getUTCMinutes() / 60, stops = [...SKY, ...SKY.map(([a, c]) => [a + 24, c])], px = a => (a - from) * w / 24
  return (
    <>
      {stops.slice(1).map(([b, c], i) => { const [a, was] = stops[i], x = Math.max(0, px(a)), to = Math.min(w, px(b)); return b > a && to > x ? <Rect key={i} x={x} y={0} w={to - x + 0.8} h={h} fill={{ from: was, to: c, angle: 90 }} /> : null })}
      {[0, 6, 12, 18, 24, 30, 36, 42].map(a => { const x = px(a), light = a % 24 > 6 && a % 24 < 18; return x > 8 && x < w - 24 ? <Label key={a} x={x} y={h - 9} size={11} anchor="center" color={light ? '#17324a' : '#dfe6f5'}>{a % 24}</Label> : null })}
    </>
  )
}

export default function Clocks() {
  const cities = useRecords('./cities'), small = screen.narrow, Box = small ? Col : Row, real = useNow(1000)
  const [shift, setShift] = useState(0)
  const [draft, setDraft] = useState(null)
  const left = small ? 0 : 330, W = small ? screen.width : screen.width - left, base = Math.floor(real / HOUR) * HOUR - 4 * HOUR
  const t = real + shift, at = (t - base) / DAY, H = small ? 52 : Math.max(76, Math.min(104, (screen.height - 150) / Math.max(5, cities.length)))
  const list = [...cities].sort((a, b) => (a.off - b.off) || a.n - b.n), awake = list.filter(c => { const h = there(c, t).getUTCHours(); return h >= 8 && h < 21 })
  const slide = e => setShift(Math.round((base + Math.max(0, Math.min(1, e.x / e.w)) * DAY - real) / 9e5) * 9e5)
  const save = () => { const m = String(draft.off).match(/^([+-]?)(\d{1,2})(?::?(\d\d))?$/); if (!draft.name.trim() || !m) { app.notify('Write the hours from Greenwich as +5:30 or -8'); return }
    const { id, ...f } = draft; cities.put(id ?? `c${now()}`, { ...f, off: (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0)) }); setDraft(null) }
  const edit = c => setDraft({ ...c, off: `${c.off < 0 ? '-' : '+'}${Math.floor(Math.abs(c.off) / 60)}:${two(Math.abs(c.off) % 60)}` })
  return (
    <Col w="fill" gap={0} minH={screen.height}>
      <Row w="fill" pad={small ? [18, 18] : [36, 26]} gap={14} wrap={small}>
        <Col grow gap={2} minW={small ? 340 : 0}>
          <Text size={small ? 24 : 30} weight={600} leading={1.15}>{shift === 0 ? 'Right now' : `In ${shift < 0 ? 'the past, ' : ''}${Math.floor(Math.abs(shift) / HOUR)} h ${Math.round(Math.abs(shift) % HOUR / 6e4)} min`}</Text>
          <Text color="muted" size={16}>{awake.length === list.length && list.length ? 'Everyone is up between 8 and 21' : awake.length ? `Up now: ${awake.map(c => c.name).join(', ')}` : 'Nobody is up'}</Text>
        </Col>
        <Button off={!shift} icon="history" onPress={() => setShift(0)}>Now</Button><Button kind="primary" icon="plus" onPress={() => setDraft({ name: '', off: '+1', rule: '' })}>City</Button>
      </Row>
      {list.map(c => {
        const d = there(c, t), mine = there(c, base), up = awake.includes(c)
        return (
          <Box key={c.id} w="fill" gap={0} pad={small ? [0, 0, 10, 0] : 0}>
            <Row w={small ? 'fill' : left} h={small ? 50 : H} pad={small ? [18, 0] : [36, 0]} gap={12} onPress={() => edit(c)} label={`Change ${c.name}`} hover={{ bg: 'surface' }}>
              <Col grow gap={0}><Text size={18} weight={600} lines={1}>{c.name}</Text><Text color="muted">{NAMES[d.getUTCDay()]} {d.getUTCDate()}</Text></Col>
              <Text size={small ? 32 : 44} weight={300} leading={1} color={up ? 'text' : 'muted'}>{two(d.getUTCHours())}:{two(d.getUTCMinutes())}</Text>
            </Row>
            <Draw w={W} h={H} onDrag={slide} onPress={slide} label={`Hours in ${c.name}`} cursor="ew-resize">
              <Band start={mine} w={W} h={H} />
              <Rect x={at * W - 1.5} y={0} w={3} h={H} fill="accent" /><Circle cx={at * W} cy={H / 2} r={8} fill="accent" stroke="#ffffff" strokeW={3} />
            </Draw>
          </Box>
        )
      })}
      {!list.length && <Empty icon="globe" title="No cities yet">Add home first, then wherever your people are.</Empty>}
      {draft && <Dialog title={draft.id ? draft.name || 'City' : 'Add a city'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { cities.remove(draft.id); setDraft(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Field label="Name" value={draft.name} onChange={v => setDraft({ ...draft, name: v })} focus /><Field label="Hours from Greenwich in winter" help="+5:30, -8, +12:45" value={draft.off} onChange={v => setDraft({ ...draft, off: v })} />
        <Field label="Summer time"><Select w="fill" options={RULES} value={draft.rule} onChange={v => setDraft({ ...draft, rule: v })} /></Field></Dialog>}
    </Col>
  )
}
