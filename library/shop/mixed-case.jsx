export const page = { title: 'Mixed Case', icon: 'box', about: 'Fill a crate of six or twelve bottles seen from above', style: {
  dark: false, colors: { bg: '#e9dccb', surface: '#f5ecdf', raised: '#dccbb4', line: '#bfa98c', text: '#2b1a14', muted: '#6b5344', accent: '#6e1423', onAccent: '#fbf1e6', crate: '#b98d5a', slat: '#9c733f', well: '#4a331d' },
  fonts: { body: 'rounded', title: 'didone' }, sizes: { sm: 14, md: 16, lg: 20 }, radius: { control: 20, card: 8 }, control: { h: 42, touch: 48, pad: 20 } } }
export const samples = { './wines': [
  { name: 'Hillside red', from: 'Granite soil, 2022', kind: 'red', cap: '#7b1b2b', price: 12.5, stock: 18, goes: 'Roasts' }, { name: 'Old vines', from: 'Forty years old, 2020', kind: 'red', cap: '#2b2430', price: 21, stock: 7, goes: 'Game, hard cheese' }, { name: 'River white', from: 'Slate, 2024', kind: 'white', cap: '#d9c25a', price: 11, stock: 24, goes: 'Fish' },
  { name: 'Orchard dry', from: 'Late picked, 2023', kind: 'white', cap: '#7f9a5b', price: 15.5, stock: 9, goes: 'Asparagus' }, { name: 'Terrace pink', from: 'Pressed lightly, 2025', kind: 'rosé', cap: '#e39a8c', price: 9.5, stock: 30, goes: 'Lunch outside' }, { name: 'Cellar brut', from: 'Two years on lees', kind: 'sparkling', cap: '#c9a24b', price: 24, stock: 5, goes: 'Oysters' }], './sent': [] }
const KINDS = ['all', 'red', 'white', 'rosé', 'sparkling'], eur = v => `€${v.toFixed(2)}`

function Crate({ slots, wines, w, h, cols, rows, onSlot, onSwap }) {
  const e0 = 20, cw = (w - e0 * 2) / cols, ch = (h - e0 * 2) / rows, r = Math.min(cw, ch) * 0.4, from = useRef(null)
  const at = e => { const x = Math.floor((e.x - e0) / cw), y = Math.floor((e.y - e0) / ch); return x >= 0 && y >= 0 && x < cols && y < rows ? y * cols + x : null }
  return (
    <Draw w={w} h={h} label="The crate from above" cursor="pointer" onPress={e => { const i = at(e); if (i !== null) onSlot(i) }} onDrag={e => { if (e.phase === 'start') from.current = at(e); if (e.phase === 'end') { const to = at(e); if (to !== null && from.current !== null && to !== from.current) onSwap(from.current, to) } }}>
      <Rect x={0} y={0} w={w} h={h} r={6} fill="crate" /><Rect x={e0 - 6} y={e0 - 6} w={w - e0 * 2 + 12} h={h - e0 * 2 + 12} r={2} fill="well" />
      {slots.map((id, i) => { const b = wines.get(id), x = e0 + (i % cols + 0.5) * cw, y = e0 + (Math.floor(i / cols) + 0.5) * ch, glass = b && (b.kind === 'red' ? '#1d2b1e' : b.kind === 'sparkling' ? '#22382a' : b.kind === 'white' ? '#5d7a4e' : '#c9826f'); return (
        <Fragment key={i}>
          {b ? <><Circle cx={x + 3} cy={y + 5} r={r} fill="#000000" opacity={0.35} /><Circle cx={x} cy={y} r={r} fill={glass} /><Arc cx={x} cy={y} r={r * 0.86} from={200} to={262} stroke="#ffffff" strokeW={r * 0.09} opacity={0.35} cap="round" /><Circle cx={x} cy={y} r={r * 0.5} fill="#000000" opacity={0.25} /><Circle cx={x} cy={y} r={r * 0.44} fill={b.cap} /><Circle cx={x} cy={y} r={r * 0.3} stroke="#ffffff" strokeW={1.5} opacity={0.35} /></>
            : <Circle cx={x} cy={y} r={r * 0.8} stroke="crate" strokeW={1.5} dash={[4, 6]} />}
        </Fragment>) })}
      {Array.from({ length: cols - 1 }, (_, i) => <Rect key={i} x={e0 + (i + 1) * cw - 3} y={e0 - 6} w={6} h={h - e0 * 2 + 12} fill="slat" />)}{Array.from({ length: rows - 1 }, (_, i) => <Rect key={i} x={e0 - 6} y={e0 + (i + 1) * ch - 3} w={w - e0 * 2 + 12} h={6} fill="slat" />)}
    </Draw>
  )
}

