export const page = { title: 'Fabric Bolts', icon: 'layers', about: 'What is left on every bolt, and the cut that wastes least', style: {
  dark: false, colors: { bg: '#f1ece2', surface: '#faf7f0', raised: '#e2dacb', line: '#c9bfac', text: '#26211b', muted: '#6d6455', accent: '#26211b', onAccent: '#f1ece2', wood: '#c79a63', chalk: '#1f5fa8' },
  fonts: { body: 'grotesk', title: 'didone' }, sizes: { sm: 14, md: 16, lg: 20 }, radius: { control: 3, card: 3 }, control: { h: 40, touch: 48, pad: 18 } } }
export const samples = { './bolts': [
  { name: 'Indigo linen', a: '#2f4468', b: '#3d5681', weave: 'plain', width: 140, was: 25, left: 14.2, price: 28 }, { name: 'Shirting stripe', a: '#e9e4d8', b: '#5f7fa8', weave: 'stripe', width: 150, was: 30, left: 21.6, price: 19 }, { name: 'Rust corduroy', a: '#9a4a24', b: '#7f3a1a', weave: 'cord', width: 145, was: 20, left: 6.4, price: 32 },
  { name: 'Window check', a: '#5c6b52', b: '#d9d2ba', weave: 'check', width: 150, was: 25, left: 3.1, price: 36 }, { name: 'Oat wool', a: '#cbb898', b: '#b9a582', weave: 'plain', width: 155, was: 15, left: 8.9, price: 54 }, { name: 'Mustard poplin', a: '#d1a02c', b: '#bf8f1f', weave: 'plain', width: 112, was: 40, left: 1.3, price: 14 }], './cuts': [{ bolt: 's1', len: 2.4, sum: 67.2, day: today(-1) }] }
const USES = { Shirt: [2, 140], Skirt: [1.4, 140], Trousers: [2.2, 145], Coat: [3.2, 150], Curtain: [2.6, 150], Cushion: [0.6, 112] }, END = 1.5, m = v => (Math.round(v * 10) / 10).toFixed(1)

// The weave: thin lines drawn over the cloth.
function Cloth({ b, x, y, w, h, s = 1 }) {
  if (w <= 0) return null
  const every = (n, len, f) => { let d = ''; for (let i = n / 2; i < len; i += n) d += f(i); return d }, down = n => every(n, w, i => `M${(x + i).toFixed(1)} ${y}v${h}`), across = n => every(n, h, i => `M${x} ${(y + i).toFixed(1)}h${w}`)
  return (
    <>
      <Rect x={x} y={y} w={w} h={h} fill={b.a} />
      {b.weave === 'stripe' && <Path d={across(11 * s)} stroke={b.b} strokeW={2.4 * s} />}{b.weave === 'cord' && <Path d={across(6 * s)} stroke={b.b} strokeW={2.6 * s} />}
      {b.weave === 'check' && <Path d={across(22 * s) + down(22 * s)} stroke={b.b} strokeW={2 * s} opacity={0.8} />}{b.weave === 'plain' && <Path d={across(4 * s)} stroke={b.b} strokeW={1} opacity={0.6} />}
      <Rect x={x} y={y} w={w} h={h * 0.16} fill="#ffffff" opacity={0.1} /><Rect x={x} y={y + h * 0.8} w={w} h={h * 0.2} fill="#000000" opacity={0.14} />
    </>
  )
}

