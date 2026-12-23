export const page = { title: 'Escapement', icon: 'watch', about: 'A movement that counts more time than there is', style: {
  dark: false, colors: { bg: '#f4f1e8', surface: '#fcfaf4', raised: '#e8e2d2', line: '#cfc6b0', text: '#1d2b45', muted: '#6d6a5e', accent: '#1f3f7a', onAccent: '#ffffff', brass: '#b8903f' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 24, card: 8 } } }

// Wheel 1 counts time. Every wheel above it slowly makes more of the wheel below.
const NAMES = ['Escape wheel', 'Fourth wheel', 'Third wheel', 'Centre wheel', 'Barrel', 'Great wheel'], BASE = [10, 200, 6e3, 3e5, 3e7, 5e9], GROW = [1.4, 1.6, 1.9, 2.2, 2.6, 3]
// x, y, radius, teeth and direction of each wheel in the drawing, wide and then tall.
const TRAIN = [[[118, 346, 58, 15, 1], [236, 272, 80, 30, -1], [372, 378, 92, 36, 1], [512, 250, 98, 40, -1], [688, 352, 105, 44, 1], [850, 200, 116, 50, -1]], [[74, 420, 42, 15, 1], [163, 368, 60, 28, -1], [283, 414, 68, 32, 1], [266, 270, 77, 36, -1], [114, 205, 82, 38, 1], [250, 92, 92, 44, -1]]]
const YEAR = 31557600, GOAL = 1000 * YEAR
const start = (jewels = 0) => ({ at: now(), time: 10, spring: 1, own: [0, 0, 0, 0, 0, 0], made: [0, 0, 0, 0, 0, 0], jewels, turn: 0 })
const cost = (g, i) => BASE[i] * GROW[i] ** g.made[i], power = (g, i) => 1.08 ** g.made[i] * (1 + g.jewels * 0.5)
const pull = g => 0.2 + g.spring * 1.8, perSecond = g => 1 + g.own[0] * power(g, 0) * pull(g)

