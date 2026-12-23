export const page = { title: 'Markdown Plan', icon: 'tag', about: 'A sale in steps, cut only as deep as the stock demands', style: {
  dark: false, colors: { bg: '#e8112d', surface: '#a90a20', raised: '#c40d25', line: '#ff6f80', text: '#ffffff', muted: '#ffd3d8', accent: '#ffffff', onAccent: '#e8112d', ink: '#1a0408' },
  fonts: { body: 'grotesk', title: 'black' }, sizes: { sm: 14, md: 16, lg: 20 }, weights: { title: 900, label: 600 }, radius: { control: 0, card: 0 }, control: { h: 44, touch: 50, pad: 20 } } }
export const samples = { './lines': [{ name: 'Winter coats', price: 180, cost: 74, stock: 62, pace: 5, pull: 2.4 }, { name: 'Knit hats', price: 28, cost: 9, stock: 140, pace: 16, pull: 1.7 }, { name: 'Boots', price: 140, cost: 66, stock: 38, pace: 4, pull: 2.1 }, { name: 'Scarves', price: 45, cost: 14, stock: 55, pace: 11, pull: 1.5 }] }
const WEEKS = 6
// Each step holds for two weeks. Sales grow with the cut: pace × (1 / price share) ^ pull.
const play = (l, cuts) => { let left = l.stock, cash = 0; const rest = [left]; for (let w = 0; w < WEEKS; w++) { const f = 1 - cuts[Math.floor(w / 2)] / 100, sold = Math.min(left, l.pace * f ** -l.pull); left -= sold; cash += sold * l.price * f; rest.push(left) } return { left: Math.round(left), cash, rest, gain: cash - l.stock * l.cost } }
const best = l => { let b = null; for (let a = 0; a <= 70; a += 5) for (let c = a; c <= 70; c += 5) for (let d = c; d <= 75; d += 5) { const r = play(l, [a, c, d]), v = r.cash + r.left * l.cost * 0.2; if (!b || v > b.v + 0.01) b = { v, cuts: [a, c, d] } } return b.cuts }

