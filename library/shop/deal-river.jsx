export const page = { title: 'Deal River', icon: 'trending-up', about: 'Deals as stones, dragged downstream to a signature', style: {
  dark: false, colors: { bg: '#e8eef0', surface: '#ffffff', raised: '#d7e1e4', line: '#bccbd0', text: '#0f2b36', muted: '#4b6570', bad: '#a3201a', accent: '#0d6e7f', onAccent: '#ffffff', late: '#c8541c', won: '#0f2b36' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { sm: 13, md: 15 }, radius: { control: 20, card: 22 } } }
export const samples = { './deals': [
  { name: 'Northside Clinic', what: 'Reception', sum: 48000, stage: 2, days: 4, who: 'Dr Amara Osei' }, { name: 'Tern Hotels', what: '64 bedside lamps', sum: 21500, stage: 1, days: 12, who: 'Lucas Brandt' },
  { name: 'City Library', what: 'Reading room, 120 seats', sum: 86000, stage: 3, days: 21, who: 'Helen Marsh' }, { name: 'Kite Studio', what: 'Six desks', sum: 7200, stage: 0, days: 2, who: 'Noor Haddad' }, { name: 'Alder School', what: 'Two classrooms', sum: 33000, stage: 1, days: 6, who: 'Peter Vance' },
  { name: 'Bay Brewery', what: 'Taproom benches', sum: 14800, stage: 0, days: 9, who: 'Sofia Lund' }, { name: 'Marlow & Fitch', what: 'Boardroom table', sum: 11900, stage: 4, days: 1, who: 'June Marlow' }, { name: 'Ferry Terminal', what: 'Outdoor seating', sum: 57000, stage: 0, days: 15, who: 'Ivan Petrov' }] }
const STAGES = [['First talk', 0.1], ['Visited', 0.3], ['Quoted', 0.55], ['Deciding', 0.8], ['Signed', 1]]
const eur = n => '€' + (n >= 1000 ? +(n / 1000).toFixed(1) + 'k' : n)

// Where every stone lies: a column for each stage, or a band on a phone.
const settle = (deals, w, h, tall) => {
  const cell = (tall ? h : w) / STAGES.length, long = (tall ? w : h) - (tall ? 24 : 40), r0 = d => Math.sqrt(d.sum), out = {}
  const most = Math.max(...STAGES.map((_, i) => deals.filter(d => d.stage === i).reduce((a, d) => a + r0(d) * 2, 0)), 1), big = Math.max(...deals.map(r0), 1)
  const k = Math.min((long - 40) / most, (cell / 2 - (tall ? 20 : 8)) / big)
  STAGES.forEach((_, i) => {
    const l = deals.filter(d => d.stage === i).sort((a, b) => b.sum - a.sum), all = l.reduce((a, d) => a + Math.max(16, r0(d) * k) * 2 + 8, -8); let at = tall ? 14 : 30 + (long - all) / 2
    l.forEach((d, j) => { const r = Math.max(16, r0(d) * k), lean = tall ? 10 : (j % 2 ? 1 : -1) * Math.max(0, cell / 2 - r - 8) * 0.55; at += r; out[d.id] = tall ? { x: at, y: cell * (i + 0.5) + lean, r } : { x: cell * (i + 0.5) + lean, y: at, r }; at += r + 8 })
  })
  return out
}

export default function DealRiver() {
  const deals = useRecords('./deals')
  const [drag, setDrag] = useState(null)
  const [at, setAt] = useState(null)
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, cur = deals.get(at), open = deals.filter(d => d.stage < 4)
  const likely = deals.reduce((a, d) => a + d.sum * STAGES[d.stage][1], 0), signed = deals.filter(d => d.stage === 4).reduce((a, d) => a + d.sum, 0)
  const pull = e => {
    const spots = settle(deals, e.w, e.h, narrow)
    if (e.phase === 'start') { const hit = deals.find(d => Math.hypot(spots[d.id].x - e.x, spots[d.id].y - e.y) <= spots[d.id].r); setDrag(hit ? { id: hit.id, x: e.x, y: e.y, far: 0 } : null); return }
    if (!drag) return
    const far = Math.max(drag.far, Math.hypot(e.dx, e.dy))
    if (e.phase === 'move') { setDrag({ ...drag, x: e.x, y: e.y, far }); return }
    if (far > 6) { const stage = Math.max(0, Math.min(4, Math.floor(narrow ? e.y / (e.h / 5) : e.x / (e.w / 5)))); if (stage !== deals.get(drag.id)?.stage) deals.put(drag.id, { stage, days: 0 }) }
    setDrag(null)
  }
  const tap = e => { const spots = settle(deals, e.w, e.h, narrow), hit = deals.find(d => Math.hypot(spots[d.id].x - e.x, spots[d.id].y - e.y) <= spots[d.id].r); if (hit) setAt(hit.id) }
  const save = () => { const sum = Math.max(0, parseFloat(form.sum) || 0); if (!form.name.trim() || !sum) return; const f = { name: form.name.trim(), what: form.what.trim(), who: form.who.trim(), sum }; if (form.id) deals.put(form.id, f); else deals.add({ ...f, stage: 0, days: 0 }); setForm(null); setAt(null) }
  const river = (
    <Draw w="fill" h={narrow ? 600 : screen.height - 216} onDrag={pull} onPress={tap} label="Deals by stage, drag a stone to move it" cursor="grab">
      {({ w, h }) => {
        const spots = settle(deals, w, h, narrow), cell = (narrow ? h : w) / 5
        return (
          <>
            {STAGES.map(([s], i) => { const l = deals.filter(d => d.stage === i), sum = l.reduce((a, d) => a + d.sum, 0), over = drag?.far > 6 && Math.floor((narrow ? drag.y : drag.x) / cell) === i
              return narrow ? <Fragment key={s}><Rect x={0} y={cell * i} w={w} h={cell - 3} fill={over ? 'accent/25' : `accent/${6 + i * 4}`} /><Label x={14} y={cell * i + 20} size={13} weight={600} font="geo">{s}</Label><Label x={w - 14} y={cell * i + 20} anchor="end" size={13} color="muted" font="geo">{eur(sum)}</Label></Fragment>
                : <Fragment key={s}><Path d={`M${cell * i} 34C${cell * (i + 0.3)} ${26} ${cell * (i + 0.7)} ${42} ${cell * (i + 1)} 34V${h}H${cell * i}Z`} fill={over ? 'accent/25' : `accent/${5 + i * 5}`} /><Label x={cell * i + 18} y={18} size={16} weight={600} font="geo">{s}</Label><Label x={cell * (i + 1) - 18} y={18} anchor="end" size={15} color="muted" font="geo">{eur(sum)}</Label></Fragment> })}
            {deals.toSorted((a, b) => (a.id === drag?.id) - (b.id === drag?.id)).map(d => {
              const s = spots[d.id], me = drag?.id === d.id && drag.far > 6, x = me ? drag.x : s.x, y = me ? drag.y : s.y, late = d.stage < 4 && d.days > 10, r = s.r, fit = d.name.length * 6.6 < r * 1.85
              const parts = fit ? [d.name] : [d.name.split(' ')[0], d.name.split(' ').slice(1).join(' ')]
              return (
                <Fragment key={d.id}>
                  <Circle cx={x} cy={y} r={r} fill={d.stage === 4 ? 'won' : 'accent'} opacity={me ? 0.85 : 1} motion={me ? undefined : 'spring'} />
                  {late && <Arc cx={x} cy={y} r={r - 5} from={-90} to={-90 + Math.min(350, d.days * 12)} stroke="#ffb38a" strokeW={3} />}
                  {r > 30 ? parts.concat(eur(d.sum)).map((t, j, all) => <Label key={j} x={x} y={y + (j - (all.length - 1) / 2) * 16} anchor="center" base="middle" size={j === all.length - 1 ? 13 : 12.5} weight={j === all.length - 1 ? 400 : 600} color="#ffffff" font="geo">{t}</Label>) : <Label x={x} y={y} anchor="center" base="middle" size={11} weight={600} color="#ffffff" font="geo">{d.name.slice(0, 4)}</Label>}
                </Fragment>
              )
            })}
          </>
        )
      }}
    </Draw>
  )
  return (
    <Col w="fill" minH={screen.height} gap={narrow ? 14 : 20} pad={narrow ? [18, 16] : [30, 0, 0, 0]}>
      <Row w="fill" pad={[narrow ? 0 : 40, 0]} gap={narrow ? 18 : 44} align="end" wrap={narrow}>
        <Col gap={2}><Text color="muted">Likely to come in</Text><Text size={narrow ? 48 : 76} weight={300} leading={1.05}>{eur(Math.round(likely / 100) * 100)}</Text></Col>
        <Col gap={2}><Text color="muted">Signed</Text><Text size={narrow ? 26 : 34} weight={400} leading={1.3}>{eur(signed)}</Text></Col>
        <Col gap={2}><Text color="muted">Open</Text><Text size={narrow ? 26 : 34} weight={400} leading={1.3}>{open.length}</Text></Col>
        <Space />
        <Button kind="primary" size="lg" icon="plus" onPress={() => setForm({ name: '', what: '', who: '', sum: '' })}>New deal</Button>
      </Row>
      {river}
      <Row pad={[narrow ? 0 : 40, 0]} gap={10}><Draw w={16} h={16}><Arc cx={8} cy={8} r={6} from={-90} to={150} stroke="late" strokeW={2.5} /></Draw><Text size="sm" color="muted">A ring closes round a deal that has not moved for ten days.</Text></Row>
      {cur && !form && (
        <Dialog title={cur.name} onClose={() => setAt(null)} actions={<><Button kind="danger" onPress={() => { deals.remove(cur.id); setAt(null) }}>Lost it</Button><Space /><Button onPress={() => setForm({ ...cur, sum: String(cur.sum) })}>Change</Button><Button kind="primary" off={cur.stage > 3} onPress={() => { deals.put(cur.id, { stage: cur.stage + 1, days: 0 }); setAt(null) }}>{cur.stage < 4 ? `On to ${STAGES[cur.stage + 1][0].toLowerCase()}` : 'Signed'}</Button></>}>
          <Text size={40} weight={300} leading={1.1}>€{cur.sum.toLocaleString('en-GB')}</Text>
          <Text>{cur.what}</Text><Text color="muted">{cur.who}</Text>
          <Text color={cur.days > 10 && cur.stage < 4 ? 'late' : 'muted'}>{cur.days ? `${cur.days} days at this stage` : 'Moved here today'}</Text>
        </Dialog>
      )}
      {form && <Dialog title={form.id ? 'Change the deal' : 'A new deal'} onClose={() => setForm(null)} actions={<Button kind="primary" onPress={save}>Save</Button>}>{[['name', 'Customer'], ['what', 'What they want'], ['who', 'Who you talk to'], ['sum', 'Worth, €']].map(([k, t]) => <Field key={k} label={t} type={k === 'sum' ? 'number' : undefined} value={form[k]} onChange={v => setForm({ ...form, [k]: v })} />)}</Dialog>}
    </Col>
  )
}
