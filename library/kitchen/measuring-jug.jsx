export const page = { title: 'Measuring jug', icon: 'ruler', about: 'Fill the jug, read it in anything', style: {
  dark: false, colors: { bg: '#fafafa', surface: '#ffffff', raised: '#efefef', line: '#dcdcdc', text: '#161616', muted: '#6b6b6b', accent: '#d81e1e', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'condensed' }, radius: { control: 8, card: 0 } } }

// Grams in a millilitre, and how it looks in the glass.
const STUFF = [['Water', 1, '#cfe6f2'], ['Plain flour', 0.53, '#f1e9d8'], ['White sugar', 0.85, '#f4f4f1'], ['Brown sugar', 0.93, '#c08a52'], ['Icing sugar', 0.5, '#ececf2'], ['Butter', 0.96, '#f6dc7c'], ['Olive oil', 0.92, '#c9c03f'], ['Honey', 1.42, '#e2951f'], ['Milk', 1.03, '#f8f4ea'], ['Rice', 0.8, '#ebe5d2'], ['Rolled oats', 0.4, '#d9c39a'], ['Cocoa', 0.42, '#6d4029'], ['Table salt', 1.2, '#eef0f1'], ['Ground almonds', 0.4, '#e6d2ac']]
const MAX = 1000, UNITS = [['g', 'grams', 1], ['oz', 'ounces', 28.35], ['lb', 'pounds', 453.6]], CUPS = [['cups', 236.6], ['tbsp', 14.79], ['tsp', 4.93], ['fl oz', 29.57]]
const neat = n => n >= 100 ? Math.round(n) : n >= 10 ? +n.toFixed(1) : +n.toFixed(2)
const frac = n => { const q = Math.round(n * 4) / 4, w = Math.floor(q); return (w || q === 0 ? w : '') + ['', '¼', '½', '¾'][(q - w) * 4] }