function wake(o) {
  const g = { ...o, own: [...o.own] }, gone = Math.max(0, Math.min(12 * 3600, (now() - o.at) / 1000)), n = Math.min(200, Math.ceil(gone / 0.1)), s = gone / n
  for (let k = 0; k < n; k++) {
    g.time += perSecond(g) * s
    for (let i = 1; i < 6; i++) g.own[i - 1] += g.own[i] * power(g, i) * 0.015 * pull(g) * s
    g.spring = Math.max(0, g.spring - s / 150)
  }
  g.turn = (g.turn + pull(g) * Math.min(gone, 1) * 7) % 7200; g.at = now(); return g
}
const PARTS = [['year', YEAR], ['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1]]
function span(s) { const l = []; for (const [n, v] of PARTS) { const k = Math.floor(s / v); if (k && l.length < 2) { l.push(`${k > 999999 ? short(k) : k.toLocaleString('en')} ${n}${k === 1 ? '' : 's'}`); s -= k * v } else if (l.length) break } return l.join(', ') || '0 seconds' }
const short = k => { const i = [1e15, 1e12, 1e9, 1e6, 1e3].findIndex(v => k >= v); return i < 0 ? String(Math.floor(k)) : (k / [1e15, 1e12, 1e9, 1e6, 1e3][i]).toFixed(1) + 'QTBMk'[i] }
const brief = s => { const [n, v] = PARTS.find(p => s >= p[1]) ?? PARTS[4]; const k = s / v; return `${k < 10 && n !== 'second' ? k.toFixed(1) : k < 1e5 ? Math.round(k).toLocaleString('en') : short(k)} ${{ year: 'y', day: 'd', hour: 'h', minute: 'min', second: 's' }[n]}` }

function wheel([x, y, r, n], a, saw) {
  let d = ''; const p = (q, t) => `${(x + Math.cos(t) * q).toFixed(1)} ${(y + Math.sin(t) * q).toFixed(1)}`, u = Math.PI * 2 / n
  for (let i = 0; i < n; i++) { const t = a + i * u; d += (i ? 'L' : 'M') + (saw ? `${p(r - 11, t)}L${p(r + 5, t + u * 0.62)}L${p(r - 9, t + u * 0.8)}` : `${p(r - 5, t)}L${p(r + 4, t + u * 0.18)}L${p(r + 4, t + u * 0.42)}L${p(r - 5, t + u * 0.6)}`) }
  return d + 'Z'
}
function hollow([x, y, r], a) { let d = ''; for (let i = 0; i < 5; i++) { const t = a + i * Math.PI * 0.4, q = r - 17, w = 0.42, m = r * 0.27; d += `M${x + Math.cos(t - w) * q} ${y + Math.sin(t - w) * q}A${q} ${q} 0 0 1 ${x + Math.cos(t + w) * q} ${y + Math.sin(t + w) * q}L${x + Math.cos(t + 0.24) * m} ${y + Math.sin(t + 0.24) * m}A${m} ${m} 0 0 0 ${x + Math.cos(t - 0.24) * m} ${y + Math.sin(t - 0.24) * m}Z` } return d }

export default function Escapement() {
  const [saved, setSaved] = useSaved('movement', null)
  const [g, setG] = useState(() => wake(saved ?? start()))
  const [sure, setSure] = useState(false), small = screen.narrow, from = useRef(null)
  useInterval(() => setG(wake), 50)
  useInterval(() => setSaved(g), 4000)
  const buy = i => setG(o => { const n = wake(o), c = cost(n, i); if (n.time < c) return n; n.time -= c; n.own[i] += 1; n.made = n.made.with(i, n.made[i] + 1); return n })
  const wind = v => setG(o => ({ ...o, spring: Math.min(1, o.spring + v) }))
  ;[0, 1, 2, 3, 4, 5].forEach(i => useKey(String(i + 1), () => buy(i))); useKey('space', () => wind(0.12))
  const open = i => i === 0 || g.made[i - 1] > 0 || g.made[i] > 0, T = TRAIN[small ? 1 : 0], [W, H] = small ? [370, 480] : [990, 480]
  const crown = Math.floor(Math.log10(Math.max(1, g.time / YEAR))) + 1, ready = g.time >= YEAR
  // Every wheel turns against its neighbour at the speed its teeth give it; the escape wheel goes in steps.
  const beat = g.turn * 1.2, step = (Math.floor(beat) + Math.min(1, (beat % 1) * 5)) * (Math.PI * 2 / 15 / 2), angle = i => T[i][4] * (i ? g.turn * 0.13 * T[1][3] / T[i][3] + i * 0.07 : step), swing = Math.sin(beat * Math.PI) * 9
  const s = Math.min((screen.width - (small ? 20 : 80)) / W, (screen.height - (small ? 420 : 330)) / H), [ex, ey, er] = T[0]
  const train = (
    <Draw w={W * s} h={H * s} view={[W, H]} onPress={() => wind(0.12)} label="Wind the spring" cursor="pointer">
      {T.map((w, i) => !open(i) && <Circle key={'o' + i} cx={w[0]} cy={w[1]} r={w[2]} stroke="line" strokeW={1.2} dash={[3, 5]} />)}
      {T.map((w, i) => open(i) && g.made[i] > 0 && <Fragment key={i}><Path d={wheel(w, angle(i), i === 0)} fill={{ from: i % 2 ? '#d9b364' : '#c99f4c', to: i % 2 ? '#9d762c' : '#8d6824', angle: 145 }} /><Path d={hollow(w, angle(i))} fill="bg" /><Circle cx={w[0]} cy={w[1]} r={8} fill="text" /><Circle cx={w[0]} cy={w[1]} r={3.6} fill="#b3263f" /></Fragment>)}
      {T.map((w, i) => open(i) && !g.made[i] && <Circle key={'n' + i} cx={w[0]} cy={w[1]} r={w[2]} stroke="accent" strokeW={1.6} dash={[6, 5]} />)}
      {(() => { const a = swing * Math.PI / 180, px = ex, py = ey - er - 26, q = (dx, dy) => `${px + dx * Math.cos(a) - dy * Math.sin(a)} ${py + dx * Math.sin(a) + dy * Math.cos(a)}`; return <><Path d={`M${q(-34, 34)}L${q(-28, 10)}L${q(0, -4)}L${q(28, 10)}L${q(34, 34)}`} stroke="text" strokeW={6} /><Circle cx={px} cy={py} r={5} fill="#b3263f" /></> })()}
    </Draw>
  )
  const spring = <Col gap={8} w={small ? 'fill' : 260}><Row w="fill" justify="between"><Text size={14} color="muted">Mainspring</Text><Text size={14}>{g.spring < 0.02 ? 'Run down' : `${Math.round(g.spring * 100)}%`}</Text></Row><Row w="fill" h={8} radius={4} bg="raised"><Col w={`${g.spring * 100}%`} h={8} radius={4} bg={g.spring < 0.25 ? '#b3263f' : 'accent'} /></Row></Col>
  const Wheel = ({ i }) => { const on = open(i), c = cost(g, i), can = g.time >= c; return <Col gap={small ? 2 : 6} pad={small ? [11, 9] : [14, 12]} radius={8} bg={on && can ? 'surface' : undefined} border={on && can ? 'accent' : 'line'} opacity={on ? 1 : 0.55} onPress={() => on && buy(i)} label={`Buy ${NAMES[i]}`}><Text size={small ? 13 : 14} weight={500} lines={1}>{NAMES[i]}</Text><Text size={small ? 18 : 24} weight={300}>{short(g.own[i])}</Text><Text size={13} color={can && on ? 'accent' : 'muted'}>{on ? brief(c) : 'Later'}</Text></Col> }
  const recast = ready && <Button kind={sure ? 'primary' : 'plain'} icon="sparkles" onPress={() => { if (sure) setG(start(g.jewels + crown)); setSure(!sure) }}>{sure ? `Begin again with ${g.jewels + crown} jewels` : `Set ${crown} ${crown === 1 ? 'jewel' : 'jewels'}`}</Button>
  const about = g.time >= GOAL ? 'More than a thousand years on the dial' : sure ? 'The wheels go back to the bench. Each jewel makes every wheel half as fast again.' : g.made[0] ? `${brief(perSecond(g))} counted every second${g.jewels ? `, ${g.jewels} jewels` : ''}` : 'Spend counted time on a first wheel'
  const head = <Col gap={small ? 2 : 6}><Text size={small ? 31 : 64} weight={300} leading={1.1} lines={small ? 2 : 1}>{span(g.time)}</Text><Text size={small ? 14 : 16} color="muted">{about}</Text></Col>
  return small ? (
    <Col w="fill" minH={screen.height} pad={[14, 16]} gap={10} justify="between" align="center">{head}{train}<Row w="fill" gap={14} align="center"><Col grow>{spring}</Col><Button kind="primary" onPress={() => wind(0.12)}>Wind</Button></Row><Grid w="fill" cols={3} gap={8}>{NAMES.map((_, i) => <Wheel key={i} i={i} />)}</Grid>{recast}</Col>
  ) : (
    <Col w="fill" minH={screen.height} pad={[40, 34]} justify="between" align="center"><Row w="fill" justify="between" align="start">{head}<Col gap={14} align="end" w="hug">{spring}<Row gap={8}>{recast}<Button kind="primary" onPress={() => wind(0.12)}>Wind</Button></Row></Col></Row>{train}<Grid w="fill" cols={6} gap={10}>{NAMES.map((_, i) => <Wheel key={i} i={i} />)}</Grid></Col>
  )
}
