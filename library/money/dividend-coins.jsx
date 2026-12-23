export const page = { title: 'Dividend Coins', icon: 'trending-up', about: 'The months of the year as stacks of what shares pay', style: {
  dark: true, colors: { bg: '#04212b', surface: '#0a2f3c', raised: '#113f4f', line: '#1d5567', text: '#e9f6f5', muted: '#86aeb5', accent: '#ffcf5c', onAccent: '#04212b' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 6, card: 10 }, chart: ['#ffcf5c', '#ff8f6b', '#7fe0c3', '#8fb8ff', '#f3f0e6', '#e58fb8'] } }
export const samples = { './shares': [
  { name: 'Harrow Foods', qty: 140, each: 0.45, first: 2, times: 4 }, { name: 'Norden Assurance', qty: 12, each: 15.4, first: 4, times: 1 }, { name: 'Brightwell Drinks', qty: 90, each: 0.47, first: 3, times: 4 }, { name: 'Lantern Property', qty: 60, each: 0.25, first: 0, times: 12 }, { name: 'Valcroix', qty: 25, each: 3.1, first: 3, times: 1 },
] }
const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], eur = n => '€' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 && n < 100 ? 2 : 0, maximumFractionDigits: n < 100 ? 2 : 0 })
const months = s => Array.from({ length: s.times }, (_, i) => (s.first + i * 12 / s.times) % 12)

