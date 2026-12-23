export const page = { title: 'Lights Out', icon: 'timer', about: 'How fast do you leave the line', style: {
  dark: true, colors: { bg: '#121212', surface: '#1b1b1b', raised: '#262626', line: '#343434', text: '#f4f2ee', muted: '#9a9792', accent: '#ff2f1f', onAccent: '#ffffff' },
  fonts: { body: 'condensed', title: 'display' }, radius: { control: 2, card: 2 } } }
export const samples = { './starts': [312, 287, 341, 268, 274, 259, 301, 263].map((ms, i) => ({ id: `s${i}`, ms, day: '2026-12-22' })) }

const BANDS = [[150, 'Anticipated'], [200, 'Front row'], [240, 'Sharp'], [280, 'Steady'], [340, 'A little late'], [9999, 'Asleep on the grid']]
const middle = l => { const s = [...l].sort((a, b) => a - b); return s.length ? Math.round((s[Math.floor((s.length - 1) / 2)] + s[Math.ceil((s.length - 1) / 2)]) / 2) : null }

export default function LightsOut() {
  const starts = useRecords('./starts')
  const [g, setG] = useState({ state: 'idle', lit: 0, next: 0, off: 0, ms: null })
  // Lamps come on a second apart, then all go out after a wait nobody can learn.
  useInterval(() => setG(o => {
    if (o.state !== 'arm' || now() < o.next) return o
    if (o.lit < 5) return { ...o, lit: o.lit + 1, next: now() + (o.lit === 4 ? 700 + Math.random() * 2600 : 900) }
    return { ...o, state: 'go', lit: 0, off: now() }
  }), g.state === 'arm' ? 16 : null)
  const press = () => {
    if (g.state === 'arm') return setG({ ...g, state: 'false', lit: 0 })
    if (g.state === 'go') { const ms = Math.round(now() - g.off); starts.add({ ms, day: today() }); return setG({ ...g, state: 'done', ms }) }
    setG({ state: 'arm', lit: 0, next: now() + 600, off: 0, ms: null })
  }
  useKey(['space', 'enter'], press)
  const small = screen.narrow, times = starts.map(s => s.ms), last = times.slice(-5), best = times.length ? Math.min(...times) : null
  const big = { idle: middle(last) ?? '–', arm: g.lit ? 'Hold' : 'Ready', go: 'Go', false: 'Jumped', done: g.ms }[g.state]
  const say = { idle: 'Middle of your last five, in milliseconds. Press when the lamps go out.', arm: 'Press when all five go out', go: '', false: 'You left before the lamps did', done: `${BANDS.find(b => g.ms <= b[0])[1]}. Press to line up again` }[g.state]
  const lamp = small ? (screen.width - 32) / 5 - 8 : Math.min(190, (screen.width - 112) / 5 - 14)
  return (
    <Col w="fill" minH={screen.height} justify="between" onPress={press} label={g.state === 'arm' || g.state === 'go' ? 'React' : 'Start'} pad={small ? [16, 24] : [40, 36]}>
      <Row w="fill" justify="between" align="start">{Array.from({ length: 5 }, (_, i) => (
        <Col key={i} pad={[4, small ? 6 : 14]} gap={small ? 6 : 14} align="center" bg="surface" radius={small ? 6 : 14} w="hug">
          {[0, 1].map(j => { const on = j === 1 && i < g.lit; return (
            <Draw key={j} w={lamp} h={lamp} view={[100, 100]}>
              <Circle cx={50} cy={50} r={47} fill="#0a0a0a" />
              <Circle cx={50} cy={50} r={41} fill={on ? { from: '#ff6a4d', to: '#e31708', angle: 160 } : j ? '#2a1210' : '#171717'} />
              {on ? <Circle cx={50} cy={50} r={45} stroke="#ff2f1f" strokeW={5} opacity={0.35} /> : <Path d="M24 38A30 30 0 0 1 50 21" stroke="#ffffff" strokeW={3} opacity={0.09} />}
            </Draw>) })}
        </Col>))}
      </Row>
      <Col gap={0} pad={[0, small ? 10 : 0]}>
        <Row align="end" gap={16}><Text size={small ? (typeof big === 'string' ? 88 : 150) : 220} font="display" leading={1} color={g.state === 'false' ? 'accent' : 'text'}>{big}</Text>{typeof big === 'number' && <Text size={small ? 24 : 34} color="muted" weight={500}>ms</Text>}</Row>
        <Text size={small ? 17 : 20} color="muted">{say || ' '}</Text>
      </Col>
      <Col w="fill" gap={8}>
        <Row w="fill" justify="between"><Text size={15} color="muted">{times.length ? `Best ${best} ms, ${times.length} starts` : 'No starts yet'}</Text>{times.length > 0 && <Text size={15} color="muted" onPress={() => { starts.map(s => s.id).forEach(id => starts.remove(id)); setG({ ...g, state: 'idle' }) }} label="Clear all starts">Clear</Text>}</Row>
        <Draw w="fill" h={58} label="Your starts from 150 to 500 milliseconds">
          {({ w }) => { const x = ms => 8 + Math.max(0, Math.min(1, (ms - 150) / 350)) * (w - 16); return <>
            <Line x1={8} x2={w - 8} y1={34} y2={34} stroke="line" strokeW={1} />
            {[150, 200, 250, 300, 350, 400, 450, 500].map((t, i) => (!small || i % 2 === 1) && <Fragment key={t}><Line x1={x(t)} x2={x(t)} y1={34} y2={39} stroke="muted" strokeW={1} /><Label x={x(t)} y={55} anchor={t === 500 ? 'end' : t === 150 ? 'start' : 'center'} size={13} font="condensed" color="muted">{t}</Label></Fragment>)}
            {times.slice(-60).map((t, i, l) => <Line key={i} x1={x(t)} x2={x(t)} y1={i === l.length - 1 ? 4 : 14} y2={34} stroke={i === l.length - 1 ? 'accent' : 'text'} strokeW={i === l.length - 1 ? 3 : 2} opacity={i === l.length - 1 ? 1 : 0.2 + 0.5 * i / l.length} />)}
          </> }}
        </Draw>
      </Col>
    </Col>
  )
}
