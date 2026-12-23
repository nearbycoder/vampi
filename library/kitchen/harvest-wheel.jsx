export const page = { title: 'In season', icon: 'leaf', about: 'A year of vegetables and fruit, month by month', style: {
  dark: false, colors: { bg: '#eef3e6', surface: '#ffffff', raised: '#dfe8d2', line: '#c3d0b2', text: '#1d2b16', muted: '#5c6e50', accent: '#c4472b', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 10, card: 0 } } }
// For a temperate northern garden. `from` and `to` are months; `to` may lie past the new year.
export const samples = { './crops': [
  ['Purple sprouting', 2, 4, '#6a4a86'], ['Rhubarb', 3, 6, '#d8576b'], ['Asparagus', 4, 6, '#6f9a3b'], ['Radishes', 4, 9, '#d63a5c'], ['Peas', 6, 7, '#7dbb42'], ['Strawberries', 6, 7, '#e2303a'], ['Broad beans', 6, 8, '#9cc060'], ['Courgettes', 6, 9, '#3f7d3a'], ['Cherries', 6, 7, '#9c1c36'], ['Tomatoes', 7, 10, '#e4492e'],
  ['Sweetcorn', 8, 9, '#f0bd2c'], ['Plums', 8, 9, '#5f3a7a'], ['Blackberries', 8, 10, '#392552'], ['Apples', 9, 14, '#c23b30'], ['Squash', 9, 14, '#e8872b'], ['Pears', 9, 13, '#b9b53a'], ['Leeks', 10, 16, '#83a66a'], ['Parsnips', 11, 15, '#d9bf85'], ['Sprouts', 11, 14, '#5f8f3c'], ['Celeriac', 10, 15, '#c9b58c'], ['Kale', 11, 15, '#2f5f45'], ['Red cabbage', 10, 14, '#7c2b5e']].map(([name, from, to, ink]) => ({ name, from, to, ink })) }

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const has = (c, m) => (m >= c.from && m <= c.to) || (m + 12 >= c.from && m + 12 <= c.to), until = c => MONTHS[(c.to - 1) % 12], INKS = ['#c4472b', '#6f9a3b', '#e8872b', '#5f3a7a', '#d8576b', '#2f5f45']

// White letters on a dark ink, dark ones on a pale ink.
const on = ink => [1, 3, 5].reduce((a, k, i) => a + (parseInt(ink.slice(k, k + 2), 16) / 255) ** 2.2 * [0.21, 0.72, 0.07][i], 0) > 0.18 ? '#1d2b16' : '#ffffff'

