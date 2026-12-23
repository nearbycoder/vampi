export const page = { title: 'Pulse', icon: 'heart-pulse', about: 'Press along with your heartbeat', style: {
  dark: false, colors: { bg: '#fdeceb', surface: '#fff8f7', raised: '#f9d8d5', line: '#eeb4af', text: '#1c1314', muted: '#85595b', accent: '#c02a37', onAccent: '#fff8f7' },
  fonts: { body: 'mono', title: 'grotesk' }, sizes: { xs: 11, sm: 12, md: 13, lg: 16 }, radius: { control: 4, card: 0 } } }

const WHEN = ['On waking', 'Sitting', 'After stairs', 'After sport'], P = [[1, 58, 0], [1, 66, 1], [2, 60, 0], [3, 118, 2], [4, 59, 0], [5, 57, 0], [5, 146, 3], [7, 61, 0], [8, 64, 1], [9, 60, 0], [11, 112, 2], [12, 62, 0], [13, 63, 0]]
export const samples = { './pulses': P.map(([ago, bpm, when]) => ({ day: today(-ago), at: 420 + when * 200, bpm, when })) }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), short = d => (d === today() ? 'Today' : `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`)

export default function Pulse() {
  const pulses = useRecords('./pulses')
  const [taps, setTaps] = useState([])
  const [when, setWhen] = useState(1)
  const [t, setT] = useState(now())
  const last = taps.at(-1), live = last !== undefined && t - last < 3000
  useInterval(() => setT(now()), live ? 40 : null)
  const tap = () => { const n = now(); setT(n); setTaps(live ? [...taps, n].slice(-40) : [n]) }
  useKey('space', tap)
  const gaps = taps.slice(1).map((x, i) => x - taps[i]).filter(g => g > 200), use = gaps.slice(-12), bpm = use.length > 2 ? Math.max(30, Math.min(230, Math.round(60000 / (use.reduce((a, b) => a + b, 0) / use.length)))) : null
  const narrow = screen.narrow, W = screen.width, H = narrow ? 300 : 380, mm = narrow ? 6 : 8, base = Math.round(H * 0.66 / mm) * mm, speed = narrow ? 0.075 : 0.13, end = live ? t : last ?? t
  // Seven points for one beat, placed around the moment it was pressed.
  const beat = x => [[-26, 0], [-18, -7], [-10, 0], [-5, 9], [0, -H * 0.42], [6, 26], [11, 0], [26, 0], [36, -17], [48, 0]].map(([a, b]) => `L${(x + a * (narrow ? 0.7 : 1)).toFixed(1)} ${(base + b).toFixed(1)}`).join('')
  const right = W - (narrow ? 40 : 130), shown = taps.map(x => right - (end - x) * speed).filter(x => x > -60), idle = !taps.length ? Array.from({ length: Math.ceil(W / (900 * speed)) }, (_, i) => right - i * 900 * speed).reverse() : null
  const list = [...pulses].sort((a, b) => (a.day + String(a.at).padStart(4, '0') < b.day + String(b.at).padStart(4, '0') ? 1 : -1)), kinds = WHEN.map((n, i) => { const l = pulses.where({ when: i }); return [n, l.length ? Math.round(l.reduce((a, p) => a + p.bpm, 0) / l.length) : null] })
  const keep = () => { const d = new Date(now()); pulses.add({ day: today(), at: d.getUTCHours() * 60 + d.getUTCMinutes(), bpm, when }); setTaps([]) }
  return (
    <Col w="fill" minH={screen.height}>
      <Stack w="fill" h={H} onPress={tap} label="Press with each beat">
        <Draw x={0} y={0} w={W} h={H}>
          {Array.from({ length: Math.ceil(W / mm) }, (_, i) => <Line key={'v' + i} x1={i * mm} x2={i * mm} y1={0} y2={H} stroke="line" strokeW={i % 5 ? 0.5 : 1.3} opacity={i % 5 ? 0.6 : 0.9} />)}
          {Array.from({ length: Math.ceil(H / mm) + 1 }, (_, i) => <Line key={'h' + i} x1={0} x2={W} y1={i * mm} y2={i * mm} stroke="line" strokeW={i % 5 ? 0.5 : 1.3} opacity={i % 5 ? 0.6 : 0.9} />)}
          <Path d={`M0 ${base}${(idle ?? shown).map(beat).join('')}L${right + 60} ${base}`} stroke="text" strokeW={idle ? 1.4 : 2.4} opacity={idle ? 0.4 : 1} />
          {!idle && <Circle cx={right + 60 > W - 6 ? W - 8 : right + 60} cy={base} r={5} fill="accent" />}
        </Draw>
      </Stack>
      <Row w="fill" bg="text" pad={narrow ? [16, 14] : [56, 18]} gap={narrow ? 12 : 28} wrap={narrow}>
        <Text font="title" size={narrow ? 76 : 120} weight={600} leading={1} track={-4} color="surface">{bpm ?? '––'}</Text>
        <Col grow gap={4}>
          <Text color="surface" size="lg" weight={600}>beats a minute</Text>
          <Text color="line">{bpm ? `from the last ${use.length} beats${live ? '' : ', stopped'}` : taps.length ? `${Math.max(1, 4 - taps.length)} more to go` : 'Feel your wrist. Press the paper or the button with each beat.'}</Text>
        </Col>
        <Button h={narrow ? 72 : 84} w={narrow ? W - 32 : 220} kind="primary" icon="heart" onPress={tap}>Beat</Button>
      </Row>
      {bpm !== null && <Row w="fill" pad={narrow ? [16, 14] : [56, 16]} gap={10} wrap bg="raised">
        {WHEN.map((n, i) => <Button key={n} kind={when === i ? 'primary' : 'outline'} onPress={() => setWhen(i)}>{n}</Button>)}
        <Button bg="text" color="surface" border="text" icon="check" onPress={keep}>Keep {bpm}</Button>
        <Button kind="quiet" onPress={() => setTaps([])}>Discard</Button>
      </Row>}
      <Row w="fill" pad={narrow ? [16, 20] : [56, 26]} gap={narrow ? 24 : 70} wrap={narrow} align="start">
        <Col w={narrow ? W - 32 : 360} gap={0}>
          {kinds.map(([n, v]) => <Row key={n} w="fill" minH={44} border="line" borders="b"><Text grow>{n}</Text><Text font="title" size={24} weight={600}>{v ?? '–'}</Text></Row>)}</Col>
        <Col grow={!narrow} w={narrow ? W - 32 : undefined} gap={0}>
          {list.slice(0, narrow ? 6 : 5).map(p => <Row key={p.id} w="fill" minH={38} gap={12}>
            <Text w={56} color="muted">{short(p.day)}</Text>
            <Col grow h={10}><Col w={`${Math.min(100, (p.bpm - 30) / 1.5)}%`} h={10} bg={p.when > 1 ? 'accent' : 'text'} /></Col>
            <Text w={34} align="right" weight={600}>{p.bpm}</Text>
            <Button size="sm" kind="quiet" icon="trash" label={`Remove ${p.bpm}`} onPress={() => pulses.remove(p.id)} />
          </Row>)}
          {!list.length && <Text color="muted">Nothing kept yet.</Text>}</Col>
      </Row>
    </Col>
  )
}
