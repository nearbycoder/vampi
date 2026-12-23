export const page = { title: 'Cardinal', icon: 'compass', about: 'Repeat a growing route of four winds', style: {
  dark: true, colors: { bg: '#16181c', surface: '#1f2228', raised: '#2a2e36', line: '#3a3f49', text: '#f6f1e6', muted: '#b9b4a8', accent: '#f2c14e', onAccent: '#1c1605' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 4, card: 4 } } }

const WINDS = [
  { key: 'up', name: 'North', dim: '#27496d', lit: '#6fb7f2' }, { key: 'right', name: 'East', dim: '#7a5a1e', lit: '#ffd166' },
  { key: 'down', name: 'South', dim: '#7a2f2a', lit: '#ff8066' }, { key: 'left', name: 'West', dim: '#2f5d4b', lit: '#7fe0b0' } ]
const add = l => { let w = Math.floor(Math.random() * 4); if (w === l.at(-1) && w === l.at(-2)) w = (w + 1) % 4; return [...l, w] }
const pace = n => Math.max(210, 560 - n * 26)

export default function Cardinal() {
  const [g, setG] = useState({ route: [], state: 'ready', step: 0, on: null, until: 0, lost: null })
  const [best, setBest] = useSaved('best', 0)
  const W = screen.width, H = screen.height, cx = W / 2, cy = H / 2, small = screen.narrow, r = small ? 86 : 118
  // A lit wind, a short dark, the next one. After the last it is the player's turn.
  useInterval(() => setG(o => {
    if (now() < o.until) return o
    if (o.state === 'show') {
      if (o.on !== null) return { ...o, on: null, step: o.step + 1, until: now() + pace(o.route.length) * 0.35 }
      if (o.step < o.route.length) return { ...o, on: o.route[o.step], until: now() + pace(o.route.length) }
      return { ...o, state: 'walk', step: 0 }
    }
    if (o.state === 'good') return { ...o, state: 'show', route: add(o.route), step: 0, on: null, until: now() + 450 }
    return { ...o, on: null }
  }), g.state === 'show' || g.state === 'good' || g.on !== null ? 33 : null)
  const start = () => setG({ route: add([]), state: 'show', step: 0, on: null, until: now() + 500, lost: null })
  const press = i => {
    if (g.state === 'ready' || g.state === 'lost') return start()
    if (g.state !== 'walk') return
    if (g.route[g.step] !== i) return setG({ ...g, state: 'lost', on: g.route[g.step], lost: i, until: now() + 1400 })
    const step = g.step + 1, done = step === g.route.length
    if (done && step > best) setBest(step)
    setG({ ...g, step, on: i, until: now() + (done ? 420 : 200), state: done ? 'good' : 'walk' })
  }
  WINDS.forEach((w, i) => useKey(w.key, () => press(i)))
  useKey(['space', 'enter'], () => (g.state === 'ready' || g.state === 'lost') && start())
  const corner = [[0, 0], [W, 0], [W, H], [0, H]]
  const at = [[cx, (cy - r) * 0.46], [W - (W - cx - r) * (small ? 0.5 : 0.46), cy], [cx, H - (cy - r) * 0.46], [(cx - r) * (small ? 0.5 : 0.46), cy]]
  const middle = { ready: small ? 'Tap' : 'Start', show: 'Watch', walk: 'Go', good: 'Yes', lost: 'Lost' }[g.state]
  return (
    <Draw w={W} h={H} label="Compass">
      {WINDS.map((w, i) => {
        const on = g.on === i
        return <Fragment key={w.name}>
          <Poly closed points={[corner[i], corner[(i + 1) % 4], [cx, cy]]} fill={on ? w.lit : w.dim} stroke="bg" strokeW={small ? 8 : 12} onPress={() => press(i)} />
          {g.state !== 'lost' && <Path d={[0, 1, 2].map(k => { const [x, y] = at[i], d = 12 + k * 13, [ux, uy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][i], s = small ? 0.8 : 1.3; return `M${x + (ux * d - uy * 16) * s} ${y + (uy * d - ux * 16) * s}L${x + ux * (d + 14) * s} ${y + uy * (d + 14) * s}L${x + (ux * d + uy * 16) * s} ${y + (uy * d + ux * 16) * s}` }).join('')} stroke={on ? '#16181c' : '#ffffff'} strokeW={small ? 4 : 6} opacity={on ? 0.8 : 0.28} />}
          <Label x={at[i][0] - (i === 1 ? -4 : i === 3 ? 4 : 0)} y={at[i][1] + (i === 0 ? 34 : i === 2 ? -22 : 58)} anchor="center" size={small ? 14 : 20} font="slab" weight={700} color={on ? '#16181c' : '#f6f1e6'} opacity={on ? 1 : 0.8}>{w.name}</Label>
          {g.lost === i && g.state === 'lost' && <Path d={`M${at[i][0] - 18} ${at[i][1] - 18}l36 36M${at[i][0] + 18} ${at[i][1] - 18}l-36 36`} stroke="#ffffff" strokeW={7} />}
        </Fragment>
      })}
      <Circle cx={cx} cy={cy} r={r} fill="bg" onPress={() => (g.state === 'ready' || g.state === 'lost') && start()} />
      {Array.from({ length: Math.min(60, Math.max(1, g.route.length)) }, (_, i) => { const n = Math.max(1, g.route.length), a = -90 + i / n * 360, gap = n > 1 ? Math.min(6, 120 / n) : 0.2; return <Arc key={i} cx={cx} cy={cy} r={r - 14} from={a + gap / 2} to={a + 360 / n - gap / 2} stroke={g.route.length && (g.state === 'good' || (g.state === 'walk' && i < g.step)) ? 'accent' : 'line'} strokeW={6} cap="butt" /> })}
      <Label x={cx} y={cy + (small ? 12 : 16)} anchor="center" size={small ? 58 : 84} font="slab" weight={700} color="text">{g.state === 'lost' ? g.route.length - 1 : g.route.length || best || 4}</Label>
      <Label x={cx} y={cy + (small ? 36 : 48)} anchor="center" size={small ? 14 : 18} font="slab" color={g.state === 'walk' ? 'accent' : 'muted'}>{middle}</Label>
      <Label x={cx} y={cy - (small ? 42 : 58)} anchor="center" size={small ? 12 : 14} font="slab" color="muted">{g.state === 'lost' && g.route.length - 1 >= best && best ? 'Best yet' : best ? `Best ${best}` : 'Winds'}</Label>
    </Draw>
  )
}