function Jug({ ml, ink, w, h, onSet }) {
  const top = 46, foot = h - 26, L = w * 0.1, R = w * 0.74, slope = w * 0.07, y = v => foot - 8 - v / MAX * (foot - top - 34), x = (side, yy) => side < 0 ? L + slope * (yy - top) / (foot - top) : R - slope * (yy - top) / (foot - top)
  const set = e => onSet(Math.max(0, Math.min(MAX, Math.round((foot - 8 - e.y) / (foot - top - 34) * MAX / 5) * 5)))
  const at = y(ml)
  return (
    <Draw w={w} h={h} onDrag={set} onPress={set} label={`The jug holds ${ml} millilitres`} cursor="ns-resize">
      <Path d={`M${x(1, top + 40)} ${top + 40}C${w * 0.99} ${top + 20} ${w * 0.99} ${foot - 70} ${x(1, foot - 80)} ${foot - 70}`} stroke="line" strokeW={w * 0.062} />
      <Path d={`M${x(1, top + 40)} ${top + 40}C${w * 0.99} ${top + 20} ${w * 0.99} ${foot - 70} ${x(1, foot - 80)} ${foot - 70}`} stroke="bg" strokeW={w * 0.05} />
      <Path d={`M${L - 26} ${top - 10}Q${L + 2} ${top + 4} ${L} ${top + 26}L${x(-1, foot)} ${foot - 12}q2 12 14 12H${x(1, foot) - 14}q12 0 14 -12L${R} ${top - 10}Z`} fill="surface" stroke="line" strokeW={3} />
      {ml > 0 && <Poly closed points={[[x(-1, at) + 5, at], [x(1, at) - 5, at], [x(1, foot) - 7, foot - 6], [x(-1, foot) + 7, foot - 6]]} fill={ink} />}
      {ml > 0 && <Line x1={x(-1, at) + 6} x2={x(1, at) - 6} y1={at} y2={at} stroke="text" strokeW={2} opacity={0.6} />}
      {Array.from({ length: 20 }, (_, i) => (i + 1) * 50).map(v => <Fragment key={v}><Line x1={L + w * 0.13} x2={L + w * (v % 100 ? 0.19 : 0.25)} y1={y(v)} y2={y(v)} stroke="accent" strokeW={v % 100 ? 1.5 : 2.5} />{v % 100 === 0 && <Label x={L + w * 0.27} y={y(v)} base="middle" size={17} weight={600} font="condensed" color="accent">{String(v)}</Label>}</Fragment>)}
      {w > 400 && [1, 2, 3, 4].map(c => <Fragment key={c}><Line x1={R - w * 0.2} x2={R - w * 0.1} y1={y(c * 236.6)} y2={y(c * 236.6)} stroke="accent" strokeW={2.5} /><Label x={R - w * 0.22} y={y(c * 236.6)} anchor="end" base="middle" size={17} weight={600} font="condensed" color="accent">{c === 1 ? '1 cup' : `${c} cups`}</Label></Fragment>)}
    </Draw>
  )
}
function Read({ n, unit, on, onType }) {
  const [typed, setTyped] = useState(null)
  return (
    <Col gap={0} border="text" borders="t" pad={[10, 0, 16, 0]}>
      <Entry label={unit} type="number" value={typed ?? String(n)} size={on ? 58 : 40} font="condensed" weight={600} onChange={v => { setTyped(v); const x = parseFloat(v); if (x >= 0) onType(x) }} onEnter={() => setTyped(null)} />
      <Text size="sm" color="muted">{unit}</Text>
    </Col>
  )
}
export default function Measure() {
  const [ml, setMl] = useSaved('ml', 350)
  const [what, setWhat] = useSaved('what', 'Plain flour')
  const [turn, setTurn] = useState(0)
  const small = screen.narrow, [, dense, ink] = STUFF.find(s => s[0] === what) ?? STUFF[0], g = ml * dense, Flow = small ? Col : Row
  const cups = frac(ml / 236.6), cup = ml > 0 && ml < 266 ? 'cup' : 'cups' // up to one, as one says it
  const drag = v => { setMl(v); setTurn(turn + 1) }, hold = v => setMl(Math.max(0, Math.min(MAX, Math.round(v * 10) / 10)))
  useKey('up', () => drag(Math.min(MAX, ml + 5))); useKey('down', () => drag(Math.max(0, ml - 5)))
  const jug = <Jug ml={ml} ink={ink} w={small ? 350 : 520} h={small ? 390 : 690} onSet={drag} />
  return (
    <Flow w="fill" minH={screen.height} gap={small ? 8 : 70} pad={small ? [20, 18] : [64, 40]} align={small ? 'center' : 'center'} justify="center">
      {small && <Text size={44} font="condensed" weight={600} leading={1}>{cups} {cup} of {what.toLowerCase()}</Text>}
      {jug}
      <Col w={small ? 'fill' : undefined} grow={!small} gap={small ? 18 : 26}>
        {!small && <Text size={62} font="condensed" weight={600} leading={1}>{cups} {cup} of {what.toLowerCase()} {cup === 'cup' ? 'weighs' : 'weigh'} {Math.round(g)} grams</Text>}
        <Grid cols={3} gap={[18, 6]}>
          {UNITS.map(([u, name, k]) => <Read key={u + turn + what} n={neat(g / k)} unit={name} onType={v => hold(v * k / dense)} />)}
        </Grid>
        <Grid cols={small ? 2 : 4} gap={[18, 6]}>{CUPS.map(([u, k]) => <Read key={u + turn + what} n={neat(ml / k)} unit={u} onType={v => hold(v * k)} />)}</Grid>
        <Row w="fill" wrap gap={6}>{STUFF.map(([n, , c]) => <Row key={n} h={small ? 40 : 34} gap={8} pad={[9, 0]} radius="control" bg={n === what ? 'text' : 'raised'} onPress={() => setWhat(n)}><Col w={14} h={14} radius={7} bg={c} border="line"><Text> </Text></Col><Text size="sm" weight={500} color={n === what ? 'bg' : 'text'}>{n}</Text></Row>)}</Row>
      </Col>
    </Flow>
  )
}
