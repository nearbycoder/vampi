export const page = { title: 'Returns Desk', icon: 'undo', about: 'Three questions lead from the counter to the right answer', style: {
  dark: false, colors: { bg: '#f1efe9', surface: '#ffffff', raised: '#e2ded3', line: '#c9c3b4', text: '#15241f', muted: '#5d6a63', accent: '#f2542d', onAccent: '#ffffff', deep: '#0e3b34', mint: '#bfe3d4' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { sm: 14, md: 16, lg: 20 }, radius: { control: 10, card: 14 }, control: { h: 44, touch: 50, pad: 18 } } }
export const samples = { './back': [{ day: today(), what: 'Desk lamp', sum: 64, why: 'Broken', end: 'Repair' }, { day: today(), what: 'Linen shirt, M', sum: 79, why: 'Does not fit', end: 'Exchange' }, { day: today(-1), what: 'Throw, grey', sum: 48, why: 'Changed their mind', end: 'Refund' }, { day: today(-1), what: 'Kettle', sum: 55, why: 'Broken', end: 'Refund' }, { day: today(-3), what: 'Boots, 41', sum: 160, why: 'Does not fit', end: 'Exchange' }, { day: today(-4), what: 'Candle holder', sum: 22, why: 'Changed their mind', end: 'Voucher' }] }
const ASK = [
  { q: 'What is wrong?', key: 'why', options: ['Broken', 'Does not fit', 'Changed their mind'] }, { q: 'How long ago?', key: 'age', options: ['Within 30 days', 'Within 2 years', 'Longer'] }, { q: 'Receipt?', key: 'proof', options: ['Yes', 'Found by card', 'None'] }]
const ENDS = ['Refund', 'Exchange', 'Voucher', 'Repair', 'Sorry, no']
// The shop's rules, in the order they are tried.
const rule = a => {
  if (a.proof === 'None') return a.why === 'Broken' && a.age !== 'Longer' ? ['Repair', 'We mend it, but without proof there is no money back.'] : a.age === 'Within 30 days' ? ['Voucher', 'Without a receipt, a voucher at today’s price.'] : ['Sorry, no', 'Nothing shows that it came from us.']
  if (a.why === 'Broken') return a.age === 'Within 30 days' ? ['Refund', 'Broken within 30 days: all of it back, or a new one.'] : a.age === 'Within 2 years' ? ['Repair', 'Under guarantee. If it cannot be mended in two weeks, refund it.'] : ['Sorry, no', 'The guarantee has ended. Offer a repair at cost.']
  if (a.age === 'Within 30 days') return a.why === 'Does not fit' ? ['Exchange', 'Another size, or the money back if there is none.'] : ['Refund', 'Unused and within 30 days: the money back the way it was paid.']
  return a.age === 'Within 2 years' && a.why === 'Does not fit' ? ['Voucher', 'Too late for money. A voucher if it was never worn.'] : ['Sorry, no', 'The 30 days have passed.']
}

export default function ReturnsDesk() {
  const back = useRecords('./back')
  const [a, setA] = useState({})
  const [what, setWhat] = useState('')
  const [price, setPrice] = useState('')
  const narrow = screen.narrow, step = ASK.findIndex(k => !a[k.key]), over = step < 0, [end, words] = over ? rule(a) : [null, ''], day = back.where({ day: today() }), paid = back.filter(b => b.end === 'Refund').reduce((s, b) => s + b.sum, 0)
  const pick = (i, o) => { const next = {}; ASK.forEach((k, j) => { if (j < i) next[k.key] = a[k.key] }); setA({ ...next, [ASK[i].key]: o }) }, reset = () => { setA({}); setWhat(''); setPrice('') }
  const keep = () => { back.add({ day: today(), what: what.trim() || 'Something', sum: Math.max(0, parseFloat(price) || 0), why: a.why, end }); reset() }
  const N = 4, W = narrow ? 354 : screen.width - 96, H = narrow ? 560 : 400
  const node = (c, r, of) => narrow ? { x: (r + 0.5) * W / of, y: 62 + c * (H - 100) / (N - 1) } : { x: 100 + c * (W - 200) / (N - 1), y: 70 + (r + 0.5) * (H - 80) / of }
  const col = c => c < 3 ? ASK[c].options : ENDS, on = (c, o) => c < 3 ? a[ASK[c].key] === o : end === o, link = (p, q) => narrow ? `M${p.x} ${p.y + 20}C${p.x} ${(p.y + q.y) / 2 + 6} ${q.x} ${(p.y + q.y) / 2 + 6} ${q.x} ${q.y - 20}` : `M${p.x + 82} ${p.y}C${(p.x + q.x) / 2 + 20} ${p.y} ${(p.x + q.x) / 2 - 20} ${q.y} ${q.x - 82} ${q.y}`
  const pw = narrow ? 106 : 164, wEnd = narrow ? 68 : 164
  const map = (
    <Stack w={W} h={H}>
      <Draw x={0} y={0} w={W} h={H}>
        {[0, 1, 2].flatMap(c => col(c).flatMap((o, i) => col(c + 1).map((q, j) => <Path key={`${c}${i}${j}`} d={link(node(c, i, col(c).length), node(c + 1, j, col(c + 1).length))} stroke="line" strokeW={1.2} opacity={0.7} />)))}
        {[0, 1, 2].map(c => { const i = col(c).findIndex(o => on(c, o)), j = col(c + 1).findIndex(o => on(c + 1, o)); return i >= 0 && j >= 0 ? <Path key={c} d={link(node(c, i, col(c).length), node(c + 1, j, col(c + 1).length))} stroke="accent" strokeW={5} /> : null })}
      </Draw>
      {!narrow && [0, 1, 2, 3].map(c => <Text key={c} x={node(c, 0, 1).x - 82} y={4} w={200} weight={600} size={19} color={c === (over ? 3 : step) ? 'accent' : 'text'}>{c < 3 ? ASK[c].q : 'So'}</Text>)}
      {narrow && [0, 1, 2].map(c => <Text key={c} x={0} y={node(c, 0, 3).y - 54} weight={600} color={c === step ? 'accent' : 'text'}>{ASK[c].q}</Text>)}
      {[0, 1, 2, 3].flatMap(c => col(c).map((o, i) => { const p = node(c, i, col(c).length), me = on(c, o), open = c < 3 && (over || c <= step), w = c === 3 ? wEnd : pw; return (
        <Stack key={c + o} x={p.x - w / 2} y={p.y - 24} w={w} h={48} radius={c === 3 ? 24 : 10} align="center" justify="center" bg={me ? 'accent' : c === 3 ? 'raised' : 'surface'} border={me ? 'accent' : c === step ? 'text' : 'line'} borderW={c === step ? 2 : 1.2} opacity={open || c === 3 ? 1 : 0.75} onPress={open ? () => pick(c, o) : undefined} label={o} motion="smooth">
          <Text weight={600} size={narrow ? (c === 3 ? 12 : 13.5) : 16} leading={1.15} align="center" color={me ? 'onAccent' : 'text'}>{o}</Text></Stack>) }))}
    </Stack>
  )
  const verdict = (
    <Row w="fill" bg={over ? 'deep' : 'raised'} radius={14} pad={narrow ? 18 : [30, 22]} gap={narrow ? 14 : 30} wrap={narrow} align="center" motion="smooth">
      <Col grow minW={narrow ? 300 : 0} gap={4}><Text size={narrow ? 34 : 46} weight={600} leading={1.05} color={over ? 'mint' : 'text'}>{over ? end : ASK[step].q}</Text><Text color={over ? '#ffffff' : 'muted'} size={17}>{over ? words : 'Follow the line from left to right.'}</Text></Col>
      {over && <Row gap={10} wrap={narrow}><Row h={46} pad={[14, 0]} radius={10} bg="#ffffff"><Entry w={narrow ? 150 : 170} color="#15241f" placeholder="Article" label="Article" value={what} onChange={setWhat} /></Row><Row h={46} pad={[14, 0]} radius={10} bg="#ffffff"><Entry w={64} type="number" color="#15241f" placeholder="Price" label="Price" value={price} onChange={setPrice} onEnter={keep} /></Row><Button kind="primary" size="lg" onPress={keep}>Write it down</Button></Row>}
      {step !== 0 && <Button kind="quiet" color={over ? '#ffffff' : 'text'} icon="refresh" label="Start again" onPress={reset} />}
    </Row>
  )
  const why = ASK[0].options.map(o => [o, back.filter(b => b.why === o).length]), most = Math.max(1, ...why.map(x => x[1]))
  const book = (
    <Row w="fill" gap={narrow ? 24 : 70} align="start" wrap={narrow}>
      <Col w={narrow ? 354 : 330} gap={10}><Text weight={600} size="lg">Why things come back</Text>{why.map(([o, n]) => <Row key={o} w="fill" gap={12}><Text w={150} size={15}>{o}</Text><Col w={Math.round(n / most * 130) + 2} h={16} bg="deep" radius={3} motion="smooth" /><Text size={15}>{n}</Text></Row>)}<Text color="muted" size="sm">€{paid} paid back in all</Text></Col>
      <Col grow minW={narrow ? 354 : 0} gap={0}><Row w="fill" pad={[0, 4]}><Text weight={600} size="lg" grow>Came back lately</Text><Text color="muted">{day.length} today</Text></Row>{back.toReversed().slice(0, 5).map(b => <Row key={b.id} w="fill" h={42} gap={12} border="line" borders="t"><Text grow lines={1}>{b.what}</Text><Text color="muted" w={86}>{b.end}</Text><Text w={52} align="right">€{b.sum}</Text><Icon name="close" size={15} color="muted" label={`Remove ${b.what}`} onPress={() => back.remove(b.id)} /></Row>)}</Col>
    </Row>
  )
  return <Col w="fill" minH={screen.height} pad={narrow ? [18, 20] : [48, 34]} gap={narrow ? 22 : 24}>{map}{verdict}{book}</Col>
}
