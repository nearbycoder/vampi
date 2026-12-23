export const page = { title: 'Afterimage', icon: 'eye', about: 'Remember where the squares were', style: {
  dark: false, colors: { bg: '#f3f2ef', surface: '#ffffff', raised: '#e7e5e0', line: '#d3d0c9', text: '#22211f', muted: '#74716a', accent: '#ff6a2b', onAccent: '#ffffff', ghost: '#6fb9d6', bad: '#c2182b' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 0, card: 0 } } }

// The grid grows slowly and the pattern a little faster.
const sideOf = level => Math.min(7, 3 + Math.floor((level + 1) / 3)), manyOf = level => 3 + Math.floor(level * 0.8), showFor = level => Math.max(700, 1500 - level * 40) + manyOf(level) * 60
function pattern(level) {
  const n = sideOf(level), all = Array.from({ length: n * n }, (_, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0])
  return all.slice(0, Math.min(manyOf(level), n * n - 2)).map(a => a[1])
}
const begin = (level, misses = 0) => ({ level, misses, cells: pattern(level), found: [], wrong: [], state: 'show', until: now() + showFor(level), at: 0 })

export default function Afterimage() {
  const [g, setG] = useState(() => ({ ...begin(1), state: 'ready', cells: [1, 3, 8] }))
  const [best, setBest] = useSaved('level', 0)
  const small = screen.narrow, n = sideOf(g.level), full = small ? screen.width - 32 : screen.height - 80, gap = small ? 5 : 8, c = (full - gap * (n - 1)) / n
  useInterval(() => setG(o => {
    if (now() < o.until) return o
    if (o.state === 'show') return { ...o, state: 'fade', until: now() + 650 }
    if (o.state === 'fade') return { ...o, state: 'find' }
    if (o.state === 'right') return begin(o.level + 1, o.misses)
    if (o.state === 'miss') return o.misses >= 3 ? { ...o, state: 'over' } : begin(o.level, o.misses)
    return o
  }), ['show', 'fade', 'right', 'miss'].includes(g.state) ? 33 : null)
  const pick = i => {
    if (g.state !== 'find' || g.found.includes(i) || g.wrong.includes(i)) return
    if (!g.cells.includes(i)) return setG({ ...g, wrong: [...g.wrong, i], misses: g.misses + 1, state: 'miss', until: now() + 1500 })
    const found = [...g.found, i], all = found.length === g.cells.length
    if (all && g.level > best) setBest(g.level)
    setG({ ...g, found, ...(all ? { state: 'right', until: now() + 700 } : {}) })
  }
  const start = () => setG(begin(1))
  const move = (dx, dy) => setG(o => ({ ...o, keys: true, at: (Math.floor(o.at / n) + dy + n) % n * n + (o.at % n + dx + n) % n }))
  useKey('left', () => move(-1, 0)); useKey('right', () => move(1, 0)); useKey('up', () => move(0, -1)); useKey('down', () => move(0, 1))
  useKey(['space', 'enter'], () => (g.state === 'ready' || g.state === 'over' ? start() : pick(g.at)))
  const look = i => {
    const on = g.cells.includes(i)
    if (g.wrong.includes(i)) return 'bad'
    if ((g.state === 'show' || g.state === 'ready') && on) return 'accent'
    if (g.state === 'fade' && on) return 'ghost'
    if (g.found.includes(i)) return g.state === 'right' ? 'accent' : 'text'
    if ((g.state === 'miss' || g.state === 'over') && on) return 'ghost'
    return 'raised'
  }
  const say = { ready: 'Look, wait for the afterimage to fade, then touch the same squares.', show: 'Look', fade: 'Hold it', find: `${g.cells.length - g.found.length} to find`, right: 'All of them', miss: g.misses >= 3 ? 'That was the third' : 'Not that one', over: `You held ${manyOf(Math.max(1, g.level - 1))} squares in mind.` }[g.state]
  const grid = (
    <Draw w={full} h={full} label={`Grid of ${n} by ${n}`} onPress={e => { const x = Math.floor(e.x / e.w * n), y = Math.floor(e.y / e.h * n); if (g.state === 'ready' || g.state === 'over') start(); else pick(Math.max(0, Math.min(n - 1, y)) * n + Math.max(0, Math.min(n - 1, x))) }}>
      {Array.from({ length: n * n }, (_, i) => <Rect key={i} x={(i % n) * (c + gap)} y={Math.floor(i / n) * (c + gap)} w={c} h={c} fill={look(i)} motion="smooth" />)}
      {g.keys && g.state === 'find' && <Rect x={(g.at % n) * (c + gap) + 3} y={Math.floor(g.at / n) * (c + gap) + 3} w={c - 6} h={c - 6} stroke="accent" strokeW={3} />}
    </Draw>
  )
  const number = <Text size={small ? 120 : 260} weight={200} leading={0.9} track={small ? -4 : -12}>{g.level}</Text>
  const tries = <Row gap={6} label={`${3 - g.misses} misses left`}>{[0, 1, 2].map(i => <Col key={i} w={small ? 26 : 34} h={5} bg={i < 3 - g.misses ? 'text' : 'line'} />)}</Row>
  const button = (g.state === 'ready' || g.state === 'over') && <Row w="hug" h={46} pad={[22, 0]} bg="text" onPress={start}><Text color="surface" weight={500}>{g.state === 'over' ? 'From the start' : 'Begin'}</Text></Row>
  return small ? (
    <Col w="fill" minH={screen.height} pad={[16, 24]} justify="between">
      <Row w="fill" align="end" justify="between">{number}<Col align="end" w="hug" gap={8} pad={[0, 0, 0, 12]}><Text size={13} color="muted">{best ? `Best level ${best}` : 'Level'}</Text>{tries}</Col></Row>
      {grid}
      <Row w="fill" gap={14} minH={64}><Text size={18} grow leading={1.35}>{say}</Text>{button}</Row>
    </Col>
  ) : (
    <Row w="fill" h={screen.height} gap={64} pad={[40, 40]} align="stretch" justify="between">
      <Col grow justify="between">
        <Col gap={14}>{tries}<Text color="muted">{best ? `Your best is level ${best}` : 'Three misses and it is over'}</Text></Col>
        <Col gap={16} maxW={320}><Text size={24} weight={300} leading={1.35}>{say}</Text>{button}</Col>
        <Col gap={0}>{number}</Col>
      </Col>
      {grid}
    </Row>
  )
}
