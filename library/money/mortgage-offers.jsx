export const page = { title: 'Mortgage Offers', icon: 'bank', about: 'What each offer costs by the year you move out', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#eef1f1', line: '#0b0b0b', text: '#0b0b0b', muted: '#666b6b', accent: '#00d1b2', onAccent: '#0b0b0b' },
  fonts: { body: 'sans', title: 'condensed' }, radius: { control: 0, card: 0 }, line: 1 } }
export const samples = { './offers': [
  { name: 'Town bank', rate: 3.62, fee: 1900, fixed: 10, later: 4.9 }, { name: 'Lindenbank, no fee', rate: 3.89, fee: 0, fixed: 10, later: 4.9 }, { name: 'Direct lender', rate: 3.35, fee: 4200, fixed: 5, later: 5.2 },
] }
const eur = n => Math.round(n).toLocaleString('en-US').replaceAll(',', ' ')
// Interest and fees up to a year, and the payment while the rate is fixed.
const cost = (o, loan, years, until) => {
  let left = loan, sum = o.fee, first = 0
  for (let m = 0; m < until * 12 && left > 0; m++) {
    const i = (m < o.fixed * 12 ? o.rate : o.later) / 1200, n = years * 12 - m, pay = i ? left * i / (1 - (1 + i) ** -n) : left / n
    if (!m) first = pay
    sum += left * i; left -= pay - left * i
  }
  return { sum, first, left: Math.max(0, left) }
}

export default function MortgageOffers() {
  const offers = useRecords('./offers')
  const [loan, setLoan] = useSaved('loan', 320000)
  const [years, setYears] = useSaved('years', 25)
  const [until, setUntil] = useSaved('until', 10)
  const narrow = screen.narrow, stay = Math.min(until, years), list = offers.map(o => ({ ...o, ...cost(o, loan, years, stay) })).sort((a, b) => a.sum - b.sum), best = list[0], most = Math.max(1, ...list.map(o => o.sum))
  const wins = Array.from({ length: years }, (_, i) => { const at = offers.map(o => ({ id: o.id, s: cost(o, loan, years, i + 1).sum })).sort((a, b) => a.s - b.s)[0]; return at?.id })
  const set = (id, k) => v => offers.put(id, { [k]: k === 'name' ? v : Math.max(0, parseFloat(v) || 0) })
  const Row1 = ({ t, id, k, v, unit }) => <Row w="fill" h={36} border="line" borders="t"><Text size={13} color="muted" grow lines={1}>{t}</Text><Entry w={64} align="right" type="number" label={t} value={String(v)} onChange={set(id, k)} /><Text w={18} align="right" color="muted">{unit}</Text></Row>
  const Offer = ({ o, i }) => (
    <Col w={narrow ? 296 : 'fill'} gap={0} motion="spring">
      <Row w="fill" h={12} gap={0}><Col w={`${Math.max(4, o.sum / most * 100)}%`} h={12} bg={i ? 'text' : 'accent'} motion="smooth" /></Row>
      <Row w="fill" pad={[0, 14, 0, 0]} gap={6}><Entry grow label="Bank" size={19} weight={700} value={o.name} onChange={set(o.id, 'name')} /><Icon name="trash" size={16} color="muted" label={`Remove ${o.name}`} onPress={() => offers.remove(o.id)} /></Row>
      <Text font="title" size={narrow ? 88 : list.length > 3 ? 92 : 124} weight={600} leading={1.05} track={-3} lines={1}>{eur(o.sum)}</Text>
      <Text color="muted" lines={1}>{i ? `${eur(o.sum - best.sum)} more than the cheapest` : 'cheapest if you leave then'}</Text>
      <Space h={18} />
      <Row w="fill" h={36} border="line" borders="t"><Text size={13} color="muted" grow>Each month at first</Text><Text weight={700}>{eur(o.first)}</Text><Space w={18} /></Row>
      <Row w="fill" h={36} border="line" borders="t"><Text size={13} color="muted" grow>Still owed after {stay} year{stay === 1 ? '' : 's'}</Text><Text>{eur(o.left)}</Text><Space w={18} /></Row>
      <Row1 t="Rate" id={o.id} k="rate" v={o.rate} unit="%" /><Row1 t="Fixed for" id={o.id} k="fixed" v={o.fixed} unit="y" /><Row1 t="Rate after that" id={o.id} k="later" v={o.later} unit="%" /><Row1 t="Fees" id={o.id} k="fee" v={o.fee} unit="€" />
    </Col>
  )
  const add = () => offers.add({ name: 'Another bank', rate: 3.7, fee: 1000, fixed: 10, later: 5 })
  const Big = ({ t, v, set: f, w }) => <Row gap={6} align="baseline"><Text color="muted" lines={1}>{t}</Text><Entry w={w} type="number" label={t} size={20} weight={700} value={String(v)} onChange={x => f(Math.max(1, parseFloat(x) || 1))} /></Row>
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 20] : [52, 40]} gap={narrow ? 20 : 34}>
      <Row w="fill" gap={narrow ? 10 : 36} wrap={narrow}><Big t="Loan of" v={loan} set={v => setLoan(Math.min(1e8, v))} w={112} /><Big t="over years" v={years} set={v => setYears(Math.min(40, Math.round(v)))} w={52} /><Space /><Button kind="primary" icon="plus" onPress={add}>{narrow ? 'Offer' : 'Add an offer'}</Button></Row>
      <Col gap={6}>
        <Text size={narrow ? 17 : 22} weight={600}>You move out or switch after {stay} {stay === 1 ? 'year' : 'years'}</Text>
        <Draw w="fill" h={58} label="Year you leave" cursor="pointer" onPress={e => setUntil(Math.max(1, Math.min(years, Math.ceil(e.x / e.w * years))))} onDrag={e => setUntil(Math.max(1, Math.min(years, Math.ceil(e.x / e.w * years))))}>
          {({ w }) => { const s = w / years; return wins.map((id, i) => { const on = id && id === best?.id, here = i + 1 === stay; return <Fragment key={i}><Rect x={i * s} y={here ? 0 : 10} w={s - 2} h={here ? 38 : 28} fill={here ? 'text' : on ? 'accent' : 'raised'} />{(years <= 25 && !narrow || (i + 1) % 5 === 0) && <Label x={i * s + s / 2 - 1} y={54} anchor="center" size={12} weight={here ? 700 : 400} color={here ? 'text' : 'muted'}>{i + 1}</Label>}</Fragment> }) }}
        </Draw>
        {best && <Text size={13} color="muted">In the green years {best.name} is the cheapest of all.</Text>}
      </Col>
      {narrow ? <Scroll dir="x" w="fill" gap={24} align="start">{list.map((o, i) => <Offer key={o.id} o={o} i={i} />)}</Scroll> : list.length ? <Grid cols={Math.max(2, Math.min(4, list.length))} gap={40}>{list.map((o, i) => <Offer key={o.id} o={o} i={i} />)}</Grid> : null}
      {!list.length && <Text font="title" size={48} weight={600}>Add the first offer.</Text>}
    </Col>
  )
}
