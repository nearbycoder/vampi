export const page = { title: 'Gelato balance', icon: 'snow', about: 'Sugar, fat and solids, before you churn', style: {
  dark: false, colors: { bg: '#e3f3dc', surface: '#ffffff', raised: '#cfe8c5', line: '#a5cb98', text: '#1f3320', muted: '#54704f', accent: '#ef5d84', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'didone' }, radius: { control: 14, card: 20 } } }
// Per 100 g: fat, sugar, other solids, how much its sugar softens the ice against table sugar.
const STUFF = { Milk: [3.6, 0, 8.8, 5], Cream: [35, 0, 5.5, 3], 'Milk powder': [1, 0, 95, 50], Sugar: [0, 100, 0, 100], Dextrose: [0, 92, 0, 175], 'Egg yolk': [27, 0, 22, 0], 'Pistachio paste': [52, 7, 38, 7], 'Dark chocolate': [38, 29, 32, 29], Strawberries: [0.3, 6, 3, 10], Lemon: [0, 2.5, 6, 4], Water: [0, 0, 0, 0] }
export const samples = { './mixes': [
  { id: 'm1', name: 'Pistachio', ink: '#b4c86a', parts: { Milk: 610, Cream: 90, 'Milk powder': 38, Sugar: 135, Dextrose: 35, 'Pistachio paste': 92 } }, { id: 'm2', name: 'Fior di latte', ink: '#fffaf0', parts: { Milk: 620, Cream: 175, 'Milk powder': 40, Sugar: 125, Dextrose: 40 } },
  { id: 'm3', name: 'Strawberry', ink: '#f28aa0', parts: { Strawberries: 560, Water: 180, Sugar: 180, Dextrose: 60, Lemon: 20 } }, { id: 'm4', name: 'Dark chocolate', ink: '#5b3220', parts: { Milk: 640, Cream: 60, 'Dark chocolate': 150, 'Milk powder': 20, Sugar: 95, Dextrose: 35 } }] }
const GOAL = [['Fat', 6, 12, 20], ['Sugar', 16, 22, 34], ['All solids', 32, 42, 56], ['Softness', 20, 28, 42]], INKS = ['#b4c86a', '#fffaf0', '#f28aa0', '#5b3220', '#f6c64f', '#b79be0', '#8fd3d6']
const figures = p => { const all = Object.values(p).reduce((a, b) => a + b, 0) || 1, by = i => Object.entries(p).reduce((a, [k, g]) => a + g * (STUFF[k]?.[i] ?? 0) / 100, 0) / all * 100, f = by(0), s = by(1); return [f, s, f + s + by(2), by(3)] }

