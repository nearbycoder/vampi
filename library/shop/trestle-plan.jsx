export const page = { title: 'Trestle Plan', icon: 'map', about: 'Lay out the market table from above before you drive', style: {
  dark: false, colors: { bg: '#7fa65a', surface: '#f4efdf', raised: '#e7dec4', line: '#5f8340', text: '#17240d', muted: '#33491f', bad: '#a3201a', accent: '#17240d', onAccent: '#f4efdf', cloth: '#f7f4ea', check: '#d84a3a', warn: '#c42a1c' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { sm: 14, md: 16, lg: 20 }, weights: { title: 800, label: 700 }, radius: { control: 8, card: 12 } } }
// Centimetres. The table is 240 by 80 and people stand along its near side.
export const samples = { './crates': [
  { name: 'Apples', w: 50, d: 35, sum: 90, ink: '#c8372d', x: 8, y: 41 }, { name: 'Pears', w: 40, d: 35, sum: 60, ink: '#c9b43a', x: 62, y: 41 }, { name: 'Jam', w: 60, d: 22, sum: 140, ink: '#7a2350', x: 8, y: 12 }, { name: 'Honey', w: 36, d: 24, sum: 120, ink: '#e09a1f', x: 160, y: 52 },
  { name: 'Eggs', w: 40, d: 30, sum: 75, ink: '#ead9bd', x: 110, y: 10 }, { name: 'Cash box', w: 28, d: 22, sum: 0, ink: '#3b444a', x: 206, y: 8 }, { name: 'Cider', w: 44, d: 30, sum: 110, ink: '#a8622a', x: null, y: null }, { name: 'Flowers', w: 34, d: 34, sum: 85, ink: '#e58fb0', x: null, y: null }] }
const W = 240, D = 80, INKS = ['#4f7fae', '#8a5ca8', '#d9703a', '#3f8f7a']
const pale = c => parseInt(c.slice(1, 3), 16) * 0.3 + parseInt(c.slice(3, 5), 16) * 0.6 + parseInt(c.slice(5, 7), 16) * 0.1 > 145
const over = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.d && b.y < a.y + a.d
// Things at the near edge sell fully, things at the back a little over half.
const sells = c => c.sum * (0.55 + 0.45 * Math.min(1, (c.y + c.d) / D))

export default function TrestlePlan() {
  const crates = useRecords('./crates')
  const [drag, setDrag] = useState(null)
  const [at, setAt] = useState(null)
  const [name, setName] = useState('')
  const narrow = screen.narrow, on = crates.filter(c => c.x !== null), van = crates.filter(c => c.x === null), cur = crates.get(at)
  const s = narrow ? Math.min(2.62, (screen.height - 210) / W) : Math.min(4.5, (screen.width - 100) / W), tw = (narrow ? D : W) * s, th = (narrow ? W : D) * s
  // On a phone the table stands on end, with the customers on the right.
  const toPage = c => narrow ? { x: c.y * s, y: c.x * s, w: c.d * s, h: c.w * s } : { x: c.x * s, y: c.y * s, w: c.w * s, h: c.d * s }
  const spot = e => narrow ? { x: e.y / s, y: e.x / s } : { x: e.x / s, y: e.y / s }
  const keep = (c, x, y) => ({ x: Math.round(Math.max(0, Math.min(W - c.w, x))), y: Math.round(Math.max(0, Math.min(D - c.d, y))) })
  const under = p => on.findLast(c => p.x >= c.x && p.x <= c.x + c.w && p.y >= c.y && p.y <= c.y + c.d)
  const pull = e => {
    const p = spot(e)
    if (e.phase === 'start') { const c = under(p); setAt(c?.id ?? null); setDrag(c ? { id: c.id, ox: p.x - c.x, oy: p.y - c.y } : null) } else if (drag) { const c = crates.get(drag.id); if (c) crates.put(c.id, keep(c, p.x - drag.ox, p.y - drag.oy)); if (e.phase === 'end') setDrag(null) }
  }
  const place = c => { for (let y = D - c.d; y >= 0; y -= 4) for (let x = 2; x <= W - c.w; x += 4) if (!on.some(o => over({ ...c, x, y }, o))) { crates.put(c.id, { x, y }); setAt(c.id); return } app.notify('No room left on the table') }
  const clash = on.filter(c => on.some(o => o.id !== c.id && over(c, o))), take = on.reduce((a, c) => a + sells(c), 0), used = on.reduce((a, c) => a + c.w * c.d, 0) / (W * D)
  const add = () => { if (!name.trim()) return; crates.add({ name: name.trim(), w: 40, d: 30, sum: 60, ink: INKS[crates.length % 4], x: null, y: null }); setName('') }
  const turn = c => crates.put(c.id, { w: Math.min(c.d, W), d: Math.min(c.w, D), ...keep({ w: c.d, d: Math.min(c.w, D) }, c.x, c.y) })
  const table = (
    <Stack w={tw} h={th + (narrow ? 0 : 34)}>
      <Draw x={0} y={0} w={tw} h={th} bg="cloth" onDrag={pull} onPress={e => setAt(under(spot(e))?.id ?? null)} label="Table from above, drag the crates" cursor="grab">
        {Array.from({ length: Math.ceil((narrow ? D : W) / 10) }, (_, i) => <Rect key={'a' + i} x={i * 10 * s} y={0} w={5 * s} h={th} fill="check" opacity={0.16} />)}
        {Array.from({ length: Math.ceil((narrow ? W : D) / 10) }, (_, i) => <Rect key={'b' + i} x={0} y={i * 10 * s} w={tw} h={5 * s} fill="check" opacity={0.16} />)}
        {on.map(c => { const r = toPage(c), bad = clash.some(x => x.id === c.id), me = c.id === at, ink = pale(c.ink) ? '#17240d' : '#ffffff', n = Math.max(2, Math.round(r.w / 26)), m = Math.max(1, Math.round((r.h - 16) / 26)); return (
          <Fragment key={c.id}>
            <Rect x={r.x + 3} y={r.y + 5} w={r.w} h={r.h} r={5} fill="#17240d" opacity={0.25} />
            <Rect x={r.x} y={r.y} w={r.w} h={r.h} r={5} fill={c.ink} stroke={bad ? 'warn' : me ? '#17240d' : '#ffffff'} strokeW={me || bad ? 4 : 1.5} />
            {Array.from({ length: n * m }, (_, i) => <Circle key={i} cx={r.x + (i % n + 0.5) * r.w / n} cy={r.y + 8 + (Math.floor(i / n) + 0.5) * (r.h - 16) / m} r={Math.min(r.w / n, (r.h - 16) / m) * 0.4} fill="#ffffff" opacity={0.17} />)}
            <Label x={r.x + r.w / 2} y={r.y + r.h / 2} anchor="center" base="middle" size={narrow ? 12 : Math.min(19, r.w / Math.max(4, c.name.length) * 1.7)} weight={800} color={ink} font="rounded">{c.name}</Label>
          </Fragment>) })}
      </Draw>
      {!narrow && <Text x={0} y={th + 10} weight={700} color="muted">Customers stand on this side. What is nearest to them sells best.</Text>}
    </Stack>
  )
  const tools = cur && cur.x !== null ? (
    <Row w="fill" bg="surface" radius={12} pad={[16, 12]} gap={10} wrap enter="fade">
      <Text weight={800} size="lg" minW={90}>{cur.name}</Text><Text color="muted">{cur.w} × {cur.d} cm</Text>
      <Row gap={4}><Text>On a good day €</Text><Entry w={56} type="number" label="Worth on a good day" weight={800} value={String(cur.sum)} onChange={v => crates.put(cur.id, { sum: Math.max(0, parseFloat(v) || 0) })} /></Row>
      <Button size="sm" icon="refresh" onPress={() => turn(cur)}>Turn</Button><Button size="sm" onPress={() => crates.put(cur.id, { w: Math.min(120, cur.w + 5) })}>Longer</Button><Button size="sm" onPress={() => crates.put(cur.id, { w: Math.max(20, cur.w - 5) })}>Shorter</Button><Button size="sm" icon="truck" onPress={() => { crates.put(cur.id, { x: null, y: null }); setAt(null) }}>Leave in the van</Button><Button size="sm" kind="danger" icon="trash" label="Remove" onPress={() => crates.remove(cur.id)} />
    </Row>
  ) : null
  const store = (
    <Col w="fill" gap={10}>
      <Text weight={800} size="lg">Still in the van</Text>
      <Row w="fill" gap={10} wrap>{van.map(c => <Row key={c.id} h={44} pad={[14, 0]} gap={8} radius={8} bg={c.ink} onPress={() => place(c)} label={`Put ${c.name} on the table`}><Text weight={800} color={pale(c.ink) ? '#17240d' : '#ffffff'}>{c.name}</Text><Icon name="plus" size={16} color={pale(c.ink) ? '#17240d' : '#ffffff'} /></Row>)}
        <Row h={44} pad={[14, 0]} radius={8} bg="surface" gap={6}><Entry w={130} placeholder="Something else" label="Something else" value={name} onChange={setName} onEnter={add} />{name.trim() !== '' && <Icon name="plus" size={18} label="Load it" onPress={add} />}</Row></Row>
    </Col>
  )
  const head = <Row w="fill" gap={narrow ? 14 : 40} align="end"><Col grow gap={0}><Text weight={700} color="muted">A good day brings</Text><Text size={narrow ? 48 : 76} weight={900} leading={1}>€{Math.round(take)}</Text></Col><Col gap={0} align="end"><Text size={narrow ? 22 : 30} weight={800} leading={1.2}>{Math.round(used * 100)}% covered</Text><Text weight={700} color={clash.length ? '#7d1208' : 'muted'}>{clash.length ? `${clash.map(c => c.name).join(' and ')} overlap` : 'Everything has its place'}</Text></Col></Row>
  return <Col w="fill" minH={screen.height} pad={narrow ? [16, 18] : [50, 32]} gap={narrow ? 16 : 24} align={narrow ? 'center' : 'start'}>{head}{narrow ? <Row w="fill" justify="center" gap={10} align="end">{table}<Text w={74} size="sm" weight={700} color="muted">Customers stand here. The near side sells best.</Text></Row> : table}{tools}{store}</Col>
}
