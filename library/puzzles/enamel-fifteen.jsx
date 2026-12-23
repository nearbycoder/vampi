export const page = { title: 'Enamel fifteen', icon: 'grid', about: 'Slide the number plates into order', style: {
  dark: false, colors: { bg: '#d9d4c7', surface: '#f6f3ea', raised: '#e9e4d6', line: '#b4ad9c', text: '#1b2230', muted: '#5f5f5a', accent: '#153a8a', onAccent: '#fdfcf6' },
  fonts: { body: 'condensed', title: 'condensed' }, radius: { control: 6, card: 6 } } }
export const samples = { './runs': [{ side: 4, moves: 148, secs: 201 }, { side: 3, moves: 31, secs: 38 }, { side: 4, moves: 121, secs: 164 }] }

const PLATE = { 3: ['#1f6b4a', '#0f4a31'], 4: ['#1c4aa6', '#0f2f74'], 5: ['#9c2a22', '#6f1813'] }
const NAME = { 3: 'Eight', 4: 'Fifteen', 5: 'Twenty-four' }
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const ordered = l => l.every((v, i) => v === (i + 1) % l.length)
// Mixed by sliding from the finished order, so there is always a way back.
function mixed(side, r = Math.random) {
  const l = Array.from({ length: side * side }, (_, i) => (i + 1) % (side * side))
  let gap = l.length - 1, was = -1
  for (let k = 0; k < side * side * 14 || ordered(l); k++) {
    const next = [gap - side, gap + side, gap % side ? gap - 1 : -1, gap % side < side - 1 ? gap + 1 : -1].filter(n => n >= 0 && n < l.length && n !== was)
    const to = next[Math.floor(r() * next.length)]
    l[gap] = l[to]; l[to] = 0; was = gap; gap = to
  }
  return { side, tiles: l, moves: 0, done: false }
}
let seed = 77
const FIRST = mixed(4, () => (seed = seed * 16807 % 2147483647) / 2147483647)

const Screw = props => <Draw w={9} h={9} {...props}><Circle cx={4.5} cy={4.5} r={4} fill={{ from: '#f4f1e6', to: '#8e8a7e', angle: 140 }} /><Line x1={2} y1={6} x2={7} y2={3} stroke="#55524a" strokeW={1} /></Draw>
function Plate({ n, w, x, y, side, home, onPress }) {
  const [from, to] = PLATE[side], edge = Math.max(4, w * 0.05)
  return (
    <Stack x={x} y={y} w={w} h={w} radius={w * 0.09} bg={{ from, to, angle: 155 }} shadow={{ y: 3, blur: 5, color: '#00000066' }} motion="spring" onPress={onPress} label={`Plate ${n}`}>
      <Col x={edge} y={edge} w={w - edge * 2} h={w - edge * 2} radius={w * 0.06} border="#fdfcf6" borderW={Math.max(2, w * 0.022)} align="center" justify="center">
        <Text size={w * 0.6} weight={600} color="#fdfcf6" leading={1}>{n}</Text>
      </Col>
      <Col x={w * 0.12} y={edge * 0.4} w={w * 0.76} h={edge} radius={edge} bg="#ffffff/25" />
      <Screw x={w / 2 - 4.5} y={edge * 1.9} /><Screw x={w / 2 - 4.5} y={w - edge * 1.9 - 9} />
      {home && <Col x={w - edge * 3.6} y={w - edge * 3.6} w={7} h={7} radius={4} bg="#f2c14b" />}
    </Stack>
  )
}

