export const page = { title: 'Showcard Writer', icon: 'tag', about: 'Price cards for the window, big enough to read from the street', style: {
  dark: false, colors: { bg: '#fff200', surface: '#ffffff', raised: '#ffe100', line: '#111111', text: '#111111', muted: '#4c4800', accent: '#e4002b', onAccent: '#ffffff' },
  fonts: { body: 'condensed', title: 'display' }, sizes: { sm: 16, md: 18, lg: 22 }, weights: { title: 700, label: 700 }, radius: { control: 0, card: 0 }, line: 2, control: { h: 44, touch: 50, pad: 18 } } }
export const samples = { './cards': [
  { name: 'Blood oranges', price: '2.49', was: '3.20', unit: 'a kilo', shout: 'Just in', look: 0 }, { name: 'Sourdough', price: '4.80', was: '', unit: 'a loaf', shout: '', look: 1 }, { name: 'Wool socks', price: '12.00', was: '18.00', unit: 'a pair', shout: 'Last ones', look: 2 }, { name: 'Eggs, free range', price: '3.10', was: '', unit: 'for ten', shout: 'Local', look: 3 }] }
const LOOKS = [{ bg: '#ffffff', ink: '#e4002b', name: '#111111', burst: '#111111', on: '#fff200' }, { bg: '#111111', ink: '#fff200', name: '#ffffff', burst: '#e4002b', on: '#ffffff' }, { bg: '#e4002b', ink: '#ffffff', name: '#ffffff', burst: '#fff200', on: '#111111' }, { bg: '#0057b8', ink: '#ffffff', name: '#fff200', burst: '#ffffff', on: '#e4002b' }]
const burst = (cx, cy, r, n = 16) => Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n, k = i % 2 ? r * 0.8 : r; return `${i ? 'L' : 'M'}${(cx + Math.cos(a) * k).toFixed(1)} ${(cy + Math.sin(a) * k).toFixed(1)}` }).join('') + 'Z'

// The card is 300 by 400 of its own units, so it prints and shows the same at any size.
function Card3x4({ c, w }) {
  const l = LOOKS[c.look] ?? LOOKS[0], n = Math.max(0, parseFloat(c.price) || 0), [a, b] = n.toFixed(2).split('.'), wide = a.length * 0.47, size = Math.min(214, 178 / wide), was = parseFloat(c.was) || 0, off = was > n && n > 0 ? Math.round((1 - n / was) * 100) : 0
  const wrap = most => (c.name || 'Name').split(' ').reduce((o, t) => { const p = o.at(-1); if (p !== undefined && (p + ' ' + t).length <= most) o[o.length - 1] = p + ' ' + t; else o.push(t); return o }, [])
  const lines = [9, 12, 16, 22, 99].map(wrap).find(o => o.length < 3), ns = Math.min(58, (c.shout || off ? 205 : 262) / Math.max(...lines.map(t => t.length)) / 0.46), x0 = 18, wa = a.length * size * 0.47
  return (
    <Draw w={w} h={w * 4 / 3} view={[300, 400]} bg={l.bg} label={`${c.name}, ${n.toFixed(2)}`}>
      <Rect x={7} y={7} w={286} h={386} stroke={l.name} strokeW={3} />
      {lines.map((t, i) => <Label key={i} x={x0} y={26 + ns * (0.86 + i * 1.04)} size={ns} font="display" color={l.name}>{t}</Label>)}
      <Label x={x0} y={338} size={size} font="display" color={l.ink}>{a}</Label>
      <Label x={x0 + wa + 8} y={338 - size * 0.86 * 0.5} size={size * 0.44} font="display" color={l.ink}>{b}</Label>
      <Label x={x0 + wa + 10} y={336} size={24} weight={700} font="condensed" color={l.name}>{c.unit}</Label>
      {was > 0 && <><Label x={x0} y={376} size={26} weight={600} font="condensed" color={l.name}>{`before ${was.toFixed(2)}`}</Label><Line x1={x0 + 72} y1={373} x2={x0 + 76 + was.toFixed(2).length * 11} y2={360} stroke={l.ink} strokeW={3.5} /></>}
      {(c.shout || off > 0) && <><Path d={burst(246, 298, 42)} fill={l.burst} /><Label x={246} y={299} anchor="center" base="middle" size={c.shout ? Math.min(24, 118 / c.shout.length + 6) : 30} weight={800} font="condensed" color={l.on}>{c.shout || `−${off}%`}</Label></>}
    </Draw>
  )
}

