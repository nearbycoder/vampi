export const page = { title: 'Size Run', icon: 'grid', about: 'Every shoe in every size, and the gaps between them' }
const SIZES = [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46]
export const samples = { './shoes': [
  { name: 'Derby, black', price: 189, run: [0, 0, 1, 2, 3, 4, 4, 3, 2, 1, 0] }, { name: 'Chelsea boot, tan', price: 215, run: [1, 2, 2, 0, 1, 0, 3, 2, 1, 0, 0] }, { name: 'Loafer, oxblood', price: 175, run: [2, 3, 3, 2, 1, 0, 0, 1, 0, 0, 0] }, { name: 'Runner, white', price: 129, run: [2, 4, 5, 6, 5, 6, 5, 4, 3, 2, 1] }, { name: 'Sandal, cork', price: 98, run: [3, 2, 0, 0, 0, 1, 2, 0, 0, 0, 0] }, { name: 'Clog, forest', price: 112, run: [1, 1, 2, 2, 0, 2, 1, 1, 0, 0, 0] }, { name: 'Hiker, grey', price: 235, run: [0, 1, 1, 1, 2, 2, 3, 3, 2, 2, 1] }] }
// A run is broken when a size in the middle is gone while its neighbours are there.
const holes = run => { const a = run.findIndex(v => v > 0), b = run.findLastIndex(v => v > 0); return run.map((v, i) => i > a && i < b && !v) }
const total = r => r.reduce((a, b) => a + b, 0)

