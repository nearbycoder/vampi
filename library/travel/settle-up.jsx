export const page = { title: 'Settle up', icon: 'coins', about: 'Who paid on the trip, and who owes whom', style: {
  dark: false, colors: { bg: '#ffd6dc', surface: '#fff1f3', raised: '#f9bcc6', line: '#eb9cab', text: '#12352b', muted: '#5b5a53', accent: '#12352b', onAccent: '#ffe9ec', good: '#0d6a4b', bad: '#b51f3b' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 20, card: 22 } } }
export const samples = { './people': ['Nora', 'Emre', 'Lucia', 'Sam', 'Yusuf'].map(name => ({ id: name.toLowerCase(), name })), './bills': [
  { what: 'Cabin, four nights', sum: 640, by: 'nora', not: [], day: today(-6) }, { what: 'Hire car and fuel', sum: 285, by: 'emre', not: ['yusuf'], day: today(-5) }, { what: 'Market shop', sum: 92.4, by: 'lucia', not: [], day: today(-5) }, { what: 'Ferry tickets', sum: 130, by: 'sam', not: [], day: today(-3) }, { what: 'Dinner at the pier', sum: 168.5, by: 'emre', not: ['sam'], day: today(-2) }] }
const cash = n => n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }), INKS = ['#e4572e', '#2f6f9f', '#96700a', '#8b4a9c', '#23866b', '#c43d6b', '#5a6b2a', '#7b5136']

