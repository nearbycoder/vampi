export const page = { title: 'Coin Jar', icon: 'coins', about: 'Drop coins in and watch a goal fill', style: {
  dark: false, colors: { bg: '#cfe3ea', surface: '#e4f0f4', raised: '#b9d4dd', line: '#9dbfca', text: '#0f3440', muted: '#416470', accent: '#0f3440', onAccent: '#e4f0f4', copper: '#c07048', brass: '#d9a93a', silver: '#eef2f3', edge: '#0f3440' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 999, card: 24 } } }
export const samples = { './drops': [
  ...[2, 1, 2, 0.5, 2, 1, 2, 2, 0.5, 1, 2, 2, 0.2, 1, 2, 2, 0.5, 2, 1, 2, 2, 1, 0.2, 2, 2, 1, 2, 0.5, 2, 2, 1, 2, 2, 0.5, 2, 1, 2, 2].map((v, i) => ({ id: `c${100 + i}`, v, day: today(Math.floor(i / 2) - 21) })) ] }
const COINS = [[2, 17], [1, 15], [0.5, 16], [0.2, 13], [0.1, 11]]
const tone = v => v >= 1 ? 'brass' : v >= 0.2 ? 'silver' : 'copper', r = v => COINS.find(c => c[0] === v)?.[1] ?? 14
const name = v => v >= 1 ? '€' + v : Math.round(v * 100) + 'c'
const noise = i => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5; return x - Math.floor(x) }

// Coins fall to the lowest free place across the jar.
const settle = (list, W, H) => {
  const tops = Array.from({ length: Math.floor(W / 4) }, () => H)
  return list.map((c, i) => {
    const R = r(c.v), span = Math.ceil(R / 4), n = tops.length
    let best = null
    for (let t = 0; t < 7; t++) {
      const at = Math.floor(span + noise(i * 7 + t) * (n - 2 * span)), top = Math.min(...tops.slice(at - span, at + span + 1))
      if (!best || top > best.top) best = { at, top }
    }
    const y = best.top - R + 3
    for (let k = -span; k <= span; k++) { const dx = k * 4; if (Math.abs(dx) < R) tops[best.at + k] = Math.min(tops[best.at + k] ?? H, y - Math.sqrt(R * R - dx * dx) * 0.8) }
    return { ...c, x: best.at * 4, y, R }
  })
}

export default function CoinJar() {
  const drops = useRecords('./drops')
  const [goal, setGoal] = useSaved('goal', 120)
  const [what, setWhat] = useSaved('what', 'Tent for the summer')
  const narrow = screen.narrow, Frame = narrow ? Col : Row, sum = drops.reduce((a, d) => a + d.v, 0), left = Math.max(0, goal - sum)
  const W = narrow ? 250 : 330, H = narrow ? 300 : 500, inner = W - 28
  const placed = useMemo(() => settle(drops.slice(-140), inner, H - 24), [drops.length, W])
  const week = drops.filter(d => d.day > today(-7)).reduce((a, d) => a + d.v, 0)
  const drop = v => drops.add({ v, day: today() })
  const jar = (
    <Draw w={W} h={H + 40} label={`Jar with ${sum.toFixed(2)} euro`} clip={false}>
      <Rect x={34} y={0} w={W - 68} h={22} r={6} fill="raised" stroke="edge" strokeW={2} />
      <Path d={`M46 22V38Q6 52 6 92V${H - 10}Q6 ${H + 28} 44 ${H + 28}H${W - 44}Q${W - 6} ${H + 28} ${W - 6} ${H - 10}V92Q${W - 6} 52 ${W - 46} 38V22`} fill="surface" stroke="edge" strokeW={2.5} />
      {placed.filter(c => c.y > 30).map(c => (
        <Fragment key={c.id}>
          <Circle cx={c.x + 14} cy={c.y + 44} r={c.R} fill={tone(c.v)} stroke="edge" strokeW={1.6} motion="spring" />
          <Circle cx={c.x + 14} cy={c.y + 44} r={c.R - 4} stroke="edge" strokeW={0.8} opacity={0.45} />
        </Fragment>
      ))}
      <Line x1={W - 26} x2={W - 26} y1={104} y2={H - 60} stroke="#ffffff" strokeW={6} opacity={0.7} />
    </Draw>
  )
  return (
    <Frame w="fill" minH={screen.height} align="center" justify="center" gap={narrow ? 20 : 110} pad={narrow ? [20, 22] : [60, 40]}>
      {!narrow && jar}
      <Col w={narrow ? 'fill' : 430} gap={narrow ? 6 : 14}>
        <Entry w="fill" label="What you save for" size={narrow ? 17 : 22} weight={500} value={what} onChange={setWhat} />
        <Text size={narrow ? 64 : 112} weight={600} leading={0.95} track={-3} lines={1}>€{sum.toFixed(2)}</Text>
        <Row gap={10} wrap><Text size="lg" color="muted">{left > 0 ? `€${left.toFixed(2)} short of` : 'You reached'}</Text><Stepper value={goal} min={10} step={10} max={5000} onChange={setGoal} /></Row>
        {!narrow && <Text color="muted">{week > 0 ? `€${week.toFixed(2)} went in this week.${left > 0 ? ` At that pace it is full in ${left <= week ? 'a week' : `${Math.ceil(left / week)} weeks`}.` : ''}` : 'Nothing went in this week.'}</Text>}
        {!narrow && <Space h={26} />}
        {!narrow && <Coins drop={drop} />}
        {!narrow && <Button kind="quiet" icon="undo" off={!drops.length} onPress={() => drops.length && drops.remove(drops.at(-1).id)}>Take the last coin out</Button>}
      </Col>
      {narrow && <Col w="fill" align="center" gap={18}>{jar}<Coins drop={drop} /><Button kind="quiet" icon="undo" off={!drops.length} onPress={() => drops.length && drops.remove(drops.at(-1).id)}>Take the last coin out</Button></Col>}
    </Frame>
  )
}

function Coins({ drop }) {
  return (
    <Row gap={screen.narrow ? 8 : 14} align="center">
      {COINS.map(([v, R]) => (
        <Stack key={v} w={R * 4 - 4} h={R * 4 - 4} radius={R * 2} bg={tone(v)} border="edge" borderW={2} align="center" justify="center" hover={{ opacity: 0.85 }} onPress={() => drop(v)} label={`Drop ${name(v)}`} shadow={{ y: 3, blur: 0, color: 'edge' }}>
          <Text weight={600} size={R > 14 ? 18 : 15} color="#0f3440">{name(v)}</Text>
        </Stack>
      ))}
    </Row>
  )
}
