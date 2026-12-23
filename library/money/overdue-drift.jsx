export const page = { title: 'Overdue Drift', icon: 'mail', about: 'Unpaid invoices drift from calm to urgent', style: {
  dark: false, colors: { bg: '#f7efe2', surface: '#fffaf2', raised: '#efe0cb', line: '#d9c3a5', text: '#2a1015', muted: '#75545a', accent: '#2a1015', onAccent: '#fffaf2', hot: '#d61f3c', warm: '#f7a072' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 999, card: 18 } } }
export const samples = { './bills': [
  { id: 'v1', who: 'Atelier Nord', sum: 1840, sent: today(-7), days: 30, asked: 0 }, { id: 'v2', who: 'Café Lumen', sum: 320, sent: today(-21), days: 14, asked: 0 }, { id: 'v3', who: 'Brandt & Co', sum: 5200, sent: today(-35), days: 30, asked: 1 },
  { id: 'v4', who: 'Festival West', sum: 2650, sent: today(-64), days: 30, asked: 2 }, { id: 'v5', who: 'Ola Rygg', sum: 480, sent: today(-14), days: 14, asked: 0 }, { id: 'v6', who: 'Hotel Fjord', sum: 940, sent: today(-24), days: 14, asked: 0 }, { id: 'v7', who: 'Kontur Press', sum: 1210, sent: today(-3), days: 14, asked: 0 },
] }
const eur = n => '€' + Math.round(n).toLocaleString('en-US'), gone = d => Math.round((Date.parse(today()) - Date.parse(d)) / 864e5), days = n => `${n} day${n === 1 ? '' : 's'}`

