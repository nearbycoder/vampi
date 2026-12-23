export const page = { title: 'Ski days', icon: 'mountain', about: 'Every day of the winter is a peak', style: {
  dark: false, colors: { bg: '#eaf1f7', surface: '#ffffff', raised: '#d5e2ee', line: '#b3c7da', text: '#0e2238', muted: '#4d6580', accent: '#e63946', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { md: 15 }, radius: { control: 22, card: 16 } } }
export const samples = { './days': [
  ['2026-11-28', 'Hintertux', 3100, 14, 'Packed'], ['2026-11-29', 'Hintertux', 4250, 19, 'Ice'], ['2026-12-05', 'Sölden', 5200, 21, 'Packed'], ['2026-12-06', 'Sölden', 2700, 11, 'Fog'], ['2026-12-12', 'Stubai', 6100, 24, 'Powder'], ['2026-12-13', 'Stubai', 7350, 28, 'Powder'], ['2026-12-19', 'Kaunertal', 4800, 18, 'Packed'], ['2026-12-20', 'Kaunertal', 5600, 23, 'Powder'],
].map(([day, place, down, runs, snow]) => ({ day, place, down, runs, snow })) }
const SNOW = ['Powder', 'Packed', 'Slush', 'Ice', 'Fog']
const EVEREST = 8849
const nice = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })

function Range({ days, at, onAt, h }) {
  return (
    <Draw w="fill" h={h} label="Days as mountains" cursor="pointer" onPress={e => onAt(Math.max(0, Math.min(days.length - 1, Math.floor(e.x / e.w * days.length))))}>{({ w }) => {
      const each = w / days.length, top = Math.max(...days.map(d => d.down), 1), high = d => 60 + d.down / top * (h - 130), x = i => (i + 0.5) * each, half = Math.max(each * 0.82, 60)
      const order = days.map((d, i) => ({ d, i })).sort((a, b) => (a.i === at) - (b.i === at) || b.d.down - a.d.down)
      return <>{order.map(({ d, i }) => { const y = h - high(d), c = x(i), on = i === at, s = high(d) * 0.3, cut = s / high(d) * half, k = (i % 3 - 1) * 7
        return <Fragment key={d.id}>
          <Path d={`M${c - half} ${h}L${c + k} ${y}L${c + half} ${h}Z`} fill={on ? 'accent' : { from: '#5f7f9f', to: '#9db6cc' }} opacity={on ? 1 : 0.86} />
          <Path d={`M${c + k} ${y}L${c + half} ${h}H${c + half * 0.15}L${c + k + 6} ${y + high(d) * 0.55}Z`} fill="#0e2238" opacity={0.16} />
          <Path d={`M${c + k} ${y}L${c + k - cut * (1 + k / half)} ${y + s}l${cut * 0.5} ${-s * 0.18}l${cut * 0.35} ${s * 0.3}l${cut * 0.4} ${-s * 0.32}l${cut * 0.36} ${s * 0.22}L${c + k + cut * (1 - k / half)} ${y + s}Z`} fill="#ffffff" />
        </Fragment> })}
        {days[at] && <Label x={Math.max(40, Math.min(w - 40, x(at)))} y={h - high(days[at]) - 14} anchor="center" size={16} weight={700} color="text">{`${days[at].down} m`}</Label>}</>
    }}</Draw>
  )
}

export default function SkiDays() {
  const days = useRecords('./days', { sort: 'day' })
  const [at, setAt] = useState(5)
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState({ day: today(), place: 'Kaunertal', down: 4000, runs: 16, snow: 'Packed' })
  const small = screen.narrow, i = Math.min(at, days.length - 1), d = days[i], total = days.reduce((a, x) => a + x.down, 0), shown = small ? days.slice(-8) : days.slice(-24), off = days.length - shown.length
  useKey('left', () => setAt(Math.max(0, i - 1))); useKey('right', () => setAt(Math.min(days.length - 1, i + 1)))
  const save = () => { if (!draft.place.trim()) return; days.add({ ...draft, place: draft.place.trim() }); setAdding(false); setAt(days.length) }
  const fact = (a, b) => <Col gap={0}><Text size={small ? 22 : 28} weight={600}>{a}</Text><Text size="sm" color="muted">{b}</Text></Col>
  const Two = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} justify="between" gap={small ? 20 : 0}>
      <Two w="fill" align="start" gap={small ? 18 : 40} pad={small ? [18, 22, 18, 18] : [44, 56, 0, 56]}>
        <Col grow={!small} gap={0}>
          <Text size={small ? 74 : 128} weight={600} leading={0.95} track={-4}>{total.toLocaleString('en-US').replaceAll(',', ' ')}</Text>
          <Text size="lg" color="muted">{`metres down in ${days.length} ${days.length === 1 ? 'day' : 'days'}, ${(total / EVEREST).toFixed(1)} times Everest`}</Text>
        </Col>
        <Button kind="primary" size="lg" icon="plus" onPress={() => setAdding(true)}>Add a day</Button>
      </Two>
      <Col gap={0}>
      {days.length ? <Range days={shown} at={i - off} onAt={k => setAt(k + off)} h={small ? 330 : 390} /> : <Empty icon="mountain" title="No snow yet">Add your first day on the hill.</Empty>}
      <Two w="fill" gap={small ? 16 : 48} pad={small ? [18, 22] : [56, 26]} bg="surface">
        {d ? <>
          <Col grow={!small} gap={0}><Text size={small ? 28 : 34} weight={700}>{d.place}</Text><Text color="muted">{nice(d.day)}</Text></Col>
          <Row gap={small ? 26 : 48} w={small ? 'fill' : 'hug'}>{fact(d.snow, 'snow')}{fact(d.runs, 'runs')}{fact(`${Math.round(d.down / d.runs)} m`, 'a run')}</Row>
          <Button kind="quiet" icon="trash" onPress={() => days.remove(d.id)}>Remove</Button>
        </> : <Text color="muted">Nothing to show.</Text>}
      </Two>
      </Col>
      {adding && (
        <Dialog title="A day on the hill" onClose={() => setAdding(false)} actions={<Button kind="primary" onPress={save}>Add it</Button>}>
          <Input placeholder="Where" value={draft.place} onChange={place => setDraft({ ...draft, place })} />
          <Row w="fill" gap={8}><Input type="date" label="Day" value={draft.day} onChange={day => day && setDraft({ ...draft, day })} /></Row>
          <Row w="fill"><Text grow>{`${draft.down} m down`}</Text><Text>{`${draft.runs} runs`}</Text></Row>
          <Slider value={draft.down} min={500} max={12000} step={50} label="Metres down" onChange={down => setDraft({ ...draft, down, runs: Math.max(1, Math.round(down / 260)) })} />
          <Row w="fill" wrap gap={6}>{SNOW.map(s => <Button key={s} size="sm" kind={s === draft.snow ? 'primary' : 'outline'} onPress={() => setDraft({ ...draft, snow: s })}>{s}</Button>)}</Row>
        </Dialog>
      )}
    </Col>
  )
}
