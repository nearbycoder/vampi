export const page = { title: 'Gift Registry', icon: 'gift', about: 'A wish list where several people can share one large thing', style: {
  dark: false, colors: { bg: '#fdfbf6', surface: '#ffffff', raised: '#eef0e4', line: '#d6d8c6', text: '#2c3a24', muted: '#66705a', accent: '#3d5a2b', onAccent: '#fdfbf6', petal: '#d9705c', leaf: '#8fa777' },
  fonts: { body: 'serif', title: 'script' }, sizes: { sm: 14, md: 17, lg: 21 }, radius: { control: 22, card: 4 }, control: { h: 44, touch: 48, pad: 20 } } }
export const samples = { './couple': [{ id: 'us', names: 'Ada and Joon', day: today(64), place: 'The old boathouse' }], './wishes': [
  { what: 'Dining table, ash', price: 860, parts: 10 }, { what: 'Linen for two', price: 140, parts: 1 }, { what: 'Cast-iron pot', price: 210, parts: 3 }, { what: 'Two bicycles', price: 720, parts: 12 }, { what: 'Record player', price: 260, parts: 4 }, { what: 'Bread knife', price: 45, parts: 1 }],
  './gifts': [['s1', 'Aunt Mirela', 3], ['s1', 'The Lindens', 2], ['s1', 'Tom', 1], ['s3', 'Yuna', 3], ['s4', 'Work friends', 7], ['s5', 'Pilar', 1], ['s6', 'Grandfather', 1]].map(([wish, who, n]) => ({ wish, who, n, thanked: who === 'Yuna' })) }
const days = iso => Math.round((Date.parse(iso) - Date.parse(today())) / 864e5), MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], part = w => w.price / w.parts, eur = v => `€${v % 1 ? v.toFixed(2) : v}`

// A flower with one petal for each share: filled once somebody has taken it.
function Flower({ n, taken, mine, size, onPetal }) {
  const c = size / 2, R = c * 0.94, wide = Math.min(R * 0.36, Math.PI * R * 0.6 / n), r0 = R * 0.2
  const petal = i => { const a = i / n * Math.PI * 2 - Math.PI / 2, p = (r, s) => `${(c + Math.cos(a) * r - Math.sin(a) * s).toFixed(1)} ${(c + Math.sin(a) * r + Math.cos(a) * s).toFixed(1)}`; return `M${p(r0, 0)}C${p(R * 0.45, wide * 1.15)} ${p(R * 0.92, wide)} ${p(R, 0)}C${p(R * 0.92, -wide)} ${p(R * 0.45, -wide * 1.15)} ${p(r0, 0)}Z` }
  return (
    <Draw w={size} h={size} label={`${taken} of ${n} shares given`} cursor={onPetal ? 'pointer' : undefined} onPress={onPetal && (e => onPetal(Math.round(((Math.atan2(e.y - c, e.x - c) + Math.PI / 2) / (Math.PI * 2) + 1) % 1 * n) % n))}>
      {n === 1 ? <Circle cx={c} cy={c} r={R * 0.8} fill={taken ? 'petal' : mine ? 'petal/45' : undefined} stroke={taken || mine ? 'petal' : 'leaf'} strokeW={1.6} /> : Array.from({ length: n }, (_, i) => <Path key={i} d={petal(i)} fill={i < taken ? 'petal' : i < taken + mine ? 'petal/45' : 'bg'} stroke={i < taken + mine ? 'petal' : 'leaf'} strokeW={1.6} />)}
      <Circle cx={c} cy={c} r={R * 0.17} fill={taken >= n ? 'accent' : 'leaf'} />
    </Draw>
  )
}

