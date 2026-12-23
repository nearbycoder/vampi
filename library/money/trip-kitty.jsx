export const page = { title: 'Trip Kitty', icon: 'users', about: 'Who paid on the trip, and the fewest payments to settle', style: {
  dark: false, colors: { bg: '#e3f59b', surface: '#eefac0', raised: '#d2e97f', line: '#b2cf53', text: '#14301c', muted: '#4e6a35', accent: '#14301c', onAccent: '#e3f59b', owe: '#ff5436', due: '#0f8a5f', bad: '#a8321f' },
  fonts: { body: 'geo', title: 'black' }, radius: { control: 999, card: 20 } } }
export const samples = {
  './folk': [{ id: 'f1', name: 'Jonas' }, { id: 'f2', name: 'Amira' }, { id: 'f3', name: 'Teo' }, { id: 'f4', name: 'Sanne' }, { id: 'f5', name: 'Kit' }],
  './costs': [
    { what: 'Cabin, three nights', sum: 540, by: 'f1', not: [] }, { what: 'Petrol both ways', sum: 118, by: 'f2', not: ['f5'] }, { what: 'Groceries in Molde', sum: 163.4, by: 'f3', not: [] },
    { what: 'Boat to the island', sum: 95, by: 'f2', not: ['f1'] }, { what: 'Last dinner', sum: 212, by: 'f4', not: [] },
  ] }
const eur = n => '€' + n.toFixed(2)
// The one who owes most pays the one who is owed most, until all are even.
const settle = bal => { const l = Object.entries(bal).map(([id, v]) => ({ id, v: Math.round(v * 100) })), out = []; for (let i = 0; i < 40; i++) { l.sort((a, b) => a.v - b.v); const a = l[0], b = l.at(-1); if (!a || a.v >= -1 || b.v <= 1) break; const n = Math.min(-a.v, b.v); a.v += n; b.v -= n; out.push({ from: a.id, to: b.id, sum: n / 100 }) } return out }