export default function ShowcardWriter() {
  const cards = useRecords('./cards')
  const [at, setAt] = useSaved('at', null)
  const narrow = screen.narrow, c = cards.get(at) ?? cards[0], fresh = () => setAt(cards.add({ name: 'Something new', price: '1.00', was: '', unit: 'each', shout: '', look: cards.length % 4 }))
  if (!c) return <Col w="fill" minH={screen.height} align="center" justify="center" gap={18}><Text font="title" size={48}>The window is empty</Text><Button kind="primary" size="lg" icon="plus" onPress={fresh}>Write a card</Button></Col>
  const put = f => cards.put(c.id, f), n = parseFloat(c.price) || 0, step = d => put({ price: Math.max(0, n + d).toFixed(2) })
  const Line3 = ({ k, t, size = 34, w, ...r }) => <Col grow={!w} w={w} gap={0} border="text" borders="b" borderW={3}><Text size="sm" weight={600} color="muted">{t}</Text><Entry w="fill" size={size} weight={700} h={size * 1.45} label={t} placeholder="none" value={c[k]} onChange={v => put({ [k]: v })} {...r} /></Col>
  const form = (
    <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={narrow ? 16 : 24}>
      <Row w="fill"><Line3 k="name" t="What" size={narrow ? 34 : 48} /></Row>
      <Row w="fill" gap={24} align="end"><Line3 k="price" t="Price" type="number" /><Line3 k="unit" t="For" /></Row>
      <Row gap={8}>{[['Under', () => put({ price: Math.max(0, Math.ceil(n) - 0.01).toFixed(2) })], ['−10', () => step(-0.1)], ['+10', () => step(0.1)]].map(([t, f]) => <Button key={t} kind="outline" label={t === 'Under' ? 'Just under the round price' : `${t} cents`} onPress={f}>{t === 'Under' ? `${Math.max(0, Math.ceil(n) - 0.01).toFixed(2)}` : `${t} c`}</Button>)}</Row>
      <Row w="fill" gap={24} align="end"><Line3 k="was" t="Before" type="number" /><Line3 k="shout" t="In the star" /></Row>
      <Row w="fill" gap={12}>{LOOKS.map((l, i) => <Stack key={i} w={narrow ? 52 : 60} h={narrow ? 52 : 60} bg={l.bg} border="text" borderW={c.look === i ? 6 : 2} align="center" justify="center" onPress={() => put({ look: i })} label={`Colours ${i + 1}`}><Text font="title" size={26} color={l.ink}>9</Text></Stack>)}<Space /><Button kind="quiet" color="text" icon="copy" label="Write another like it" onPress={() => { const { id, ...f } = c; setAt(cards.add(f)) }} /><Button kind="quiet" color="text" icon="trash" label="Throw it away" onPress={() => { cards.remove(c.id); setAt(null) }} /></Row>
    </Col>
  )
  const window2 = (
    <Row w="fill" gap={0} align="end" bg="text"><Scroll dir="x" w="fill" gap={narrow ? 12 : 18} pad={[narrow ? 16 : 48, narrow ? 14 : 18]} align="center">{cards.map(x => <Col key={x.id} onPress={() => setAt(x.id)} label={x.name} border={x.id === c.id ? 'bg' : 'text'} borderW={4}><Card3x4 c={x} w={narrow ? 84 : 102} /></Col>)}<Stack w={narrow ? 84 : 102} h={narrow ? 112 : 136} border="bg" borderW={2} align="center" justify="center" onPress={fresh} label="Write a card"><Icon name="plus" size={30} color="bg" /></Stack></Scroll></Row>
  )
  const cw = narrow ? 270 : Math.min(420, (screen.height - 262) * 0.75)
  return <Col w="fill" minH={screen.height} gap={0} justify="between">{narrow ? <Col w="fill" pad={[18, 22]} gap={24} align="center"><Card3x4 c={c} w={cw} />{form}</Col> : <Row w="fill" pad={[72, 40]} gap={80} align="center"><Card3x4 c={c} w={cw} />{form}</Row>}{window2}</Col>
}
