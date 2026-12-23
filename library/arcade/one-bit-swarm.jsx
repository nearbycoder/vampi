export const page = { title: 'Swarm', icon: 'bug', about: 'Keep locusts off the wheat, in one bit', style: {
  dark: false, colors: { bg: '#f1f0e8', surface: '#f1f0e8', raised: '#e2e1d6', line: '#141414', text: '#141414', muted: '#4c4c48', accent: '#141414', onAccent: '#f1f0e8' },
  fonts: { body: 'terminal', title: 'terminal' }, radius: { control: 0, card: 0 }, line: 2 } }

const H = 150, wide = () => Math.round(Math.max(76, Math.min(270, H * screen.width / (screen.height - 74))))
// Pictures in rows of bits, two for each insect so that the wings beat.
const BITS = [
  [['......#.', '#....##.', '##..####', '.#######', '..####..', '.#.#.#..', '#..#..#.'], ['.....#..', '.##..##.', '.#..####', '########', '..####..', '..##.#..', '.#..#.#.']],
  [['#..##..#', '##.##.##', '########', '.######.', '..####..', '..#..#..', '...##...'], ['...##...', '...##...', '..####..', '.######.', '########', '##....##', '#..##..#']],
  [['.#....#.', '..#..#..', '..####..', '#.#..#.#', '.######.', '#.#..#.#', '..####..'], ['..#..#..', '..#..#..', '#.####.#', '.##..##.', '..####..', '.##..##.', '#.####.#']],
]
const runs = BITS.map(two => two.map(rows => rows.flatMap((r, y) => [...r.matchAll(/#+/g)].map(m => [m.index, y, m[0].length]))))
const stamp = (pic, x, y) => pic.map(([a, b, w]) => `M${x + a} ${y + b}h${w}v1h${-w}z`).join('')

function wave(n, level) {
  const cols = Math.min(11, Math.floor((n.W - (screen.narrow ? 14 : 24)) / 12)), rows = Math.min(6, 4 + Math.floor(level / 2))
  n.bugs = Array.from({ length: cols * rows }, (_, i) => ({ c: i % cols, r: Math.floor(i / cols), kind: [2, 1, 1, 0, 0, 0][Math.floor(i / cols)] }))
  Object.assign(n, { level, x: 6, y: 12 + Math.min(20, level * 5), dir: 1, step: 0, t: 0, bombs: [], shot: null, puff: [] })
}
function fresh() {
  const n = { W: wide(), px: wide() / 2, to: wide() / 2, lives: 3, score: 0, state: 'ready' }
  n.wheat = Array.from({ length: Math.floor((n.W - 12) / 4) }, (_, i) => ({ x: 7 + i * 4, h: 9 + (i * 7) % 4, up: i % 9 < 6 })).filter(s => s.up)
  wave(n, 0); return n
}
function tick(n) {
  n.px += (n.to - n.px) * 0.4; n.t += 1
  n.puff = n.puff.map(p => ({ ...p, t: p.t - 1 })).filter(p => p.t > 0)
  if (n.hurt) { n.hurt -= 1; if (!n.hurt && n.lives < 1) n.state = 'over'; return }
  if (n.shot) {
    const s = { ...n.shot, y: n.shot.y - 3.4 }, k = n.bugs.findIndex(b => s.x > n.x + b.c * 12 - 1 && s.x < n.x + b.c * 12 + 9 && s.y > n.y + b.r * 10 - 1 && s.y < n.y + b.r * 10 + 8)
    if (k >= 0) { const b = n.bugs[k]; n.score += (b.kind + 1) * 10; n.puff = [...n.puff, { x: n.x + b.c * 12 + 4, y: n.y + b.r * 10 + 3, t: 9 }]; n.bugs = n.bugs.toSpliced(k, 1) }
    n.shot = k >= 0 || s.y < 0 ? null : s
  }
  const pace = Math.max(2, Math.round(n.bugs.length * 0.62 - n.level * 1.5))
  if (n.t % pace === 0 && n.bugs.length) {
    const left = n.x + Math.min(...n.bugs.map(b => b.c)) * 12, right = n.x + Math.max(...n.bugs.map(b => b.c)) * 12 + 8
    if ((n.dir > 0 && right > n.W - 5) || (n.dir < 0 && left < 5)) { n.dir = -n.dir; n.y += 5 } else n.x += n.dir * 2
    n.step += 1
  }
  if (Math.random() < 0.022 + n.level * 0.006 && n.bombs.length < 3 + n.level && n.bugs.length) { const b = n.bugs[Math.floor(Math.random() * n.bugs.length)]; n.bombs = [...n.bombs, { x: n.x + b.c * 12 + 4, y: n.y + b.r * 10 + 8 }] }
  n.bombs = n.bombs.map(b => ({ ...b, y: b.y + 1.05 })).filter(b => {
    if (b.y > 116 && b.y < 128) { const k = n.wheat.findIndex(s => Math.abs(s.x - b.x) < 2.4 && b.y > 127 - s.h); if (k >= 0) { const s = n.wheat[k]; n.wheat = s.h > 5 ? n.wheat.with(k, { ...s, h: s.h - 4 }) : n.wheat.toSpliced(k, 1); return false } }
    if (b.y > 134 && Math.abs(b.x - n.px) < 5.5) { n.lives -= 1; n.hurt = 50; n.puff = [...n.puff, { x: n.px, y: 137, t: 30 }]; return false }
    return b.y < 143
  })
  const low = n.y + Math.max(...n.bugs.map(b => b.r)) * 10 + 7
  if (n.bugs.length && low > 118) n.wheat = n.wheat.filter(s => !n.bugs.some(b => Math.abs(n.x + b.c * 12 + 4 - s.x) < 6 && n.y + b.r * 10 + 7 > 127 - s.h))
  if (low > 134) { n.lives = 0; n.hurt = 40 }
  if (!n.bugs.length) { n.score += n.wheat.length * 5; wave(n, n.level + 1) }
}

export default function Swarm() {
  const [g, setG] = useState(fresh)
  const [best, setBest] = useSaved('best', 0)
  const act = f => setG(o => { const n = { ...o }; f(n); return n })
  const fire = n => { if (!n.shot && !n.hurt) n.shot = { x: n.px, y: 132 } }
  const go = () => setG(o => (o.state === 'over' ? { ...fresh(), state: 'play' } : { ...o, state: 'play' }))
  const nudge = d => act(n => { n.to = Math.max(6, Math.min(n.W - 6, n.to + d)) })
  useInterval(() => act(tick), g.state === 'play' ? 25 : null)
  useEffect(() => { if (g.state === 'over' && g.score > best) setBest(g.score) }, [g.state])
  useKey('left', () => nudge(-7)); useKey('right', () => nudge(7)); useKey(['space', 'up'], () => (g.state === 'play' ? act(fire) : go())); useKey('enter', go)
  const small = screen.narrow, s = Math.min(screen.width / g.W, (screen.height - 74) / H)
  const bugs = useMemo(() => g.bugs.map(b => stamp(runs[b.kind][g.step % 2], g.x + b.c * 12, g.y + b.r * 10)).join(''), [g.step, g.bugs.length, g.level, g.y])
  const wheat = useMemo(() => g.wheat.map(q => `M${q.x} 127v${-q.h + 3}h1v${q.h - 3}zM${q.x - 1} ${127 - q.h}h1v3h-1zM${q.x + 1} ${127 - q.h}h1v3h-1zM${q.x} ${126 - q.h}h1v2h-1zM${q.x - 1} ${131 - q.h}h1v1h-1zM${q.x + 1} ${131 - q.h}h1v1h-1z`).join(''), [g.wheat])
  const soil = useMemo(() => Array.from({ length: 4 }, (_, y) => Array.from({ length: Math.ceil(g.W / (2 + (3 - y))) }, (_, x) => `M${x * (5 - y) + (y % 2) * 1} ${144 + y * 1.6}h1v1h-1z`).join('')).join(''), [g.W])
  const x = Math.round(g.px)
  return (
    <Col w="fill" minH={screen.height} justify="end" align="center">
      <Row w="fill" h={70} pad={[small ? 14 : 28, 0]} gap={small ? 18 : 40}>
        <Text size={small ? 34 : 46} leading={1}>{String(g.score).padStart(5, '0')}</Text>
        <Text size={20} color="muted" grow lines={1}>{small ? '' : `Best ${best}, field ${g.level + 1}, ${g.wheat.length} stalks standing`}</Text>
        <Draw w={78} h={24} view={[39, 12]} label={`${g.lives} dusters left`}>{Array.from({ length: Math.max(0, g.lives) }, (_, i) => <Path key={i} d={`M${2 + i * 13} 7h9v3h-9zM${4 + i * 13} 5h5v2h-5zM${6 + i * 13} 3h1v2h-1z`} fill="text" />)}</Draw>
      </Row>
      <Draw w={g.W * s} h={H * s} view={[g.W, H]} label="Field" onDrag={e => { act(n => { n.to = Math.max(6, Math.min(n.W - 6, e.x / e.w * n.W)); if (e.phase === 'move') fire(n) }) }} onPress={() => (g.state === 'play' ? act(fire) : go())}>
        <Rect x={0} y={0} w={g.W} h={0.6} fill="text" />
        <Path d={bugs} fill="text" />
        <Path d={wheat} fill="text" />
        <Path d={`M0 142h${g.W}v1H0z${soil}`} fill="text" />
        {!(g.hurt % 8 > 3) && g.state !== 'over' && <Path d={`M${x - 5} 138h11v4h-11zM${x - 3} 136h7v2h-7zM${x} 133h1v3h-1z`} fill="text" />}
        {g.shot && <Rect x={Math.round(g.shot.x)} y={g.shot.y} w={1} h={5} fill="text" />}
        <Path d={g.bombs.map(b => { const y = Math.round(b.y), k = y % 4 < 2 ? 1 : 0; return `M${Math.round(b.x) + k} ${y}h1v1h-1zM${Math.round(b.x) + 1 - k} ${y + 1}h1v1h-1zM${Math.round(b.x) + k} ${y + 2}h1v1h-1z` }).join('')} fill="text" />
        <Path d={g.puff.flatMap(p => Array.from({ length: 8 }, (_, i) => { const r = (p.t > 9 ? 30 - p.t : 10 - p.t) * 0.5 + 2; return `M${Math.round(p.x + Math.cos(i * 0.785) * r)} ${Math.round(p.y + Math.sin(i * 0.785) * r)}h1v1h-1z` })).join('')} fill="text" />
        {g.state !== 'play' && <><Rect x={g.W / 2 - 36} y={76} w={72} h={28} fill="bg" stroke="text" strokeW={1} /><Label x={g.W / 2} y={88} anchor="center" size={13} font="terminal" color="text">{g.state === 'over' ? (g.score > best ? 'BEST YET' : 'EATEN') : 'SWARM'}</Label><Label x={g.W / 2} y={98} anchor="center" size={7} font="terminal" color="text">{small ? 'slide, tap to start' : 'arrows move, space fires'}</Label></>}
      </Draw>
    </Col>
  )
}