export default function OverdueDrift() {
  const bills = useRecords('./bills')
  const [at, setAt] = useState('v4')
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, open = bills.filter(b => !b.paid), late = b => gone(b.sent) - b.days, sel = open.find(b => b.id === at)
  const over = open.filter(b => late(b) > 0), sum = l => l.reduce((a, b) => a + b.sum, 0), LO = -30, HI = 45, W = narrow ? screen.width : screen.width, H = narrow ? 560 : screen.height - 250
  // Along the way of time lie the days to go or past, across it the bills find a free place.
  const laid = []
  for (const b of [...open].sort((x, y) => y.sum - x.sum)) {
    const r = (narrow ? 20 : 30) + Math.sqrt(b.sum / Math.max(1, ...open.map(o => o.sum))) * (narrow ? 38 : 66), L = narrow ? H : W, A = narrow ? W : H, p = (Math.max(LO, Math.min(HI, late(b))) - LO) / (HI - LO) * (L - 2 * r - 40) + r + 20
    let best = null
    for (let k = 0; k < 24; k++) { const c = r + 26 + (A - 2 * r - 46) * ((k * 0.618 + b.who.length * 0.13) % 1), room = Math.min(...laid.map(o => Math.hypot(o.p - p, o.c - c) - o.r - r), 60) - Math.abs(c - A / 2) * 0.05; if (!best || room > best.room) best = { c, room } }
    laid.push({ ...b, r, p, c: best.c })
  }
  const zero = (0 - LO) / (HI - LO), paid = bills.filter(b => b.paid).reduce((a, b) => a + b.sum, 0)
  const letter = b => [`Dear ${b.who},`, late(b) > 0 ? `our invoice of ${b.sent} for ${eur(b.sum)} was due ${days(late(b))} ago.${b.asked > 1 ? ' We have written about it before.' : ''} Please pay it within a week.` : `our invoice of ${b.sent} for ${eur(b.sum)} is due ${late(b) ? `in ${days(-late(b))}` : 'today'}. Thank you for paying on time.`].join('\n\n')
  const remind = () => { app.copy(letter(sel)); bills.put(sel.id, { asked: (sel.asked ?? 0) + 1 }); app.notify('The reminder is copied') }
  const save = () => { const n = parseFloat(form.sum), d = parseInt(form.days); if (form.who.trim() && n > 0 && /^\d{4}-\d\d-\d\d$/.test(form.sent)) { setAt(bills.add({ who: form.who.trim(), sum: n, sent: form.sent, days: d > 0 ? d : 30, asked: 0 })); setForm(null) } }
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" pad={narrow ? [16, 18] : [48, 30]} align="end" gap={16}>
        <Col grow gap={2}><Text size={narrow ? 15 : 18} color="muted">{over.length ? `${over.length} invoice${over.length > 1 ? 's' : ''} overdue` : 'Nothing is overdue'}</Text><Text size={narrow ? 46 : 80} weight={600} leading={1} track={-2} color={over.length ? 'hot' : 'text'} lines={1}>{eur(sum(over))}</Text></Col>
        {!narrow && <Col gap={2} align="end"><Text color="muted">Open in all</Text><Text size={28} weight={600}>{eur(sum(open))}</Text></Col>}
        <Button kind="primary" size="lg" icon="plus" label="New invoice" onPress={() => setForm({ who: '', sum: '', sent: today(), days: '30' })} />
      </Row>
      <Stack w={W} h={H} bg={{ from: '#f7efe2', via: '#f9b48a', to: '#d61f3c', angle: narrow ? 180 : 90 }}>
        <Draw w={W} h={H} label="Invoices by days overdue">
          {narrow ? <Line x1={0} x2={W} y1={zero * H} y2={zero * H} stroke="text" strokeW={1.5} /> : <Line x1={zero * W} x2={zero * W} y1={0} y2={H} stroke="text" strokeW={1.5} />}
          <Label x={narrow ? 14 : zero * W + 10} y={narrow ? zero * H - 8 : 22} size={13} weight={600} color="text">due day</Label>
          {[-20, -10, 15, 30].map(d => { const q = (d - LO) / (HI - LO); return <Label key={d} x={narrow ? W - 14 : q * W} y={narrow ? q * H : H - 12} anchor={narrow ? 'end' : 'center'} size={12} color={d > 20 ? '#fffaf2' : 'text'}>{d < 0 ? `${-d} to go` : `${d} late`}</Label> })}
          {laid.map(b => { const x = narrow ? b.c : b.p, y = narrow ? b.p : b.c, on = b.id === at, words = b.who.split(' '); return (
            <Fragment key={b.id}>
              <Circle cx={x} cy={y} r={b.r} fill={on ? 'text' : 'surface'} onPress={() => setAt(on ? null : b.id)} motion="spring" />
              {(b.asked ?? 0) > 0 && Array.from({ length: Math.min(4, b.asked) }, (_, i) => <Circle key={i} cx={x + Math.cos(-0.9 + i * 0.34) * b.r} cy={y + Math.sin(-0.9 + i * 0.34) * b.r} r={5} fill="hot" stroke="surface" strokeW={1.5} />)}
              {b.r > 34 ? <><Label x={x} y={y - 3} anchor="center" size={b.r > 60 ? 15 : 12} weight={500} color={on ? 'surface' : 'text'}>{b.r > 60 ? b.who : words[0]}</Label><Label x={x} y={y + (b.r > 60 ? 20 : 13)} anchor="center" size={b.r > 60 ? 20 : 14} weight={700} color={on ? 'surface' : 'text'}>{eur(b.sum)}</Label></> : <Label x={x} y={y} anchor="center" base="middle" size={12} weight={700} color={on ? 'surface' : 'text'}>{b.sum}</Label>}
            </Fragment>) })}
        </Draw>
      </Stack>
      {sel ? (
        <Row w="fill" pad={narrow ? [16, 16] : [48, 22]} gap={12} wrap={narrow}>
          <Col grow minW={200} gap={0}><Text size={narrow ? 19 : 24} weight={600}>{sel.who}, {eur(sel.sum)}</Text><Text color="muted">{late(sel) > 0 ? `${days(late(sel))} late` : late(sel) ? `due in ${days(-late(sel))}` : 'due today'}, sent {sel.sent}{sel.asked ? `, reminded ${sel.asked === 1 ? 'once' : sel.asked + ' times'}` : ''}</Text></Col>
          <Button kind="primary" size="lg" icon="check" onPress={() => { bills.put(sel.id, { paid: today() }); setAt(null) }}>Paid</Button><Button size="lg" icon="copy" onPress={remind}>Copy a reminder</Button><Button size="lg" kind="quiet" icon="trash" label="Delete invoice" onPress={() => { bills.remove(sel.id); setAt(null) }} />
        </Row>
      ) : <Row w="fill" pad={narrow ? [16, 24] : [48, 32]}><Text color="muted">{open.length ? 'Tap an invoice to mark it paid or write a reminder.' : 'Every invoice is paid.'}{paid ? ` ${eur(paid)} has come in.` : ''}</Text></Row>}
      {form && <Dialog title="New invoice" onClose={() => setForm(null)} actions={<Button kind="primary" onPress={save}>Send it off</Button>}><Field label="To whom" focus value={form.who} onChange={v => setForm({ ...form, who: v })} /><Row w="fill" gap={12}><Field label="Amount" type="number" value={form.sum} onChange={v => setForm({ ...form, sum: v })} /><Field label="Days to pay" type="number" value={form.days} onChange={v => setForm({ ...form, days: v })} /></Row><Field label="Sent on" value={form.sent} onChange={v => setForm({ ...form, sent: v })} /></Dialog>}
    </Col>
  )
}
