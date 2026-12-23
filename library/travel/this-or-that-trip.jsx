export const page = { title: 'This or that trip', icon: 'compass', about: 'Two places at a time until the list has an order', style: {
  dark: false, colors: { bg: '#fdf6e6', surface: '#ffffff', raised: '#f0e4c6', line: '#d9c9a0', text: '#1c1b2e', muted: '#66614f', accent: '#1c1b2e', onAccent: '#fdf6e6', bad: '#a82a1c' },
  fonts: { body: 'grotesk', title: 'black' }, radius: { control: 24, card: 0 } } }
export const samples = {
  './places': [['Lofoten, by ferry', 'peaks'], ['Lisbon in March', 'city'], ['A cabin with a stove', 'woods'], ['Naxos, late season', 'sea'], ['The Wadi road', 'sand'], ['Kyoto on foot', 'city'], ['Tatra huts', 'peaks']].map(([name, kind], i) => ({ id: `p${i}`, name, kind, n: i })),
  './votes': [['p0', 'p1'], ['p3', 'p2'], ['p5', 'p4'], ['p0', 'p6'], ['p3', 'p1'], ['p5', 'p2'], ['p6', 'p4']].map(([win, lose], n) => ({ win, lose, n })) }
const LOOK = { peaks: ['#2f5fd0', '#ffffff', '#16357f'], city: ['#f2a51f', '#1c1b2e', '#c9471f'], woods: ['#1f6b4a', '#0f3d2b', '#e9d7a4'], sea: ['#7fd0d6', '#12507a', '#ffffff'], sand: ['#e8603c', '#ffd28a', '#8e2a1b'] }
const KINDS = [['peaks', 'Mountains'], ['city', 'City'], ['woods', 'Woods'], ['sea', 'Sea'], ['sand', 'Desert']].map(([value, label]) => ({ value, label }))

// One flat picture for each kind of place, drawn to fill its half.
function Scene({ kind, w, h }) {
  const [, a, b] = LOOK[kind] ?? LOOK.sea
  return <Draw x={0} y={0} w={w} h={h}>
    {kind === 'peaks' && <><Poly closed points={[[w * .3, h], [w * .74, h * .42], [w * 1.2, h]]} fill={b} />
      <Poly closed points={[[-w * .2, h], [w * .32, h * .55], [w * .85, h]]} fill={a} /></>}
    {kind === 'city' && <>{[.0, .13, .24, .4, .52, .68, .8, .9].map((x, i) => <Rect key={x} x={w * x} y={h * (.62 + (i * 37 % 23) / 100)} w={w * .17} h={h} fill={i % 3 ? a : b} />)}
      <Poly closed points={[[w * .59, h], [w * .625, h * .44], [w * .66, h]]} fill={b} /></>}
    {kind === 'woods' && Array.from({ length: 9 }, (_, i) => { const x = w * (i + .3) / 8.4, t = h * (.55 + (i * 29 % 17) / 100), s = w * .09; return <Poly key={i} closed points={[[x, t], [x + s, h], [x - s, h]]} fill={i === 5 ? b : a} /> })}
    {kind === 'sea' && <><Circle cx={w * .74} cy={h * .66} r={Math.min(w, h) * .15} fill={b} />
      <Rect x={0} y={h * .7} w={w} h={h} fill={a} />{[.77, .85, .93].map((y, i) => <Path key={y} d={`M${w * (.1 + i * .16)} ${h * y}h${w * .34}`} stroke={b} strokeW={3} />)}</>}
    {kind === 'sand' && <><Circle cx={w * .3} cy={h * .6} r={Math.min(w, h) * .13} fill={a} />
      <Path d={`M0 ${h * .78}Q${w * .3} ${h * .58} ${w * .62} ${h * .78}T${w} ${h * .7}V${h}H0Z`} fill={a} />
        <Path d={`M0 ${h * .94}Q${w * .45} ${h * .72} ${w} ${h * .92}V${h}H0Z`} fill={b} /></>}
  </Draw>
}

