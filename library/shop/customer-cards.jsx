export const page = { title: 'Customer Cards', icon: 'users', about: 'Who they are, what they bought and why to ring them' }
export const samples = { './people': [
  { name: 'Alma Reinholt', where: 'Harbourside', phone: '555 0121', likes: ['green glazes', 'large bowls'], notes: 'Buys gifts in June and December.', call: today(1), why: 'The celadon kiln opens' }, { name: 'Benedict Oyelaran', where: 'Mill Hill', phone: '555 0139', likes: ['espresso cups'], notes: 'Runs a café, asks for invoices.', call: today(-2), why: 'Twelve cups ready to fetch' },
  { name: 'Clara Whitfield', where: 'Old Town', phone: '555 0155', likes: ['vases', 'matt white'], notes: '', call: null, why: '' }, { name: 'Daniel Moreau', where: 'Harbourside', phone: '555 0162', likes: ['teapots'], notes: 'Left-handed.', call: today(12), why: 'His birthday' }, { name: 'Greta Lund', where: 'Station Quarter', phone: '555 0118', likes: ['plates'], notes: 'One plate a month.', call: null, why: '' }, { name: 'Saoirse Byrne', where: 'Old Town', phone: '555 0190', likes: ['seconds'], notes: 'Comes for the sale.', call: today(9), why: 'Sale starts' }],
  './bought': [['s1', -12, 'Bowl, celadon, 28 cm', 96], ['s1', -190, 'Two mugs, ash', 52], ['s2', -30, 'Twelve espresso cups', 216], ['s2', -160, 'Six saucers', 66], ['s3', -75, 'Tall vase', 140], ['s4', -350, 'Teapot, iron red', 165], ['s5', -8, 'Plate, blue rim', 38], ['s5', -39, 'Plate, blue rim', 38], ['s5', -71, 'Plate, blue rim', 38]].map(([who, d, what, sum]) => ({ who, day: today(d), what, sum })) }
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], days = iso => Math.round((Date.parse(iso) - Date.parse(today())) / 864e5), nice = iso => `${+iso.slice(8)} ${MON[+iso.slice(5, 7) - 1]}${iso.slice(0, 4) === today().slice(0, 4) ? '' : ' ' + iso.slice(0, 4)}`
const due = p => !p.call ? null : days(p.call) < 0 ? `${-days(p.call)} days late` : days(p.call) === 0 ? 'today' : days(p.call) === 1 ? 'tomorrow' : `in ${days(p.call)} days`

// Two years of purchases, a stem for each, taller when it cost more.
function Years({ list, h }) {
  const top = Math.max(100, ...list.map(b => b.sum))
  return (
    <Draw w="fill" h={h} label="Two years">
      {({ w }) => { const x = d => w - 6 + d / 730 * (w - 12), m0 = +today().slice(5, 7) - 1, y0 = +today().slice(0, 4); return (
        <>
          <Line x1={0} x2={w} y1={h - 22} y2={h - 22} stroke="line" strokeW={1} />
          {Array.from({ length: 9 }, (_, i) => { const m = m0 - i * 3, iso = new Date(Date.UTC(y0, m, 1)).toISOString().slice(0, 10), at = x(days(iso)); return at > 12 && at < w - 14 ? <Fragment key={i}><Line x1={at} x2={at} y1={h - 26} y2={h - 18} stroke="muted" strokeW={1} /><Label x={at} y={h - 4} anchor="center" size={11} color="muted">{MON[((m % 12) + 12) % 12]}</Label></Fragment> : null })}
          {list.map(b => { const at = x(days(b.day)), y = h - 22 - Math.sqrt(b.sum / top) * (h - 44); return at < 0 ? null : <Fragment key={b.id}><Line x1={at} x2={at} y1={h - 22} y2={y} stroke="accent" strokeW={2} /><Circle cx={at} cy={y} r={6} fill="accent" /></Fragment> })}
        </>) }}
    </Draw>
  )
}

