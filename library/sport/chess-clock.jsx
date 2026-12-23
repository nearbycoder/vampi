export const page = { title: 'Chess clock', icon: 'chess', about: 'Two sides, one clock runs', style: {
  dark: false, colors: { bg: '#ddd2bd', surface: '#efe7d6', raised: '#cfc2a8', line: '#a8987a', text: '#1f1a14', muted: '#66593f', accent: '#1f1a14', onAccent: '#efe7d6' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { sm: 14, md: 16 }, radius: { control: 3, card: 3 } } }
const MODES = [['Bullet', 2, 1], ['Blitz', 5, 3], ['Rapid', 15, 10], ['Classical', 90, 30]]
const show = ms => { const s = Math.max(0, ms) / 1000; return s < 20 ? s.toFixed(1) : s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(Math.floor(s) % 60).padStart(2, '0')}` : `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}` }

function Face({ left, whole, dark, size, on }) {
  const c = size / 2, ink = dark ? '#efe7d6' : '#1f1a14', m = left / 60000, at = (m % 60) * 6 - 90, sec = (left / 1000 % 60) * 6 - 90, p = (r, a) => [c + r * Math.cos(a * Math.PI / 180), c + r * Math.sin(a * Math.PI / 180)]
  return (
    <Draw w={size} h={size}>
      <Circle cx={c} cy={c} r={c - 2} stroke={ink} strokeW={2} fill={dark ? '#2b251d' : '#f8f2e4'} />
      {Array.from({ length: 60 }, (_, i) => { const [x1, y1] = p(c - 9, i * 6), [x2, y2] = p(c - (i % 5 ? 14 : 22), i * 6); return <Line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ink} strokeW={i % 5 ? 1 : 2.5} cap="butt" /> })}
      {left > 0 && whole > 0 && <Arc cx={c} cy={c} r={c - 32} from={-90} to={-90 + Math.max(0.5, Math.min(359.9, left / whole * 360))} stroke="#c0392b" strokeW={5} cap="butt" />}
      <Line x1={c} y1={c} x2={p(c * 0.62, at)[0]} y2={p(c * 0.62, at)[1]} stroke={ink} strokeW={6} />
      <Line x1={c} y1={c} x2={p(c * 0.74, sec)[0]} y2={p(c * 0.74, sec)[1]} stroke={on ? '#c0392b' : ink} strokeW={1.5} />
      <Circle cx={c} cy={c} r={7} fill={ink} />
    </Draw>
  )
}

export default function ChessClock() {
  const [mode, setMode] = useSaved('mode', 'Rapid')
  const [, mins, inc] = MODES.find(m => m[0] === mode), full = mins * 60000
  const [game, setGame] = useSaved('clock', { left: [full, full], moves: [0, 0], turn: 0, since: null })
  const small = screen.narrow, on = game.since !== null
  useNow(on ? 100 : 60000)
  const left = i => Math.max(0, game.left[i] - (on && game.turn === i ? now() - game.since : 0)), lost = [0, 1].find(i => left(i) === 0)
  const hit = i => {
    if (lost !== undefined || (on && game.turn !== i)) return
    if (!on) return setGame({ ...game, turn: game.moves[0] + game.moves[1] ? game.turn : 1 - i, since: now() })
    setGame({ left: game.left.map((v, k) => (k === i ? left(i) + inc * 1000 : v)), moves: game.moves.map((m, k) => m + (k === i ? 1 : 0)), turn: 1 - i, since: now() })
  }
  const pause = () => setGame(on ? { ...game, left: [left(0), left(1)], since: null } : { ...game, since: lost === undefined ? now() : null })
  const reset = m => { const t = MODES.find(o => o[0] === m)[1] * 60000; setMode(m); setGame({ left: [t, t], moves: [0, 0], turn: 0, since: null }) }
  useKey('space', () => hit(game.turn)); useKey('escape', pause)
  const half = i => {
    const dark = i === 1, active = on && game.turn === i, ink = dark ? '#efe7d6' : '#1f1a14'
    return (
      <Col key={i} grow w={small ? 'fill' : undefined} h={small ? undefined : 'fill'} minH={small ? 330 : 600} align="center" justify="center" gap={small ? 10 : 26} bg={dark ? '#1f1a14' : '#efe7d6'} onPress={() => hit(i)} label={dark ? 'Black has moved' : 'White has moved'}>
        <Face left={left(i)} whole={full} dark={dark} on={active} size={small ? 176 : 320} />
        <Text font="title" size={small ? 58 : 104} weight={700} leading={1} color={left(i) < 20000 ? (dark ? '#ff8b7b' : '#c0392b') : ink}>{show(left(i))}</Text>
        <Text color={ink} italic>{lost === i ? 'Out of time' : `${dark ? 'Black' : 'White'}, ${active ? `move ${game.moves[i] + 1}` : `${game.moves[i]} made`}`}</Text>
        <Col w={active ? 90 : 20} h={4} bg={active ? '#c0392b' : ink} motion="spring" />
      </Col>
    )
  }
  const Halves = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Halves w="fill" grow gap={0} align="stretch">{half(0)}{half(1)}</Halves>
      <Row w="fill" gap={small ? 8 : 12} pad={small ? [12, 14] : [32, 18]} wrap={small}>
        <Button kind="primary" icon={on ? 'pause' : 'play'} off={lost !== undefined} onPress={pause}>{on ? 'Pause' : 'Start'}</Button>
        <Button icon="refresh" onPress={() => reset(mode)}>Set again</Button>
        {!small && <Text grow color="muted" align="center">{on ? 'Tap your own half when you have moved' : `${mins} minutes, ${inc} seconds a move`}</Text>}
        <Select value={mode} options={MODES.map(([n, m, s]) => ({ value: n, label: `${n} ${m} + ${s}` }))} onChange={reset} />
      </Row>
    </Col>
  )
}