export default function MarkdownPlan() {
  const lines = useRecords('./lines')
  const [at, setAt] = useSaved('line', null)
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, l = lines.get(at) ?? lines[0], wide = narrow ? screen.width - 32 : screen.width - 112
  const dialog = form && <Dialog title="Something on sale" onClose={() => setForm(null)} actions={<Button kind="primary" onPress={() => { const v = k => parseFloat(form[k]) || 0; if (form.name.trim() && v('price') > 0 && v('stock') > 0) { setAt(lines.add({ name: form.name.trim(), price: v('price'), cost: v('cost'), stock: Math.round(v('stock')), pace: Math.max(0.1, v('pace')), pull: 2 })); setForm(null) } }}>Add it</Button>}>{[['name', 'What'], ['price', 'Full price'], ['cost', 'What it cost you'], ['stock', 'Pieces left'], ['pace', 'Sold in a week now']].map(([k, t]) => <Field key={k} label={t} type={k === 'name' ? undefined : 'number'} value={form[k]} onChange={v => setForm({ ...form, [k]: v })} />)}</Dialog>
  const open = () => setForm({ name: '', price: '', cost: '', stock: '', pace: '' })
  if (!l) return <Col w="fill" minH={screen.height} pad={48} justify="center" gap={20}><Text font="title" weight={900} size={narrow ? 52 : 96} leading={1}>Nothing on sale</Text><Row><Button kind="primary" size="lg" onPress={open}>Add something</Button></Row>{dialog}</Col>
  const cuts = l.cuts ?? best(l), r = play(l, cuts), full = play(l, [0, 0, 0]), top = best(l), same = cuts.join() === top.join(), gain = play(l, top).cash - r.cash, H = narrow ? 230 : 300
  const set = (i, v) => { const c = cuts.map((x, k) => k === i ? v : k < i ? Math.min(x, v) : Math.max(x, v)); lines.put(l.id, { cuts: c }) }
  const step = (i, w) => { const c = cuts[i], h = H * (1 - c / 100 * 0.72); return (
    <Col key={i} w={w} h={H} justify="end" gap={0}>
      <Draw w={w} h={H} label={`Step ${i + 1}, drag to change the cut`} cursor="row-resize" onDrag={e => set(i, Math.max(0, Math.min(75, Math.round((e.y / H) / 0.72 * 20) * 5)))} onPress={e => set(i, Math.max(0, Math.min(75, Math.round((e.y / H) / 0.72 * 20) * 5)))}>
        <Rect x={0} y={H - h} w={w} h={h} fill="#ffffff" /><Rect x={w / 2 - 22} y={H - h + 7} w={44} h={4} fill="bg" opacity={0.35} />
        <Label x={narrow ? 10 : 20} y={H - (narrow ? 34 : 24)} size={narrow ? 30 : 74} weight={900} font="black" color="bg">{c ? `−${c}%` : 'Full'}</Label>
        <Label x={narrow ? 10 : w - 20} y={H - (narrow ? 13 : 26)} anchor={narrow ? 'start' : 'end'} size={narrow ? 14 : 24} weight={700} font="grotesk" color="ink">€{(l.price * (1 - c / 100)).toFixed(l.price < 50 ? 2 : 0)}</Label>
      </Draw>
    </Col>) }
  const gap = narrow ? 6 : 12, w3 = (wide - gap * 2) / 3
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 20] : [56, 36]} gap={narrow ? 18 : 22}>
      <Scroll dir="x" w="fill" gap={narrow ? 18 : 30}>{lines.map(x => <Text key={x.id} size={narrow ? 17 : 20} weight={700} underline={x.id === l.id} color={x.id === l.id ? 'text' : 'muted'} onPress={() => setAt(x.id)}>{x.name}</Text>)}<Text size={narrow ? 17 : 20} color="muted" onPress={open}>Add another</Text></Scroll>
      <Row w="fill" align="end" gap={20} wrap={narrow}>
        <Text grow minW={narrow ? 340 : 0} font="title" weight={900} size={narrow ? 46 : 92} leading={1.02} track={-1}>{r.left === 0 ? 'All gone' : `${r.left} left over`}</Text>
        <Col gap={0} align={narrow ? 'start' : 'end'}><Text size={narrow ? 22 : 28} weight={700}>€{Math.round(r.cash).toLocaleString('en')} taken</Text><Text color="muted">{r.gain >= 0 ? `€${Math.round(r.gain).toLocaleString('en')} over what it cost` : `€${Math.round(-r.gain).toLocaleString('en')} short of what it cost`}</Text></Col>
      </Row>
      <Row gap={gap}>{[0, 1, 2].map(i => step(i, w3))}</Row>
      <Draw w={wide} h={narrow ? 84 : 96} label="Pieces left each week">
        {r.rest.slice(0, WEEKS).map((v, i) => { const cw = (wide - gap * 2) / 6, x = i * cw + Math.floor(i / 2) * gap, n = 10, on = Math.ceil(v / l.stock * n * 2 - 0.001), s = (cw - 14) / n; return <Fragment key={i}>{Array.from({ length: n * 2 }, (_, k) => <Rect key={k} x={x + (k % n) * s} y={(k < n ? 0 : 1) * (s + 0) + 2} w={s - 2} h={s - 2} fill={k < on ? 'text' : 'raised'} />)}<Label x={x} y={s * 2 + 24} size={narrow ? 12 : 14} weight={600} font="grotesk" color="text">{narrow ? Math.round(v) : `Week ${i + 1}: ${Math.round(v)}`}</Label></Fragment> })}
      </Draw>
      <Row w="fill" gap={narrow ? 12 : 20} wrap align="center">
        {!same && <Button kind="primary" size="lg" onPress={() => lines.put(l.id, { cuts: null })}>Best steps{gain >= 1 ? `, €${Math.round(gain)} more` : ''}</Button>}
        <Text grow minW={280} leading={1.45}>{same ? `The best three steps. At full price ${full.left} would stay on the rail.` : `At full price ${full.left} would stay on the rail.`} Now {l.pace} go in a week.</Text>
        <Row gap={10}><Text>Pieces</Text><Stepper value={l.stock} min={1} max={999} onChange={v => lines.put(l.id, { stock: v })} /><Button kind="quiet" icon="trash" label={`Remove ${l.name}`} onPress={() => { lines.remove(l.id); setAt(null) }} /></Row>
      </Row>{dialog}
    </Col>
  )
}
