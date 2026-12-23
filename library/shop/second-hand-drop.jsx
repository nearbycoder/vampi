export const page = { title: 'Second-hand Drop', icon: 'shirt', about: 'Prices that step down each week until somebody bites' }
export const samples = { './things': [
  { name: 'Leather armchair', from: 'Mrs Alvarez', start: 240, floor: 120, cut: 10, since: today(-23), offers: [140, 160] }, { name: 'Record player, belt drive', from: 'Tobias', start: 180, floor: 110, cut: 8, since: today(-9), offers: [120] }, { name: 'Wool coat, size 40', from: 'Yasmin', start: 95, floor: 45, cut: 15, since: today(-30), offers: [] },
  { name: 'Folding bicycle', from: 'Kjell', start: 320, floor: 200, cut: 10, since: today(-2), offers: [250] }, { name: 'Set of six glasses', from: 'Mrs Alvarez', start: 36, floor: 12, cut: 20, since: today(-16), offers: [18] }], './sold': [{ name: 'Oak stool', from: 'Kjell', price: 48, day: today(-3) }] }
const SHARE = 0.6, WEEKS = 9, age = t => Math.max(0, Math.round((Date.parse(today()) - Date.parse(t.since)) / 864e5)), at = (t, w) => Math.max(t.floor, Math.round(t.start * (1 - t.cut / 100) ** w)), price = t => at(t, Math.floor(age(t) / 7))

function Stairs({ t, h, onFloor }) {
  const top = t.start * 1.16
  const pull = e => onFloor(Math.max(1, Math.min(t.start, Math.round((1 - (e.y - 12) / (e.h - 40)) * top))))
  return (
    <Draw w="fill" h={h} label="Price by week, drag the floor" onDrag={pull} onPress={pull} cursor="row-resize">
      {({ w }) => {
        const c = w / WEEKS, foot = h - 28, y = v => 12 + (foot - 12) * (1 - v / top), week = age(t) / 7, best = Math.max(0, ...t.offers), hit = Array.from({ length: WEEKS }, (_, i) => i).find(i => i >= Math.floor(week) && at(t, i) <= best)
        return <>
          {Array.from({ length: WEEKS }, (_, i) => { const past = i < Math.floor(week), me = i === Math.floor(week), p = at(t, i); return <Fragment key={i}><Rect x={c * i + 1} y={y(p)} w={c - 2} h={foot - y(p)} fill={me ? 'accent' : past ? 'text/10' : 'raised'} motion="smooth" />{(w > 500 || i % 2 === 0 || me) && <Label x={c * (i + 0.5)} y={y(p) - 8} anchor="center" size={me ? 15 : 13} weight={me ? 700 : 400} color={me ? 'text' : 'muted'}>{p}</Label>}<Label x={c * (i + 0.5)} y={h - 8} anchor="center" size={11} color={me ? 'text' : 'muted'}>{me ? 'now' : w > 500 ? `week ${i + 1}` : i + 1}</Label></Fragment> })}
          <Line x1={0} x2={w} y1={y(t.floor)} y2={y(t.floor)} stroke="text" strokeW={2} /><Circle cx={w - 12} cy={y(t.floor)} r={7} fill="text" />
          {t.offers.map((o, i) => <Fragment key={i}><Line x1={0} x2={w} y1={y(o)} y2={y(o)} stroke="good" strokeW={1.4} dash={[5, 5]} /></Fragment>)}
          {hit !== undefined && best > 0 && <Circle cx={c * hit + 1} cy={y(best)} r={6} fill="good" />}
        </>
      }}
    </Draw>
  )
}

