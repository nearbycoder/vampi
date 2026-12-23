export const page = { title: 'Night porter', icon: 'building', about: 'Put out every window in the hotel', style: {
  dark: true, colors: { bg: '#0e1b2c', surface: '#16273c', raised: '#1e334d', line: '#31496a', text: '#f0ead9', muted: '#9db0c7', accent: '#ffc65c', onAccent: '#1d1505' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 4, card: 4 } } }
export const samples = { './nights': [{ night: 1, presses: 3, least: 3 }, { night: 2, presses: 6, least: 4 }] }

const N = 5, ALL = Array.from({ length: 25 }, (_, i) => i)
const FLIP = ALL.map(i => ALL.filter(j => j === i || (Math.abs(i % N - j % N) + Math.abs(Math.floor(i / N) - Math.floor(j / N)) === 1)))
const press = (on, i) => on.map((v, j) => FLIP[i].includes(j) ? !v : v)
// The fewest presses: guess the top floor, and every floor below follows from it.
function least(on) {
  let best = null
  for (let top = 0; top < 32; top++) {
    let s = [...on]; const did = []
    for (let i = 0; i < 25; i++) if (i < N ? top >> i & 1 : s[i - N]) { for (const j of FLIP[i]) s[j] = !s[j]; did.push(i) }
    if (!s.some(Boolean) && (!best || did.length < best.length)) best = did
  }
  return best
}
function night(n) {
  let s = n * 7919 + 17, on = ALL.map(() => false)
  const r = () => (s = s * 16807 % 2147483647) / 2147483647
  r()
  const want = Math.min(15, 2 + Math.ceil(n * 0.7))
  while (!on.some(Boolean)) for (let k = 0; k < want; k++) on = press(on, Math.floor(r() * 25))
  return on
}

function Hotel({ w, h, mid, on, hint, onRoom }) {
  const front = Math.min(w * 0.82, h * 0.62), left = mid - front / 2, top = h * 0.11, foot = h * 0.86
  const cw = (front - 30) / N, ch = (foot - top - h * 0.13) / N
  const spot = i => [left + 15 + (i % N) * cw, top + 14 + Math.floor(i / N) * ch]
  const room = e => { const x = Math.floor((e.x - left - 15) / cw), y = Math.floor((e.y - top - 14) / ch); if (x >= 0 && x < N && y >= 0 && y < N) onRoom(y * N + x) }
  return (
    <Draw w={w} h={h} label="Hotel" cursor="pointer" onPress={room}>
      {[[-0.02, 0.62, 0.13], [0.09, 0.5, 0.1], [0.17, 0.68, 0.16], [0.31, 0.44, 0.12], [0.41, 0.58, 0.12], [0.78, 0.4, 0.1], [0.86, 0.26, 0.16]].map(([x, y, b], i) => <Rect key={i} x={x * w} y={h * y} w={b * w} h={h} fill={i % 2 ? '#12233a' : '#15293f'} />)}
      <Rect x={left - 8} y={top - 12} w={front + 16} h={14} fill="#54424a" />
      <Poly points={[[left + front * 0.3, top - 12], [left + front * 0.5, top - h * 0.07], [left + front * 0.7, top - 12]]} closed fill="#463741" />
      <Rect x={left} y={top} w={front} h={foot - top} fill={{ from: '#6d4a4b', to: '#432f3b' }} />
      {[1, 2, 3, 4].map(k => <Rect key={k} x={left} y={top + 8 + k * ch - 2} w={front} h={3} fill="#84605b" opacity={0.6} />)}
      {ALL.map(i => {
        const [x, y] = spot(i), px = cw * 0.17, ww = cw - px * 2, wh = ch * 0.72, lit = on[i]
        return (
          <Fragment key={i}>
            {lit && <Rect x={x + px - 5} y={y + ch * 0.12 - 5} w={ww + 10} h={wh + 10} r={5} fill="#ffc65c" opacity={0.16} />}
            <Rect x={x + px} y={y + ch * 0.12} w={ww} h={wh} fill={lit ? { from: '#ffe9ac', to: '#f7ab3e' } : '#152338'} motion="smooth" />
            {lit && <Path d={`M${x + px} ${y + ch * 0.12}h${ww * 0.26}q${-ww * 0.02} ${wh * 0.6} ${-ww * 0.26} ${wh * 0.8}Z M${x + px + ww} ${y + ch * 0.12}h${-ww * 0.26}q${ww * 0.02} ${wh * 0.6} ${ww * 0.26} ${wh * 0.8}Z`} fill="#c4662d" opacity={0.75} />}
            <Path d={`M${x + cw / 2} ${y + ch * 0.12}v${wh}M${x + px} ${y + ch * 0.12 + wh * 0.42}h${ww}`} stroke={lit ? '#7b3f22' : '#31455f'} strokeW={2} />
            <Rect x={x + px - 4} y={y + ch * 0.12 + wh} w={ww + 8} h={4} fill="#a58071" />
            {hint === i && <Rect x={x + px - 6} y={y + ch * 0.12 - 6} w={ww + 12} h={wh + 14} stroke="#f0ead9" strokeW={2.5} dash={[5, 5]} />}
          </Fragment>
        )
      })}
      <Rect x={left + front / 2 - cw * 0.75} y={foot - h * 0.1} w={cw * 1.5} h={8} fill="#c94f3d" />
      <Rect x={left + front / 2 - cw * 0.4} y={foot - h * 0.1 + 8} w={cw * 0.8} h={h * 0.1 - 8} fill="#ffd98a" /><Line x1={left + front / 2} x2={left + front / 2} y1={foot - h * 0.09} y2={foot} stroke="#7b3f22" strokeW={3} />
      <Rect x={0} y={foot} w={w} h={h - foot} fill="#0a1422" /><Rect x={0} y={foot} w={w} h={4} fill="#3a4d66" />
      {(w > 700 ? [0.44, 0.94] : [0.06, 0.94]).map(x => <Fragment key={x}><Circle cx={x * w} cy={foot - h * 0.17} r={18} fill="#ffc65c" opacity={0.18} /><Circle cx={x * w} cy={foot - h * 0.17} r={7} fill="#ffe3a0" /><Rect x={x * w - 1.5} y={foot - h * 0.16} w={3} h={h * 0.16} fill="#4b607c" /></Fragment>)}
    </Draw>
  )
}

