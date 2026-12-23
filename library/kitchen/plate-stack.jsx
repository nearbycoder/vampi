export const page = { title: 'Conveyor sushi', icon: 'fish', about: 'Count the plates before they do', style: {
  dark: false, colors: { bg: '#cfeeea', surface: '#ffffff', raised: '#b4e0da', line: '#7dbdb5', text: '#0b2a2a', muted: '#386360', accent: '#e8402a', onAccent: '#ffffff' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 999, card: 20 }, weights: { title: 800, label: 700 } } }
const PLATES = [{ id: 'green', ink: '#2fa866', price: 2.2, what: 'Cucumber, egg' }, { id: 'blue', ink: '#2b6fd6', price: 2.9, what: 'Mackerel, prawn' }, { id: 'red', ink: '#e8402a', price: 3.6, what: 'Salmon, squid' }, { id: 'gold', ink: '#e9ad1f', price: 4.8, what: 'Eel, scallop' }, { id: 'black', ink: '#20262b', price: 6.5, what: 'Fatty tuna' }]
const FISH = { green: '#ffd75a', blue: '#c9d6dd', red: '#ff8d66', gold: '#a9612a', black: '#e8576a' }
export const samples = { './visits': [{ day: today(-13), n: 9, sum: 30.1 }, { day: today(-34), n: 12, sum: 41.6 }] }