export default function Settle() {
  const people = useRecords('./people'), bills = useRecords('./bills', { sort: '-day' }), small = screen.narrow
  const [draft, setDraft] = useState(null)
  const [on, setOn] = useState(null)
  const [name, setName] = useState('')
  const total = bills.reduce((a, b) => a + b.sum, 0), saldo = Object.fromEntries(people.map(p => [p.id, 0]))
  for (const b of bills) { const share = people.filter(p => !b.not.includes(p.id)); if (!share.length) continue; if (b.by in saldo) saldo[b.by] += b.sum; for (const p of share) saldo[p.id] -= b.sum / share.length }
  // The largest debt meets the largest credit until nobody owes: never more payments than people less one.
  const pays = [], rest = Object.entries(saldo).map(([id, v]) => ({ id, v }))
  for (let i = 0; i < 40; i++) { rest.sort((a, b) => a.v - b.v); const a = rest[0], b = rest.at(-1); if (!a || a.v > -0.01 || b.v < 0.01) break; const sum = Math.min(-a.v, b.v); a.v += sum; b.v -= sum; pays.push({ from: a.id, to: b.id, sum: Math.round(sum * 100) / 100 }) }
  const D = small ? Math.min(360, screen.width - 24) : Math.min(560, screen.height - 160, screen.width - 560), C = D / 2, R = C - (small ? 46 : 62), who = id => people.get(id)?.name ?? 'Someone', ink = id => INKS[Math.max(0, people.findIndex(p => p.id === id)) % 8]
  const at = (id, r = R) => { const a = (people.findIndex(p => p.id === id) / people.length * 360 - 90) * Math.PI / 180; return [C + Math.cos(a) * r, C + Math.sin(a) * r] }, S = small ? 66 : 92
  const save = () => { const sum = Number(String(draft.sum).replace(',', '.')); if (!draft.what.trim() || !(sum > 0)) { app.notify('A bill needs a name and a sum'); return } const { id, ...f } = draft; bills.put(id ?? `b${now()}`, { ...f, sum }); setDraft(null) }
  const paid = p => { bills.add({ what: `${who(p.from)} paid ${who(p.to)} back`, sum: p.sum, by: p.from, not: people.filter(q => q.id !== p.to).map(q => q.id), day: today() }) }
  return (
    <Row w="fill" minH={screen.height} wrap={small} justify="center" align={small ? 'start' : 'center'} gap={small ? 20 : 60} pad={small ? [12, 20] : 36}>
      <Col w={D} gap={0}>
        <Text size={small ? 30 : 38} weight={600} leading={1.1}>{!pays.length ? 'All square' : pays.length === 1 ? 'One payment settles it' : `${pays.length} payments settle it`}</Text>
        <Text size={16} color="muted">{cash(total)} spent, {people.length ? cash(Math.round(total / people.length)) : 0} each on average</Text>
        <Stack w={D} h={D}>
          <Draw x={0} y={0} w={D} h={D}>
            <Circle cx={C} cy={C} r={R} stroke="line" strokeW={1.5} dash={[2, 8]} />
            {pays.map((p, i) => { const [x1, y1] = at(p.from, R - S * .56), [x2, y2] = at(p.to, R - S * .74), mx = (x1 + x2) / 2 * .62 + C * .38, my = (y1 + y2) / 2 * .62 + C * .38, a = Math.atan2(y2 - my, x2 - mx), w = 3 + p.sum / Math.max(...pays.map(q => q.sum)) * (small ? 7 : 11), dim = on && on !== p.from && on !== p.to
              return <Fragment key={i}><Path d={`M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`} stroke={ink(p.from)} strokeW={w} cap="butt" opacity={dim ? 0.15 : 1} motion="smooth" />
                <Poly closed points={[[x2 + Math.cos(a) * (w + 8), y2 + Math.sin(a) * (w + 8)], [x2 + Math.cos(a + 1.9) * (w + 3), y2 + Math.sin(a + 1.9) * (w + 3)], [x2 + Math.cos(a - 1.9) * (w + 3), y2 + Math.sin(a - 1.9) * (w + 3)]]} fill={ink(p.from)} opacity={dim ? 0.15 : 1} /></Fragment> })}
          </Draw>
          {people.map(p => { const [x, y] = at(p.id), v = saldo[p.id]; return <Col key={p.id} x={x - 60} y={y - S / 2 - 6} w={120} align="center" gap={2} onPress={() => setOn(on === p.id ? null : p.id)} label={`${p.name}, ${v < 0 ? 'owes' : 'gets'} ${cash(Math.abs(Math.round(v)))}`} opacity={on && on !== p.id ? 0.6 : 1} motion="smooth">
            <Col w={S} h={S} radius={S / 2} bg={ink(p.id)} align="center" justify="center" gap={0}><Text weight={600} size={small ? 14 : 18} leading={1.2} color="#ffffff" lines={1}>{p.name.slice(0, 7)}</Text>
              <Text size={small ? 12 : 15} leading={1.2} color="#ffffff">{v > 0.5 ? '+' : ''}{cash(Math.round(v))}</Text></Col></Col> })}
        </Stack>
      </Col>
      <Col w={small ? 'fill' : 420} gap={24}>
        <Col gap={8}>{pays.map((p, i) => <Row key={i} w="fill" h={52} pad={[0, 6, 0, 18]} gap={8} bg="surface" radius={26} opacity={on && on !== p.from && on !== p.to ? 0.4 : 1}><Text size={16} weight={600} color={ink(p.from)}>{who(p.from)}</Text>
          <Icon name="arrow-right" size={16} color="muted" />
            <Text size={16} weight={600} color={ink(p.to)} grow>{who(p.to)}</Text>
            <Text size={18} weight={600}>{cash(p.sum)}</Text>
              <Button icon="check" kind="quiet" label={`${who(p.from)} has paid`} onPress={() => paid(p)} /></Row>)}</Col>
        <Col gap={0}>
          <Row w="fill" pad={[0, 6]}><Text weight={600} size={18} grow>Bills</Text>
            <Button kind="primary" icon="plus" off={!people.length} onPress={() => setDraft({ what: '', sum: '', by: people[0].id, not: [], day: today() })}>Add</Button></Row>
          {bills.filter(b => !on || b.by === on || !b.not.includes(on)).map(b => <Row key={b.id} w="fill" minH={50} gap={12} border="line" borders="t" onPress={() => setDraft({ ...b, sum: String(b.sum) })} label={`Change ${b.what}`} hover={{ bg: 'surface' }}><Stack w={10} h={10} radius={5} bg={ink(b.by)} />
            <Col grow gap={0}><Text weight={500} lines={1}>{b.what}</Text>
              <Text size="sm" color="muted" lines={1}>{who(b.by)} paid{b.not.length ? `, without ${b.not.map(who).join(' and ')}` : ''}</Text></Col><Text weight={600}>{cash(b.sum)}</Text></Row>)}
          {!bills.length && <Text color="muted">No bills yet.</Text>}
        </Col>
        <Row w="fill" gap={8}><Input grow placeholder="Someone else is along" value={name} onChange={setName} onEnter={() => { if (name.trim()) people.put(`p${now()}`, { name: name.trim() }); setName('') }} />{on && <Button kind="danger" h={small ? 44 : 36} off={bills.some(b => b.by === on)} onPress={() => { people.remove(on); setOn(null) }}>Remove {who(on)}</Button>}</Row>
      </Col>
      {draft && <Dialog title={draft.id ? 'Change bill' : 'New bill'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { bills.remove(draft.id); setDraft(null) }}>Delete</Button>}<Button kind="primary" onPress={save}>Save bill</Button></>}>
        <Row w="fill" gap={12}><Field grow label="What for" value={draft.what} onChange={v => setDraft({ ...draft, what: v })} focus />
          <Field w={110} type="number" label="Sum" value={draft.sum} onChange={v => setDraft({ ...draft, sum: v })} /></Row>
        <Field label="Paid by"><Row wrap gap={6}>{people.map(p => <Button key={p.id} kind={draft.by === p.id ? 'primary' : 'plain'} onPress={() => setDraft({ ...draft, by: p.id })}>{p.name}</Button>)}</Row></Field>
        <Field label="Shared by"><Row wrap gap={6}>{people.map(p => { const out = draft.not.includes(p.id); return <Button key={p.id} kind={out ? 'plain' : 'primary'} icon={out ? 'minus' : 'check'} onPress={() => setDraft({ ...draft, not: out ? draft.not.filter(x => x !== p.id) : [...draft.not, p.id] })}>{p.name}</Button> })}</Row></Field></Dialog>}
    </Row>
  )
}
