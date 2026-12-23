export const page = { title: 'Aquarium', icon: 'fish', about: 'Five tanks behind glass, and the water in them. Simulated readings', style: {
  dark: true, colors: { bg: '#04161c', surface: '#0a242c', raised: '#12343e', line: '#1f4a56', text: '#e6f3f1', muted: '#8fb2b6', accent: '#7fe0d0', onAccent: '#04161c', good: '#7fe0d0', warn: '#f0c070', bad: '#ff8b73' },
  fonts: { body: 'geo', title: 'didone' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 32, hero: 60 }, radius: { control: 20, card: 4 } } }

// Name, cubic metres, water colours, and [low, high] of what the animals bear: warmth, salt, acidity, ammonia.
const TANKS = [
  ['Kelp hall', 620, '#1f7f86', '#083740', [[9, 13], [32, 35], [7.9, 8.3], [0, 0.25]], [['#c7d3bd', 26, 7], ['#e8c27a', 13, 14]]],
  ['Coral', 180, '#2aa0c0', '#0b4a78', [[24, 27], [33, 36], [8.1, 8.4], [0, 0.1]], [['#ffb25c', 9, 16], ['#ffe27a', 12, 9], ['#d9a3ff', 8, 8]]],
  ['River bank', 95, '#6f8a4e', '#2b3a22', [[22, 25], [0, 1], [6.4, 7.2], [0, 0.25]], [['#e4d9a8', 15, 8]]],
  ['Jellies', 60, '#3b4fa8', '#141c52', [[12, 16], [31, 34], [7.9, 8.2], [0, 0.1]], [['#e8d8ff', 14, 9]]],
  ['Cold reef', 240, '#3d7f9f', '#0c2f49', [[4, 8], [32, 35], [7.8, 8.2], [0, 0.2]], [['#d8e6ea', 18, 7], ['#ef8d7a', 11, 8]]]]
const HM = d => [d.getHours(), d.getMinutes()].map(v => String(v).padStart(2, '0')).join(':')
const KINDS = [['Warmth', '°C', 2, 1], ['Salt', 'g/l', 3, 1], ['Acidity', 'pH', 0.4, 2], ['Ammonia', 'mg/l', 0.25, 2]]
const FIRST = { k: 0, log: ['08:10  Fed Kelp hall'], w: [[11.2, 33.6, 8.1, 0.12], [27.3, 34.9, 8.22, 0.06], [23.8, 0.4, 6.9, 0.19], [13.9, 33.2, 8.05, 0.04], [6.1, 33.8, 8.0, 0.24]], fed: [2, 5, 1, 4, 7] }
const rnd = n => { const x = Math.sin(n * 57.3) * 43758.5; return x - Math.floor(x) }
const step = s => ({ ...s, k: s.k + 1, w: s.k % 20 ? s.w : s.w.map((r, i) => [r[0] + (rnd(s.k + i) - 0.42) * 0.12, r[1] + (i === 2 ? 0 : 0.02), r[2] - 0.004, r[3] + 0.004 + s.fed[i] * 0.0004]) })
const out = (i, w) => KINDS.map((_, j) => w[j] < TANKS[i][4][j][0] ? -1 : w[j] > TANKS[i][4][j][1] ? 1 : 0)

