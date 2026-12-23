export const page = { title: 'Old Grove', icon: 'tree', about: 'Hold bark beetles off the oldest trees', style: {
  dark: false, colors: { bg: '#f2ecdb', surface: '#fbf7ea', raised: '#e6dec6', line: '#c9b48c', text: '#2d2a22', muted: '#6f6650', accent: '#1d6b45', onAccent: '#f6f4e6', bad: '#b8371f' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 3, card: 3 } } }

const BENDS = [[-1, 2], [6, 2], [6, 7], [2, 7], [2, 9], [11, 9], [11, 3], [15, 3], [15, 7], [17, 7]], YEARS = 15
const TRAPS = {
  bird: { name: 'Woodpecker', about: 'Quick, one beetle', cost: 40, range: 2.3, hit: 3, every: 13, color: '#2d2a22' },
  resin: { name: 'Resin ring', about: 'Slows all in reach', cost: 55, range: 1.9, hit: 0.6, every: 10, color: '#c98a1b' },
  fire: { name: 'Smoke pit', about: 'Slow, hits a group', cost: 90, range: 2.7, hit: 8, every: 44, color: '#b8371f' },
}
const KINDS = { beetle: { hp: 1, v: 0.034, r: 0.17, pay: 5 }, runner: { hp: 0.6, v: 0.062, r: 0.13, pay: 6 }, borer: { hp: 4.5, v: 0.021, r: 0.27, pay: 16 } }

// The map is as wide as the window is; a phone turns it on its side.
const flip = p => (screen.narrow ? [p[1], p[0]] : [p[0], p[1] + 2]), back = p => (screen.narrow ? [p[1], p[0]] : [p[0], p[1] - 2]), size = () => (screen.narrow ? [11, 18] : [18, 16])
const TRAIL = BENDS.slice(1).flatMap((b, i) => { const a = BENDS[i], n = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); return Array.from({ length: n }, (_, k) => [a[0] + Math.sign(b[0] - a[0]) * (k + (i ? 1 : 1)), a[1] + Math.sign(b[1] - a[1]) * (k + 1)]) })
const onTrail = (x, y) => TRAIL.some(t => t[0] === x && t[1] === y) || (x > 15 && y > 5 && y < 9)
const place = d => { const i = Math.max(0, Math.min(TRAIL.length - 2, Math.floor(d))), f = d - i, a = TRAIL[i], b = TRAIL[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f] }
const reach = t => TRAPS[t.kind].range + (t.level - 1) * 0.35, price = t => Math.round(TRAPS[t.kind].cost * 0.8 * t.level)

function brood(year) {
  const n = 7 + year * 2
  return Array.from({ length: n }, (_, i) => ({ kind: year > 2 && i % 6 === 5 ? 'borer' : year > 1 && i % 3 === 2 ? 'runner' : 'beetle', at: i * Math.max(9, 24 - year) }))
}
const fresh = () => ({ year: 0, trees: 20, resin: 110, traps: [{ x: 5, y: 4, kind: 'bird', level: 1, cool: 0 }], bugs: [], due: [], t: 0, shots: [], pick: 'bird', on: null, over: false })
const begin = n => { if (n.over || n.bugs.length || n.due.length) return; n.year += 1; n.due = brood(n.year); n.t = 0; n.on = null }

