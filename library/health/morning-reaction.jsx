export const page = { title: 'Morning reaction', icon: 'bolt', about: 'Five presses, one number for how awake you are' }

const R = [[1, 312, 6.5], [2, 288, 7.5], [3, 341, 5.5], [4, 296, 7], [5, 279, 8], [6, 305, 7], [8, 352, 5], [9, 290, 7.5], [10, 284, 8], [11, 318, 6], [13, 301, 7]]
export const samples = { './mornings': R.map(([ago, ms, slept]) => ({ id: today(-ago), ms, slept })) }
const middle = l => { const s = [...l].sort((a, b) => a - b), k = s.length >> 1; return s.length ? Math.round(s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2) : 0 }

export default function MorningReaction() {
  const mornings = useRecords('./mornings')
  const [state, setState] = useState('idle')
  const [due, setDue] = useState(0)
  const [tries, setTries] = useState([])
  const narrow = screen.narrow, list = mornings.by('id'), usual = middle(list.filter(m => m.id < today()).slice(-14).map(m => m.ms)), mine = mornings.get(today())
  const arm = () => { setDue(now() + 1400 + Math.random() * 2600); setState('wait') }
  useInterval(() => { if (now() >= due) { setDue(now()); setState('go') } }, state === 'wait' ? 16 : null)
  const press = () => {
    if (state === 'idle' || state === 'done') { setTries([]); arm() }
    else if (state === 'wait') setState('early')
    else if (state === 'early' || state === 'hit') arm()
    else {
      const all = [...tries, Math.min(2000, Math.max(1, Math.round(now() - due)))]; setTries(all)
      if (all.length < 5) setState('hit'); else { mornings.put(today(), { ms: middle(all), slept: mine?.slept ?? 7 }); setState('done') }
    }
  }
  useKey('space', press)
  const diff = mine && usual ? mine.ms - usual : 0, H = narrow ? 470 : Math.round(screen.height * 0.6), lit = state === 'go'
  const big = { idle: mine ? `${mine.ms}` : 'Press', wait: 'Wait', go: 'Now', hit: `${tries.at(-1)}`, early: 'Too soon', done: `${mine?.ms}` }[state]
  const small = { idle: mine ? 'milliseconds this morning. Press to go again' : 'to begin. Then press each time the field lights up', wait: 'for the light', go: 'press', hit: `milliseconds. ${5 - tries.length} to go, press when ready`, early: 'press to try that one again', done: diff ? `milliseconds, ${Math.abs(diff)} ${diff > 0 ? 'slower' : 'quicker'} than your usual` : 'milliseconds, just as usual' }[state]
  const days = narrow ? 14 : 28, slept = [...list].filter(m => m.slept >= 7), short = [...list].filter(m => m.slept < 7)
  return (
    <Col w="fill" minH={screen.height}>
      <Stack w="fill" h={H} bg={lit ? 'accent' : state === 'early' ? 'raised' : 'surface'} align="center" justify="center" onPress={press} label="Field">
        <Col align="center" gap={6} pad={[20, 0]}>
          <Text size={narrow ? 88 : 190} weight={600} leading={0.95} track={narrow ? -3 : -8} color={lit ? 'onAccent' : state === 'wait' ? 'muted' : 'text'}>{big}</Text>
          <Text size={narrow ? 15 : 18} align="center" color={lit ? 'onAccent' : 'muted'}>{small}</Text>
        </Col>
        <Row w="hug" x={narrow ? 16 : 56} y={H - 38} gap={8}>
          {[0, 1, 2, 3, 4].map(i => <Row key={i} gap={6} w={narrow ? 66 : 110}>
            <Col w={9} h={9} radius={5} bg={i < tries.length ? (lit ? 'onAccent' : 'accent') : 'line'} /><Text size="sm" color={lit ? 'onAccent' : 'muted'}>{tries[i] ?? ''}</Text>
          </Row>)}
        </Row>
      </Stack>
      <Col w="fill" pad={narrow ? [16, 20] : [56, 26]} gap={18}>
        <Row w="fill" gap={narrow ? 14 : 40} wrap align="end">
          <Col><Text size="sm" color="muted">Usual</Text><Text size="xl" weight={600}>{usual || '–'} ms</Text></Col>
          <Col><Text size="sm" color="muted">After 7 h or more</Text><Text size="xl" weight={600}>{middle(slept.map(m => m.ms)) || '–'} ms</Text></Col>
          <Col><Text size="sm" color="muted">After less</Text><Text size="xl" weight={600}>{middle(short.map(m => m.ms)) || '–'} ms</Text></Col>
          {mine && <><Col grow={!narrow} /><Row gap={8}><Text color="muted">Slept</Text><Stepper value={mine.slept} step={0.5} max={14} onChange={v => mornings.put(today(), { slept: v })} /><Text color="muted">h</Text><Button kind="quiet" icon="trash" label="Remove today" onPress={() => { mornings.remove(today()); setTries([]); setState('idle') }} /></Row></>}
        </Row>
        <Draw w="fill" h={narrow ? 130 : 150} label="Mornings">
          {({ w, h }) => { const x = i => (i + 0.5) * w / days, y = ms => 8 + (Math.max(220, Math.min(420, ms)) - 220) / 200 * (h - 40); return <>
            {usual > 0 && <Line x1={0} x2={w} y1={y(usual)} y2={y(usual)} stroke="line" strokeW={1.4} />}
            {Array.from({ length: days }, (_, i) => { const id = today(i - days + 1), m = mornings.get(id); return <Fragment key={id}>
              {m && <><Line x1={x(i)} x2={x(i)} y1={y(usual || m.ms)} y2={y(m.ms)} stroke={id === today() ? 'accent' : 'muted'} strokeW={2} /><Circle cx={x(i)} cy={y(m.ms)} r={3 + m.slept * 0.5} fill={id === today() ? 'accent' : 'text'} /></>}
              {i % (narrow ? 3 : 4) === (days - 1) % (narrow ? 3 : 4) && <Label x={x(i)} y={h - 4} anchor="center" size={11} color="muted">{+id.slice(8)}</Label>}</Fragment> })}
          </> }}
        </Draw>
        <Text size="sm" color="muted">Higher is quicker. Larger dots are longer nights.</Text>
      </Col>
    </Col>
  )
}