// A plate seen a little from above, with two pieces on it.
function Plate({ cx, cy, r, p, food, onPress }) {
  const e = 0.42, oval = (rr, y) => `M${cx - rr} ${y}A${rr} ${rr * e} 0 1 0 ${cx + rr} ${y}A${rr} ${rr * e} 0 1 0 ${cx - rr} ${y}Z`
  return <><Path d={oval(r, cy + r * 0.13)} fill="#0b2a2a" opacity={0.16} onPress={onPress} /><Path d={oval(r, cy)} fill={p.ink} onPress={onPress} /><Path d={oval(r * 0.82, cy - r * 0.02)} fill="#ffffff" opacity={0.2} onPress={onPress} /><Path d={oval(r * 0.7, cy)} fill={p.ink} onPress={onPress} />
    {food && [-0.27, 0.27].map(k => <Fragment key={k}><Rect x={cx + r * k - r * 0.22} y={cy - r * 0.24} w={r * 0.44} h={r * 0.3} r={r * 0.1} fill="#fffdf5" /><Path d={`M${cx + r * k - r * 0.26} ${cy - r * 0.13}Q${cx + r * k} ${cy - r * 0.46} ${cx + r * k + r * 0.27} ${cy - r * 0.13}Q${cx + r * k} ${cy - r * 0.23} ${cx + r * k - r * 0.26} ${cy - r * 0.13}Z`} fill={FISH[p.id]} /></Fragment>)}</>
}
export default function Conveyor() {
  const visits = useRecords('./visits', { sort: '-day' }), small = screen.narrow
  const [stack, setStack] = useSaved('stack', ['blue', 'red', 'red', 'green', 'gold', 'red', 'blue'])
  const [prices, setPrices] = useSaved('prices', {})
  const [limit, setLimit] = useSaved('limit', 35)
  const [setup, setSetup] = useState(false)
  const t = useNow(60), of = id => PLATES.find(p => p.id === id), cost = id => prices[id] ?? of(id).price, sum = stack.reduce((a, id) => a + cost(id), 0), over = sum > limit
  const W = screen.width, gap = small ? 150 : 200, r = small ? 58 : 80, n = Math.ceil(W / gap) + 2, belt = small ? 128 : 170, shift = t / 1000 * 26 % (gap * PLATES.length)
  const add = id => setStack([...stack, id].slice(-60)), drop = i => setStack(stack.filter((_, k) => k !== i))
  // Piles of ten stand side by side.
  const piles = []; stack.forEach((id, i) => { if (i % 10 === 0) piles.push([]); piles.at(-1).push([id, i]) })
  const pr = small ? 52 : 82, step = small ? 15 : 22, ph = step * 10 + pr * 1.1, pay = () => { if (stack.length) visits.add({ day: today(), n: stack.length, sum: +sum.toFixed(2) }); setStack([]) }
  const Flow = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Col w="fill" bg="#5b6b70" pad={[0, 10]}><Draw w={W} h={belt} label="Plates going by. Tap one to take it">
        <Rect x={0} y={0} w={W} h={belt} fill="#36454a" />{Array.from({ length: Math.ceil(W / 44) + 2 }, (_, i) => <Line key={i} x1={i * 44 - shift % 44} x2={i * 44 - shift % 44 - 14} y1={0} y2={belt} stroke="#4a5b61" strokeW={2} />)}
        {Array.from({ length: n + PLATES.length }, (_, i) => { const x = i * gap - shift + gap / 2; const p = PLATES[(i * 3) % PLATES.length]; return x > -r && x < W + r ? <Plate key={i} cx={x} cy={belt * 0.54} r={r} p={p} food onPress={() => add(p.id)} /> : null })}
      </Draw></Col>
      <Flow w="fill" grow gap={small ? 14 : 50} pad={small ? [16, 18] : [56, 34]} align={small ? 'stretch' : 'end'} justify="between">
        <Col gap={small ? 10 : 18} w={small ? 'fill' : 430} align="start">
          <Text size={small ? 78 : 128} weight={800} leading={0.88} track={-5} color={over ? 'accent' : 'text'}>€{sum.toFixed(2)}</Text>
          <Text size={small ? 17 : 21} weight={700} color="muted">{stack.length} {stack.length === 1 ? 'plate' : 'plates'}. {over ? `€${(sum - limit).toFixed(2)} past what you said` : `€${(limit - sum).toFixed(2)} to go, about ${Math.floor((limit - sum) / cost('red'))} red`}</Text>
          <Row gap={8} w="fill" wrap>{PLATES.map(p => <Row key={p.id} h={50} gap={9} pad={[0, 16, 0, 12]} radius="pill" bg="surface" onPress={() => add(p.id)} label={`Add a ${p.id} plate`} hover={{ opacity: 0.85 }}><Col w={26} h={26} radius={13} bg={p.ink}><Text> </Text></Col><Text weight={800} size={16}>{cost(p.id).toFixed(2)}</Text><Text color="muted" weight={700}>{stack.filter(s => s === p.id).length || ''}</Text></Row>)}</Row>
          {setup && <Col gap={8} bg="surface" radius="card" pad={16} enter="fade">{PLATES.map(p => <Row key={p.id} w="fill" gap={10}><Col w={20} h={20} radius={10} bg={p.ink}><Text> </Text></Col><Text grow>{p.what}</Text><Stepper value={cost(p.id)} min={0.5} step={0.1} onChange={v => setPrices({ ...prices, [p.id]: +v.toFixed(2) })} /></Row>)}<Row w="fill"><Text grow weight={700}>Stop me at €{limit}</Text><Stepper value={limit} min={5} max={300} step={5} onChange={setLimit} /></Row></Col>}
          <Row gap={8}><Button size="lg" kind="primary" bg="text" onPress={pay} off={!stack.length}>Paid</Button><Button size="lg" kind="quiet" onPress={() => setSetup(!setup)}>{setup ? 'Done' : 'Prices'}</Button>{visits[0] && <Text color="muted" size="sm">Last time €{visits[0].sum.toFixed(2)}</Text>}</Row>
        </Col>
        <Row w={small ? 'fill' : undefined} grow={!small} justify={small ? 'center' : 'end'} align="end" gap={small ? 6 : 18}>
          {piles.slice(-3).map((pile, k) => <Draw key={k} w={pr * 2 + 6} h={ph} label="Your stack. Tap a plate to put it back">{pile.map(([id, i], j) => <Plate key={i} cx={pr + 3} cy={ph - pr * 0.58 - j * step} r={pr} p={of(id)} onPress={() => drop(i)} />)}</Draw>)}
          {!stack.length && <Text size={18} color="muted" weight={700}>Take the first one off the belt</Text>}
        </Row>
      </Flow>
    </Col>
  )
}