function tick(n) {
  n.t += 1
  const hp = 9 * 1.3 ** (n.year - 1)
  n.bugs = [...n.bugs, ...n.due.filter(d => d.at <= n.t).map(d => ({ kind: d.kind, d: 0, hp: hp * KINDS[d.kind].hp, of: hp * KINDS[d.kind].hp, slow: 0 }))]
  n.due = n.due.filter(d => d.at > n.t)
  n.bugs = n.bugs.map(b => { const d = b.d + KINDS[b.kind].v * (b.slow ? 0.5 : 1), [x, y] = place(d); return { ...b, d, x, y, slow: Math.max(0, b.slow - 1) } })
  n.shots = n.shots.map(s => ({ ...s, t: s.t - 1 })).filter(s => s.t > 0)
  n.traps = n.traps.map(t => {
    if (t.cool > 0) return { ...t, cool: t.cool - 1 }
    const k = TRAPS[t.kind], near = n.bugs.filter(b => b.hp > 0 && Math.hypot(b.x - t.x, b.y - t.y) < reach(t)), first = near.sort((a, b) => b.d - a.d)[0]
    if (!first) return t
    const hit = k.hit * (1 + (t.level - 1) * 0.75), all = t.kind === 'bird' ? [first] : t.kind === 'resin' ? near : n.bugs.filter(b => Math.hypot(b.x - first.x, b.y - first.y) < 1.1)
    for (const b of all) { b.hp -= hit; if (t.kind === 'resin') b.slow = 16 }
    n.shots = [...n.shots, { kind: t.kind, x: t.x, y: t.y, to: [first.x, first.y], t: t.kind === 'fire' ? 9 : 4 }]
    return { ...t, cool: k.every }
  })
  n.resin += n.bugs.filter(b => b.hp <= 0).reduce((a, b) => a + KINDS[b.kind].pay, 0)
  const end = TRAIL.length - 1.2, lost = n.bugs.filter(b => b.hp > 0 && b.d >= end).reduce((a, b) => a + (b.kind === 'borer' ? 3 : 1), 0)
  n.trees = Math.max(0, n.trees - lost); n.bugs = n.bugs.filter(b => b.hp > 0 && b.d < end)
  if (!n.trees) n.over = 'lost'
  else if (!n.bugs.length && !n.due.length) { n.resin += 20 + n.year * 4; n.shots = []; if (n.year >= YEARS) n.over = 'won' }
}
// Contour lines of three hills, the wobble of each line a little different from the last.
const hill = (cx, cy, rings, gap, seed) => Array.from({ length: rings }, (_, k) => Array.from({ length: 25 }, (_, i) => { const a = i / 24 * 6.2832, r = (k + 1) * gap * (1 + 0.16 * Math.sin(a * 2 + seed) + 0.1 * Math.sin(a * 3 + seed * 2 + k * 0.3)); return (i ? 'L' : 'M') + flip([cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r]).map(v => v.toFixed(2)).join(' ') }).join('') + 'Z').join('')