export default function SizeRun() {
  const shoes = useRecords('./shoes')
  const [mode, setMode] = useState('sell')
  const [size, setSize] = useState(null)
  const [done, setDone] = useState([])
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, sold = done.filter(x => x.d < 0), gaps = shoes.flatMap(s => holes(s.run).map((h, i) => h ? { s, size: SIZES[i] } : null).filter(Boolean)), pairs = shoes.reduce((a, s) => a + total(s.run), 0)
  const most = Math.max(4, ...shoes.flatMap(s => s.run)), worth = shoes.reduce((a, s) => a + total(s.run) * s.price, 0)
  const tap = (s, i) => { const d = mode === 'sell' ? -1 : 1; if (s.run[i] + d < 0) return; shoes.put(s.id, { run: s.run.map((v, k) => k === i ? v + d : v) }); setDone([...done, { id: s.id, i, d, name: s.name, size: SIZES[i], price: s.price }].slice(-40)) }
  const undo = () => { const x = done.at(-1), s = x && shoes.get(x.id); if (s) shoes.put(s.id, { run: s.run.map((v, k) => k === x.i ? Math.max(0, v - x.d) : v) }); setDone(done.slice(0, -1)) }
  const save = () => { if (form.name.trim()) { shoes.add({ name: form.name.trim(), price: Math.max(0, parseFloat(form.price) || 0), run: SIZES.map(() => 0) }); setForm(null); setMode('get') } }
  const last = done.at(-1), list = size === null ? shoes : shoes.filter(s => s.run[SIZES.indexOf(size)] > 0)
  const field = s => (
    <Draw w="fill" h={narrow ? 52 : 62} onPress={e => tap(s, Math.max(0, Math.min(10, Math.floor(e.x / e.w * 11))))} label={`${s.name}: press a size`} cursor="pointer">
      {({ w, h }) => { const c = w / 11, r = Math.min(c * 0.47, h * 0.46), gone = holes(s.run); return SIZES.map((z, i) => { const v = s.run[i], x = c * (i + 0.5), dim = size !== null && size !== z; return (
        <Fragment key={z}>
          {v > 0 ? <Circle cx={x} cy={h / 2} r={r * (0.5 + 0.5 * Math.sqrt(v / most))} fill={v === 1 ? undefined : 'text'} stroke="text" strokeW={1.6} opacity={dim ? 0.2 : 1} motion="spring" /> : gone[i] ? <Circle cx={x} cy={h / 2} r={r * 0.6} fill="accent/20" stroke="accent" strokeW={1.6} dash={[3, 4]} opacity={dim ? 0.2 : 1} /> : <Circle cx={x} cy={h / 2} r={2} fill="line" />}
          {v > 0 && <Label x={x} y={h / 2} anchor="center" base="middle" size={narrow ? 12 : 15} weight={600} color={v === 1 ? 'text' : 'bg'} opacity={dim ? 0.4 : 1}>{v}</Label>}
        </Fragment>) }) }}
    </Draw>
  )
  const scale = <Draw w="fill" h={30} onPress={e => { const z = SIZES[Math.max(0, Math.min(10, Math.floor(e.x / e.w * 11)))]; setSize(size === z ? null : z) }} label="Show one size">{({ w }) => SIZES.map((z, i) => <Fragment key={z}>{size === z && <Rect x={w / 11 * i + 1} y={2} w={w / 11 - 2} h={26} r={6} fill="accent" />}<Label x={w / 11 * (i + 0.5)} y={16} anchor="center" base="middle" size={narrow ? 12 : 15} weight={600} color={size === z ? 'onAccent' : 'muted'}>{z}</Label></Fragment>)}</Draw>
  const name = s => <Row w="fill" gap={8}><Text grow weight={500} lines={1} size={narrow ? 'md' : 'lg'}>{s.name}</Text><Text color="muted" size="sm">{total(s.run)} pairs</Text><Text color="muted" size="sm">€{s.price}</Text>{mode === 'get' && <Icon name="trash" size={15} color="muted" label={`Remove ${s.name}`} onPress={() => shoes.remove(s.id)} />}</Row>
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 18] : [52, 40]} gap={narrow ? 18 : 26}>
      <Row w="fill" gap={narrow ? 12 : 28} align="end" wrap={narrow}>
        <Col grow minW={narrow ? 340 : 0} gap={2}><Text size={narrow ? 34 : 50} font="title" weight={600} leading={1.05}>{size !== null ? `Size ${size}` : `${pairs} pairs`}</Text><Text color="muted">{size !== null ? `${list.length} of ${shoes.length} models have it, ${list.reduce((a, s) => a + s.run[SIZES.indexOf(size)], 0)} pairs` : `Worth €${worth.toLocaleString('en-GB')} on the shelf, ${gaps.length} sizes missing in the middle`}</Text></Col>
        <Choice value={mode} options={[{ value: 'sell', label: 'Sell a pair' }, { value: 'get', label: 'Put away' }]} onChange={setMode} /><Button icon="plus" label="New model" onPress={() => setForm({ name: '', price: '' })} />
      </Row>
      {narrow ? <Col w="fill" gap={6}>{scale}{shoes.length > 120 && <Text color="muted">The first 120 of {shoes.length}</Text>}{shoes.slice(0, 120).map(s => <Col key={s.id} w="fill" gap={0} pad={[0, 6]} border="line" borders="t">{name(s)}{field(s)}</Col>)}</Col>
        : <Col w="fill" gap={0}><Row w="fill" gap={30}><Col w={300} /><Col grow>{scale}</Col></Row>{shoes.length > 120 && <Text color="muted">The first 120 of {shoes.length}</Text>}{shoes.slice(0, 120).map(s => <Row key={s.id} w="fill" gap={30} border="line" borders="t"><Col w={300}>{name(s)}</Col><Col grow>{field(s)}</Col></Row>)}</Col>}
      {!shoes.length && <Empty icon="box" title="No models yet">Add one, then put its pairs away size by size.</Empty>}
      <Row w="fill" gap={14} wrap={narrow} align="center">
        <Text grow minW={narrow ? 340 : 0} color={last ? 'text' : 'muted'}>{last ? `${last.d < 0 ? 'Sold' : 'Put away'} ${last.name}, ${last.size}. ${sold.length ? `€${sold.reduce((a, x) => a + x.price, 0)} from ${sold.length} pairs since you opened this.` : ''}` : gaps.length ? `Order ${gaps.slice(0, 3).map(g => `${g.s.name.toLowerCase()} in ${g.size}`).join(', ')}.` : 'Every run is whole.'}</Text>
        {done.length > 0 && <Button icon="undo" onPress={undo}>Take it back</Button>}<Button kind="quiet" icon="copy" off={!gaps.length} onPress={() => app.copy(gaps.map(g => `${g.s.name}, ${g.size}`).join('\n'))}>Copy what is missing</Button>
      </Row>
      {form && <Dialog title="New model" onClose={() => setForm(null)} actions={<Button kind="primary" onPress={save}>Add it</Button>}><Field label="Name and colour" value={form.name} onChange={v => setForm({ ...form, name: v })} /><Field label="Price" type="number" value={form.price} onChange={v => setForm({ ...form, price: v })} /></Dialog>}
    </Col>
  )
}