export default function FabricBolts() {
  const bolts = useRecords('./bolts'), cuts = useRecords('./cuts')
  const [at, setAt] = useSaved('bolt', null)
  const [len, setLen] = useSaved('len', 2)
  const [use, setUse] = useState('Shirt')
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, b = bolts.get(at) ?? bolts[0]
  const add = () => { const left = parseFloat(form.left), price = parseFloat(form.price); if (!form.name.trim() || !(left > 0) || !(price > 0)) return; setAt(bolts.add({ name: form.name.trim(), a: form.a, b: '#00000033', weave: form.weave, width: Math.round(parseFloat(form.width)) || 140, was: left, left, price })); setForm(null) }
  const dialog = form && <Dialog title="A new bolt" onClose={() => setForm(null)} actions={<Button kind="primary" onPress={add}>Put it on the shelf</Button>}><Field label="Cloth" value={form.name} onChange={v => setForm({ ...form, name: v })} /><Row w="fill" gap={12}>{[['left', 'Metres'], ['width', 'Width, cm'], ['price', '€ a metre']].map(([k, t]) => <Col grow key={k}><Field label={t} type="number" value={form[k]} onChange={v => setForm({ ...form, [k]: v })} /></Col>)}</Row><Choice wide value={form.weave} options={['plain', 'stripe', 'cord', 'check']} onChange={v => setForm({ ...form, weave: v })} /><Row gap={8}>{['#2f4468', '#9a4a24', '#5c6b52', '#cbb898', '#7a2f45'].map(c => <Col key={c} w={36} h={36} radius={3} bg={c} border={form.a === c ? 'text' : 'line'} borderW={form.a === c ? 3 : 1} onPress={() => setForm({ ...form, a: c })} label={`Colour ${c}`} />)}</Row></Dialog>
  const open = () => setForm({ name: '', left: '', width: '140', price: '', weave: 'plain', a: '#7a2f45' })
  if (!b) return <Col w="fill" minH={screen.height} align="center" justify="center" gap={18}><Text font="title" size={40}>No cloth on the shelf</Text><Button kind="primary" onPress={open}>New bolt</Button>{dialog}</Col>
  const cut = Math.min(len, b.left), rest = b.left - cut, scrap = rest > 0 && rest < END, sum = cut * b.price * (scrap ? 0.9 : 1), done = cuts.where({ bolt: b.id }).by('-day')
  const need = (u, x) => { const [l, w] = USES[u]; return Math.ceil(l * Math.max(1, w / x.width) * 10) / 10 }
  const fit = bolts.filter(x => x.id !== b.id && x.left >= need(use, x)).sort((p, q) => (p.left - need(use, p)) - (q.left - need(use, q)))[0]
  const choose = u => { setUse(u); setLen(need(u, b)) }
  const snip = () => { cuts.add({ bolt: b.id, len: cut, sum, day: today() }); bolts.put(b.id, { left: Math.round(rest * 10) / 10 }) }
  const chalk = e => setLen(Math.max(0.1, Math.min(b.left, Math.round((e.x - 50) / (e.w - 60) * 40) / 10)))
  const table = (
    <Draw w="fill" h={narrow ? 210 : 290} label="Drag the chalk line" cursor="col-resize" onDrag={chalk} onPress={chalk}>
      {({ w, h }) => { const u = (w - 60) / 4, y = 34, H = h - 74, r = 14 + 22 * Math.sqrt(b.left / b.was), x = 50 + cut * u, end = Math.min(w, 50 + b.left * u); return (
        <>
          <Cloth b={b} x={36} y={y} w={end - 36} h={H} /><Rect x={50} y={y} w={Math.max(0, x - 50)} h={H} fill="#ffffff" opacity={0.2} />
          <Rect x={36 - r} y={y - 16} w={r * 2} h={H + 32} r={6} fill="wood" /><Cloth b={b} x={36 - r} y={y} w={r * 2} h={H} s={0.8} /><Rect x={36 + r - 8} y={y} w={8} h={H} fill="#000000" opacity={0.2} />
          <Line x1={x} x2={x} y1={y - 14} y2={y + H + 8} stroke="#ffffff" strokeW={5} /><Line x1={x} x2={x} y1={y - 14} y2={y + H + 8} stroke="chalk" strokeW={2.5} dash={[9, 6]} />
          {[0, 1, 2, 3, 4].map(i => <Fragment key={i}><Line x1={50 + i * u} x2={50 + i * u} y1={h - 26} y2={h - 18} stroke="text" strokeW={1.5} /><Label x={50 + i * u} y={h - 3} anchor={i === 4 ? 'end' : 'center'} size={12} color="muted">{i} m</Label></Fragment>)}
          <Label x={Math.max(80, Math.min(w - 40, x))} y={14} anchor="center" size={16} weight={700} color="chalk">{m(cut)} m</Label>
        </>) }}
    </Draw>
  )
  const shelf = (
    <Col w={narrow ? 'fill' : 300} gap={narrow ? 8 : 12}>
      {bolts.map(x => <Col key={x.id} w="fill" gap={3} onPress={() => { setAt(x.id); setLen(Math.min(len, x.left)) }} label={x.name}>
        <Draw w="fill" h={narrow ? 34 : 46}>{({ w, h }) => <><Rect x={0} y={h * 0.32} w={w} h={h * 0.36} r={3} fill="wood" /><Cloth b={x} x={12} y={h / 2 - h / 2 * (0.45 + 0.55 * x.left / x.was)} w={w - 24} h={h * (0.45 + 0.55 * x.left / x.was)} s={0.7} /></>}</Draw>
        <Row w="fill" pad={[12, 0]}><Text grow weight={x.id === b.id ? 700 : 400} underline={x.id === b.id} size="sm">{x.name}</Text><Text size="sm" color={x.left < END ? 'text' : 'muted'}>{x.left < END ? `remnant, ${m(x.left)} m` : `${m(x.left)} m`}</Text></Row></Col>)}
      <Button icon="plus" wide onPress={open}>New bolt</Button>
    </Col>
  )
  const main = (
    <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={narrow ? 18 : 24}>
      <Row w="fill" align="end" gap={16}><Col grow gap={0}><Text font="title" size={narrow ? 36 : 62} leading={1.15}>{b.name}</Text><Text color="muted">{b.width} cm wide, €{b.price} a metre, {m(b.left)} of {m(b.was)} m left</Text></Col><Button kind="quiet" icon="trash" label="Take this bolt away" onPress={() => { bolts.remove(b.id); setAt(null) }} /></Row>
      {table}
      <Row w="fill" gap={8} wrap>{Object.keys(USES).map(u => <Button key={u} size="sm" kind={u === use ? 'primary' : undefined} onPress={() => choose(u)}>{u}</Button>)}</Row>
      <Row w="fill" gap={20} align="center" wrap={narrow}>
        <Text font="title" size={narrow ? 44 : 56} leading={1.15} lines={1}>€{sum.toFixed(2)}</Text>
        <Text grow minW={narrow ? 340 : 0} color="muted" leading={1.45}>{b.left < need(use, b) ? `Too short for a ${use.toLowerCase()}: ${m(need(use, b))} m.` : rest === 0 ? 'That empties the bolt.' : scrap ? `Leaves a remnant of ${m(rest)} m. With 10% off if they take it all.` : `Leaves ${m(rest)} m on the bolt.`}{fit && fit.left - need(use, fit) < rest ? ` ${fit.name} would leave only ${m(fit.left - need(use, fit))} m.` : ''}</Text>
        {scrap && <Button onPress={() => setLen(b.left)}>To the end</Button>}<Button kind="primary" size="lg" icon="scissors" off={cut <= 0} onPress={snip}>Cut {m(cut)} m</Button>
      </Row>
      {done.length > 0 && <Text size="sm" color="muted">Cut: {done.slice(0, 5).map(c => `${m(c.len)} m for €${c.sum.toFixed(2)}`).join(', ')}</Text>}
    </Col>
  )
  return <Col w="fill" minH={screen.height} pad={narrow ? [18, 20] : [52, 44]}>{narrow ? <Col w="fill" gap={28}>{main}{shelf}</Col> : <Row w="fill" gap={60} align="start">{shelf}{main}</Row>}{dialog}</Col>
}