export default function SecondHandDrop() {
  const things = useRecords('./things').by('since'), sold = useRecords('./sold')
  const [pick, setPick] = useSaved('pick', null)
  const [offer, setOffer] = useState('')
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, t = things.get(pick) ?? things[0], blank = { name: '', from: '', start: '' }
  const sell = p => { sold.add({ name: t.name, from: t.from, price: p, day: today() }); things.remove(t.id); setPick(null) }
  const add = () => { const n = Math.round(parseFloat(form.start) || 0); if (form.name.trim() && n > 0) { setPick(things.add({ name: form.name.trim(), from: form.from.trim() || 'the shop', start: n, floor: Math.round(n / 2), cut: 10, since: today(), offers: [] })); setForm(null) } }
  const bid = () => { const n = Math.round(parseFloat(offer) || 0); if (n > 0) { things.put(t.id, { offers: [...t.offers, n].sort((a, b) => a - b) }); setOffer('') } }
  const owed = Object.entries(sold.reduce((o, s) => ({ ...o, [s.from]: (o[s.from] ?? 0) + s.price * SHARE }), {}))
  const best = t ? Math.max(0, ...t.offers) : 0, p = t ? price(t) : 0, wait = t ? Array.from({ length: 20 }, (_, i) => i).find(i => at(t, Math.floor(age(t) / 7) + i) <= best) : null
  const rail = (
    <Col w={narrow ? 'fill' : 320} gap={0}>
      {things.map(x => { const me = x.id === t?.id, left = 7 - age(x) % 7; return <Row key={x.id} w="fill" gap={14} pad={[0, 12]} border="line" borders="b" onPress={() => setPick(x.id)} label={x.name}><Text w={74} size={26} font="title" weight={600} leading={1.1} color={me ? 'accent' : 'text'}>€{price(x)}</Text><Col grow gap={1}><Text weight={500} lines={1}>{x.name}</Text><Text size="sm" color="muted">{price(x) === x.floor ? 'At its floor' : `Drops in ${left} ${left === 1 ? 'day' : 'days'}`}{x.offers.length ? `, best offer €${Math.max(...x.offers)}` : ''}</Text></Col></Row> })}
      <Row pad={[0, 12]}><Button icon="plus" onPress={() => setForm(blank)}>Take something in</Button></Row>
      {owed.length > 0 && <Col w="fill" gap={8} pad={[0, 14]}><Text weight={600}>To pay out</Text>{owed.map(([who, sum]) => <Row key={who} w="fill"><Text grow color="muted">{who}</Text><Text>€{sum.toFixed(2)}</Text><Button kind="quiet" size="sm" icon="check" label={`${who} was paid`} onPress={() => { for (const s of sold.where({ from: who })) sold.remove(s.id) }} /></Row>)}</Col>}
    </Col>
  )
  const main = t ? (
    <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={narrow ? 18 : 26}>
      <Row w="fill" align="end" gap={16} wrap={narrow}>
        <Col grow minW={narrow ? 340 : 0} gap={2}><Text color="muted">Brought by {t.from}, {age(t)} days on the rail</Text><Text font="title" size={narrow ? 32 : 46} weight={600} leading={1.08}>{t.name}</Text></Col>
        <Text font="title" size={narrow ? 58 : 86} weight={600} leading={0.95} color="accent">€{p}</Text>
      </Row>
      <Stairs t={t} h={narrow ? 250 : 400} onFloor={v => things.put(t.id, { floor: v })} />
      <Row w="fill" gap={narrow ? 14 : 30} wrap><Row gap={10}><Text color="muted">Each week</Text><Stepper value={t.cut} min={0} max={40} onChange={v => things.put(t.id, { cut: v })} /><Text color="muted">% off</Text></Row><Text color="muted">never below €{t.floor}. {t.from} gets €{(p * SHARE).toFixed(0)} of today’s price.</Text></Row>
      <Row w="fill" gap={10} wrap>
        <Button kind="primary" size="lg" onPress={() => sell(p)}>Sold for €{p}</Button>
        {t.offers.map((o, i) => <Row key={i} h={44} pad={[14, 0]} gap={10} radius="control" border="good"><Text>€{o} offered</Text><Text color="good" weight={600} onPress={() => sell(o)} label={`Take ${o}`}>Take it</Text><Icon name="close" size={14} color="muted" label={`Decline ${o}`} onPress={() => things.put(t.id, { offers: t.offers.filter((_, k) => k !== i) })} /></Row>)}
        <Row gap={6}><Input w={130} type="number" placeholder="An offer, €" value={offer} onChange={setOffer} onEnter={bid} />{parseFloat(offer) > 0 && <Button onPress={bid}>Note it</Button>}</Row><Button kind="quiet" icon="undo" onPress={() => { things.remove(t.id); setPick(null) }}>Give it back</Button>
      </Row>
      {best > 0 && <Text color="muted">{best >= p ? 'The best offer beats today’s price.' : wait ? `If nobody pays more, the price meets the best offer in ${wait} ${wait === 1 ? 'drop' : 'drops'}.` : 'The best offer lies below the floor.'}</Text>}
    </Col>
  ) : <Empty icon="shirt" title="The rail is empty">Take something in and set what it should fetch.</Empty>
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [18, 20] : [52, 44]}>
      {narrow ? <Col w="fill" gap={28}>{main}{rail}</Col> : <Row w="fill" gap={64} align="start">{main}{rail}</Row>}
      {form && <Dialog title="Take something in" onClose={() => setForm(null)} actions={<Button kind="primary" onPress={add}>Hang it up</Button>}><Field label="What is it" value={form.name} onChange={v => setForm({ ...form, name: v })} /><Field label="Who brought it" value={form.from} onChange={v => setForm({ ...form, from: v })} /><Field label="First price" type="number" value={form.start} onChange={v => setForm({ ...form, start: v })} /></Dialog>}
    </Col>
  )
}
