export const page = { title: 'Cupping', icon: 'activity', about: 'Pull the points until the shape tastes right', style: {
  dark: false, colors: { bg: '#d7ddd8', surface: '#e6ebe6', raised: '#c8d0ca', line: '#9caaa1', text: '#16211b', muted: '#506057', accent: '#ff4f1f', onAccent: '#16211b' },
  fonts: { body: 'mono', title: 'mono' }, radius: { control: 0, card: 0 }, sizes: { md: 14, sm: 12.5, xs: 11 } } }
const AXES = ['Aroma', 'Acidity', 'Sweetness', 'Body', 'Clean cup', 'Finish', 'Balance', 'Fruit']
export const samples = { './cups': [
  { id: 'c1', name: 'Guji, natural', from: 'Ethiopia', ink: '#ff4f1f', v: [8.5, 7.5, 8.5, 6.5, 7, 7.5, 7.5, 9.2], note: 'Blueberry, jasmine, a little boozy as it cools' },
  { id: 'c2', name: 'Pink Bourbon', from: 'Colombia', ink: '#1f6b4a', v: [8, 8.5, 8, 7, 8.8, 8, 8.5, 7.5], note: 'Red apple, panela, very tidy' },
  { id: 'c3', name: 'Mandheling', from: 'Sumatra', ink: '#27408f', v: [7, 5.5, 7, 9, 6, 7.5, 7, 5.5], note: 'Cedar, dark chocolate, heavy' }] }
const INKS = ['#ff4f1f', '#1f6b4a', '#27408f', '#8a2a6b', '#a56a00', '#16211b'], LO = 4, HI = 10
const mean = v => v.reduce((a, x) => a + x, 0) / v.length, score = c => mean(c.v) * 8 + 20 // of a hundred, as cuppers count

