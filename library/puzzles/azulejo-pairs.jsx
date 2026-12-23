export const page = { title: 'Azulejo pairs', icon: 'grid', about: 'A wall of painted tiles to match by memory', style: {
  dark: false, colors: { bg: '#d58a63', surface: '#f7f3ea', raised: '#c27550', line: '#a85f3d', text: '#2a130a', muted: '#542a17', accent: '#17408f', onAccent: '#ffffff' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 4, card: 2 } } }
export const samples = { './walls': [{ n: 24, turns: 27, players: 1 }, { n: 24, turns: 22, players: 1 }, { n: 12, turns: 9, players: 1 }] }

const B = '#17408f', L = '#6f9bd8', O = '#e0a030', W = '#f7f3ea'
// Every motif is a quarter drawn once and turned about the middle, in units of a tile 100 wide.
const MOTIFS = [
  { q: [['M50 50C50 26 62 12 84 16C88 38 74 50 50 50Z', B]], mid: O }, { q: [['M50 50L74 26L98 50L74 74Z', B], ['M50 50L74 38L86 50L74 62Z', L]], mid: W }, { q: [['M100 0V40A40 40 0 0 1 60 0Z', B], ['M100 0V22A22 22 0 0 1 78 0Z', O]], mid: B },
  { q: [['M50 50L50 8L64 36Z', B], ['M50 50L92 8L64 36Z', L]], mid: O }, { q: [['M50 6A12 18 0 0 1 50 44A12 18 0 0 1 50 6Z', B], ['M100 0L100 20L80 0Z', L]], mid: L }, { q: [['M50 50H100V44C80 44 60 40 50 50Z', B], ['M62 18A10 10 0 1 1 82 18A10 10 0 1 1 62 18Z', O]], mid: B },
  { q: [['M50 0H100V50A50 50 0 0 0 50 0Z', L], ['M72 0H100V28A28 28 0 0 0 72 0Z', B]], mid: O }, { q: [['M50 50C70 44 78 30 70 8C90 24 92 44 50 50Z', B], ['M100 0V14H86V0Z', O]], mid: W }, { q: [['M42 4H58V32L50 44L42 32Z', B], ['M78 14L86 22L64 44L56 36Z', L]], mid: O },
  { q: [['M50 0L100 0L50 50Z', B], ['M62 6L90 6L62 34Z', W]], mid: null }, { q: [['M100 0V60C84 54 74 46 70 30C54 26 46 16 40 0Z', B], ['M100 0V30C86 28 72 14 70 0Z', L]], mid: B }, { q: [['M50 50V20H56V44H80V50Z', B], ['M66 14H86V34H66Z', L], ['M72 20H80V28H72Z', W]], mid: O },
]
const turn = (d, k) => { // turns a path by quarters about 50 50; only M L H V C Q A Z in whole coordinates
  let x = 0, y = 0
  const p = (a, b) => { for (let i = 0; i < k; i++) [a, b] = [100 - b, a]; return a + ' ' + b }
  return d.replace(/([MLHVCAZ])([^MLHVCAZ]*)/g, (_, c, s) => { const v = (s.match(/-?[\d.]+/g) ?? []).map(Number); if (c === 'Z') return 'Z'; if (c === 'A') { [x, y] = [v[5], v[6]]; return `A${k % 2 ? v[1] : v[0]} ${k % 2 ? v[0] : v[1]} 0 ${v[3]} ${v[4]} ${p(x, y)}` } if (c === 'C') { [x, y] = [v[4], v[5]]; return `C${p(v[0], v[1])} ${p(v[2], v[3])} ${p(x, y)}` } if (c === 'H') x = v[0]; else if (c === 'V') y = v[0]; else [x, y] = v; return (c === 'M' ? 'M' : 'L') + p(x, y) })
}
const PAINTED = MOTIFS.map(m => ({ mid: m.mid, parts: m.q.map(([d, fill]) => [[0, 1, 2, 3].map(k => turn(d, k)).join(''), fill]) }))
function wall(n, players, rnd = Math.random) {
  const mix = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]] } return l }
  const kinds = mix(MOTIFS.map((_, i) => i)).slice(0, n / 2)
  return { n, players, tiles: mix([...kinds, ...kinds]), off: [], up: [], turns: 0, who: 0, score: [0, 0], seen: [] }
}
let seed = 12; const FIRST = wall(24, 1, () => (seed = seed * 16807 % 2147483647) / 2147483647)

