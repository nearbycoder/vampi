export const page = { title: 'Hail Watch', icon: 'umbrella', about: 'Melt hail before it breaks the glass', style: {
  dark: true, colors: { bg: '#0c1f24', surface: '#122b31', raised: '#193a41', line: '#2b535b', text: '#eaf3ee', muted: '#8fb0b0', accent: '#ffc861', onAccent: '#221602', bad: '#ff8a70' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 22, card: 12 } } }

const H = 100, GROUND = 90, HOUSES = 6
const wide = () => 100 * screen.width / screen.height
const slot = (i, W) => W * (i + 0.5) / (HOUSES + 3), order = [1, 2, 3, 5, 6, 7], stoves = [0, 4, 8]
const night = k => ({ night: k, due: 9 + k * 3, wait: 40, hail: [], warm: [], shots: [], heat: [10, 10, 10].map(v => v + Math.min(4, k)), rest: 0 })
const fresh = () => ({ W: wide(), houses: Array(HOUSES).fill(true), score: 0, t: 0, x: wide() / 2, y: 44, state: 'ready', aim: false, ...night(0) })

function tick(n) {
  const { W } = n; n.t += 1
  if (n.state !== 'play') return
  if (n.rest) { n.rest -= 1; if (!n.rest) Object.assign(n, night(n.night + 1)); return }
  n.wait -= 1
  if (n.wait <= 0 && n.due > 0) {
    const goals = [...order.filter((_, i) => n.houses[i]), ...stoves], many = Math.min(n.due, Math.random() < 0.3 ? 2 : 1)
    n.hail = [...n.hail, ...Array.from({ length: many }, () => { const x = Math.random() * W, to = slot(goals[Math.floor(Math.random() * goals.length)], W), v = 0.17 + n.night * 0.022 + Math.random() * 0.08, d = Math.hypot(to - x, GROUND); return { x, y: 0, x0: x, vx: (to - x) / d * v, vy: GROUND / d * v, split: n.night > 1 && Math.random() < 0.22 ? 26 + Math.random() * 22 : 0 } })]
    n.due -= many; n.wait = Math.max(16, 58 - n.night * 4) * (0.5 + Math.random())
  }
  n.shots = n.shots.map(s => ({ ...s, f: s.f + 2.6 / Math.max(8, Math.hypot(s.x - s.x0, s.y - GROUND)) })).filter(s => { if (s.f < 1) return true; n.warm = [...n.warm, { x: s.x, y: s.y, t: 0 }]; return false })
  n.warm = n.warm.map(w => ({ ...w, t: w.t + 1 })).filter(w => w.t < 62)
  const size = w => 7.6 * Math.sin(w.t / 62 * Math.PI)
  const more = []
  n.hail = n.hail.map(h => ({ ...h, x: h.x + h.vx, y: h.y + h.vy })).filter(h => {
    if (n.warm.some(w => Math.hypot(w.x - h.x, w.y - h.y) < size(w))) { n.score += 25; n.warm = [...n.warm, { x: h.x, y: h.y, t: 26 }]; return false }
    if (h.split && h.y > h.split) { more.push({ ...h, split: 0, x0: h.x, y0: h.y, vx: h.vx - 0.09 }, { ...h, split: 0, x0: h.x, y0: h.y, vx: h.vx + 0.09 }); return false }
    if (h.y < GROUND - 3) return true
    const i = order.findIndex(o => Math.abs(slot(o, W) - h.x) < W / 20)
    if (i >= 0 && n.houses[i]) { n.houses = n.houses.with(i, false); n.broke = 14 }
    const s = stoves.findIndex(o => Math.abs(slot(o, W) - h.x) < W / 20)
    if (s >= 0) n.heat = n.heat.with(s, Math.max(0, n.heat[s] - 4))
    return false
  }).concat(more)
  n.broke = Math.max(0, (n.broke ?? 0) - 1)
  if (!n.houses.some(Boolean)) n.state = 'over'
  else if (!n.due && !n.hail.length && !n.shots.length) { n.score += n.houses.filter(Boolean).length * 100 + n.heat.reduce((a, b) => a + b) * 5; n.rest = 90; if (n.night % 3 === 2 && n.houses.includes(false)) n.houses = n.houses.with(n.houses.indexOf(false), true) }
}
function send(n, x, y) {
  if (n.rest || y > GROUND - 6) return
  const k = [0, 1, 2].filter(i => n.heat[i] > 0).sort((a, b) => Math.abs(slot(stoves[a], n.W) - x) - Math.abs(slot(stoves[b], n.W) - x))[0]
  if (k === undefined) return
  n.heat = n.heat.with(k, n.heat[k] - 1); n.shots = [...n.shots, { x, y, x0: slot(stoves[k], n.W), f: 0 }]
}

