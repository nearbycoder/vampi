export const page = { title: 'False start', icon: 'bolt', about: 'Five lights, then go', style: {
  colors: { bg: '#050505', surface: '#111111', raised: '#1c1c1c', line: '#333333', text: '#ffffff', muted: '#9a9a9a', accent: '#ff1e1e', onAccent: '#ffffff', good: '#27e36b' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 15, md: 18, lg: 24 }, radius: { control: 4, card: 4 } } }
const TIMES = [241, 228, 262, 219, 233, 224, 251, 212, 238, 226]

export default function FalseStart() {
  const [go, setGo] = useState({ at: null, wait: 0 })
  const [last, setLast] = useState(null)
  const [log, setLog] = useSaved('log', TIMES)
  const [falses, setFalses] = useSaved('false', 1)
  const on = go.at !== null, small = screen.narrow
  useNow(on ? 16 : 60000)
  // One light a second, then a wait nobody can guess, then all of them go out.
  const gone = on ? now() - go.at : 0, lit = !on ? 0 : gone < 5000 + go.wait ? Math.min(5, Math.floor(gone / 1000) + 1) : 0, out = on && gone >= 5000 + go.wait
  const press = () => {
    if (!on) { setGo({ at: now(), wait: 300 + Math.round(Math.random() * 2600) }); setLast(null); return }
    const ms = Math.round(gone - 5000 - go.wait); setGo({ at: null, wait: 0 })
    if (ms < 100) { setLast({ false: true, ms }); setFalses(falses + 1) } else { setLast({ ms }); setLog([...log, ms].slice(-60)) }
  }
  useKey('space', press)
  const best = log.length ? Math.min(...log) : null, five = log.slice(-5), mean = five.length ? Math.round(five.reduce((a, b) => a + b, 0) / five.length) : null, D = small ? 58 : 128
  const word = last ? (last.false ? (last.ms < 0 ? 'Jumped it' : 'Too quick to be true') : last.ms <= best ? 'Your fastest' : last.ms < 200 ? 'Like a grid full of champions' : last.ms < 250 ? 'Quick' : last.ms < 320 ? 'Awake' : 'Half asleep') : on ? (out ? 'Go' : 'Wait for it') : log.length ? 'Your last one. Tap anywhere to light them' : 'Tap anywhere to light them'
  const fact = (a, b) => <Col gap={0} grow><Text size={small ? 32 : 44} weight={700} leading={1.1}>{a}</Text><Text color="muted" size="sm">{b}</Text></Col>
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Col w="fill" grow minH={small ? 560 : 560} align="center" justify="center" gap={small ? 34 : 54} onPress={press} label={on ? 'React' : 'Start the lights'} bg={last?.false ? '#3a0606' : 'bg'} motion="smooth">
        <Row w="hug" gap={small ? 8 : 22} pad={small ? 10 : 24} bg="raised" radius={small ? 10 : 18}>
          {[1, 2, 3, 4, 5].map(i => <Col key={i} w="hug" gap={small ? 8 : 16} pad={small ? 4 : 10} bg="#000000" radius={small ? 34 : 72}>{[0, 1].map(k => <Draw key={k} w={D} h={small ? D : D * 0.94}><Circle cx={D / 2} cy={D * 0.48} r={D * 0.43} fill={k && i <= lit ? 'accent' : k ? '#3a0c0c' : '#1a1a1a'} />{k === 1 && i <= lit && <Circle cx={D / 2} cy={D * 0.48} r={D * 0.3} fill="#ff6a5a" opacity={0.55} />}</Draw>)}</Col>)}
        </Row>
        <Col w="hug" align="center" gap={4}>
          <Text size={small ? 120 : 190} weight={700} leading={0.9} color={last?.false ? 'accent' : last ? 'text' : 'muted'}>{last ? (last.false && last.ms < 0 ? 'FALSE' : `${last.ms}`) : log.at(-1) ?? '0'}</Text>
          <Text size="lg" color={last?.false ? 'accent' : 'muted'}>{last && !last.false ? `milliseconds. ${word}.` : `${word}.`}</Text>
        </Col>
      </Col>
      <Row w="fill" pad={small ? [16, 18] : [48, 22]} gap={small ? 14 : 40} bg="surface" align="center" wrap={small}>
        <Row grow={!small} w={small ? '100%' : undefined} gap={16}>{fact(best ?? '–', 'fastest')}{fact(mean ?? '–', 'last five')}{fact(falses, falses === 1 ? 'false start' : 'false starts')}</Row>
        <Draw w={small ? screen.width - 32 : 420} h={64} label="Your times">{log.slice(-30).map((v, i, l) => { const w = (small ? screen.width - 32 : 420) / 30, h = Math.max(6, Math.min(60, (v - 140) / 200 * 60)); return <Rect key={i} x={(30 - l.length + i) * w} y={64 - h} w={w - 3} h={h} fill={v === best ? 'good' : i === l.length - 1 ? 'text' : 'line'} motion="smooth" /> })}</Draw>
        <Button kind="outline" icon="refresh" label="Clear times" onPress={() => { setLog([]); setFalses(0); setLast(null) }} />
      </Row>
    </Col>
  )
}
