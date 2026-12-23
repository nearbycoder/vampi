export const page = { title: 'Three legs', icon: 'timer', about: 'Swim, ride and run to a finish time', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#eeeeee', line: '#cccccc', text: '#0a0a0a', muted: '#5f5f5f', accent: '#0a0a0a', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'black' }, sizes: { md: 16 }, radius: { control: 0, card: 0 } } }
const RACES = { Sprint: [0.75, 20, 5], Olympic: [1.5, 40, 10], Middle: [1.9, 90, 21.1], Full: [3.8, 180, 42.2] }
const INK = ['#00a6d6', '#ffc700', '#ff4b33'], NAMES = ['Swim', 'Ride', 'Run']
const hms = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = String(Math.floor(s / 60) % 60); return h ? `${h}:${m.padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${m}:${String(s % 60).padStart(2, '0')}` }
// Each effort is kept as people say it: seconds for 100 m, km an hour, seconds a kilometre.
const LIMITS = [[70, 180, -1], [20, 45, 1], [170, 480, -1]]
const timeOf = (i, km, v) => (i === 0 ? km * 10 * v : i === 1 ? km / v * 3600 : km * v)
const say = (i, v) => (i === 0 ? `${hms(v)} for 100 m` : i === 1 ? `${v.toFixed(1)} km/h` : `${hms(v)} a km`)

export default function ThreeLegs() {
  const [race, setRace] = useSaved('race', 'Olympic')
  const [v, setV] = useSaved('effort', [108, 32, 295])
  const [change, setChange] = useSaved('change', [110, 65])
  const [best, setBest] = useSaved('best', { Olympic: 9120 })
  const small = screen.narrow, dist = RACES[race], legs = dist.map((km, i) => timeOf(i, km, v[i])), total = legs.reduce((a, b) => a + b, 0) + change[0] + change[1], old = best[race]
  const start = [0, legs[0] + change[0], legs[0] + change[0] + legs[1] + change[1]]
  const slide = (i, e) => { const [a, b, dir] = LIMITS[i], p = Math.max(0, Math.min(1, e.x / e.w)), x = dir > 0 ? a + p * (b - a) : b - p * (b - a); setV(v.map((o, k) => (k === i ? (i === 1 ? Math.round(x * 2) / 2 : Math.round(x)) : o))) }
  // What one leg would have to be for the old best.
  const gain = i => { const [a, b, dir] = LIMITS[i], n = v.map((o, k) => (k === i ? Math.max(a, Math.min(b, o + dir * (i === 1 ? 1 : i === 0 ? 5 : 10))) : o)); return legs[i] - timeOf(i, dist[i], n[i]) }
  const worth = [0, 1, 2].map(gain), most = worth.indexOf(Math.max(...worth))
  const band = i => {
    const [a, b, dir] = LIMITS[i], at = dir > 0 ? (v[i] - a) / (b - a) : (b - v[i]) / (b - a), h = small ? 128 : 148
    return (
      <Stack key={i} w="fill" h={h} bg="raised" onPress={e => slide(i, e)} onDrag={e => slide(i, e)} label={`${NAMES[i]}, ${say(i, v[i])}`} cursor="ew-resize">
        <Col x={0} y={0} w={Math.round(at * screen.width)} h={h} bg={INK[i]} />
        <Col x={Math.round(at * screen.width) - 4} y={0} w={4} h={h} bg="text" />
        <Row w="fill" h="fill" pad={[small ? 16 : 40, 0]} gap={16}>
          <Col grow gap={0}><Text font="title" size={small ? 34 : 60} leading={1.05}>{NAMES[i]}</Text><Text>{`${dist[i]} km, ${say(i, v[i])}`}</Text></Col>
          <Col align="end" gap={0}><Text font="title" size={small ? 26 : 44} leading={1.1}>{hms(legs[i])}</Text><Text size="sm">{`out at ${hms(start[i] + legs[i])}`}</Text></Col>
        </Row>
      </Stack>
    )
  }
  const gap = k => (
    <Row key={'t' + k} w="fill" h={small ? 46 : 44} pad={[small ? 16 : 40, 0]} gap={10}><Text grow color="muted">{k ? 'Bike to shoes' : 'Water to bike'}</Text>
      <Button size="sm" kind="quiet" icon="minus" label="Quicker change" onPress={() => setChange(change.map((c, i) => (i === k ? Math.max(15, c - 5) : c)))} /><Text weight={700} w={48} align="center">{hms(change[k])}</Text><Button size="sm" kind="quiet" icon="plus" label="Slower change" onPress={() => setChange(change.map((c, i) => (i === k ? Math.min(600, c + 5) : c)))} /></Row>
  )
  return (
    <Col w="fill" minH={screen.height} gap={0} justify="between">
      <Row w="fill" pad={small ? [16, 20] : [40, 30]} gap={small ? 12 : 30} align="end" wrap={small}>
        <Text font="title" size={small ? 68 : 124} leading={0.9} track={small ? -3 : -6} w={small ? '100%' : undefined}>{hms(total)}</Text>
        <Text grow={!small} color="muted">{old ? (total < old ? `${hms(old - total)} faster than your best` : total === old ? 'Exactly your best' : `${hms(total - old)} behind your best`) : 'No time for this race yet'}</Text>
        <Row gap={8}><Select value={race} options={Object.keys(RACES)} onChange={setRace} label="Race" /><Button onPress={() => setBest({ ...best, [race]: Math.round(total) })}>I did this</Button></Row>
      </Row>
      <Col gap={0}>{band(0)}{gap(0)}{band(1)}{gap(1)}{band(2)}</Col>
      <Row w="fill" pad={small ? [16, 18] : [40, 22]} gap={14}>
        <Text grow>{`A little more effort is worth most in the ${NAMES[most].toLowerCase()}: ${['5 s off each 100 m', '1 km/h', '10 s off each km'][most]} saves ${hms(worth[most])}.`}</Text>
        {!small && <Row w={300} h={16} gap={0}>{legs.map((l, i) => <Fragment key={i}><Col grow={l} h="fill" bg={INK[i]} />{i < 2 && <Col grow={change[i]} h="fill" bg="text" />}</Fragment>)}</Row>}
      </Row>
    </Col>
  )
}
