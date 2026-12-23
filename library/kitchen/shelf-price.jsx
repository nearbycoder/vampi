export const page = { title: 'Which is cheaper', icon: 'tag', about: 'Shelf tickets, priced by the kilo', style: {
  dark: false, colors: { bg: '#f2f2f0', surface: '#ffffff', raised: '#e4e4e0', line: '#111111', text: '#111111', muted: '#5c5c57', accent: '#ffe100', onAccent: '#111111', bad: '#d3121a' },
  fonts: { body: 'condensed', title: 'display' }, radius: { control: 4, card: 4 }, sizes: { md: 18, sm: 16, xs: 14 } } }
export const samples = {
  './packs': [{ name: 'Corner shop', price: 2.35, size: 500, unit: 'g', n: 1 }, { name: 'Family bag', price: 6.9, size: 2, unit: 'kg', n: 1 }, { name: 'Three for two', price: 4.7, size: 500, unit: 'g', n: 3 }],
  './seen': [{ what: 'Olive oil', per: 8.4, unit: 'l', where: 'Tin from the market', day: today(-20) }, { what: 'Coffee beans', per: 21, unit: 'kg', where: 'Roastery, 1 kg', day: today(-12) }, { what: 'Butter', per: 7.6, unit: 'kg', where: 'Three for two', day: today(-6) }] }
const BASE = { g: [0.001, 'kg'], kg: [1, 'kg'], ml: [0.001, 'l'], cl: [0.01, 'l'], l: [1, 'l'], pcs: [1, 'pc'] }, per = p => p.size * p.n * BASE[p.unit][0] > 0 ? p.price / (p.size * p.n * BASE[p.unit][0]) : Infinity
const num = v => Math.max(0, parseFloat(String(v).replace(',', '.')) || 0)