export default function EnamelFifteen() {
  const [game, setGame] = useSaved('plates', FIRST)
  const [secs, setSecs] = useState(0)
  const runs = useRecords('./runs')
  const { side, tiles, moves, done } = game, gap = tiles.indexOf(0)
  useInterval(() => setSecs(s => s + 1), moves && !done ? 1000 : null)
  const fresh = n => { setSecs(0); setGame(mixed(n)) }
  // A press moves everything between the plate and the gap.
  const slide = at => {
    const row = Math.floor(at / side) === Math.floor(gap / side), col = at % side === gap % side
    if (done || at === gap || (!row && !col)) return
    const step = (at > gap ? 1 : -1) * (row ? 1 : side), l = [...tiles]
    let n = 0
    for (let g = gap; g !== at; g += step) { l[g] = l[g + step]; n++ }
    l[at] = 0
    const won = ordered(l)
    if (won) runs.add({ side, moves: moves + n, secs: Math.max(1, secs) })
    setGame({ ...game, tiles: l, moves: moves + n, done: won })
  }
  const x = gap % side
  useKey('left', () => x < side - 1 && slide(gap + 1))
  useKey('right', () => x > 0 && slide(gap - 1))
  useKey('up', () => gap + side < tiles.length && slide(gap + side))
  useKey('down', () => gap >= side && slide(gap - side))
  const small = screen.narrow, Flow = small ? Col : Row, size = small ? screen.width - 32 : Math.min(screen.height - 110, screen.width - 470), frame = small ? 10 : 16
  const cell = (size - frame * 2) / side, mine = runs.filter(r => r.side === side), best = mine.length ? Math.min(...mine.map(r => r.moves)) : null
  return (
    <Flow w="fill" minH={screen.height} justify={small ? 'start' : 'center'} gap={small ? 14 : 64} pad={small ? [16, 16] : [40, 30]} align={small ? 'start' : 'center'}>
      <Col w={small ? screen.width - 32 : 300} gap={small ? 12 : 26}>
        <Stack w="fill" h={small ? 74 : 116} radius={8} bg={{ from: PLATE[side][0], to: PLATE[side][1], angle: 160 }} shadow={{ y: 3, blur: 6, color: '#00000055' }} align="center" justify="center" motion="smooth">
          <Col x={6} y={6} w={(small ? screen.width - 32 : 300) - 12} h={(small ? 74 : 116) - 12} radius={4} border="#fdfcf6" borderW={2} />
          <Text upper size={small ? 38 : side === 5 ? 40 : 50} weight={600} track={side === 5 ? 1 : 3} color="#fdfcf6" leading={1}>{NAME[side]}</Text>
        </Stack>
        <Row w="fill" gap={20} align="end">
          <Col gap={0}><Text size={small ? 44 : 84} weight={500} leading={0.95}>{moves}</Text><Text size={17} color="muted">{moves === 1 ? 'move' : 'moves'}</Text></Col>
          <Col gap={0}><Text size={small ? 44 : 84} weight={300} leading={0.95} color="muted">{clock(secs)}</Text><Text size={17} color="muted">{best ? `best ${best} moves` : 'no record yet'}</Text></Col>
        </Row>
        {!small && <Text size={19} leading={1.35}>{done ? 'All in order. Mix them again, or take a larger frame.' : 'Press a plate in line with the gap and everything between slides over. A brass dot marks a plate that is home.'}</Text>}
        {small && done && <Text size={18} weight={600}>All in order.</Text>}
        <Row w="fill" gap={8}>
          {[3, 4, 5].map(n => (
            <Col key={n} grow h={46} align="center" justify="center" radius={6} bg="surface" border={n === side ? PLATE[n][0] : 'line'} borderW={n === side ? 3 : 1} onPress={() => fresh(n)} label={`New ${NAME[n]}`}>
              <Text size={19} weight={600} color={PLATE[n][0]}>{n} × {n}</Text>
            </Col>
          ))}
        </Row>
        {(!small || done) && <Button wide kind="primary" size="lg" icon="shuffle" onPress={() => fresh(side)}>{done ? 'Mix them again' : 'New mix'}</Button>}
      </Col>
      <Stack w={size} h={size} radius={12} bg={{ from: '#494642', to: '#2b2926' }} shadow={{ y: 10, blur: 26, color: '#00000055' }}>
        <Col x={frame - 4} y={frame - 4} w={size - frame * 2 + 8} h={size - frame * 2 + 8} radius={8} bg="#1a1917" />
        {tiles.map((n, i) => n > 0 && <Plate key={n} n={n} side={side} w={cell - 4} x={frame + (i % side) * cell + 2} y={frame + Math.floor(i / side) * cell + 2} home={n === i + 1} onPress={() => slide(i)} />)}
      </Stack>
    </Flow>
  )
}
