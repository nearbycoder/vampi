export const page = { title: 'Cheese board', icon: 'pie', about: 'Enough of each, mild to strong', style: {
  dark: true, colors: { bg: '#23282b', surface: '#2d3437', raised: '#394246', line: '#4a5559', text: '#f3efe4', muted: '#a9b3b3', accent: '#f0c75e', onAccent: '#23282b' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 4, card: 6 }, sizes: { md: 16, sm: 14 } } }
export const samples = { './cheeses': [
  { name: 'Chèvre log', kind: 'Goat', bite: 1, ink: '#faf7ee', rind: '#c9ccc6', go: 'Honey, thyme' }, { name: 'Brie de Meaux', kind: 'Soft', bite: 2, ink: '#f7e8b8', rind: '#efeade', go: 'Grapes' }, { name: 'Comté, 18 months', kind: 'Hard', bite: 3, ink: '#f0c766', rind: '#9a6b34', go: 'Walnuts' },
  { name: 'Ogleshield', kind: 'Washed', bite: 4, ink: '#f3b45c', rind: '#cf6c33', go: 'Pickled onions' }, { name: 'Stilton', kind: 'Blue', bite: 5, ink: '#f1e6c4', rind: '#a98b62', go: 'Pear, port' }] }
const KINDS = { Goat: ['#faf7ee', '#c9ccc6'], Soft: ['#f7e8b8', '#efeade'], Hard: ['#f0c766', '#9a6b34'], Washed: ['#f3b45c', '#cf6c33'], Blue: ['#f1e6c4', '#a98b62'] }
const MEAL = { 'After dinner': 60, 'With drinks': 90, 'As the meal': 170 }
const BITE = ['', 'Mild', 'Gentle', 'Nutty', 'Strong', 'Fierce']