export default function DividendCoins() {
  const shares = useRecords('./shares')
  const [tax, setTax] = useSaved('tax', 25)
  const [got, setGot] = useSaved('got', {})
  const [at, setAt] = useState(null)
  const [form, setForm] = useState(null)
  const { chart } = useStyle(), narrow = screen.narrow, year = today().slice(0, 4), m0 = +today().slice(5, 7) - 1, ink = s => chart[shares.findIndex(x => x.id === s.id) % chart.length], net = s => s.qty * s.each * (1 - tax / 100)
  const pays = m => shares.filter(s => months(s).includes(m)), sum = m => pays(m).reduce((a, s) => a + net(s), 0), all = M.reduce((a, _, m) => a + sum(m), 0), top = Math.max(1, ...M.map((_, m) => sum(m))), COIN = Math.max(5, Math.ceil(top / 22 / 5) * 5)
  const here = m => got[`${year}-${m}`], thin = M.map((_, m) => m).sort((a, b) => sum(a) - sum(b))[0], sel = shares.get(at)
  const save = () => { const n = k => parseFloat(form[k]) || 0; if (!form.name.trim() || n('qty') <= 0) return; const f = { name: form.name.trim(), qty: n('qty'), each: n('each'), first: form.first, times: form.times }; if (form.id) shares.put(form.id, f); else setAt(shares.add(f)); setForm(null) }
  const H = narrow ? 380 : screen.height - 330
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 20] : [56, 38]} gap={narrow ? 18 : 26}>
      <Row w="fill" align="end" gap={16}>
        <Col grow gap={0}><Text size={narrow ? 48 : 80} weight={600} leading={1} track={-2} color="accent" lines={1}>{eur(sel ? net(sel) * sel.times : all)}</Text><Text size={narrow ? 14 : 18} color="muted">{sel ? `a year from ${sel.name}, after tax` : `a year after tax, ${eur(all / 12)} a month on average`}</Text></Col>
        <Button size="lg" icon="plus" onPress={() => setForm({ name: '', qty: '', each: '', first: m0, times: 4 })}>{narrow ? 'Share' : 'Add a share'}</Button>
      </Row>
      <Draw w="fill" h={H} label="Payments by month" cursor="pointer" onPress={e => { const m = Math.max(0, Math.min(11, Math.floor(e.x / e.w * 12))); if (sum(m)) setGot({ ...got, [`${year}-${m}`]: !here(m) }) }}>
        {({ w, h }) => { const s = w / 12, cw = Math.min(58, s - (narrow ? 6 : 16)), th = Math.min(narrow ? 13 : 23, (h - 90) / Math.ceil(top / COIN + 2)), ry = cw * 0.17; return <>
          {M.map((t, m) => {
            const x = m * s + (s - cw) / 2, stack = pays(m).flatMap(p => Array.from({ length: Math.max(1, Math.round(net(p) / COIN)) }, () => p)), base = h - 48, off = !here(m) && m > m0
            return (
              <Fragment key={t}>
                {m === m0 && <Rect x={m * s + 1} y={0} w={s - 2} h={h} r={10} fill="surface" />}
                <Path d={`M${x} ${base}a${cw / 2} ${ry} 0 0 0 ${cw} 0a${cw / 2} ${ry} 0 0 0 ${-cw} 0Z`} fill="raised" />
                {stack.map((p, i) => { const y = base - (i + 1) * th, dim = at && at !== p.id ? 0.18 : 1; return <Fragment key={i}><Path d={`M${x} ${y}v${th}a${cw / 2} ${ry} 0 0 0 ${cw} 0v${-th}Z`} fill={ink(p)} stroke="bg" strokeW={1.2} opacity={dim * (off ? 0.55 : 1)} /><Path d={`M${x} ${y}a${cw / 2} ${ry} 0 0 0 ${cw} 0a${cw / 2} ${ry} 0 0 0 ${-cw} 0Z`} fill={ink(p)} stroke="bg" strokeW={1.2} opacity={dim * (off ? 0.55 : 1)} /></Fragment> })}
                {sum(m) > 0 && <Label x={m * s + s / 2} y={base - stack.length * th - ry - 8} anchor="center" size={narrow ? 11 : 14} weight={600} color="text">{Math.round(sum(m))}</Label>}
                <Label x={m * s + s / 2} y={h - 12} anchor="center" size={narrow ? 12 : 14} weight={m === m0 ? 700 : 400} color={m === m0 ? 'text' : 'muted'}>{narrow ? t[0] : t}</Label>
                {here(m) && <Path d={`M${m * s + s / 2 - 5} ${h - 32}l4 4l7 -8`} stroke="accent" strokeW={2.2} />}
              </Fragment>)
          })}
        </> }}
      </Draw>
      <Grid cols={narrow ? 1 : Math.max(3, Math.min(6, shares.length))} gap={narrow ? 0 : 18}>
        {shares.map(s => (
          <Row key={s.id} w="fill" minH={narrow ? 46 : 62} gap={10} border={at === s.id ? 'text' : 'line'} borders="t" borderW={2} onPress={() => setAt(at === s.id ? null : s.id)} label={s.name}>
            <Col w={16} h={16} radius={8} bg={ink(s)} /><Col grow gap={0}><Text weight={600} lines={1}>{s.name}</Text><Text size="sm" color="muted" lines={1}>{s.qty} at {s.each}{narrow ? `, ${s.times === 1 ? 'once' : s.times + ' times'} a year` : ''}</Text></Col>
            <Icon name="edit" size={15} color="muted" label={`Change ${s.name}`} onPress={() => setForm({ ...s, qty: String(s.qty), each: String(s.each) })} />
          </Row>
        ))}
      </Grid>
      <Row w="fill" gap={12} wrap={narrow}><Text color="muted" grow minW={200}>{all ? `One coin is ${eur(COIN)}. ${M[thin]} pays least. Tap a month when its money has come in.` : 'Add the first share that pays you.'}</Text><Text color="muted">Tax %</Text><Input w={70} type="number" label="Tax" value={String(tax)} onChange={v => setTax(Math.max(0, Math.min(90, parseFloat(v) || 0)))} /></Row>
      {form && (
        <Dialog title={form.id ? 'Change this share' : 'A share that pays'} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="danger" onPress={() => { shares.remove(form.id); setForm(null); setAt(null) }}>Delete</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
          <Field label="Name" value={form.name} onChange={v => setForm({ ...form, name: v })} />
          <Row w="fill" gap={12}><Field label="You hold" type="number" value={form.qty} onChange={v => setForm({ ...form, qty: v })} /><Field label="Pays each time" type="number" value={form.each} onChange={v => setForm({ ...form, each: v })} /></Row>
          <Row w="fill" gap={10}><Choice value={form.times} onChange={v => setForm({ ...form, times: v })} options={[1, 2, 4, 12].map(v => ({ value: v, label: v + ' a year' }))} /></Row>
          <Row gap={10}><Text color="muted">First in</Text><Select value={form.first} onChange={v => setForm({ ...form, first: v })} options={M.map((label, value) => ({ value, label }))} /></Row>
        </Dialog>
      )}
    </Col>
  )
}