export default function HailWatch() {
  const [g, setG] = useState(fresh)
  const [best, setBest] = useSaved('best', 0)
  const { W } = g, small = screen.narrow, s = screen.width / W
  const act = f => setG(o => { const n = { ...o }; f(n); return n })
  const go = () => setG(o => ({ ...(o.state === 'over' ? fresh() : o), state: 'play' }))
  useInterval(() => act(tick), g.state === 'play' ? 20 : null)
  useEffect(() => { if (g.state === 'over' && g.score > best) setBest(g.score) }, [g.state])
  const shift = (dx, dy) => act(n => { n.aim = true; n.x = Math.max(2, Math.min(W - 2, n.x + dx)); n.y = Math.max(4, Math.min(GROUND - 8, n.y + dy)) })
  useKey('left', () => shift(-5, 0)); useKey('right', () => shift(5, 0)); useKey('up', () => shift(0, -5)); useKey('down', () => shift(0, 5))
  useKey('space', () => (g.state === 'play' ? act(n => send(n, n.x, n.y)) : go())); useKey('enter', go)
  const u = W / 26, size = w => 7.6 * Math.sin(w.t / 62 * Math.PI)
  const falling = g.state === 'over' ? [] : g.hail
  const field = (
    <Draw w={W * s} h={H * s} view={[W, H]} label="Sky" onPress={e => (g.state === 'play' ? act(n => { n.aim = false; send(n, e.x / e.w * W, e.y / e.h * H) }) : go())}>
      <Rect x={0} y={0} w={W} h={H} fill={{ from: '#0a171c', via: '#12333a', to: '#2a5a5c', angle: 180 }} />
      <Path d={[0, 1, 2].map(i => `M${-5} ${7 + i * 5}Q${W * 0.25} ${2 + i * 6} ${W * 0.5} ${8 + i * 4}T${W + 5} ${6 + i * 5}`).join('')} stroke="#5d8588" strokeW={2.6} opacity={0.16} />
      {g.warm.map((w, i) => <Fragment key={i}><Circle cx={w.x} cy={w.y} r={Math.max(0, size(w))} fill="accent" opacity={0.2} /><Circle cx={w.x} cy={w.y} r={Math.max(0, size(w) * 0.6)} fill="accent" opacity={0.5} /></Fragment>)}
      <Path d={falling.map(h => `M${h.x - h.vx * 34} ${h.y - h.vy * 34}L${h.x} ${h.y}`).join('')} stroke="#cfe6ea" strokeW={0.35} opacity={0.55} />
      <Path d={falling.map(h => { const r = h.split ? 1.25 : 0.85; return `M${h.x - r} ${h.y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0` }).join('')} fill="#f3fbff" />
      {g.shots.map((q, i) => { const x = q.x0 + (q.x - q.x0) * q.f, y = GROUND - 7 + (q.y - GROUND + 7) * q.f; return <Fragment key={'s' + i}><Line x1={q.x0} y1={GROUND - 7} x2={x} y2={y} stroke="accent" strokeW={0.3} opacity={0.6} /><Circle cx={x} cy={y} r={0.7} fill="accent" /></Fragment> })}
      <Path d={`M0 ${GROUND}H${W}V${H}H0Z`} fill="#0d1a17" />
      {order.map((o, i) => { const x = slot(o, W), on = g.houses[i]; return <Fragment key={o}>
        <Path d={`M${x - u} ${GROUND}V${GROUND - 3.6}L${x} ${GROUND - 7}L${x + u} ${GROUND - 3.6}V${GROUND}Z`} fill={on ? '#ffd98a' : '#1a2f30'} opacity={on ? 0.92 : 1} />
        {on ? <><Path d={`M${x - u} ${GROUND}V${GROUND - 3.6}L${x} ${GROUND - 7}L${x + u} ${GROUND - 3.6}V${GROUND}M${x} ${GROUND - 7}V${GROUND}M${x - u} ${GROUND - 3.6}H${x + u}M${x - u / 2} ${GROUND - 5.3}V${GROUND}M${x + u / 2} ${GROUND - 5.3}V${GROUND}`} stroke="#2b535b" strokeW={0.35} /><Path d={(small ? [-0.5, 0.5] : [-0.7, -0.25, 0.25, 0.7]).map(d => `M${x + d * u} ${GROUND}v-1.7q${-0.15 * u} -0.4 ${-0.18 * u} -1.3M${x + d * u} ${GROUND - 1.4}q${0.15 * u} -0.3 ${0.18 * u} -1.2`).join('')} stroke="#3f7d4a" strokeW={small ? 0.28 : 0.45} /></> : <Path d={`M${x - u} ${GROUND}v-2.6l1 0.8M${x + u} ${GROUND}v-3l-1.2 1M${x - u * 0.3} ${GROUND}l0.6-1.6`} stroke="#6f9293" strokeW={0.35} />}
      </Fragment> })}
      {stoves.map((o, k) => { const x = slot(o, W); return <Fragment key={o}><Path d={`M${x - 1.7} ${GROUND}v-4.4h1v-2.8h1.4v2.8h1v4.4z`} fill={g.heat[k] ? '#c9562f' : '#3d3432'} /><Label x={x} y={GROUND + 5.4} anchor="center" size={small ? 2.3 : 3} font="rounded" weight={700} color={g.heat[k] > 3 ? 'text' : 'bad'}>{g.heat[k]}</Label></Fragment> })}
      {g.aim && g.state === 'play' && <Path d={`M${g.x - 3} ${g.y}h2M${g.x + 1} ${g.y}h2M${g.x} ${g.y - 3}v2M${g.x} ${g.y + 1}v2`} stroke="text" strokeW={0.45} />}
      {g.rest > 0 && <Label x={W / 2} y={40} anchor="center" size={small ? 3.6 : 6} font="rounded" weight={700} color="text">{`Night ${g.night + 1} held`}</Label>}
    </Draw>
  )
  const top = <Row w="fill" pad={small ? [18, 14] : [36, 28]} justify="between" align="start"><Col gap={0}><Text size={small ? 38 : 56} weight={800} leading={1}>{g.score}</Text><Text size={14} color="muted">{`Night ${g.night + 1}`}</Text></Col><Col align="end" w="hug"><Text size={14} color="muted">{best ? `Best ${best}` : 'Three stoves, six greenhouses'}</Text><Text size={14}>{`${g.houses.filter(Boolean).length} of 6 standing`}</Text></Col></Row>
  const start = g.state !== 'play' && <Col w="fill" h="fill" align="center" justify="center" gap={14} pad={24}><Text size={small ? 30 : 40} weight={800} align="center">{g.state === 'over' ? (g.score > best || g.score === best ? 'Your longest watch' : 'All the glass is gone') : 'Hail tonight'}</Text><Text size={16} color="muted" align="center" maxW={380}>{small ? 'Tap the sky to send up warm air. It melts what flies into it, so aim ahead.' : 'Click the sky, or steer with the arrows and press space, to send up warm air. It melts what flies into it, so aim ahead.'}</Text><Row w="hug" h={48} pad={[26, 0]} radius={24} bg="accent" onPress={go}><Text weight={700} color="onAccent">{g.state === 'over' ? 'Watch again' : 'Keep watch'}</Text></Row></Col>
  return <Stack w="fill" h={screen.height} clip bg="#0a171c"><Col w="fill" h="fill" justify="end" align="center">{field}</Col>{top}{start}</Stack>
}