// Wedges lie round the board in eating order, starting at six o'clock.
function Board({ size, list, grams, at, onPick }) {
  const c = size / 2, R = c * 0.8, gap = 7, each = 360 / Math.max(1, list.length), len = Math.max(0.68, Math.min(1, 0.68 + grams / 900)), pt = (r, a) => [c + Math.cos(a * Math.PI / 180) * r, c + Math.sin(a * Math.PI / 180) * r]
  return (
    <Draw w={size} h={size} label="The board">
      <Circle cx={c} cy={c + 8} r={c - 10} fill="#0f1213" opacity={0.5} />
      <Circle cx={c} cy={c} r={c - 8} fill={{ from: '#a9743f', via: '#96622f', to: '#7b4d22', angle: 100 }} />
      {[0.93, 0.78, 0.55, 0.36].map(k => <Circle key={k} cx={c - c * 0.04} cy={c} r={(c - 8) * k} stroke="#6b411b" strokeW={1.2} opacity={0.35} />)}
      {list.map((x, i) => {
        const a = 90 + i * each + gap / 2, b = a + each - gap, m = (a + b) / 2, on = at === x.id, [ox, oy] = pt(on ? R * 0.17 : R * 0.1, m), r = R * len, big = b - a > 178
        const P = (rr, d) => { const [px, py] = pt(rr, d); return `${(px + ox - c).toFixed(1)} ${(py + oy - c).toFixed(1)}` }
        const arc = (rr) => big ? `L${P(rr, a)}A${rr} ${rr} 0 0 1 ${P(rr, m)}A${rr} ${rr} 0 0 1 ${P(rr, b)}` : `L${P(rr, a)}A${rr} ${rr} 0 0 1 ${P(rr, b)}`
        const [lx, ly] = pt(r * 0.62, m), dots = x.kind === 'Blue' ? 11 : x.kind === 'Hard' ? 4 : 0
        return (
          <Fragment key={x.id}>
            <Path d={`M${ox} ${oy + 5}${arc(r)}Z`} fill="#3a2410" opacity={0.45} onPress={() => onPick(x.id)} />
            <Path d={`M${ox} ${oy}${arc(r)}Z`} fill={x.rind} onPress={() => onPick(x.id)} />
            <Path d={`M${ox} ${oy}${arc(r - 9)}Z`} fill={x.ink} onPress={() => onPick(x.id)} />
            {Array.from({ length: dots }, (_, k) => { const [dx, dy] = pt(r * (k % 2 ? 0.3 + (k * 37 % 18) / 100 : 0.8 + (k * 37 % 12) / 100), a + 6 + (k * 0.618 % 1) * (b - a - 12)); return <Circle key={k} cx={dx + ox - c} cy={dy + oy - c} r={2 + (k % 3) * 1.4} fill={x.kind === 'Blue' ? '#3f6377' : '#d59f3c'} opacity={0.75} /> })}
            <Label x={lx + ox - c} y={ly + oy - c - 2} anchor="center" size={size > 400 ? 17 : 13} weight={600} color="#2a1c0c">{x.name.split(/[ ,]/)[0]}</Label>
            <Label x={lx + ox - c} y={ly + oy - c + (size > 400 ? 17 : 13)} anchor="center" size={size > 400 ? 14 : 12} color="#4a3518">{`${grams} g`}</Label>
          </Fragment>)
      })}
    </Draw>
  )
}
export default function Cheese() {
  const all = useRecords('./cheeses'), list = all.filter(c => !c.off).sort((a, b) => a.bite - b.bite), off = all.filter(c => c.off), small = screen.narrow
  const [guests, setGuests] = useSaved('guests', 6)
  const [meal, setMeal] = useSaved('meal', 'After dinner')
  const [at, setAt] = useState(null)
  const [name, setName] = useState('')
  const [kind, setKind] = useState('Hard')
  const total = guests * MEAL[meal], grams = list.length ? Math.max(40, Math.round(total / list.length / 10) * 10) : 0, Flow = small ? Col : Row
  const add = () => { if (name.trim()) { all.add({ name: name.trim(), kind, bite: { Goat: 1, Soft: 2, Hard: 3, Washed: 4, Blue: 5 }[kind], ink: KINDS[kind][0], rind: KINDS[kind][1], go: '' }); setName('') } }
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={small ? 18 : 70} pad={small ? [16, 20] : [48, 36]}>
      <Board size={small ? 358 : Math.min(640, screen.height - 70)} list={list} grams={grams} at={at} onPick={id => setAt(at === id ? null : id)} />
      <Col w={small ? 'fill' : 420} gap={small ? 18 : 24}>
        <Col gap={8}>
          <Text size={small ? 36 : 48} font="title" leading={1.08}>{total < 1000 ? `${total} grams` : `${+(total / 1000).toFixed(2)} kilos`} for {guests}</Text>
          <Text color="muted">{list.length ? `${grams} g of each. ${list.length > 6 ? 'More than six and nobody remembers any.' : list.length < 3 ? 'Three makes it a board.' : 'Out of the cold an hour before.'}` : 'Put something on the board.'}</Text>
        </Col>
        <Row w="fill" gap={14}><Text grow>Guests</Text><Stepper value={guests} min={1} max={60} onChange={setGuests} /></Row>
        <Choice wide value={meal} options={Object.keys(MEAL)} onChange={setMeal} />
        <Col gap={0}>
          {list.map((c, i) => (
            <Col key={c.id} gap={8} border="line" borders="t" pad={[0, 10]} onPress={() => setAt(at === c.id ? null : c.id)} motion="smooth" label={c.name}>
              <Row w="fill" gap={12}><Text italic color="accent" w={20}>{i + 1}</Text><Text grow weight={600} lines={1}>{c.name}</Text><Text size="sm" color="muted">{BITE[c.bite]}</Text></Row>
              {at === c.id && <Row w="fill" gap={10} pad={[0, 0, 4, 32]} enter="fade"><Input grow placeholder="Goes with" value={c.go} onChange={go => all.put(c.id, { go })} /><Button size="sm" kind="quiet" icon="minus" label="Milder" off={c.bite < 2} onPress={() => all.put(c.id, { bite: c.bite - 1 })} /><Button size="sm" kind="quiet" icon="plus" label="Stronger" off={c.bite > 4} onPress={() => all.put(c.id, { bite: c.bite + 1 })} /><Button size="sm" onPress={() => { all.put(c.id, { off: true }); setAt(null) }}>Take off</Button></Row>}
              {at !== c.id && c.go && <Text size="sm" color="muted" italic>{`       ${c.go}`}</Text>}
            </Col>))}
        </Col>
        <Row w="fill" gap={8}><Input grow placeholder="Another cheese" value={name} onChange={setName} onEnter={add} /><Select value={kind} options={Object.keys(KINDS)} onChange={setKind} /><Button kind="primary" icon="plus" label="Put it on" onPress={add} /></Row>
        {off.length > 0 && <Row w="fill" gap={8} wrap>{off.map(c => <Button key={c.id} size="sm" kind="outline" icon="plus" onPress={() => all.put(c.id, { off: false })}>{c.name}</Button>)}<Button size="sm" kind="quiet" onPress={() => off.forEach(c => all.remove(c.id))}>Forget these</Button></Row>}
      </Col>
    </Flow>
  )
}