function Num({ value, onChange, size, w, label, color = 'text' }) {
  const [typed, setTyped] = useState(null)
  return <Entry w={w} label={label} type="number" size={size} weight={600} color={color} value={typed ?? String(value)} onChange={v => { setTyped(v); onChange(num(v)) }} onEnter={() => setTyped(null)} />
}
function Ticket({ p, best, more, onPut, onRemove }) {
  const v = per(p), [whole, cents] = Number.isFinite(v) ? v.toFixed(2).split('.') : ['–', '']
  return (
    <Col bg={best ? 'accent' : 'surface'} border="line" borderW={3} radius="card" gap={0} motion="smooth" shadow={best ? { x: 6, y: 6, blur: 0, color: '#111111' } : undefined}>
      <Row w="fill" pad={[16, 8]} gap={8} border="line" borders="b" borderW={3}><Entry grow label="Which one" value={p.name} size={22} weight={600} onChange={name => onPut({ name })} /><Icon name="close" size={18} label={`Remove ${p.name}`} onPress={onRemove} /></Row>
      <Row w="fill" pad={[16, 14, 0, 16]} align="start" gap={6}>
        <Text size={screen.narrow ? 96 : 128} font="title" leading={0.95} track={-2}>{whole}</Text>
        <Col gap={0}><Text size={screen.narrow ? 40 : 52} font="title" leading={1.1}>{cents}</Text><Text size={20} weight={600}>€ a {BASE[p.unit][1] === 'pc' ? 'piece' : BASE[p.unit][1] === 'kg' ? 'kilo' : 'litre'}</Text></Col>
        <Space />{best ? <Text size={20} weight={700} upper>Take this</Text> : more > 0 && <Text size={24} weight={700} color="bad">+{more}%</Text>}
      </Row>
      <Row w="fill" pad={[16, 8, 12, 16]} gap={10} align="end">
        <Col gap={0}><Text size="xs" color={best ? 'text' : 'muted'}>Price, €</Text><Num w={74} label="Price" size={26} value={p.price} onChange={price => onPut({ price })} /></Col>
        <Col gap={0}><Text size="xs" color={best ? 'text' : 'muted'}>Packs</Text><Num w={40} label="Packs" size={26} value={p.n} onChange={n => onPut({ n })} /></Col>
        <Col gap={0}><Text size="xs" color={best ? 'text' : 'muted'}>Each</Text><Num w={70} label="Size" size={26} value={p.size} onChange={size => onPut({ size })} /></Col>
        <Space /><Row h={40} pad={[14, 0]} border="line" borderW={2} radius="control" onPress={() => { const u = Object.keys(BASE); onPut({ unit: u[(u.indexOf(p.unit) + 1) % u.length] }) }} label="Change the unit"><Text size={20} weight={600}>{p.unit}</Text></Row>
      </Row>
    </Col>
  )
}
export default function Shelf() {
  const packs = useRecords('./packs'), seen = useRecords('./seen', { sort: 'what' }), small = screen.narrow
  const [what, setWhat] = useState('')
  const kinds = [...new Set(packs.map(p => BASE[p.unit][1]))], fair = kinds.length < 2, best = fair && packs.length > 1 ? [...packs].sort((a, b) => per(a) - per(b))[0] : null
  const more = p => best && Number.isFinite(per(best)) && per(best) > 0 && Number.isFinite(per(p)) ? Math.round((per(p) / per(best) - 1) * 100) : 0, worst = best && Math.max(...packs.map(more))
  const add = () => packs.length < 6 && packs.add({ name: 'Another', price: packs.at(-1)?.price ?? 3, size: packs.at(-1)?.size ?? 500, unit: packs.at(-1)?.unit ?? 'g', n: 1 })
  const keep = () => { if (what.trim() && best && Number.isFinite(per(best))) { const old = seen.find(s => s.what.toLowerCase() === what.trim().toLowerCase()), v = { what: what.trim(), per: +per(best).toFixed(2), unit: BASE[best.unit][1], where: best.name, day: today() }; old ? seen.put(old.id, v) : seen.add(v); setWhat('') } }
  const known = seen.find(s => what.trim() && s.what.toLowerCase().includes(what.trim().toLowerCase()))
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" bg="text" pad={small ? [16, 14] : [40, 18]} gap={16}><Text size={small ? 28 : 44} font="title" color="accent" upper leading={1.1} grow>{!fair ? 'Weigh like with like' : best ? `${best.name}${worst > 0 ? `, by ${worst}%` : ''}` : 'Add another to compare'}</Text>{packs.length < 6 && <Button bg="accent" color="text" border="accent" icon="plus" onPress={add}>Pack</Button>}</Row>
      <Grid minCol={small ? undefined : 340} cols={small ? 1 : undefined} gap={small ? 18 : 28} pad={small ? 16 : [40, 36]}>
        {packs.map(p => <Ticket key={p.id} p={p} best={p.id === best?.id} more={more(p)} onPut={f => packs.put(p.id, f)} onRemove={() => packs.remove(p.id)} />)}
      </Grid>
      {!packs.length && <Empty icon="tag" title="No tickets">Add two packs and see which one is the bargain.</Empty>}
      <Space />
      <Col w="fill" pad={small ? 16 : [40, 26]} gap={14} bg="raised" border="line" borders="t" borderW={3}>
        <Row w="fill" gap={12} wrap={small}><Text size={24} weight={700} grow={!small}>Best I have paid</Text>{known && best && known.unit === BASE[best.unit][1] && <Text color={per(best) <= known.per ? 'text' : 'bad'} weight={600}>{per(best) <= known.per ? 'A new low' : `€${(per(best) - known.per).toFixed(2)} dearer than last time`}</Text>}<Row w={small ? 356 : 330} gap={8}><Input grow placeholder="What is it?" value={what} onChange={setWhat} onEnter={keep} /><Button kind="primary" off={!what.trim() || !best} onPress={keep}>Keep this price</Button></Row></Row>
        <Row w="fill" gap={small ? 8 : 14} wrap>{seen.map(s => <Row key={s.id} h={48} gap={12} pad={[14, 0]} bg="surface" border="line" borderW={2} radius="control"><Text weight={600} size={20}>{s.what}</Text><Text>€{s.per.toFixed(2)} a {s.unit}</Text>{!small && <Text color="muted">{s.where}</Text>}<Icon name="close" size={14} label={`Forget ${s.what}`} onPress={() => seen.remove(s.id)} /></Row>)}</Row>
      </Col>
    </Col>
  )
}