export default function GiftRegistry() {
  const couple = useRecords('./couple'), wishes = useRecords('./wishes'), gifts = useRecords('./gifts')
  const [at, setAt] = useSaved('at', null)
  const [n, setN] = useState(1)
  const [who, setWho] = useState('')
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, us = couple.get('us') ?? { names: 'Your names', day: today(90), place: '' }, given = w => gifts.where({ wish: w.id }).reduce((a, g) => a + g.n, 0), w = wishes.get(at) ?? wishes[0], open = w ? w.parts - given(w) : 0, mine = Math.min(n, open)
  const give = () => { if (!who.trim() || !mine) return; gifts.add({ wish: w.id, who: who.trim(), n: mine, thanked: false }); setWho(''); setN(1) }
  const add = () => { const price = Math.round(parseFloat(form.price) || 0); if (!form.what.trim() || price <= 0) return; setAt(wishes.add({ what: form.what.trim(), price, parts: form.parts })); setForm(null) }
  const total = wishes.reduce((a, x) => a + x.price, 0), got = wishes.reduce((a, x) => a + given(x) * part(x), 0), left = days(us.day)
  const head = (
    <Col w="fill" gap={0} align="center">
      <Entry w="fill" align="center" font="title" size={narrow ? 46 : 72} h={narrow ? 78 : 118} label="Your names" value={us.names} onChange={v => couple.put('us', { ...us, names: v })} />
      <Text color="muted" align="center">{+us.day.slice(8)} {MON[+us.day.slice(5, 7) - 1]}{us.place ? `, ${us.place}` : ''}. {left > 0 ? `${left} days from now` : left === 0 ? 'Today' : 'Thank you all'}, {eur(Math.round(got))} of {eur(total)} given.</Text>
    </Col>
  )
  const size = narrow ? 98 : 124
  const bed = (
    <Row w={narrow ? 'fill' : undefined} grow={!narrow} gap={narrow ? 12 : 26} wrap justify="center" align="start">
      {wishes.map(x => { const g = given(x), on = x.id === w?.id; return <Col key={x.id} w={narrow ? 110 : 180} gap={4} align="center" onPress={() => { setAt(x.id); setN(1) }} label={x.what}><Flower n={x.parts} taken={g} mine={0} size={size} /><Text align="center" leading={1.25} size={narrow ? 15 : 17} weight={on ? 700 : 400} underline={on}>{x.what}</Text><Text size="sm" color="muted" align="center">{g >= x.parts ? 'Given' : x.parts === 1 ? eur(x.price) : `${x.parts - g} at ${eur(+part(x).toFixed(2))}`}</Text></Col> })}
      <Col w={narrow ? 110 : 180} h={size} align="center" justify="center"><Button icon="plus" onPress={() => setForm({ what: '', price: '', parts: 1 })}>{narrow ? 'Wish' : 'Add a wish'}</Button></Col>
    </Row>
  )
  const card = w && (
    <Col w={narrow ? 'fill' : 380} gap={14} border="line" borders={narrow ? 't' : 'l'} pad={narrow ? [0, 20] : [0, 0, 0, 36]}>
      <Row w="fill" gap={8}><Text grow size={26} leading={1.2} weight={600}>{w.what}</Text><Button kind="quiet" icon="trash" label="Remove this wish" onPress={() => { gifts.where({ wish: w.id }).forEach(g => gifts.remove(g.id)); wishes.remove(w.id); setAt(null) }} /></Row>
      <Row w="fill" justify="center"><Flower n={w.parts} taken={w.parts - open} mine={mine} size={narrow ? 210 : 240} onPetal={i => { const k = i - (w.parts - open) + 1; if (k > 0) setN(k) }} /></Row>
      {open > 0 ? <>
        <Row w="fill" gap={12}><Text grow>{w.parts === 1 ? 'The whole gift' : `${mine} of ${open} free petals`}, {eur(+(mine * part(w)).toFixed(2))}</Text>{open > 1 && <Stepper value={mine} min={1} max={open} onChange={setN} />}</Row>
        <Row w="fill" gap={8}><Input grow placeholder="Your name" value={who} onChange={setWho} onEnter={give} /><Button kind="primary" off={!who.trim()} onPress={give}>Give</Button></Row></> : <Text color="muted">Every petal is given.</Text>}
      <Col w="fill" gap={0}>{gifts.where({ wish: w.id }).map(g => <Row key={g.id} w="fill" h={40} gap={10}><Text grow lines={1}>{g.who}{w.parts > 1 ? `, ${g.n}` : ''}</Text><Check checked={g.thanked} onChange={v => gifts.put(g.id, { thanked: v })}>Thanked</Check><Icon name="close" size={15} color="muted" label={`Take back ${g.who}`} onPress={() => gifts.remove(g.id)} /></Row>)}</Col>
    </Col>
  )
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 18] : [56, 30]} gap={narrow ? 22 : 34}>
      {head}{narrow ? <>{bed}{card}</> : <Row w="fill" gap={40} align="start">{bed}{card}</Row>}
      {form && <Dialog title="A new wish" onClose={() => setForm(null)} actions={<Button kind="primary" onPress={add}>Add it</Button>}><Field label="What" value={form.what} onChange={v => setForm({ ...form, what: v })} /><Field label="Price" type="number" value={form.price} onChange={v => setForm({ ...form, price: v })} /><Row w="fill" gap={12}><Text grow>Shares</Text><Stepper value={form.parts} min={1} max={16} onChange={v => setForm({ ...form, parts: v })} /></Row></Dialog>}
    </Col>
  )
}