const Tile = ({ kind, size, open, taken, onPress, label }) => (
  <Draw w={size} h={size} view={[100, 100]} label={label} onPress={onPress} opacity={taken ? 0.45 : 1}>
    <Rect x={1.5} y={1.5} w={97} h={97} r={2} fill={open ? W : '#efe8da'} />
    {open ? <>{PAINTED[kind].parts.map(([d, fill], i) => <Path key={i} d={d} fill={fill} />)}{PAINTED[kind].mid && <Circle cx={50} cy={50} r={8} fill={PAINTED[kind].mid} />}<Rect x={3} y={3} w={94} h={94} stroke={B} strokeW={1.5} /></> : <><Path d="M1.5 24A22.5 22.5 0 0 0 24 1.5H1.5ZM98.5 24A22.5 22.5 0 0 1 76 1.5H98.5ZM1.5 76A22.5 22.5 0 0 1 24 98.5H1.5ZM98.5 76A22.5 22.5 0 0 0 76 98.5H98.5Z" fill="#d9cfbb" /><Path d="M50 38L62 50L50 62L38 50Z" fill="#e2d9c7" /></>}
    <Path d="M3 97V3H97" stroke="#ffffff" strokeW={1.5} opacity={0.7} />
  </Draw>
)

export default function AzulejoPairs() {
  const [g, setG] = useSaved('wall', FIRST)
  const walls = useRecords('./walls')
  const { n, players, tiles, off, up, turns, who, score } = g, done = off.length === n
  const press = i => {
    if (done || off.includes(i) || (up.length === 1 && up[0] === i)) return
    if (up.length === 2) { setG({ ...g, up: [i] }); return }
    if (!up.length) { setG({ ...g, up: [i] }); return }
    const hit = tiles[up[0]] === tiles[i], next = { ...g, turns: turns + 1, up: hit ? [] : [up[0], i], off: hit ? [...off, up[0], i] : off, who: hit || players === 1 ? who : 1 - who, score: hit ? score.with(who, score[who] + 1) : score }
    if (next.off.length === n) walls.add({ n, turns: turns + 1, players })
    setG(next)
  }
  // Two that differ turn back by themselves after a moment.
  useInterval(() => setG(v => ({ ...v, up: [] })), up.length === 2 ? 1500 : null)
  const small = screen.narrow, cols = small ? (n === 12 ? 3 : 4) : n === 12 ? 4 : 6, rows = n / cols, gap = 3, size = small ? Math.min((screen.width - 28 - gap * cols) / cols, 500 / rows) : Math.min((screen.height - 48 - gap * rows) / rows, (screen.width - 450) / cols)
  const best = walls.filter(w => w.n === n && w.players === 1).map(w => w.turns)
  const say = done ? (players === 1 ? `Whole wall in ${turns}` : score[0] === score[1] ? 'A level game' : `${score[0] > score[1] ? 'First' : 'Second'} player wins`) : players === 1 ? 'Azulejo pairs' : `${who ? 'Second' : 'First'} player`
  const words = (
    <Col w={small ? 'fill' : 290} gap={small ? 10 : 22} pad={small ? [16, 0] : 0}>
      <Text size={small ? 30 : 52} weight={600} leading={1} track={-1}>{say}</Text>
      <Text size={small ? 15 : 17} leading={1.45} color="muted">{players === 1 ? (small ? 'Turn two tiles. A pair stays up.' : 'Turn two tiles at a time. A pair stays on the wall, others turn back. Some patterns are close cousins.') : 'A pair gives one point and another turn.'}</Text>
      {players === 1 ? <Row gap={12} align="baseline"><Text size={small ? 44 : 84} leading={0.95}>{turns}</Text><Text size={16} color="muted">{best.length ? `turns, best ${Math.min(...best)}` : 'turns'}</Text></Row> : <Row gap={34}>{score.map((v, k) => <Col key={k} gap={0} opacity={k === who || done ? 1 : 0.5}><Text size={small ? 44 : 84} leading={0.95}>{v}</Text><Text size={16} color="muted">{k ? 'second' : 'first'}</Text></Col>)}</Row>}
      <Col gap={8}><Row gap={6}><Button kind="primary" size="lg" onPress={() => setG(wall(n, players))}>New wall</Button><Button size="lg" onPress={() => setG(wall(n === 12 ? 24 : 12, players))}>{n === 12 ? 'Large wall' : 'Small wall'}</Button></Row><Button size="lg" kind="outline" onPress={() => setG(wall(n, 3 - players))}>{players === 1 ? 'Play as two' : 'Play alone'}</Button></Col>
    </Col>
  )
  const field = <Col w="hug" gap={gap} pad={gap} bg="#b7744f" shadow={{ y: 6, blur: 18, color: '#5a2a1355' }}>{Array.from({ length: rows }, (_, y) => <Row key={y} gap={gap}>{Array.from({ length: cols }, (_, x) => { const i = y * cols + x, open = off.includes(i) || up.includes(i); return <Tile key={x} kind={tiles[i]} size={size} open={open} taken={!done && off.includes(i)} label={`Tile ${i + 1}`} onPress={() => press(i)} /> })}</Row>)}</Col>
  return small ? <Col w="fill" minH={screen.height} align="center" gap={14} pad={[8, 14]}>{field}{words}</Col> : <Row w="fill" minH={screen.height} justify="center" gap={60}>{words}{field}</Row>
}