export default function ThisOrThat() {
  const places = useRecords('./places', { sort: 'n' }), votes = useRecords('./votes', { sort: 'n' }), small = screen.narrow
  const [name, setName] = useState('')
  const [kind, setKind] = useState('sea')
  // The order is worked out from the votes each time, so taking one back really takes it back.
  const mark = {}, seen = {}; places.forEach(p => { mark[p.id] = 1000; seen[p.id] = 0 })
  const live = votes.filter(v => places.get(v.win) && places.get(v.lose))
  live.forEach(v => { const gain = 48 * (1 - 1 / (1 + 10 ** ((mark[v.lose] - mark[v.win]) / 400))); mark[v.win] += gain; mark[v.lose] -= gain; seen[v.win]++; seen[v.lose]++ })
  const asked = new Set(live.flatMap(v => [v.win + v.lose, v.lose + v.win])), rank = [...places].sort((a, b) => mark[b.id] - mark[a.id]), pairs = places.flatMap((a, i) => places.slice(i + 1).map(b => [a, b])), left = pairs.filter(([a, b]) => !asked.has(a.id + b.id))
  const cost = ([a, b]) => seen[a.id] + seen[b.id] + Math.abs(mark[a.id] - mark[b.id]) / 40, pair = [...left].sort((p, q) => cost(p) - cost(q))[0]
  const pick = k => { if (pair) votes.add({ win: pair[k].id, lose: pair[1 - k].id, n: (votes.at(-1)?.n ?? 0) + 1 }) }, undo = () => { if (votes.length) votes.remove(votes.at(-1).id) }
  useKey('left', () => pick(0)); useKey('right', () => pick(1))
  const add = () => { if (name.trim()) places.add({ name: name.trim(), kind, n: (places.at(-1)?.n ?? 0) + 1 }); setName('') }
  const W = small ? screen.width : screen.width / 2, H = small ? 270 : Math.max(430, screen.height - 218), Box = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      {pair ? <Stack w="fill" h={small ? H * 2 : H}>
        {pair.map((p, k) => { const dark = p.kind === 'peaks' || p.kind === 'woods'; return <Stack key={p.id + k} x={small ? 0 : k * W} y={small ? k * H : 0} w={W} h={H} bg={(LOOK[p.kind] ?? LOOK.sea)[0]} clip onPress={() => pick(k)} label={`Rather ${p.name}`} enter="fade"><Scene kind={p.kind} w={W} h={H} />
          <Col x={small ? 20 : 44} y={small ? 26 : 44} w={W - (small ? 40 : 88)}><Text font="title" size={small ? 38 : 62} leading={1} track={-1.5} color={dark ? '#ffffff' : '#1c1b2e'}>{p.name}</Text></Col></Stack> })}
        <Stack x={small ? W - 78 : W - 32} y={small ? H - 29 : H / 2 - 32} w={small ? 58 : 64} h={small ? 58 : 64} radius={32} bg="bg" align="center" justify="center"><Text weight={700} size={18}>or</Text></Stack>
      </Stack> : <Col w="fill" h={small ? 360 : H} bg="#f2a51f" pad={small ? 20 : 44} justify="center" gap={12}><Text font="title" size={small ? 46 : 92} leading={1} track={-2}>{places.length > 1 ? rank[0].name : 'Two places to begin'}</Text>
        <Text size={20}>{places.length > 1 ? 'You have weighed every pair. This one came out first.' : 'Write down where you might go, then choose.'}</Text></Col>}
      <Col w="fill" grow pad={small ? 20 : [44, 24]} gap={18}>
        <Box w="fill" gap={small ? 0 : 26} align="start">{rank.slice(0, small ? 40 : 6).map((p, i) => <Row key={p.id} w={small ? 'fill' : undefined} grow={!small} gap={10} align="center" h={small ? 46 : 58} border="line" borders="t" motion="spring"><Text font="title" size={small ? 22 : 28} w={small ? 30 : 26} leading={1}>{i + 1}</Text>
          <Text grow weight={600} leading={1.2} lines={2}>{p.name}</Text>
            <Icon name="close" size={14} color="muted" label={`Remove ${p.name}`} onPress={() => places.remove(p.id)} /></Row>)}</Box>
        <Box w="fill" gap={10} align={small ? 'start' : 'center'}><Row w={small ? 'fill' : undefined} gap={8}><Input w={small ? screen.width - 188 : 230} placeholder="Another place" value={name} onChange={setName} onEnter={add} />
          <Select w={140} label="What kind of place" options={KINDS} value={kind} onChange={setKind} /></Row>
          <Button kind="primary" icon="plus" onPress={add}>Add</Button>{!small && <Space />}
            <Text color="muted">{left.length ? `${left.length} pairs left` : 'All pairs weighed'}{!small && rank.length > 6 ? `, ${rank.length - 6} more below sixth` : ''}</Text>
            <Row gap={8}><Button icon="undo" off={!votes.length} onPress={undo}>Take back</Button>
              {!left.length && live.length > 0 && <Button onPress={() => votes.forEach(v => votes.remove(v.id))}>Weigh again</Button>}</Row></Box>
      </Col>
    </Col>
  )
}