function Radar({ size, cup, over, onPull }) {
  const c = size / 2, R = c - (size > 400 ? 88 : 76), dir = i => (i * 45 - 90) * Math.PI / 180, at = (v, i) => { const r = (v - LO) / (HI - LO) * R; return [c + Math.cos(dir(i)) * r, c + Math.sin(dir(i)) * r] }
  const pull = e => { const x = e.x - e.w / 2, y = e.y - e.h / 2, i = Math.round(((Math.atan2(y, x) * 180 / Math.PI + 450) % 360) / 45) % 8; onPull(i, Math.max(LO, Math.min(HI, Math.round((LO + (x * Math.cos(dir(i)) + y * Math.sin(dir(i))) / R * (HI - LO)) * 4) / 4))) }
  return (
    <Draw w={size} h={size} label="Drag a point in or out" cursor="crosshair" onPress={pull} onDrag={pull}>
      {[5, 6, 7, 8, 9, 10].map(v => <Poly key={v} closed points={AXES.map((_, i) => at(v, i))} stroke="line" strokeW={v === 10 ? 1.5 : 0.8} dash={v === 10 ? undefined : [2, 4]} />)}
      {AXES.map((n, i) => { const [x, y] = at(10, i), k = Math.cos(dir(i)), [lx, ly] = [x + k * 14, y + Math.sin(dir(i)) * 22]; return <Fragment key={n}><Line x1={c} y1={c} x2={x} y2={y} stroke="line" strokeW={0.8} /><Label x={lx} y={ly - 1} anchor={Math.abs(k) < 0.1 ? 'center' : k > 0 ? 'start' : 'end'} base="middle" size={size > 400 ? 12.5 : 11} color="muted">{n}</Label></Fragment> })}
      {over && <Poly closed points={over.v.map(at)} stroke={over.ink} strokeW={1.5} dash={[5, 5]} />}
      <Poly closed points={cup.v.map(at)} fill={cup.ink} opacity={0.82} motion="smooth" />
      {cup.v.map((v, i) => { const [x, y] = at(v, i); return <Circle key={i} cx={x} cy={y} r={6} fill="bg" stroke="text" strokeW={2} motion="smooth" /> })}
      {[6, 8, 10].map(v => <Label key={v} x={c + 5} y={at(v, 0)[1] + 13} size={11} color="text">{String(v)}</Label>)}
    </Draw>
  )
}
export default function Cupping() {
  const cups = useRecords('./cups'), small = screen.narrow
  const [at, setAt] = useSaved('at', 'c1')
  const [against, setAgainst] = useState('c2')
  const cup = cups.get(at) ?? cups[0], over = against !== cup?.id ? cups.get(against) : null, order = [...cups].sort((a, b) => score(b) - score(a))
  const fresh = () => setAt(cups.add({ name: 'Unnamed cup', from: '', ink: INKS[cups.length % INKS.length], v: AXES.map(() => 7), note: '' }))
  const Flow = small ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} gap={0} align="stretch">
      <Col w={small ? 'fill' : 300} border="text" borders={small ? 'b' : 'r'} pad={small ? 0 : [0, 28]} justify="between">
        <Col gap={0}>
          {!small && <Row pad={[24, 0, 20, 24]}><Text weight={700} size={18}>Cupping table</Text></Row>}
          {order.map((c, i) => (
            <Row key={c.id} w="fill" h={small ? 46 : 62} pad={[small ? 16 : 24, 0]} gap={12} bg={c.id === cup.id ? 'text' : undefined} onPress={() => setAt(c.id)} label={c.name}>
              <Col w={10} h={10} bg={c.ink}><Text> </Text></Col>
              <Col grow gap={0}><Text lines={1} weight={700} color={c.id === cup.id ? 'bg' : 'text'}>{c.name}</Text>{!small && <Text size="xs" color={c.id === cup.id ? 'line' : 'muted'} lines={1}>{c.from || 'Origin unknown'}</Text>}</Col>
              <Text size={17} weight={700} color={c.id === cup.id ? 'bg' : 'text'}>{score(c).toFixed(1)}</Text>
            </Row>))}
          {cups.length < 10 && <Row h={46} pad={[small ? 16 : 24, 0]} gap={10} onPress={fresh}><Icon name="plus" size={14} /><Text>Pour another</Text></Row>}
        </Col>
      </Col>
      {!cup ? <Col grow pad={60}><Empty icon="coffee" title="No cups on the table" /></Col> : (
        <Col grow={!small} pad={small ? [16, 14, 32, 16] : [48, 36]} gap={small ? 12 : 8}>
          <Row w="fill" align="start" gap={16}>
            <Col grow gap={0}><Entry label="Coffee" value={cup.name} size={small ? 22 : 30} weight={700} onChange={name => cups.put(cup.id, { name })} /><Entry label="Origin" placeholder="Where from" value={cup.from} color="muted" onChange={from => cups.put(cup.id, { from })} /></Col>
            <Text size={small ? 48 : 84} weight={700} leading={0.9} track={-3}>{score(cup).toFixed(1)}</Text>
          </Row>
          <Flow w="fill" align="center" gap={small ? 12 : 36}>
            <Radar size={small ? 358 : Math.min(560, screen.height - 210)} cup={cup} over={over} onPull={(i, v) => cups.put(cup.id, { v: cup.v.map((x, k) => k === i ? v : x) })} />
            <Col w={small ? 'fill' : undefined} grow={!small} gap={0}>
              {AXES.map((n, i) => { const d = over ? cup.v[i] - over.v[i] : 0; return <Row key={n} w="fill" h={small ? 30 : 34} border="line" borders="b"><Text grow size="sm">{n}</Text>{over && Math.abs(d) > 0.2 && <Text size="sm" color="muted" w={52} align="end">{d > 0 ? '+' : ''}{d.toFixed(1)}</Text>}<Text weight={700} w={48} align="end">{cup.v[i].toFixed(2).replace(/0$/, '')}</Text></Row> })}
            </Col>
          </Flow>
          <Row w="fill" gap={10} wrap={small}><Input grow w={small ? 356 : undefined} placeholder="What it tastes of" value={cup.note} onChange={note => cups.put(cup.id, { note })} />
            <Select value={over ? against : null} placeholder="Compare with" options={[{ value: null, label: 'Nothing' }, ...cups.filter(c => c.id !== cup.id).map(c => ({ value: c.id, label: c.name }))]} onChange={setAgainst} />
            <Button kind="quiet" icon="trash" label="Throw this cup out" onPress={() => cups.remove(cup.id)} /></Row>
        </Col>)}
    </Flow>
  )
}