export default function OldGrove() {
  const [g, setG] = useState(fresh)
  const [best, setBest] = useSaved('years', 0)
  const act = f => setG(o => { const n = { ...o }; f(n); return n })
  const busy = g.bugs.length > 0 || g.due.length > 0, [W, H] = size(), small = screen.narrow
  const go = () => (g.over ? setG(fresh()) : act(begin))
  useInterval(() => act(tick), busy && !g.over ? 33 : null)
  useEffect(() => { const held = g.over === 'lost' ? g.year - 1 : g.year; if (g.over && held > best) setBest(held) }, [g.over])
  useKey(['space', 'enter'], go); useKey('escape', () => act(n => { n.on = null }))
  Object.keys(TRAPS).forEach((k, i) => useKey(String(i + 1), () => act(n => { n.pick = k; n.on = null })))
  const tap = e => act(n => {
    const [x, y] = back([Math.floor(e.x / e.w * W), Math.floor(e.y / e.h * H)]), had = n.traps.findIndex(t => t.x === x && t.y === y)
    if (n.over) return
    if (had >= 0) { n.on = n.on === had ? null : had; return }
    const cost = TRAPS[n.pick].cost
    if (n.on !== null || onTrail(x, y) || n.resin < cost) { n.on = null; return }
    n.resin -= cost; n.traps = [...n.traps, { x, y, kind: n.pick, level: 1, cool: 0 }]; n.on = n.traps.length - 1
  })
  const lines = useMemo(() => hill(4, 4.6, 5, 0.62, 1) + hill(12.6, 6.2, 6, 0.6, 4) + hill(8.6, 1, 4, 0.7, 2) + hill(16, 0.5, 4, 0.8, 6) + hill(4, 12.6, 4, 0.8, 3) + hill(11, 13, 3, 0.7, 5), [small])
  const woods = useMemo(() => hill(9, 6, 1, 1.5, 3) + hill(13.4, 0.6, 1, 1, 5) + hill(0.4, 5.2, 1, 1.2, 2) + hill(7, 12.4, 1, 1.3, 1) + hill(2.6, -1.4, 1, 1, 4), [small])
  const c = small ? screen.width / W : Math.min((screen.width - 336) / W, screen.height / H), on = g.on === null ? null : g.traps[g.on]
  const at = p => flip([p[0] + 0.5, p[1] + 0.5]), path = BENDS.map((b, i) => (i ? 'L' : 'M') + at(b).join(' ')).join('')
  const map = (
    <Draw w={c * W} h={c * H} view={[W, H]} bg="surface" onPress={tap} label="Map">
      <Path d={woods} fill="#cfdcb4" /><Path d={lines} stroke="#c08a4e" strokeW={0.03} opacity={0.75} />
      <Path d={path} stroke="#9c8a62" strokeW={0.62} cap="butt" /><Path d={path} stroke="#fdf9ea" strokeW={0.52} cap="butt" />
      {Array.from({ length: 20 }, (_, i) => { const [x, y] = at([15.9 + (i * 7 % 20) / 20 * 1.7, 5.7 + Math.floor(i / 4) * 0.62 + (i % 3) * 0.14]); return <Circle key={i} cx={x} cy={y} r={0.26 + (i % 3) * 0.05} fill={i < g.trees ? '#1d6b45' : '#d9ceb0'} stroke="#fbf7ea" strokeW={0.03} /> })}
      {on && <Circle cx={at([on.x, on.y])[0]} cy={at([on.x, on.y])[1]} r={reach(on)} fill="accent/10" stroke="accent" strokeW={0.04} dash={[0.14, 0.12]} />}
      {g.traps.map((t, i) => { const [x, y] = at([t.x, t.y]), k = TRAPS[t.kind]; return <Fragment key={i}><Circle cx={x} cy={y} r={0.38} fill={k.color} stroke="#fbf7ea" strokeW={0.06} />{Array.from({ length: t.level }, (_, j) => <Circle key={j} cx={x + (j - (t.level - 1) / 2) * 0.2} cy={y} r={0.07} fill="#fbf7ea" />)}</Fragment> })}
      {g.shots.map((s, i) => { const [x, y] = at([s.x, s.y]), [a, b] = at(s.to); return s.kind === 'bird' ? <Line key={i} x1={x} y1={y} x2={a} y2={b} stroke="#2d2a22" strokeW={0.06} /> : s.kind === 'fire' ? <Circle key={i} cx={a} cy={b} r={1.1 - s.t * 0.08} fill="#b8371f" opacity={s.t * 0.05} /> : <Circle key={i} cx={x} cy={y} r={0.5 + (4 - s.t) * 0.35} stroke="#c98a1b" strokeW={0.06} opacity={0.6} /> })}
      {g.bugs.filter(b => b.x !== undefined).map((b, i) => { const [x, y] = at([b.x, b.y]), r = KINDS[b.kind].r; return <Fragment key={i}><Circle cx={x} cy={y} r={r} fill={b.slow ? '#c98a1b' : '#5d1f12'} />{b.hp < b.of && <Line x1={x - 0.25} x2={x - 0.25 + 0.5 * b.hp / b.of} y1={y - r - 0.14} y2={y - r - 0.14} stroke="#b8371f" strokeW={0.07} />}</Fragment> })}
      {[['The Shoulder', 4, 4.4], ['Kettle Hill', 12.6, 6.1], ['Old Grove', 16.1, 9.3]].map(([t, x, y]) => <Label key={t} x={flip([x, y])[0] + (small ? 0.4 : 0.5)} y={flip([x, y])[1] + 0.6} anchor="center" size={small ? 0.42 : 0.34} font="serif" italic color="#6b4a22">{t}</Label>)}
    </Draw>
  )
  const Fact = ({ n, v, bad }) => <Col grow gap={0}><Text size={13} color="muted" italic>{n}</Text><Text size={small ? 24 : 30} weight={600} leading={1.15} lines={1} color={bad ? 'bad' : 'text'}>{v}</Text></Col>
  const facts = <Row w="fill" gap={10}><Fact n="Year" v={`${g.year}/${YEARS}`} /><Fact n="Trees" v={g.trees} bad={g.trees < 8} /><Fact n="Resin" v={g.resin} /></Row>
  const say = g.over === 'won' ? 'Fifteen years held. The grove stands.' : g.over === 'lost' ? `The grove fell in year ${g.year}.` : busy ? `${g.bugs.length + g.due.length} beetles still to come` : g.year ? 'Winter. Build, then let the next year begin.' : 'Tap open ground beside the trail to build.'
  const shop = on ? (
    <Col w="fill" gap={10} pad={[14, 12]} bg="surface" border="line">
      <Text weight={600} size={16}>{`${TRAPS[on.kind].name}, step ${on.level}`}</Text>
      <Row gap={8}><Button kind="primary" off={on.level > 3 || g.resin < price(on)} onPress={() => act(n => { n.resin -= price(on); n.traps = n.traps.with(g.on, { ...on, level: on.level + 1 }) })}>{on.level > 3 ? 'Fully grown' : `Improve for ${price(on)}`}</Button>
        <Button onPress={() => act(n => { n.resin += Math.round(TRAPS[on.kind].cost * 0.6 * on.level); n.traps = n.traps.toSpliced(g.on, 1); n.on = null })}>Take down</Button></Row>
    </Col>
  ) : <Grid w="fill" cols={small ? 3 : 1} gap={small ? 6 : 8}>{Object.entries(TRAPS).map(([k, t]) => (
    <Row key={k} pad={small ? [9, 8] : [14, 11]} gap={small ? 7 : 12} bg={g.pick === k ? 'surface' : undefined} border={g.pick === k ? 'text' : 'line'} opacity={g.resin < t.cost ? 0.55 : 1} onPress={() => act(n => { n.pick = k })} label={t.name}>
      <Col w={small ? 12 : 20} h={small ? 12 : 20} radius={10} bg={t.color} /><Col grow gap={1}><Text weight={600} size={small ? 12 : 16} lines={1}>{t.name}</Text><Text size={small ? 12 : 14} color="muted">{small ? t.cost : t.about}</Text></Col>{!small && <Text size={18}>{t.cost}</Text>}
    </Row>))}</Grid>
  const button = <Row w="fill" h={50} bg={busy ? 'raised' : 'accent'} justify="center" radius={3} onPress={busy ? undefined : go}><Text size={17} weight={600} color={busy ? 'muted' : 'onAccent'}>{g.over ? 'Plant again' : busy ? `Year ${g.year}` : `Begin year ${g.year + 1}`}</Text></Row>
  return small ? <Col w="fill" minH={screen.height} justify="between">{map}<Col w="fill" gap={9} pad={[12, 10]}>{facts}{shop}{button}</Col></Col> : (
    <Row w="fill" h={screen.height} justify="between" align="stretch">
      <Col grow align="center" justify="center" bg="surface">{map}</Col>
      <Col w={330} pad={[26, 28]} justify="between" border="line" borders="l">
        <Col gap={16}><Text size={36} weight={600} leading={1}>Old Grove</Text><Col minH={48}><Text size={16} color="muted" leading={1.45}>{say}</Text></Col>{facts}</Col>
        {shop}
        <Col gap={12}>{button}<Text size={14} color="muted">{best ? `Held for ${best} years at best` : 'Keys 1 to 3 choose, space begins'}</Text></Col>
      </Col>
    </Row>
  )
}
