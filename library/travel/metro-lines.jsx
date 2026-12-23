export const page = { title: 'Metro lines', icon: 'train', about: 'Two stations, the quickest way between', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f0f1f3', line: '#d5d8dd', text: '#10131a', muted: '#5c6370', accent: '#10131a', onAccent: '#ffffff', good: '#0a7f4f', warn: '#a56a00', bad: '#c42b2b' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 20, card: 14 } } }
export const samples = { './trips': [{ from: 'Airport', to: 'Old Harbour' }, { from: 'University', to: 'Ropewalk' }] }
// Where stations stand on a grid of 12 by 8. Every line runs straight or at 45 degrees between them.
const AT = { Airport: [0, 1], Orchard: [2, 1], 'North Gate': [4, 1], Museum: [6, 3], Central: [7, 4], 'Old Harbour': [9, 6], Lighthouse: [11, 6], University: [1, 6], Tannery: [3, 6], 'Market Hall': [5, 4], Opera: [9, 4], Stadium: [11, 4],
  Botanic: [7, 0], Assembly: [7, 2], Riverside: [7, 6], Docks: [5, 8], Ropewalk: [3, 8], Hillcrest: [11, 2], Observatory: [9, 2] }
const LINES = [['Red', '#e4312b', ['Airport', 'Orchard', 'North Gate', 'Museum', 'Central', 'Old Harbour', 'Lighthouse']], ['Blue', '#0066c8', ['University', 'Tannery', 'Market Hall', 'Central', 'Opera', 'Stadium']],
  ['Green', '#00915a', ['Botanic', 'Assembly', 'Central', 'Riverside', 'Docks', 'Ropewalk']], ['Amber', '#f2a900', ['Hillcrest', 'Observatory', 'Assembly', 'Museum', 'Market Hall', 'Tannery', 'Ropewalk']]]
const UNDER = new Set(['Airport', 'Orchard', 'North Gate', 'University', 'Docks', 'Ropewalk', 'Opera', 'Stadium', 'Hillcrest', 'Observatory', 'Lighthouse'])
const legsOf = name => LINES.flatMap(([, , s], l) => { const i = s.indexOf(name); return i < 0 ? [] : [[s[i - 1], l], [s[i + 1], l]].filter(([n]) => n) })
// Two minutes a stop and four for a change: the cheapest way over station and line.
const route = (from, to) => {
  const best = new Map(), queue = [{ at: from, line: -1, cost: 0, path: [] }]
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost); const q = queue.shift(), k = q.at + q.line
    if (q.at === to) return q
    if (best.has(k)) continue
    best.set(k, 1)
    for (const [n, l] of legsOf(q.at)) queue.push({ at: n, line: l, cost: q.cost + 2 + (q.line >= 0 && q.line !== l ? 4 : 0), path: [...q.path, { a: q.at, b: n, line: l }] })
  } }