export default function Aquarium() {
  const n = screen.narrow
  const [s, setS] = useState(FIRST)
  const [pick, setPick] = useState(1)
  useInterval(() => setS(step), 100)
  const [name, size, , , bands] = TANKS[pick], w = s.w[pick], off = out(pick, w)
  const act = (words, f) => setS(q => ({ ...q, w: q.w.map((r, i) => i === pick ? f(r) : r), log: [`${HM(new Date(now()))}  ${words} ${name}`, ...q.log].slice(0, 5) }))
  const glass = ({ w: W, h }) => {
    const gap = n ? 5 : 8, sum = TANKS.reduce((a, t) => a + Math.sqrt(t[1]), 0), room = (n ? h : W) - gap * 4; let p = 0
    return (<>{TANKS.map(([title, , top, deep, , fish], i) => {
      const len = Math.sqrt(TANKS[i][1]) / sum * room, x = n ? 0 : p, y = n ? p : 0, a = n ? W : len, b = n ? len : h; p += len + gap
      const bad = out(i, s.w[i]).some(Boolean)
      return (
        <Fragment key={title}>
          <Rect x={x} y={y} w={a} h={b} r={3} fill={{ from: top, to: deep }} onPress={() => setPick(i)} />
          {[0.2, 0.55, 0.8].map(v => <Path key={v} d={`M${x + a * v} ${y}l${Math.min(26, a * 0.1)} 0L${x + a * (v + 0.05)} ${y + b * 0.8}h${-Math.min(60, a * 0.2)}Z`} fill={{ from: '#ffffff22', to: '#ffffff00' }} />)}
          {fish.flatMap(([ink, big, count], f) => Array.from({ length: Math.round(count * (n ? 0.6 : 1)) }, (_, j) => {
            const q = i * 97 + f * 31 + j, z = big * (0.7 + rnd(q) * 0.6) * (n ? 0.8 : 1), go = rnd(q + 9) < 0.5 ? 1 : -1, room2 = Math.max(1, a - z * 2.6), u = (rnd(q + 3) * 2 + s.k * 0.003 * (0.4 + rnd(q + 5)) ) % 2, back = u > 1, fx = x + z * 1.3 + room2 * (back ? 2 - u : u), fy = y + (n ? 12 : 24) + (b - (n ? 52 : 100)) * rnd(q + 7) + Math.sin(s.k * 0.05 + q) * 4, d = (back ? -1 : 1) * z
            return i === 3 ? <Path key={f + ':' + j} d={`M${fx - z * 0.6} ${fy}a${z * 0.6} ${z * 0.7} 0 0 1 ${z * 1.2} 0ZM${fx - z * 0.35} ${fy}q${3 * go} ${z * 0.7} 0 ${z * 1.5}M${fx} ${fy}q${-3 * go} ${z} 0 ${z * 1.8}M${fx + z * 0.35} ${fy}q${3 * go} ${z * 0.7} 0 ${z * 1.5}`} fill={ink} stroke={ink} strokeW={1} opacity={0.65} />
              : <Path key={f + ':' + j} d={`M${fx + d} ${fy}Q${fx + d * 0.2} ${fy - z * 0.55} ${fx - d * 0.6} ${fy}L${fx - d} ${fy - z * 0.35}L${fx - d} ${fy + z * 0.35}L${fx - d * 0.6} ${fy}Q${fx + d * 0.2} ${fy + z * 0.55} ${fx + d} ${fy}Z`} fill={ink} opacity={0.55 + rnd(q + 1) * 0.45} />
          }))}
          <Label x={x + 12} y={y + b - (n ? 12 : 38)} size={n ? 17 : 22} font="didone" color="#ffffff">{title}</Label>
          <Label x={n ? x + a - 12 : x + 12} y={y + b - (n ? 12 : 16)} anchor={n ? 'end' : 'start'} size={14} color={bad ? '#ffc7a8' : '#d5e9e8'}>{s.w[i][0].toFixed(1)} °C{bad ? ', look' : ''}</Label>
          {i === pick && <Rect x={x + 1.5} y={y + 1.5} w={a - 3} h={b - 3} r={3} stroke="text" strokeW={3} />}
        </Fragment>) })}</>)
  }
  return (
    <Col w="fill" minH={screen.height} gap={n ? 20 : 30} pad={n ? [12, 12, 28, 12] : [28, 28, 32, 28]}>
      <Draw w="fill" h={n ? 540 : 430} label="Tanks. Press one">{glass}</Draw>
      <Row w="fill" gap={n ? 22 : 56} wrap={n} align="start">
        <Col w={n ? '100%' : 270} gap={12}>
          <Col gap={0}><Text font="didone" size={36} leading={1.15}>{name}</Text><Text color="muted">{size} cubic metres, fed {s.fed[pick]} h ago</Text></Col>
          <Text color={off.some(Boolean) ? 'warn' : 'muted'}>{off.some(Boolean) ? KINDS.map((k, j) => off[j] ? `${k[0]} ${off[j] > 0 ? 'too high' : 'too low'}` : '').filter(Boolean).join('. ') : 'Everything lies inside its band.'}</Text>
        </Col>
        <Col grow gap={0} minW={n ? 340 : 320}>
          {KINDS.map(([kind, unit, more, dig], j) => { const [lo, hi] = bands[j], min = Math.max(0, lo - more), max = hi + more, v = w[j], bad = off[j]; return (
            <Row key={kind} w="fill" gap={14} h={42}><Text w={74}>{kind}</Text>
              <Draw grow h={30} label={`${kind} ${v.toFixed(dig)}`}>{({ w: W }) => { const X = q => Math.max(6, Math.min(W - 6, (q - min) / (max - min) * W)); return <><Line x1={0} x2={W} y1={15} y2={15} stroke="line" strokeW={2} /><Rect x={X(lo)} y={9} w={X(hi) - X(lo)} h={12} r={2} fill="accent" opacity={0.35} /><Circle cx={X(v)} cy={15} r={7} fill={bad ? 'warn' : 'text'} motion="smooth" /></> }}</Draw>
              <Text w={82} align="end" color={bad ? 'warn' : 'text'} weight={600}>{v.toFixed(dig)}<Text color="muted" weight={400}> {unit}</Text></Text></Row>) })}
          <Text size="sm" color="muted">The light band is where the animals do well.</Text>
        </Col>
        <Col w={n ? '100%' : 250} gap={8}>
          <Grid cols={2} gap={8}>
            <Button kind="outline" onPress={() => act('Cooled', r => [r[0] - 0.4, r[1], r[2], r[3]])}>Cool</Button><Button kind="outline" onPress={() => act('Warmed', r => [r[0] + 0.4, r[1], r[2], r[3]])}>Warm</Button>
            <Button kind="outline" onPress={() => { act('Fed', r => [r[0], r[1], r[2], r[3] + 0.03]); setS(q => ({ ...q, fed: q.fed.map((f, i) => i === pick ? 0 : f) })) }}>Feed</Button>
            <Button kind="primary" onPress={() => act('Changed water in', r => r.map((v, j) => j === 3 ? v * 0.5 : v + ((bands[j][0] + bands[j][1]) / 2 - v) * 0.4))}>New water</Button>
          </Grid>
          <Col gap={2} pad={[8, 0, 0, 0]}>{s.log.map((l, i) => <Text key={i} size="sm" color="muted" lines={1}>{l}</Text>)}</Col>
        </Col>
      </Row>
    </Col>
  )
}
