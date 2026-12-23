export const page = { title: 'Campaign Funnel', icon: 'mail', about: 'Pull at a mailing and see what it would sell', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#eaeefd', line: '#c5cffa', text: '#1a35e0', muted: '#5568d8', accent: '#1a35e0', onAccent: '#ffffff', ghost: '#1a35e0/12' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { sm: 13, md: 15 }, radius: { control: 0, card: 0 } } }
export const samples = { './mailings': [
  { name: 'Winter coats are in', day: today(-21), sent: 4820, open: 41, click: 9.5, buy: 12, basket: 118, cost: 240 }, { name: 'Free hemming in January', day: today(-9), sent: 4904, open: 36, click: 6.2, buy: 21, basket: 64, cost: 240 }, { name: 'The last thirty pairs', day: today(6), sent: 5010, open: 45, click: 12, buy: 9, basket: 92, cost: 240, plan: true }] }
const STEPS = [['open', 'open it', 80], ['click', 'of those click', 40], ['buy', 'of those buy', 50]], num = n => Math.round(n).toLocaleString('en-GB')
const flow = m => { const o = m.sent * m.open / 100, c = o * m.click / 100, b = c * m.buy / 100; return [m.sent, o, c, b] }
// Heights on a root scale, or the last step would be a hair.
const tall = (v, sent) => Math.sqrt(v / Math.max(1, sent))

function Funnel({ m, ghost, h, onPull }) {
  const f = flow(m), g = ghost && flow(ghost), narrow = screen.narrow
  const pull = e => { const x = narrow ? e.y / e.h : e.x / e.w, off = Math.abs((narrow ? e.x / e.w : e.y / e.h) - 0.5) * 2, k = Math.max(1, Math.min(3, Math.round(x * 3))), v = Math.min(1, off / 0.94) ** 2 * m.sent; const [key, , top] = STEPS[k - 1]; onPull(key, Math.max(0.5, Math.min(top, +(v / Math.max(1, f[k - 1]) * 100).toFixed(1)))) }
  return (
    <Draw w="fill" h={h} label="Funnel, pull the edge of a step" onDrag={pull} onPress={pull} cursor="grab">
      {({ w }) => {
        const L = narrow ? h : w, B = narrow ? w : h, mid = B / 2, half = (v, s) => tall(v, s) * B * 0.47, at = i => 1 + (L - 2) * i / 3, P = (a, b) => narrow ? `${b.toFixed(1)} ${a.toFixed(1)}` : `${a.toFixed(1)} ${b.toFixed(1)}`
        const body = (l, s) => { const ys = l.map(v => half(v, s)); let d = `M${P(at(0), mid - ys[0])}`; for (let i = 1; i < 4; i++) { const c = (at(i - 1) + at(i)) / 2; d += `C${P(c, mid - ys[i - 1])} ${P(c, mid - ys[i])} ${P(at(i), mid - ys[i])}` } d += `L${P(at(3), mid + ys[3])}`; for (let i = 2; i >= 0; i--) { const c = (at(i + 1) + at(i)) / 2; d += `C${P(c, mid + ys[i + 1])} ${P(c, mid + ys[i])} ${P(at(i), mid + ys[i])}` } return d + 'Z' }
        return <>
          <Path d={body(f, m.sent)} fill="accent" />
          {g && <Path d={body(g, ghost.sent)} stroke="accent" strokeW={1.5} dash={[5, 5]} />}
          {[1, 2, 3].map(i => { const y = half(f[i], m.sent), x = Math.min(L - 10, at(i)); return [-1, 1].map(s => <Circle key={i + '' + s} cx={narrow ? mid + s * y : x} cy={narrow ? x : mid + s * y} r={9} fill="bg" stroke="accent" strokeW={3} />) })}
        </>
      }}
    </Draw>
  )
}

export default function CampaignFunnel() {
  const all = useRecords('./mailings').by('day')
  const [at, setAt] = useSaved('at', null)
  const narrow = screen.narrow, m = all.get(at) ?? all.at(-1), i = all.findIndex(x => x.id === m?.id), before = i > 0 ? all[i - 1] : null
  const fresh = () => setAt(all.add({ name: 'New mailing', day: today(7), sent: all.at(-1)?.sent ?? 1000, open: 35, click: 8, buy: 12, basket: 80, cost: 240, plan: true }))
  if (!m) return <Col w="fill" minH={screen.height} align="center" justify="center" gap={16}><Text size={30} weight={700}>No mailings yet</Text><Button kind="primary" onPress={fresh}>Plan the first</Button></Col>
  const f = flow(m), made = f[3] * m.basket - m.cost, was = before ? flow(before)[3] * before.basket - before.cost : null, put = x => all.put(m.id, x)
  const mark = STEPS.map(([k, t], n) => <Col key={k} grow gap={0} align={narrow ? 'start' : n === 2 ? 'end' : 'center'}><Text size={narrow ? 25 : 40} weight={700} leading={1.1} track={-1} lines={1}>{num(f[n + 1])}</Text><Text color="muted">{m[k]}% {t}</Text></Col>)
  const list = (
    <Row w="fill" gap={0} border="text" borders="tb" borderW={2} align="stretch" wrap={narrow}>
      {all.slice(-4).map((x, k) => <Col key={x.id} grow minW={narrow ? 180 : 0} pad={[14, 12]} gap={2} bg={x.id === m.id ? 'accent' : undefined} onPress={() => setAt(x.id)} label={x.name} border="line" borders={k && !narrow ? 'l' : ''}><Text weight={600} lines={1} color={x.id === m.id ? 'onAccent' : 'text'}>{x.name}</Text><Text size="sm" color={x.id === m.id ? 'onAccent' : 'muted'}>{x.plan ? 'Planned' : 'Sent'} {x.day.slice(8)}.{x.day.slice(5, 7)}., {num(flow(x)[3])} sales</Text></Col>)}
      <Row pad={[18, 14]} onPress={fresh} label="Plan another mailing" hover={{ bg: 'raised' }}><Icon name="plus" size={20} /></Row>
    </Row>
  )
  const Amount = ({ k, t }) => <Col gap={0} grow={narrow} minW={narrow ? 104 : 0}><Text color="muted" size="sm">{t}</Text><Row gap={0}><Entry w={narrow ? 74 : 92} size={24} weight={700} type="number" label={t} value={String(m[k])} onChange={v => put({ [k]: Math.max(0, parseFloat(v) || 0) })} /></Row></Col>
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [18, 18] : [48, 36]} gap={narrow ? 20 : 26} justify="between">
      {list}
      <Row w="fill" align="end" gap={narrow ? 12 : 40} wrap={narrow}>
        <Col grow gap={6} minW={narrow ? 354 : 0}><Entry w="fill" size={narrow ? 34 : 58} h={narrow ? 46 : 74} weight={800} label="Subject" value={m.name} onChange={v => put({ name: v })} /><Text color="muted">{m.plan ? 'Pull the white handles to try other rates.' : 'What it did. Pull a handle to correct a rate.'}{before ? ` The dotted line is “${before.name}”.` : ''}</Text></Col>
        <Col gap={0} align={narrow ? 'start' : 'end'}><Text size={narrow ? 54 : 76} weight={800} leading={1} track={-2}>{made < 0 ? '−' : ''}€{num(Math.abs(made))}</Text><Text color="muted">left after the cost{was !== null ? `, ${made >= was ? 'up' : 'down'} €${num(Math.abs(made - was))}` : ''}</Text></Col>
      </Row>
      {narrow ? <Row w="fill" gap={14} align="stretch"><Col w={210}><Funnel m={m} ghost={before} h={380} onPull={(k, v) => put({ [k]: v })} /></Col><Col grow h={380} justify="between" pad={[64, 0, 0, 0]}>{mark}</Col></Row>
        : <Col w="fill" gap={12}><Funnel m={m} ghost={before} h={270} onPull={(k, v) => put({ [k]: v })} /><Row w="fill" gap={0}><Col w={0} />{mark}</Row></Col>}
      <Row w="fill" gap={narrow ? 12 : 48} align="end" wrap={narrow}><Amount k="sent" t="Letters sent" /><Amount k="basket" t="Basket, €" /><Amount k="cost" t="Cost, €" /><Space /><Button kind={m.plan ? 'primary' : 'plain'} onPress={() => put({ plan: !m.plan, day: m.plan ? today() : m.day })}>{m.plan ? 'It went out today' : 'Sent'}</Button><Button kind="quiet" icon="trash" label="Remove this mailing" onPress={() => { all.remove(m.id); setAt(null) }} /></Row>
    </Col>
  )
}