export default function Metro() {
  const trips = useRecords('./trips'), small = screen.narrow
  const [from, setFrom] = useSaved('from', 'Airport')
  const [to, setTo] = useSaved('to', 'Ropewalk')
  const [next, setNext] = useState('from')
  const U = small ? (screen.width - 60) / 8 : Math.min(66, (screen.width - 540) / 11), xy = n => small ? [30 + AT[n][1] * U, 26 + AT[n][0] * U * 1.12] : [44 + AT[n][0] * U, 40 + AT[n][1] * U]
  const W = small ? screen.width : 11 * U + 100, H = small ? 26 + 11 * U * 1.12 + 50 : 8 * U + 90
  const way = from !== to && route(from, to), on = new Set(way ? way.path.flatMap(p => [p.a, p.b]) : [from])
  const rides = []
  for (const p of way ? way.path : []) { const r = rides.at(-1); if (r?.line === p.line) { r.stops++; r.to = p.b } else rides.push({ line: p.line, from: p.a, to: p.b, stops: 1 }) }
  const tap = n => { if (next === 'from') { setFrom(n); if (n === to) setTo(from) } else { setTo(n); if (n === from) setFrom(to) } setNext(next === 'from' ? 'to' : 'from') }
  const kept = trips.find(t => t.from === from && t.to === to)
  const pick = (k, v) => <Col grow gap={2} pad={[16, 10]} radius={14} bg={next === k ? 'raised' : 'bg'} border={next === k ? 'text' : 'line'} borderW={2} onPress={() => setNext(k)} label={`Choose ${k}`} motion="smooth"><Text size="sm" color="muted">{k === 'from' ? 'From' : 'To'}</Text><Text size={19} weight={600} lines={1}>{v}</Text></Col>
  const map = (
    <Stack w={W} h={H}>
      <Draw x={0} y={0} w={W} h={H} label="Map of the lines">
        {LINES.map(([n, c, s]) => <Poly key={n} points={s.map(xy)} stroke={c} strokeW={small ? 7 : 9} opacity={way ? 0.18 : 1} />)}
        {way && way.path.map((p, i) => <Line key={i} x1={xy(p.a)[0]} y1={xy(p.a)[1]} x2={xy(p.b)[0]} y2={xy(p.b)[1]} stroke={LINES[p.line][1]} strokeW={small ? 8 : 11} />)}
        {Object.keys(AT).map(n => { const [x, y] = xy(n), many = legsOf(n).length > 2 || LINES.filter(l => l[2].includes(n)).length > 1, end = n === from || n === to
          return <Circle key={n} cx={x} cy={y} r={end ? 11 : many ? 8 : 5} fill={end ? 'text' : 'bg'} stroke={on.has(n) || !way ? 'text' : '#9aa1ac'} strokeW={3} motion="smooth" /> })}
      </Draw>
      {Object.keys(AT).map(n => { const [x, y] = xy(n), edge = small && x > W - 60, low = small ? edge : UNDER.has(n)
        return <Stack key={n} x={edge ? W - 104 : x - (low ? 50 : 18)} y={y - 20} w={low ? 100 : 114} h={46} onPress={() => tap(n)} label={n}>
          <Text x={low ? 0 : 32} y={edge ? 34 : low ? 31 : 11} w={low ? 100 : 84} align={edge ? 'end' : low ? 'center' : 'start'} size={small ? 11.5 : 13} weight={on.has(n) ? 700 : 500} color={on.has(n) || !way ? 'text' : 'muted'} lines={1}>{n}</Text></Stack> })}
    </Stack>
  )
  return (
    <Row w="fill" minH={screen.height} wrap={small} align={small ? 'start' : 'center'} justify="center" gap={small ? 0 : 36} pad={small ? 0 : 24}>
      <Col w={small ? 'fill' : 350} gap={20} pad={small ? [20, 16, 8, 16] : 0}>
        <Row w="fill" gap={8}>{pick('from', from)}<Button kind="quiet" icon="repeat" label="Turn round" onPress={() => { setFrom(to); setTo(from) }} />{pick('to', to)}</Row>
        <Row w="fill" align="end" gap={8}><Text size={76} weight={600} leading={0.9} track={-3}>{way ? way.cost : 0}</Text><Text size={18} weight={500} grow>minutes</Text>
          <Button kind={kept ? 'primary' : 'outline'} icon="star" label={kept ? 'Forget this trip' : 'Keep this trip'} onPress={() => kept ? trips.remove(kept.id) : trips.add({ from, to })} /></Row>
        <Col gap={0}>
          {rides.map((r, i) => (
            <Row key={i} w="fill" gap={16} align="stretch" enter="fade"><Col w={8} h={64} bg={LINES[r.line][1]} radius={4} />
              <Col gap={2} grow justify="center"><Text size={17} weight={600}>{i ? `Change at ${r.from}` : r.from}</Text><Text color="muted">{LINES[r.line][0]} line, {r.stops} {r.stops === 1 ? 'stop' : 'stops'} to {r.to}</Text></Col></Row>))}
        </Col>
        {!small && <Trips trips={trips} set={(a, b) => { setFrom(a); setTo(b) }} />}
      </Col>
      {map}
      {small && <Col pad={[8, 16, 28, 16]}><Trips trips={trips} set={(a, b) => { setFrom(a); setTo(b) }} /></Col>}
    </Row>
  )
}
function Trips({ trips, set }) {
  return <Col gap={4} border="line" borders="t" pad={[14, 0, 0, 0]}><Text size="sm" color="muted">{trips.length ? 'Kept trips' : 'Star a trip to keep it here'}</Text>
    {trips.map(t => <Row key={t.id} w="fill" minH={36} gap={8} onPress={() => set(t.from, t.to)} label={`${t.from} to ${t.to}`}><Text weight={500}>{t.from}</Text><Icon name="arrow-right" size={14} color="muted" /><Text weight={500}>{t.to}</Text></Row>)}</Col>
}
