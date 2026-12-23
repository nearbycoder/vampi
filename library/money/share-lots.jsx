export const page = { title: 'Share Lots', icon: 'layers', about: 'Sell the oldest shares first and see the taxed gain', style: {
  dark: true, colors: { bg: '#0e1836', surface: '#16224a', raised: '#1f2e60', line: '#33447f', text: '#f6ead6', muted: '#9aa8d4', accent: '#f2a65a', onAccent: '#0e1836', win: '#74d3ae', lose: '#ff7f7f', cost: '#40539a' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 4, card: 4 } } }
export const samples = { './lots': [{ day: '2023-03-14', qty: 30, cost: 31.2 }, { day: '2023-11-02', qty: 18, cost: 44.9 }, { day: '2024-08-20', qty: 25, cost: 38.5 }, { day: '2026-02-11', qty: 22, cost: 58.4 }, { day: '2026-09-30', qty: 15, cost: 71.3 }] }
const eur = (n, d = 0) => (n < 0 ? '\u2212' : '') + '€' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }), M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function ShareLots() {
  const lots = useRecords('./lots', { sort: 'day' })
  const [price, setPrice] = useSaved('price', 64.8)
  const [sell, setSell] = useSaved('sell', 58)
  const [short, setShort] = useSaved('short', 32)
  const [long, setLong] = useSaved('long', 15)
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, all = lots.reduce((a, l) => a + l.qty, 0), n = Math.min(sell, all), old = l => (Date.parse(today()) - Date.parse(l.day)) / 864e5 > 365
  let go = n, from = 0
  const cut = lots.map(l => { const take = Math.min(go, l.qty), at = from; go -= take; from += l.qty; return { ...l, take, at, gain: take * (price - l.cost), old: old(l) } })
  const gain = cut.reduce((a, l) => a + l.gain, 0), late = cut.filter(l => l.old).reduce((a, l) => a + l.gain, 0), soon = gain - late
  const tax = Math.max(0, late * long / 100 + soon * short / 100), top = Math.max(price, ...lots.map(l => l.cost), 1) * 1.16, H = narrow ? 330 : Math.max(330, screen.height - 390)
  const book = () => { let k = n; for (const l of lots) { const t = Math.min(k, l.qty); k -= t; if (t === l.qty) lots.remove(l.id); else if (t) lots.put(l.id, { qty: l.qty - t }) } setSell(0) }
  const save = () => { const q = parseFloat(form.qty), c = parseFloat(form.cost); if (q > 0 && c > 0 && /^\d{4}-\d\d-\d\d$/.test(form.day)) { lots.add({ day: form.day, qty: q, cost: c }); setForm(null) } }
  const Fig = ({ t, v, set, unit }) => <Col gap={0} grow><Text size={13} color="muted" lines={1}>{t}</Text><Row gap={2} w="fill"><Entry grow type="number" label={t} size={narrow ? 20 : 26} weight={500} value={String(v)} onChange={x => set(Math.max(0, parseFloat(x) || 0))} /><Text color="muted">{unit}</Text></Row></Col>
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 22] : [56, 38]} gap={narrow ? 18 : 28}>
      <Row w="fill" align="end" gap={20}>
        <Col grow gap={2}><Text size={narrow ? 15 : 18} color="muted">Sell {n} of {all} shares, oldest first</Text><Text size={narrow ? 50 : 88} weight={500} leading={1} track={-2} lines={1}>{eur(n * price - tax)}</Text><Text size={narrow ? 14 : 17}>{gain >= 0 ? `after ${eur(tax)} of tax on a gain of ${eur(gain)}` : `with a loss of ${eur(-gain)} and no tax`}</Text></Col>
        {!narrow && <Button kind="primary" size="lg" off={!n} onPress={book}>I sold these</Button>}
      </Row>
      {all > 0 ? <Draw w="fill" h={H} label="Shares to sell" cursor="pointer" onDrag={e => setSell(Math.round(Math.max(0, Math.min(1, e.x / e.w)) * all))} onPress={e => setSell(Math.round(e.x / e.w * all))}>
        {({ w, h }) => {
          const g = h - 34, X = q => q / all * w, Y = v => g * (1 - v / top)
          return <>
            {cut.map(l => { const x = X(l.at), wide = X(l.qty) - 3, t = X(l.take), win = price >= l.cost, y = Y(Math.max(price, l.cost)), k = Math.abs(Y(l.cost) - Y(price)); return (
              <Fragment key={l.id}>
                <Rect x={x} y={Y(l.cost)} w={wide} h={g - Y(l.cost)} fill="surface" />
                <Rect x={x} y={y} w={wide} h={k} stroke={win ? 'win' : 'lose'} strokeW={1} opacity={0.45} />
                {t > 3 && <><Rect x={x} y={Y(l.cost)} w={Math.min(wide, t)} h={g - Y(l.cost)} fill="cost" /><Rect x={x} y={y} w={Math.min(wide, t)} h={k} fill={win ? 'win' : 'lose'} opacity={l.old ? 1 : 0.6} />
                  {t > 62 && k > 22 && <Label x={x + 9} y={y + k / 2} base="middle" size={14} weight={600} color="bg">{(win ? '+' : '') + eur(l.gain)}</Label>}</>}
                {wide > 86 && <><Label x={x + 9} y={g - 26} size={narrow ? 12 : 14} weight={500} color="text">{l.qty} at {l.cost}</Label><Label x={x + 9} y={g - 10} size={12} color="muted">{l.old ? 'over a year' : 'under a year'}</Label></>}
                <Label x={x} y={h - 8} size={12} color="muted">{wide > 60 ? `${M[+l.day.slice(5, 7) - 1]} ${l.day.slice(0, 4)}` : `'${l.day.slice(2, 4)}`}</Label>
              </Fragment>) })}
            <Line x1={0} x2={w} y1={Y(price)} y2={Y(price)} stroke="accent" strokeW={2} /><Label x={w - 2} y={Y(price) - 8} anchor="end" size={14} weight={600} color="accent">{price} today</Label>
            <Line x1={Math.min(w - 2, X(n))} x2={Math.min(w - 2, X(n))} y1={4} y2={g} stroke="text" strokeW={2.5} /><Circle cx={Math.max(12, Math.min(w - 14, X(n)))} cy={14} r={11} fill="text" /><Path d={`M${Math.max(12, Math.min(w - 14, X(n))) - 2} 10l-3 4l3 4m4 -8l3 4l-3 4`} stroke="bg" strokeW={1.6} />
          </>
        }}
      </Draw> : <Col w="fill" h={H} justify="center" align="center"><Text size={22} color="muted">No shares left. Add what you bought.</Text></Col>}
      <Row w="fill" gap={narrow ? 12 : 40} align="end">
        <Fig t="Price today" v={price} set={setPrice} unit="€" /><Fig t={narrow ? 'Under a year' : 'Tax, held under a year'} v={short} set={setShort} unit="%" /><Fig t={narrow ? 'Over a year' : 'Tax, held longer'} v={long} set={setLong} unit="%" />
        <Button icon="plus" size="lg" onPress={() => setForm({ day: today(), qty: '10', cost: String(price) })}>Bought</Button>
      </Row>
      {narrow && <Button kind="primary" size="lg" wide off={!n} onPress={book}>I sold these</Button>}
      {form && (
        <Dialog title="Shares you bought" onClose={() => setForm(null)} actions={<Button kind="primary" onPress={save}>Add them</Button>}>
          <Field label="Day" help="Year-month-day" value={form.day} onChange={v => setForm({ ...form, day: v })} />
          <Row w="fill" gap={12}><Field label="How many" type="number" value={form.qty} onChange={v => setForm({ ...form, qty: v })} /><Field label="Price of each" type="number" value={form.cost} onChange={v => setForm({ ...form, cost: v })} /></Row>
          {lots.map(l => <Row key={l.id} w="fill" minH={30}><Text grow color="muted">{l.day}, {l.qty} at {l.cost}</Text><Icon name="trash" size={15} color="muted" label={`Delete the lot of ${l.day}`} onPress={() => lots.remove(l.id)} /></Row>)}
        </Dialog>
      )}
    </Col>
  )
}