export default function TripKitty() {
  const folk = useRecords('./folk'), costs = useRecords('./costs')
  const [form, setForm] = useState(null)
  const [name, setName] = useState('')
  const [at, setAt] = useState(null)
  const narrow = screen.narrow, bal = Object.fromEntries(folk.map(f => [f.id, 0])), paid = { ...bal }
  for (const c of costs) { const who = folk.filter(f => !c.not.includes(f.id)); if (!who.length || bal[c.by] === undefined) continue; bal[c.by] += c.sum; paid[c.by] += c.sum; who.forEach(f => { bal[f.id] -= c.sum / who.length }) }
  const pays = settle(bal), total = costs.reduce((a, c) => a + c.sum, 0), size = narrow ? 350 : 560, C = size / 2, R = C - (narrow ? 50 : 78), top = Math.max(1, ...Object.values(paid))
  const spot = id => { const i = folk.findIndex(f => f.id === id), a = -Math.PI / 2 + i / (folk.length || 1) * 2 * Math.PI; return { x: C + Math.cos(a) * R, y: C + Math.sin(a) * R, r: (narrow ? 24 : 36) + Math.sqrt(paid[id] / top) * (narrow ? 18 : 32) } }
  const nameOf = id => folk.get(id)?.name ?? 'Nobody'
  const join = () => { if (name.trim()) { folk.add({ name: name.trim() }); setName('') } }
  const save = () => { const n = parseFloat(form.sum); if (form.what.trim() && n > 0) { const f = { what: form.what.trim(), sum: n, by: form.by, not: form.not }; if (form.id) costs.put(form.id, f); else costs.add(f); setForm(null) } }
  const map = (
    <Draw w={size} h={size} label="Who owes whom" clip={false}>
      {pays.map((p, i) => {
        const a = spot(p.from), b = spot(p.to), d = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / d, uy = (b.y - a.y) / d, w = Math.max(3, Math.min(narrow ? 12 : 20, p.sum / 9)), on = !at || at === p.from || at === p.to
        const x1 = a.x + ux * (a.r + 4), y1 = a.y + uy * (a.r + 4), x2 = b.x - ux * (b.r + 8 + w), y2 = b.y - uy * (b.r + 8 + w), mx = x1 + (x2 - x1) * 0.5, my = y1 + (y2 - y1) * 0.5
        return <Fragment key={i}><Line x1={x1} y1={y1} x2={x2} y2={y2} stroke="owe" strokeW={w} opacity={on ? 1 : 0.2} /><Poly closed fill="owe" opacity={on ? 1 : 0.2} points={[[x2 + ux * w * 1.3, y2 + uy * w * 1.3], [x2 - uy * w * 1.1, y2 + ux * w * 1.1], [x2 + uy * w * 1.1, y2 - ux * w * 1.1]]} />
          {on && <><Rect x={mx - (narrow ? 26 : 33)} y={my - (narrow ? 11 : 14)} w={narrow ? 52 : 66} h={narrow ? 22 : 28} r={14} fill="bg" /><Label x={mx} y={my} anchor="center" base="middle" size={narrow ? 12 : 15} weight={700} color="text">{Math.round(p.sum * 100) / 100}</Label></>}</Fragment>
      })}
      {folk.map(f => { const s = spot(f.id), v = bal[f.id]; return <Fragment key={f.id}><Circle cx={s.x} cy={s.y} r={s.r} fill={at === f.id ? 'owe' : 'text'} onPress={() => setAt(at === f.id ? null : f.id)} motion="spring" /><Label x={s.x} y={s.y - 2} anchor="center" size={narrow ? 13 : 17} weight={600} color="bg">{f.name}</Label><Label x={s.x} y={s.y + (narrow ? 12 : 17)} anchor="center" size={narrow ? 11 : 13} color="bg">{(v >= 0.005 ? '+' : '') + v.toFixed(0)}</Label></Fragment> })}
    </Draw>
  )
  const list = (
    <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={narrow ? 14 : 20}>
      <Col gap={2}><Text font="title" size={narrow ? 38 : 66} leading={1} track={-1}>{eur(total)}</Text><Text size={narrow ? 15 : 18}>{pays.length ? `${pays.length} payment${pays.length > 1 ? 's' : ''} and everyone is even.` : 'Everyone is even.'}{folk.length ? ` That is ${eur(total / folk.length)} a head.` : ''}</Text></Col>
      <Col gap={0}>
        {costs.map(c => { const n = folk.length - c.not.length; return (
          <Row key={c.id} w="fill" minH={48} gap={12} border="line" borders="t" opacity={at && c.by !== at ? 0.4 : 1} onPress={() => setForm({ ...c, sum: String(c.sum) })} label={c.what}>
            <Col grow gap={0}><Text weight={600} lines={1}>{c.what}</Text><Text size="sm" color="muted" lines={1}>{nameOf(c.by)} paid{c.not.length ? `, not for ${c.not.map(nameOf).join(' and ')}` : ''}</Text></Col>
            <Col align="end" gap={0}><Text weight={600}>{eur(c.sum)}</Text><Text size="sm" color="muted">{n ? eur(c.sum / n) : ''} each</Text></Col>
          </Row>) })}
        {!costs.length && <Text color="muted">Nobody has paid for anything yet.</Text>}
      </Col>
      <Row w="fill" gap={8}><Button kind="primary" size="lg" icon="plus" off={!folk.length} onPress={() => setForm({ what: '', sum: '', by: at ?? folk[0].id, not: [] })}>Add a cost</Button><Row grow h={44} pad={[16, 0]} gap={8} bg="surface" radius={999}><Entry grow label="Name" placeholder="Someone joins" value={name} onChange={setName} onEnter={join} /><Icon name="plus" label="Add person" onPress={join} /></Row></Row>
      {at && <Button kind="quiet" icon="trash" onPress={() => { costs.filter(c => c.by === at).forEach(c => costs.remove(c.id)); folk.remove(at); setAt(null) }}>Remove {nameOf(at)} and what they paid</Button>}
    </Col>
  )
  return (
    <>
      {narrow ? <Col w="fill" minH={screen.height} pad={[16, 20]} gap={18}>{map}{list}</Col> : <Row w="fill" minH={screen.height} pad={[52, 40]} gap={60} align="center">{map}{list}</Row>}
      {form && (
        <Dialog title={form.id ? 'Change this cost' : 'What was paid'} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="danger" onPress={() => { costs.remove(form.id); setForm(null) }}>Delete</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
          <Row w="fill" gap={10}><Input grow focus placeholder="What for" value={form.what} onChange={v => setForm({ ...form, what: v })} /><Input w={110} type="number" placeholder="Amount" value={form.sum} onChange={v => setForm({ ...form, sum: v })} onEnter={save} /></Row>
          <Text color="muted">Paid by</Text>
          <Row gap={6} wrap>{folk.map(f => <Button key={f.id} kind={form.by === f.id ? 'primary' : 'outline'} onPress={() => setForm({ ...form, by: f.id })}>{f.name}</Button>)}</Row>
          <Text color="muted">Shared by</Text>
          <Row gap={6} wrap>{folk.map(f => { const off = form.not.includes(f.id); return <Button key={f.id} kind={off ? 'outline' : 'primary'} icon={off ? undefined : 'check'} onPress={() => setForm({ ...form, not: off ? form.not.filter(x => x !== f.id) : [...form.not, f.id] })}>{f.name}</Button> })}</Row>
        </Dialog>
      )}
    </>
  )
}