export default function NightPorter() {
  const [at, setAt] = useSaved('at', { night: 3, on: night(3), presses: 0 })
  const [hint, setHint] = useState(-1)
  const nights = useRecords('./nights')
  const dark = !at.on.some(Boolean), start = useMemo(() => least(night(at.night)).length, [at.night]), rec = nights.find(r => r.night === at.night)
  const go = n => { setAt({ night: n, on: night(n), presses: 0 }); setHint(-1) }
  const room = i => {
    if (dark) return
    const on = press(at.on, i), presses = at.presses + 1
    setAt({ ...at, on, presses }); setHint(-1)
    if (!on.some(Boolean)) { if (!rec) nights.add({ night: at.night, presses, least: start }); else if (presses < rec.presses) nights.put(rec.id, { presses }) }
  }
  const small = screen.narrow, w = screen.width, h = small ? screen.height * 0.62 : screen.height
  const words = (
    <Col w="fill" gap={small ? 10 : 22} pad={small ? [18, 22, 14, 22] : [0, 0, 0, 60]}>
      <Row w="fill" gap={16} align="end">
        <Text size={small ? 58 : 150} weight={200} leading={0.95} track={-3} color="accent">{at.night}</Text>
        <Col gap={0} grow><Text size={small ? 18 : 22} weight={500}>{dark ? 'All asleep' : `Night ${at.night}`}</Text><Text color="muted" size={15}>{dark ? `${at.presses} switches, ${start} is the fewest` : `${at.on.filter(Boolean).length} windows still lit`}</Text></Col>
      </Row>
      {!small && <Text size={18} leading={1.5} color="muted" maxW={350}>{dark ? 'Every room is dark. The next night has a few more guests awake.' : 'Each switch also works the rooms above, below and to either side. Press a window, and get the whole front dark.'}</Text>}
    </Col>
  )
  const tools = (
    <Row w="fill" gap={8} pad={small ? [22, 0] : [0, 0, 0, 60]} wrap>
      {dark ? <Button kind="primary" size="lg" iconEnd="chevron-right" onPress={() => go(at.night + 1)}>Next night</Button> : <Button size="lg" icon="lightbulb" onPress={() => setHint(least(at.on)[0])}>Show one switch</Button>}
      <Button size="lg" kind="quiet" icon="refresh" onPress={() => go(at.night)}>{small ? 'Again' : 'Start again'}</Button>
    </Row>
  )
  const log = (
    <Row w="fill" gap={6} wrap pad={small ? [14, 22, 24, 22] : [0, 0, 0, 60]}>
      {Array.from({ length: Math.max(12, Math.min(28, nights.length + 6)) }, (_, k) => k + 1).map(n => {
        const r = nights.find(x => x.night === n), open = n <= nights.length + 1 || r || n === at.night
        return <Col key={n} w={40} h={40} align="center" justify="center" bg={r ? 'raised' : undefined} border={n === at.night ? 'accent' : 'line'} opacity={open ? 1 : 0.55} onPress={open ? () => go(n) : undefined} label={`Night ${n}`}><Text size={14} color={r && r.presses <= r.least ? 'accent' : 'text'}>{n}</Text></Col>
      })}
    </Row>
  )
  return small
    ? <Col w="fill" minH={screen.height} bg={{ from: '#1a2f4c', to: '#0a1422' }}>{words}<Hotel w={w} h={h} mid={w / 2} on={at.on} hint={hint} onRoom={room} /><Space h={12} />{tools}{log}</Col>
    : <Stack w="fill" h={screen.height} bg={{ from: '#1d3454', to: '#0c1828' }}><Hotel w={w} h={h} mid={w * 0.69} on={at.on} hint={hint} onRoom={room} /><Col x={0} y={h * 0.14} w={w * 0.42} gap={26}>{words}{tools}{log}</Col></Stack>
}