function Wheel({ size, crops, m, at, onMonth }) {
  const c = size / 2, out = c - 26, inner = size * 0.17, each = (out - inner - 6) / Math.max(1, crops.length), a = k => (k - 1) * 30 - 90, xy = (r, d) => [c + Math.cos(d * Math.PI / 180) * r, c + Math.sin(d * Math.PI / 180) * r]
  const pick = e => { const d = (Math.atan2(e.y - e.h / 2, e.x - e.w / 2) * 180 / Math.PI + 450) % 360; onMonth(Math.floor(d / 30) + 1) }
  const [x1, y1] = xy(out + 2, a(m)), [x2, y2] = xy(out + 2, a(m + 1))
  return (
    <Draw w={size} h={size} onPress={pick} onDrag={pick} cursor="pointer" label="Turn to a month">
      <Path d={`M${c} ${c}L${x1} ${y1}A${out + 2} ${out + 2} 0 0 1 ${x2} ${y2}Z`} fill="surface" />
      {MONTHS.map((n, i) => { const [p, q] = xy(inner, a(i + 1)), [r, s] = xy(out, a(i + 1)), [t, u] = xy(out + 14, a(i + 1) + 15); return <Fragment key={n}><Line x1={p} y1={q} x2={r} y2={s} stroke="line" strokeW={1} /><Label x={t} y={u} anchor="center" base="middle" size={size > 400 ? 14 : 12} weight={i + 1 === m ? 700 : 500} color={i + 1 === m ? 'accent' : 'muted'}>{n.slice(0, 3)}</Label></Fragment> })}
      {crops.map((k, i) => <Arc key={k.id} cx={c} cy={c} r={out - 4 - each * (i + 0.5)} from={a(k.from) + 2} to={a(k.to + 1) - 2} stroke={k.ink} strokeW={Math.max(3, each * (at === k.id ? 0.95 : 0.62))} opacity={at ? (at === k.id ? 1 : 0.25) : has(k, m) ? 1 : 0.36} motion="smooth" />)}
      <Label x={c} y={c} anchor="center" base="middle" size={size * 0.085} weight={600}>{MONTHS[m - 1].slice(0, 3)}</Label>
    </Draw>
  )
}
export default function Season() {
  const crops = useRecords('./crops'), small = screen.narrow
  const [m, setM] = useState(+today().slice(5, 7))
  const [at, setAt] = useState(null)
  const [name, setName] = useState('')
  const step = d => { setM((m + d + 11) % 12 + 1); setAt(null) }
  useKey('left', () => step(-1)); useKey('right', () => step(1))
  const here = crops.filter(c => has(c, m)), fresh = here.filter(c => (c.from - 1) % 12 + 1 === m), last = here.filter(c => (c.to - 1) % 12 + 1 === m), one = crops.get(at)
  const add = () => { if (name.trim()) { setAt(crops.add({ name: name.trim(), from: m, to: m + 1, ink: INKS[crops.length % INKS.length] })); setName('') } }
  const Flow = small ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={small ? 20 : 60} pad={small ? [16, 18] : [48, 24]}>
      <Wheel size={small ? 358 : Math.min(720, screen.height - 60, screen.width - 460)} crops={crops} m={m} at={at} onMonth={k => { setM(k); setAt(null) }} />
      <Col w={small ? 'fill' : 380} gap={small ? 16 : 22}>
        <Row w="fill" gap={4}><Text size={small ? 44 : 60} weight={600} leading={1} track={-2} grow>{MONTHS[m - 1]}</Text><Button kind="quiet" icon="chevron-left" label="Month before" onPress={() => step(-1)} /><Button kind="quiet" icon="chevron-right" label="Month after" onPress={() => step(1)} /></Row>
        <Text color="muted" size={16} leading={1.5}>{[fresh.length && `New: ${fresh.map(c => c.name.toLowerCase()).join(', ')}.`, last.length && `Last chance: ${last.map(c => c.name.toLowerCase()).join(', ')}.`].filter(Boolean).join(' ') || 'Nothing arrives and nothing leaves this month.'}</Text>
        <Grid cols={2} gap={[20, 2]}>{here.map(c => <Row key={c.id} w="fill" h={small ? 42 : 34} gap={10} onPress={() => setAt(at === c.id ? null : c.id)}><Col w={5} h={20} radius={3} bg={c.ink}><Text> </Text></Col><Text grow lines={1} size={17} weight={at === c.id ? 700 : 500}>{c.name}</Text></Row>)}</Grid>
        {!here.length && <Text>Live off the store cupboard.</Text>}
        {one ? (
          <Col gap={10} border="line" borders="t" pad={[14, 0, 0, 0]} enter="fade">
            <Row w="fill"><Text grow weight={600}>{one.name}, until {until(one)}</Text><Button kind="quiet" size="sm" icon="trash" label={`Remove ${one.name}`} onPress={() => { crops.remove(at); setAt(null) }} /></Row>
            <Row w="fill" gap={3}>{MONTHS.map((n, i) => <Col key={n} grow h={34} align="center" justify="center" radius={5} bg={has(one, i + 1) ? one.ink : 'raised'} label={n} onPress={() => { const k = i + 1, len = (k - ((one.from - 1) % 12 + 1) + 12) % 12; crops.put(at, len === 0 || has(one, k) ? { from: k, to: Math.max(k, k + (one.to - one.from) - (k - one.from + 12) % 12) } : { to: one.from + len }) }}><Text size={12} weight={600} color={has(one, i + 1) ? on(one.ink) : 'muted'}>{n[0]}</Text></Col>)}</Row>
          </Col>
        ) : <Input placeholder={`Something else in ${MONTHS[m - 1]}`} value={name} onChange={setName} onEnter={add} end={<Icon name="plus" size={18} label="Add it" onPress={add} />} />}
      </Col>
    </Flow>
  )
}
