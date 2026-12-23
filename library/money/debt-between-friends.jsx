export const page = { title: 'Between Friends', icon: 'users', about: 'Names as large as what lies between you', style: {
  dark: false, colors: { bg: '#bfe0ff', surface: '#dceeff', raised: '#a5d0f7', line: '#7fb4e2', text: '#0a1f5c', muted: '#3d5a94', accent: '#0a1f5c', onAccent: '#ffffff', mine: '#e5281f' },
  fonts: { body: 'geo', title: 'black' }, radius: { control: 999, card: 16 } } }
export const samples = { './slips': [
  { who: 'Marta', sum: 120, why: 'Half of the tent', day: '2026-12-05' }, { who: 'Eli', sum: -38, why: 'Concert ticket', day: '2026-12-12' }, { who: 'Joon', sum: 22.5, why: 'Taxi home', day: '2026-12-19' }, { who: 'Marta', sum: -15, why: 'Lunch', day: '2026-12-20' }, { who: 'Freya', sum: 64, why: 'Her birthday dinner', day: '2026-11-28' }, { who: 'Papa', sum: -250, why: 'Until pay day', day: '2026-12-01' }, { who: 'Noor', sum: 9, why: 'Coffee and cake', day: '2026-12-21' },
] }
const eur = n => '€' + (Math.abs(n) % 1 ? Math.abs(n).toFixed(2) : Math.abs(n))

export default function BetweenFriends() {
  const slips = useRecords('./slips', { sort: '-day' })
  const [at, setAt] = useState(null)
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, names = [...new Set(slips.map(s => s.who))]
  const people = names.map(who => ({ who, sum: Math.round(slips.where({ who }).reduce((a, s) => a + s.sum, 0) * 100) / 100 })).filter(p => p.sum).sort((a, b) => Math.abs(b.sum) - Math.abs(a.sum))
  const top = Math.max(1, ...people.map(p => Math.abs(p.sum))), mine = people.filter(p => p.sum < 0).reduce((a, p) => a - p.sum, 0), theirs = people.filter(p => p.sum > 0).reduce((a, p) => a + p.sum, 0)
  const size = p => { const s = (narrow ? 30 : 44) + (narrow ? 70 : 128) * Math.sqrt(Math.abs(p.sum) / top); return Math.min(s, (narrow ? 330 : 1050) / p.who.length / 0.72) }
  const save = () => { const n = parseFloat(form.sum); if (form.who.trim() && n > 0) { slips.add({ who: form.who.trim(), sum: form.owe ? -n : n, why: form.why.trim(), day: today() }); setForm(null) } }
  const even = who => { slips.where({ who }).forEach(s => slips.remove(s.id)); setAt(null) }
  const sel = people.find(p => p.who === at), list = slips.where({ who: at })
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 20] : [52, 38]} gap={narrow ? 18 : 24} justify="between">
      <Row w="fill" gap={narrow ? 14 : 30} align="end">
        <Col gap={0}><Text color="muted">They owe you</Text><Text size={narrow ? 24 : 34} weight={600}>{eur(theirs)}</Text></Col>
        <Col gap={0}><Text color="mine">You owe them</Text><Text size={narrow ? 24 : 34} weight={600} color="mine">{eur(mine)}</Text></Col>
        <Space /><Button kind="primary" size="lg" icon="plus" onPress={() => setForm({ who: at ?? '', sum: '', why: '', owe: false })}>{narrow ? 'Note' : 'Note a debt'}</Button>
      </Row>
      <Row w="fill" wrap gap={narrow ? [18, 12] : 28} align="baseline">
        {people.map(p => { const on = !at || at === p.who, s = size(p); return (
          <Row key={p.who} gap={narrow ? 6 : 10} align="start" onPress={() => setAt(at === p.who ? null : p.who)} label={`${p.who}, ${eur(p.sum)}`} opacity={on ? 1 : 0.25} motion="smooth">
            <Text font="title" size={s} leading={1} track={-s * 0.035} color={p.sum < 0 ? 'mine' : 'text'}>{p.who}</Text>
            <Text size={Math.max(13, s * 0.17)} weight={600} color={p.sum < 0 ? 'mine' : 'text'}>{eur(p.sum)}</Text>
          </Row>) })}
        {!people.length && <Text font="title" size={narrow ? 48 : 110} leading={1}>All even.</Text>}
      </Row>
      <Col w="fill" gap={0} minH={narrow ? 150 : 150} justify="end">
        {sel ? <>
          {list.slice(0, 4).map(s => <Row key={s.id} w="fill" minH={34} gap={12} border="line" borders="t"><Text color="muted" w={56}>{+s.day.slice(8)}.{+s.day.slice(5, 7)}.</Text><Text grow lines={1}>{s.why || 'No note'}</Text><Text weight={600} color={s.sum < 0 ? 'mine' : 'text'}>{s.sum < 0 ? 'you owe ' : ''}{eur(s.sum)}</Text><Icon name="minus" size={14} label="Remove this one" onPress={() => slips.remove(s.id)} /></Row>)}
          <Row w="fill" gap={8} pad={[10, 0, 0, 0]} wrap><Button kind="primary" icon="check" onPress={() => even(at)}>{sel.sum > 0 ? `${at} paid you back` : `You paid ${at} back`}</Button>{sel.sum > 0 && <Button kind="outline" icon="copy" onPress={() => { app.copy(`Hi ${at}, there is ${eur(sel.sum)} between us: ${list.map(s => s.why).filter(Boolean).join(', ')}. Could you send it when it suits you?`); app.notify('A kind reminder is copied') }}>Copy a kind reminder</Button>}</Row>
        </> : <Text color="muted">{people.length ? 'Tap a name to see why, or to settle it.' : 'Nobody owes anybody.'}</Text>}
      </Col>
      {form && (
        <Dialog title="A new debt" onClose={() => setForm(null)} actions={<Button kind="primary" onPress={save}>Note it</Button>}>
          <Choice wide value={form.owe} onChange={v => setForm({ ...form, owe: v })} options={[{ value: false, label: 'They owe me' }, { value: true, label: 'I owe them' }]} />
          <Row w="fill" gap={10}><Input grow placeholder="Name" value={form.who} onChange={v => setForm({ ...form, who: v })} /><Input w={110} type="number" placeholder="Amount" value={form.sum} onChange={v => setForm({ ...form, sum: v })} /></Row>
          <Row gap={6} wrap>{names.slice(0, 6).map(n => <Button key={n} size="sm" kind={form.who === n ? 'primary' : 'outline'} onPress={() => setForm({ ...form, who: n })}>{n}</Button>)}</Row>
          <Input placeholder="What for" value={form.why} onChange={v => setForm({ ...form, why: v })} onEnter={save} />
        </Dialog>
      )}
    </Col>
  )
}
