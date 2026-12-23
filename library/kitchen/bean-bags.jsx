export const page = { title: 'Beans', icon: 'bag', about: 'Which bag is at its best this morning', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f1f1ef', line: '#dededa', text: '#101010', muted: '#6a6a66', accent: '#101010', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 999, card: 14 } } }
export const samples = { './bags': [
  { name: 'Kochere', from: 'Ethiopia, washed', roast: today(-15), grams: 145, size: 250, ink: '#ff7d3b', mark: 0, dose: 18 }, { name: 'La Palma', from: 'Colombia, honey', roast: today(-9), grams: 232, size: 250, ink: '#7ac5ff', mark: 1, dose: 18 },
  { name: 'Night shift', from: 'Espresso blend', roast: today(-4), grams: 1000, size: 1000, ink: '#1d3bff', mark: 2, dose: 19 }, { name: 'Kirinyaga', from: 'Kenya, washed', roast: today(-37), grams: 60, size: 250, ink: '#ff5fa0', mark: 3, dose: 16 }, { name: 'Decaf Huila', from: 'Colombia, sugar cane', roast: today(-22), grams: 180, size: 250, ink: '#b8e05a', mark: 4, dose: 17 }] }
const INKS = ['#ff7d3b', '#7ac5ff', '#1d3bff', '#ff5fa0', '#b8e05a', '#ffd02e', '#8f7bff'], age = b => Math.max(0, Math.round((new Date(today()) - new Date(b.roast)) / 864e5)), dark = c => ['#1d3bff'].includes(c)
const state = b => { const a = age(b); return b.grams < b.dose ? ['Empty', 9] : a < 7 ? [`Rest ${7 - a} more ${7 - a === 1 ? 'day' : 'days'}`, 3] : a <= 21 ? ['At its best', 0] : a <= 35 ? ['Drink up', 1] : ['Fading', 2] }

// Every bag carries one plain figure in place of a label.
function Bag({ b, w, on, onPress }) {
  const h = w * 1.5, k = b.grams / b.size, top = h * 0.19, ink = dark(b.ink) ? '#ffffff' : '#101010', c = w / 2, m = h * 0.5, r = w * 0.24, sag = (1 - k) * h * 0.13
  return (
    <Col w={w} gap={10} onPress={onPress} label={`${b.name}, ${state(b)[0]}`} motion="spring">
      <Draw w={w} h={h}>
        <Path d={`M${w * 0.06} ${top + sag}L${w * 0.03} ${h * 0.94}Q${w * 0.03} ${h * 0.99} ${w * 0.1} ${h * 0.99}H${w * 0.9}Q${w * 0.97} ${h * 0.99} ${w * 0.97} ${h * 0.94}L${w * 0.94} ${top + sag}Z`} fill={b.ink} motion="smooth" />
        <Path d={`M${w * 0.06} ${top + sag}L${w * 0.09} ${h * 0.06 + sag}H${w * 0.91}L${w * 0.94} ${top + sag}Z`} fill={b.ink} /><Path d={`M${w * 0.06} ${top + sag}L${w * 0.09} ${h * 0.06 + sag}H${w * 0.91}L${w * 0.94} ${top + sag}Z`} fill="#000000" opacity={0.13} />
        <Rect x={w * 0.05} y={h * 0.03 + sag} w={w * 0.9} h={h * 0.035} r={2} fill="#101010" />
        <Circle cx={w * 0.8} cy={top + sag + h * 0.07} r={w * 0.028} stroke={ink} strokeW={1.4} />
        {b.mark % 5 === 0 && <Circle cx={c} cy={m} r={r} fill={ink} />}{b.mark % 5 === 1 && <Path d={`M${c - r} ${m + r}A${r * 2} ${r * 2} 0 0 1 ${c + r} ${m - r}V${m + r}Z`} fill={ink} />}{b.mark % 5 === 2 && [0, 1, 2].map(i => <Rect key={i} x={c - r} y={m - r + i * r * 0.78} w={r * 2} h={r * 0.42} fill={ink} />)}
        {b.mark % 5 === 3 && <Poly closed points={[[c, m - r], [c + r, m + r], [c - r, m + r]]} fill={ink} />}{b.mark % 5 === 4 && <><Arc cx={c} cy={m} r={r * 0.8} from={0} to={359} stroke={ink} strokeW={r * 0.36} /><Circle cx={c} cy={m} r={r * 0.22} fill={ink} /></>}
        <Label x={w * 0.1} y={h * 0.86} size={Math.max(12, w * 0.085)} weight={600} color={ink}>{b.name}</Label><Label x={w * 0.1} y={h * 0.93} size={Math.max(11, w * 0.066)} color={ink}>{`${b.grams} g`}</Label>
      </Draw>
      <Col w="fill" h={3} bg={on ? 'text' : 'line/0'}><Text> </Text></Col>
    </Col>
  )
}
function Life({ b }) {
  return (
    <Draw w="fill" h={64} label="Days since the roast">{({ w }) => { const x = d => Math.min(45, d) / 45 * (w - 2) + 1, a = age(b)
      return <><Rect x={0} y={24} w={w} h={12} r={6} fill="raised" /><Rect x={x(7)} y={24} w={x(21) - x(7)} h={12} fill={b.ink} /><Rect x={x(21)} y={24} w={x(35) - x(21)} h={12} fill={b.ink} opacity={0.35} /><Line x1={x(a)} x2={x(a)} y1={16} y2={44} stroke="text" strokeW={3} />
        <Label x={Math.max(20, Math.min(w - 30, x(a)))} y={11} anchor="center" size={13} weight={600}>{`day ${a}`}</Label>{[[7, 'Rested', 'center'], [21, 'Peak ends', 'center'], [35, 'Flat', 'center']].map(([d, n, an]) => <Label key={n} x={x(d)} y={58} anchor={an} size={12} color="muted">{n}</Label>)}</>
    }}</Draw>
  )
}
export default function Beans() {
  const bags = useRecords('./bags'), small = screen.narrow
  const [at, setAt] = useState(null)
  const list = [...bags].sort((a, b) => state(a)[1] - state(b)[1] || age(b) - age(a)), b = bags.get(at) ?? list[0], put = f => bags.put(b.id, f)
  const w = small ? 146 : Math.min(200, (screen.width - 112 - 26 * Math.max(4, list.length - 1)) / Math.max(5, list.length)), cups = b ? Math.floor(b.grams / b.dose) : 0
  const fresh = () => setAt(bags.add({ name: 'New beans', from: '', roast: today(), grams: 250, size: 250, ink: INKS[bags.length % INKS.length], mark: bags.length, dose: 18 }))
  const all = bags.reduce((a, x) => a + Math.floor(x.grams / x.dose), 0)
  return (
    <Col w="fill" minH={screen.height} justify="between" gap={small ? 20 : 28} pad={[0, small ? 20 : 44]}>
      <Row w="fill" pad={[small ? 18 : 56, 0]} gap={16} align="start"><Text size={small ? 32 : 54} weight={600} leading={1.02} track={-2} grow>{b ? (state(b)[1] === 0 ? `Open ${b.name}` : state(b)[1] === 3 ? `Leave ${b.name} be` : `Finish ${b.name}`) : 'No beans in the house'}</Text>{bags.length < 12 && <Button icon="plus" size="lg" onPress={fresh}>Bag</Button>}</Row>
      <Scroll dir="x" w="fill" gap={small ? 14 : 26} pad={[small ? 18 : 56, 0]} align="end">{list.map(x => <Bag key={x.id} b={x} w={w} on={x.id === b.id} onPress={() => setAt(x.id)} />)}</Scroll>
      {b && (
        <Grid cols={small ? 1 : ['fill', 'fill', 230]} gap={small ? 20 : 56} pad={[small ? 18 : 56, 0]} align="start">
          <Col gap={4}>
            <Entry label="Name" size={28} weight={600} value={b.name} onChange={name => put({ name })} /><Entry label="Origin" placeholder="Where from, how washed" color="muted" value={b.from} onChange={from => put({ from })} />
            <Row gap={8} pad={[0, 10, 0, 0]}>{INKS.map(c => <Col key={c} w={26} h={26} radius={c === b.ink ? 6 : 13} bg={c} label="Colour" motion="spring" onPress={() => put(c === b.ink ? { mark: b.mark + 1 } : { ink: c })}><Text> </Text></Col>)}</Row>
          </Col>
          <Col gap={10}><Row w="fill"><Text size={20} weight={600} grow>{state(b)[0]}</Text><Button kind="quiet" size="sm" icon="minus" label="Roasted earlier" onPress={() => put({ roast: today(-age(b) - 1) })} /><Button kind="quiet" size="sm" icon="plus" label="Roasted later" off={age(b) < 1} onPress={() => put({ roast: today(-age(b) + 1) })} /></Row><Life b={b} /></Col>
          <Col gap={10}>
            <Row w="fill" h={54} radius="pill" bg="text" justify="center" gap={10} opacity={cups ? 1 : 0.4} onPress={() => cups && put({ grams: b.grams - b.dose })}><Icon name="coffee" color="bg" /><Text color="bg" weight={600} size={16}>Brew {b.dose} g</Text></Row>
            <Row w="fill"><Text grow>{cups} {cups === 1 ? 'cup' : 'cups'} left</Text><Stepper value={b.dose} min={7} max={60} onChange={dose => put({ dose })} /></Row>
            <Row w="fill" gap={4}><Button size="sm" kind="quiet" onPress={() => put({ grams: b.size, roast: today() })}>Bought again</Button><Space /><Button size="sm" kind="quiet" icon="trash" label="Throw the bag away" onPress={() => bags.remove(b.id)} /></Row>
          </Col>
        </Grid>)}
      <Row w="fill" pad={[small ? 18 : 56, 0]}><Text size="sm" color="muted">{bags.length ? `${all} cups in the house` : 'Add the bag you bought last'}</Text></Row>
    </Col>
  )
}