function Tub({ size, ink }) {
  const c = size / 2, dark = ink === '#5b3220'
  return (
    <Draw w={size} h={size * 0.86} view={[200, 172]}>
      <Path d="M28 70L44 158Q46 168 58 168H142Q154 168 156 158L172 70Z" fill="surface" stroke="line" strokeW={1.5} /><Path d="M33 98L41 142H159L167 98Z" fill="accent" />
      <Path d="M24 74C12 44 46 42 54 40C58 14 92 8 112 14C136 4 160 22 154 42C182 40 188 62 176 74C168 86 150 80 142 84C126 94 112 82 98 86C82 94 70 80 54 84C40 88 28 84 24 74Z" fill={ink} stroke={ink === '#fffaf0' ? 'line' : undefined} strokeW={1} motion="smooth" />
      {['M44 60C66 44 98 70 122 50', 'M74 36C92 24 116 40 140 32', 'M66 72C96 60 130 78 160 60'].map((d, i) => <Path key={i} d={d} stroke={dark ? '#ffffff' : '#1f3320'} strokeW={4} opacity={0.13} />)}
      <Path d="M150 6L128 58" stroke="#c9d8d0" strokeW={6} /><Path d="M156 -4L146 14" stroke="#c9d8d0" strokeW={13} />
    </Draw>
  )
}
function Tube({ name, v, lo, hi, top, h, w }) {
  const good = v >= lo && v <= hi, y = x => h - Math.min(top, x) / top * h
  return (
    <Col w={w} align="center" gap={8}>
      <Text size={w < 80 ? 18 : 24} weight={600} color={good ? 'text' : 'accent'}>{v.toFixed(1)}</Text>
      <Draw w={w} h={h} label={`${name}: ${v.toFixed(1)}`}><Rect x={w / 2 - 17} y={0} w={34} h={h} r={17} fill="surface" /><Rect x={w / 2 - 30} y={y(hi)} w={60} h={y(lo) - y(hi)} r={8} fill="raised" /><Rect x={w / 2 - 17} y={y(v)} w={34} h={h - y(v)} r={17} fill={good ? '#5da44f' : 'accent'} motion="smooth" /><Line x1={w / 2 - 30} x2={w / 2 + 30} y1={y(hi)} y2={y(hi)} stroke="muted" strokeW={1.5} /><Line x1={w / 2 - 30} x2={w / 2 + 30} y1={y(lo)} y2={y(lo)} stroke="muted" strokeW={1.5} /></Draw>
      <Text size="sm" color="muted" align="center">{name}</Text>
    </Col>
  )
}
export default function Gelato() {
  const mixes = useRecords('./mixes'), small = screen.narrow
  const [at, setAt] = useSaved('at', 'm1')
  const m = mixes.get(at) ?? mixes[0], fresh = () => setAt(mixes.add({ name: 'New flavour', ink: INKS[mixes.length % INKS.length], parts: { Milk: 650, Cream: 130, 'Milk powder': 35, Sugar: 130, Dextrose: 30 } }))
  if (!m) return <Col w="fill" minH={screen.height} align="center" justify="center"><Button kind="primary" size="lg" icon="plus" onPress={fresh}>First flavour</Button></Col>
  const f = figures(m.parts), sorbet = !m.parts.Milk && !m.parts.Cream, goal = sorbet ? [['Fat', 0, 3, 20], ['Sugar', 24, 31, 40], ['All solids', 27, 36, 56], ['Softness', 26, 36, 48]] : GOAL, total = Object.values(m.parts).reduce((a, b) => a + b, 0), put = p => mixes.put(m.id, { parts: p })
  const off = goal.map(([n, lo, hi], i) => f[i] < lo ? [n, -1] : f[i] > hi ? [n, 1] : null).filter(Boolean), tell = { 'Fat-1': 'Thin on the tongue. More cream or paste.', Fat1: 'Greasy, and slow to melt. Swap cream for milk.', 'Sugar-1': 'Not sweet enough, and it will freeze hard.', Sugar1: 'Too sweet. Take sugar out, not dextrose.', 'All solids-1': 'Icy. Milk powder or fruit fixes it.', 'All solids1': 'Sandy and heavy. Add milk or water.', 'Softness-1': 'Hard as a brick. Trade some sugar for dextrose.', Softness1: 'It will never set. Less dextrose.' }
  const scale = k => put(Object.fromEntries(Object.entries(m.parts).map(([n, g]) => [n, Math.max(1, Math.round(g * k))]))), rest = Object.keys(STUFF).filter(k => !(k in m.parts)), Flow = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={small ? [16, 16] : [56, 32]} gap={small ? 16 : 24}>
      <Row w="fill" gap={small ? 14 : 26} wrap>{mixes.map(x => <Row key={x.id} h={38} gap={9} onPress={() => setAt(x.id)}><Col w={18} h={18} radius={9} bg={x.ink} border={x.id === m.id ? 'text' : 'line'} borderW={2}><Text> </Text></Col><Text size={17} weight={x.id === m.id ? 700 : 500} color={x.id === m.id ? 'text' : 'muted'}>{x.name}</Text></Row>)}{mixes.length < 12 && <Button kind="quiet" size="sm" icon="plus" label="New flavour" onPress={fresh} />}</Row>
      <Flow w="fill" gap={small ? 18 : 56} grow align={small ? 'stretch' : 'center'}>
        <Col w={small ? 'fill' : 500} gap={small ? 14 : 22} align={small ? 'center' : 'start'}>
          <Row w="fill" gap={18} align="center"><Tub size={small ? 130 : 210} ink={m.ink} /><Col grow gap={2}><Entry label="Flavour" value={m.name} font="title" size={small ? 30 : 44} onChange={name => mixes.put(m.id, { name })} /><Text color={off.length ? 'accent' : 'muted'} size={small ? 15 : 17} weight={500} leading={1.4}>{off.length ? tell[off[0].join('')] : 'In balance. It will scoop straight from the freezer.'}</Text></Col></Row>
          <Row w="fill" justify="between">{goal.map(([n, lo, hi, top], i) => <Tube key={n} name={n} v={f[i]} lo={lo} hi={hi} top={top} h={small ? 150 : 250} w={small ? 78 : 112} />)}</Row>
        </Col>
        <Col w={small ? 'fill' : undefined} grow={!small} gap={small ? 10 : 12} bg="surface" radius="card" pad={small ? 16 : 28}>
          {Object.entries(m.parts).map(([k, g]) => <Row key={k} w="fill" gap={12} h={small ? 40 : 38}><Text w={small ? 104 : 128} lines={1} weight={500}>{k}</Text><Col grow><Slider value={g} min={0} max={STUFF[k][2] > 9 || k === 'Dextrose' || k === 'Sugar' || k === 'Lemon' ? 300 : 800} step={k === 'Milk' || k === 'Water' ? 10 : 1} onChange={v => put({ ...m.parts, [k]: v })} label={k} /></Col><Text w={52} align="end" weight={600}>{g} g</Text><Icon name="minus" size={14} color="muted" label={`Leave out ${k}`} onPress={() => put(Object.fromEntries(Object.entries(m.parts).filter(e => e[0] !== k)))} /></Row>)}
          <Row w="fill" gap={6} wrap>{rest.map(k => <Row key={k} h={34} pad={[11, 0]} radius="control" bg="bg" onPress={() => put({ ...m.parts, [k]: k === 'Milk' || k === 'Water' || k === 'Strawberries' ? 300 : 40 })}><Text size="sm" weight={500}>+ {k}</Text></Row>)}</Row>
          <Row w="fill" gap={8} border="line" borders="t" pad={[14, 0, 0, 0]}><Text grow size={18} weight={600}>{total} g</Text><Button size="sm" onPress={() => scale(0.5)}>Half</Button><Button size="sm" onPress={() => scale(1000 / (total || 1))}>To 1 kg</Button><Button size="sm" kind="quiet" icon="palette" label="Another colour" onPress={() => mixes.put(m.id, { ink: INKS[(INKS.indexOf(m.ink) + 1) % INKS.length] })} /><Button size="sm" kind="quiet" icon="trash" label="Delete this flavour" onPress={() => mixes.remove(m.id)} /></Row>
        </Col>
      </Flow>
    </Col>
  )
}