export default function MixedCase() {
  const wines = useRecords('./wines'), sent = useRecords('./sent')
  const [box, setBox] = useSaved('box', { n: 12, slots: ['s1', 's1', 's3', 's3', 's5', null, 's2', null, 's4', null, null, null] })
  const [kind, setKind] = useState('all')
  const [who, setWho] = useState('')
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, n = box.n, slots = Array.from({ length: n }, (_, i) => wines.get(box.slots[i]) ? box.slots[i] : null), set = l => setBox({ n, slots: l }), full = slots.filter(Boolean).length, count = id => slots.filter(s => s === id).length
  const put = id => { const i = slots.indexOf(null); if (i >= 0 && count(id) < wines.get(id).stock) set(slots.with(i, id)) }, less = id => set(slots.with(slots.lastIndexOf(id), null))
  const sum = slots.reduce((a, id) => a + (wines.get(id)?.price ?? 0), 0), off = full < n ? 0 : n === 12 ? 0.12 : 0.05
  // Fills the gaps with what is not in the crate yet, plenty of it first.
  const fill = () => { let l = slots; while (l.includes(null)) { const next = wines.filter(b => (kind === 'all' || b.kind === kind) && l.filter(s => s === b.id).length < b.stock).sort((a, b) => l.filter(s => s === a.id).length - l.filter(s => s === b.id).length || b.stock - a.stock)[0]; if (!next) break; l = l.with(l.indexOf(null), next.id) } set(l) }
  const send = () => { if (!who.trim() || full < n) return; for (const b of wines) if (count(b.id)) wines.put(b.id, { stock: b.stock - count(b.id) }); sent.add({ who: who.trim(), n, sum: sum * (1 - off), day: today() }); setWho(''); setBox({ n, slots: [] }) }
  const add = () => { const price = parseFloat(form.price); if (!form.name?.trim() || !(price > 0)) return; wines.add({ ...form, cap: wines.find(b => b.kind === form.kind)?.cap ?? '#c9a24b', price, stock: 12, goes: '' }); setForm(null) }
  const cols = narrow ? 3 : n === 12 ? 4 : 3, rows = n / cols, cw = narrow ? screen.width - 32 : 560, ch = narrow ? (n === 12 ? 400 : 220) : n === 12 ? 430 : 380
  const crate = (
    <Col w={cw} gap={18}>
      <Row w="fill" align="end"><Col grow gap={0}><Text font="title" size={narrow ? 38 : 54} leading={1.15}>{full === n ? 'Full' : `${n - full} to go`}</Text><Text color="muted">{off ? `${off * 100}% off a full ${n === 12 ? 'dozen' : 'six'}` : `A full crate takes ${n === 12 ? 12 : 5}% off`}</Text></Col><Choice value={n} options={[{ value: 6, label: 'Six' }, { value: 12, label: 'Twelve' }]} onChange={v => setBox({ n: v, slots: v < n ? slots.filter(Boolean).slice(0, v) : slots })} /></Row>
      <Crate slots={slots} wines={wines} w={cw} h={ch} cols={cols} rows={rows} onSlot={i => slots[i] ? set(slots.with(i, null)) : fill()} onSwap={(a, b) => set(slots.with(a, slots[b]).with(b, slots[a]))} />
      <Row w="fill" gap={14} align="center" wrap={narrow}><Col gap={0} minW={narrow ? 340 : 0}><Text font="title" size={38} leading={1.15}>{eur(sum * (1 - off))}</Text>{off > 0 && <Text color="muted" size="sm">instead of {eur(sum)}</Text>}</Col><Input grow minW={150} placeholder="For whom" value={who} onChange={setWho} onEnter={send} />{full < n ? <Button onPress={fill}>Fill it for me</Button> : <Button kind="primary" off={!who.trim()} onPress={send}>Close the lid</Button>}</Row>
      {sent.length > 0 && <Text size="sm" color="muted">Packed: {sent.toReversed().slice(0, 4).map(s => `${s.n} for ${s.who}, ${eur(s.sum)}`).join('; ')}</Text>}
    </Col>
  )
  const list = (
    <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={6}>
      <Row w="fill" gap={narrow ? 14 : 18} h={44}>{KINDS.map(k => <Text key={k} weight={k === kind ? 800 : 400} color={k === kind ? 'text' : 'muted'} onPress={() => setKind(k)}>{k[0].toUpperCase() + k.slice(1)}</Text>)}</Row>
      {wines.filter(b => kind === 'all' || b.kind === kind).map(b => { const c = count(b.id), out = c >= b.stock; return (
        <Row key={b.id} w="fill" gap={14} pad={[0, 12]} border="line" borders="t">
          <Draw w={34} h={34}><Circle cx={17} cy={17} r={16} fill="well" /><Circle cx={17} cy={17} r={9} fill={b.cap} /></Draw>
          <Col grow gap={0}><Text weight={700} lines={1}>{b.name}</Text><Text size="sm" color="muted">{b.from}</Text><Text size="sm" color="muted">{b.stock - c < 1 ? 'None left' : b.goes}</Text></Col>
          <Text w={58} align="right">{eur(b.price)}</Text>
          <Row gap={4}><Button size="sm" icon="minus" label={`One ${b.name} less`} off={!c} onPress={() => less(b.id)} /><Text w={20} align="center" weight={700}>{c}</Text><Button size="sm" icon="plus" label={`One ${b.name} more`} off={out || full === n} onPress={() => put(b.id)} /></Row>
        </Row>) })}
      <Row w="fill" pad={[0, 14]} border="line" borders="t"><Button kind="quiet" icon="plus" onPress={() => setForm({ from: '', kind: 'red' })}>Another wine</Button></Row>
    </Col>
  )
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 20] : [48, 40]} justify="center">
      {narrow ? <Col w="fill" gap={26}>{crate}{list}</Col> : <Row w="fill" gap={56} align="center">{crate}{list}</Row>}
      {form && <Dialog title="Another wine" onClose={() => setForm(null)} actions={<Button kind="primary" onPress={add}>Add it</Button>}><Field label="Name" value={form.name} onChange={v => setForm({ ...form, name: v })} /><Field label="Where from" value={form.from} onChange={v => setForm({ ...form, from: v })} /><Field label="Price" type="number" value={form.price} onChange={v => setForm({ ...form, price: v })} /><Choice wide value={form.kind} options={KINDS.slice(1)} onChange={v => setForm({ ...form, kind: v })} /></Dialog>}
    </Col>
  )
}