export default function CustomerCards() {
  const people = useRecords('./people').by('name'), all = useRecords('./bought').by('-day')
  const [at, setAt] = useSaved('at', null)
  const [q, setQ] = useState('')
  const [sale, setSale] = useState({ what: '', sum: '' })
  const [like, setLike] = useState('')
  const narrow = screen.narrow, word = q.trim().toLowerCase(), soon = people.filter(p => p.call && days(p.call) <= 1).sort((a, b) => a.call < b.call ? -1 : 1)
  const list = people.filter(p => !word || `${p.name} ${p.where} ${p.likes.join(' ')}`.toLowerCase().includes(word)), p = people.get(at) ?? soon[0] ?? people[0], mine = p ? all.where({ who: p.id }) : [], sum = mine.reduce((a, b) => a + b.sum, 0)
  const put = f => people.put(p.id, f), add = () => { setAt(people.add({ name: q.trim() || 'New customer', where: '', phone: '', likes: [], notes: '', call: null, why: '' })); setQ('') }
  const buy = () => { const n = parseFloat(sale.sum); if (sale.what.trim() && n > 0) { all.add({ who: p.id, day: today(), what: sale.what.trim(), sum: n }); setSale({ what: '', sum: '' }) } }
  const index = (
    <Col w={narrow ? 'fill' : 250} gap={14}>
      <Input icon="search" placeholder="Name, place or taste" value={q} onChange={setQ} onEnter={() => list[0] ? setAt(list[0].id) : add()} />
      <Col w="fill" gap={0}>
        {list.map((c, i) => { const letter = c.name.slice(0, 1).toUpperCase(), new1 = !i || letter !== list[i - 1].name.slice(0, 1).toUpperCase(), me = c.id === p?.id; return (
          <Row key={c.id} w="fill" h={narrow ? 46 : 42} gap={10} onPress={() => { setAt(c.id); setQ('') }} label={c.name}><Text w={18} color="muted" size="sm">{new1 ? letter : ''}</Text><Text grow lines={1} weight={me ? 600 : 400} color={me ? 'text' : 'muted'}>{c.name}</Text>{c.call && days(c.call) <= 1 && <Dot tone="accent" size={8} label="Ring them" />}</Row>) })}
        
      </Col>
      <Button kind="quiet" icon="plus" onPress={add}>New card</Button>
    </Col>
  )
  if (!p) return <Page title="Customer Cards">{index}</Page>
  const hot = p.call && days(p.call) <= 1, ink = hot ? 'onAccent' : 'text'
  const reason = (
    <Col w="fill" bg={hot ? 'accent' : 'surface'} radius="card" pad={narrow ? 16 : 20} gap={10}>
      
        <Row w="fill" gap={10}><Icon name="phone-call" size={18} color={ink} /><Text grow weight={600} color={ink}>{p.call ? `Ring ${due(p)}, ${nice(p.call)}` : 'No reason to ring yet'}</Text><Text color={ink}>{p.phone}</Text></Row>
        <Entry w="fill" size={20} weight={500} color={ink} placeholder="Why would you ring?" label="Why ring" value={p.why} onChange={v => put({ why: v, call: p.call ?? today(1) })} />
        <Row gap={8} wrap>{[['Tomorrow', 1], ['In a week', 7], ['In a month', 30]].map(([t, n]) => <Row key={t} h={34} pad={[12, 0]} radius="control" border={hot ? 'onAccent/50' : 'line'} onPress={() => put({ call: today(n) })} label={t}><Text size="sm" color={ink}>{t}</Text></Row>)}{p.call && <Row h={34} pad={[12, 0]} radius="control" bg={hot ? 'onAccent' : 'raised'} onPress={() => put({ call: null, why: '' })} label="Rang them"><Text size="sm" weight={600} color={hot ? 'accent' : 'text'}>Rang them</Text></Row>}</Row>
    </Col>
  )
  const card = (
    <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={narrow ? 22 : 30}>
      <Row w="fill" gap={20} align="end" wrap={narrow}>
        <Col grow minW={narrow ? 300 : 0} gap={0}><Entry w="fill" font="title" size={narrow ? 34 : 54} weight={600} h={narrow ? 46 : 70} label="Name" value={p.name} onChange={v => put({ name: v })} /><Row w="fill" gap={6}><Icon name="pin" size={15} color="muted" /><Entry grow color="muted" placeholder="Where they live" value={p.where} onChange={v => put({ where: v })} /></Row></Col>
        <Col align={narrow ? 'start' : 'end'} gap={0}><Text size={30} weight={600} leading={1.2}>€{sum}</Text><Text color="muted">{mine.length ? `in ${mine.length} ${mine.length === 1 ? 'visit' : 'visits'}, last ${nice(mine[0].day)}` : 'nothing bought yet'}</Text></Col>
      </Row>
      <Years list={mine} h={narrow ? 120 : 150} />
      <Grid cols={narrow ? 1 : 2} gap={narrow ? 24 : 44}>
        <Col gap={0}>
          {mine.slice(0, 5).map(b => <Row key={b.id} w="fill" h={42} gap={12} border="line" borders="b"><Text w={92} color="muted" size="sm">{nice(b.day)}</Text><Text grow lines={1}>{b.what}</Text><Text weight={500}>€{b.sum}</Text></Row>)}
          <Row w="fill" h={48} gap={10}><Icon name="plus" size={16} color="muted" /><Entry grow placeholder="Bought today" value={sale.what} onChange={v => setSale({ ...sale, what: v })} onEnter={buy} /><Entry w={64} type="number" placeholder="€" value={sale.sum} onChange={v => setSale({ ...sale, sum: v })} onEnter={buy} />{sale.what.trim() && parseFloat(sale.sum) > 0 && <Button size="sm" onPress={buy}>Add</Button>}</Row>
        </Col>
        <Col gap={16}>
          <Row w="fill" gap={8} wrap>{p.likes.map(l => <Row key={l} h={34} pad={[12, 0]} gap={8} radius="pill" bg="raised"><Text size="sm">{l}</Text><Icon name="close" size={13} color="muted" label={`Not ${l}`} onPress={() => put({ likes: p.likes.filter(x => x !== l) })} /></Row>)}<Row h={34} pad={[12, 0]} radius="pill" border="line"><Entry w={96} size="sm" placeholder="Likes…" value={like} onChange={setLike} onEnter={() => { if (like.trim()) { put({ likes: [...p.likes, like.trim()] }); setLike('') } }} /></Row></Row>
          <Input lines={3} placeholder="Notes" value={p.notes} onChange={v => put({ notes: v })} />
        </Col>
      </Grid>
      {reason}
      <Row><Button kind="quiet" icon="trash" onPress={() => { people.remove(p.id); setAt(null) }}>Remove this card</Button></Row>
    </Col>
  )
  return narrow ? <Col w="fill" pad={[18, 20]} gap={30}>{card}{index}</Col> : <Row w="fill" pad={[44, 40]} gap={64} align="start">{index}{card}</Row>
}
