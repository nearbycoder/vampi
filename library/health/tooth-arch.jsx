export const page = { title: 'Teeth', icon: 'tooth', about: 'Every tooth, its state and the next visit', style: {
  dark: false, colors: { bg: '#eef6f1', surface: '#ffffff', raised: '#dcebe2', line: '#b4d0c1', text: '#0d4230', muted: '#4d7a68', accent: '#0d6b4b', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 22, card: 18 } } }

const STATES = { Sound: ['#ffffff', '#0d4230'], Watch: ['#f4d873', '#0d4230'], Filling: ['#8fc9b0', '#0d4230'], Crown: ['#0d6b4b', '#ffffff'], Missing: ['#eef6f1', '#4d7a68'] }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const short = d => /^\d{4}-\d\d-\d\d/.test(d) ? `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1] ?? ''} ${d.slice(0, 4)}` : d
export const samples = {
  './teeth': [{ id: '16', state: 'Filling', note: 'White filling, 2021' }, { id: '26', state: 'Crown', note: 'Ceramic' }, { id: '36', state: 'Filling', note: '' }, { id: '47', state: 'Watch', note: 'Look again at the next visit' }, { id: '18', state: 'Missing', note: 'Taken out in 2015' }, { id: '28', state: 'Missing', note: '' }],
  './visits': [{ day: today(47), what: 'Check and clean' }, { day: today(-134), what: 'Check, X-ray right side' }, { day: today(-320), what: 'Filling 36' }],
}
const NAMES = ['Front tooth', 'Side front tooth', 'Eye tooth', 'First small molar', 'Second small molar', 'First molar', 'Second molar', 'Wisdom tooth'], WIDE = [26, 21, 23, 24, 24, 34, 33, 30]

// Teeth of one jaw stand along half an ellipse. Each gets a centre, a turn and a width.
const jaw = upper => [1, -1].flatMap(side => { let s = 0; return WIDE.map((w, i) => {
  const at = (s + w / 2) / 215 * 90; s += w
  const a = (at * side) * Math.PI / 180, x = 180 + Math.sin(a) * 138, y = upper ? 196 - Math.cos(a) * 172 : 244 + Math.cos(a) * 172, q = upper ? (side > 0 ? 2 : 1) : side > 0 ? 3 : 4
  return { id: `${q}${i + 1}`, i, x, y, w: w * (i > 4 ? 0.98 : 1.04), d: i > 4 ? 34 : i > 2 ? 29 : 24, turn: Math.atan2(Math.cos(a) * 172 / 172, Math.sin(a) * 1.25) + Math.PI / 2, flip: upper ? 1 : -1 } }) })
const TEETH = [...jaw(true), ...jaw(false)]
const outline = t => { const a = -t.turn * t.flip + Math.PI, c = Math.cos(a), s = Math.sin(a), W = t.w / 2 - 1, D = t.d / 2, p = (x, y) => `${(t.x + x * c - y * s).toFixed(1)} ${(t.y + x * s + y * c).toFixed(1)}`, k = 0.55
  return `M${p(-W, 0)}C${p(-W, -D * k * 1.7)} ${p(-W * k, -D)} ${p(0, -D)}C${p(W * k, -D)} ${p(W, -D * k * 1.7)} ${p(W, 0)}C${p(W, D * k * 1.7)} ${p(W * k, D)} ${p(0, D)}C${p(-W * k, D)} ${p(-W, D * k * 1.7)} ${p(-W, 0)}Z` }

export default function Teeth() {
  const teeth = useRecords('./teeth'), visits = useRecords('./visits').by('-day')
  const [id, setId] = useState('47')
  const [what, setWhat] = useState('')
  const [when, setWhen] = useState(today(180))
  const one = teeth.get(id) ?? { state: 'Sound', note: '' }, tooth = TEETH.find(t => t.id === id), put = f => teeth.put(id, { state: one.state, note: one.note, ...f })
  const h = screen.narrow ? 430 : Math.min(720, screen.height - 60), k = h / 440, wide = !screen.narrow, Flow = wide ? Row : Col
  const press = e => { const x = e.x / e.w * 360, y = e.y / e.h * 440; setId([...TEETH].sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0].id) }
  const count = s => teeth.where({ state: s }).length, next = visits.filter(v => v.day >= today()).at(-1)
  return (
    <Flow w="fill" minH={screen.height} justify="center" gap={wide ? 80 : 20} pad={wide ? [48, 30] : [16, 16]} align="center">
      <Stack w={360 * k} h={h} align="center" justify="center">
        <Draw x={0} y={0} w={360 * k} h={h} view={[360, 440]} onPress={press} label="Chart of teeth" cursor="pointer">
          {TEETH.map(t => { const s = teeth.get(t.id)?.state ?? 'Sound', [fill, ink] = STATES[s]; return (
            <Fragment key={t.id}><Path d={outline(t)} fill={fill} stroke={t.id === id ? 'accent' : 'muted'} strokeW={t.id === id ? 3 : 1.1} dash={s === 'Missing' ? [3, 3] : undefined} />
              <Label x={t.x} y={t.y} anchor="center" base="middle" size={9.5 + 1.5 / k} weight={500} color={ink}>{t.id}</Label></Fragment>) })}
          <Label x={64} y={222} anchor="center" size={11} color="muted">Right</Label><Label x={296} y={222} anchor="center" size={11} color="muted">Left</Label>
        </Draw>
        <Col align="center" w={150 * k}>
          <Text size={wide ? 68 : 46} weight={600} leading={1}>{id}</Text><Text align="center" size={wide ? 15 : 13}>{NAMES[tooth.i]}</Text>
        </Col>
      </Stack>
      <Col w={wide ? 380 : 'fill'} gap={22}>
        <Col w="fill" gap={12}>
          <Row w="fill" gap={6} wrap>{Object.entries(STATES).map(([s, [c]]) => (
            <Row key={s} gap={8} h={40} pad={[14, 0]} radius={20} bg={one.state === s ? 'surface' : undefined} border={one.state === s ? 'accent' : 'line'} borderW={one.state === s ? 2 : 1} onPress={() => put({ state: s })} label={s}>
              <Col w={12} h={12} radius={6} bg={c} border="muted" /><Text weight={500}>{s}</Text>{count(s) > 0 && <Text color="muted" size="sm">{count(s)}</Text>}
            </Row>))}</Row>
          <Input label="Note" placeholder="Note about this tooth" value={one.note} onChange={note => put({ note })} />
        </Col>
        <Col w="fill" gap={0}>
          <Text size="sm" color="muted">{next ? 'Next visit' : 'No visit planned'}</Text>
          {next && <Text size={30} weight={600}>{short(next.day)}</Text>}
          {visits.map(v => <Row key={v.id} w="fill" minH={44} gap={10} border="line" borders="b"><Text grow lines={1}>{v.what}</Text><Text size="sm" color="muted">{short(v.day)}</Text><Button kind="quiet" size="sm" icon="close" label={`Remove ${v.what}`} onPress={() => visits.remove(v.id)} /></Row>)}
        </Col>
        <Row w="fill" gap={8}><Input grow placeholder="Visit for" value={what} onChange={setWhat} /><Input w={128} placeholder="Year-month-day" value={when} onChange={setWhen} />
          <Button kind="primary" icon="plus" label="Add visit" h={screen.narrow ? 44 : 36} onPress={() => { if (what.trim() && /^\d{4}-\d\d-\d\d$/.test(when)) { visits.add({ what: what.trim(), day: when }); setWhat('') } }} /></Row>
      </Col>
    </Flow>
  )
}
