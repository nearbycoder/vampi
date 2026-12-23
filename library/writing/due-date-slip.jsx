export const page = { title: 'Date due', icon: 'calendar', about: 'Library loans, stamped on their slips', style: {
  dark: false, colors: { bg: '#8c3b2a', surface: '#f2e2bd', raised: '#e3cf9f', line: '#b08d55', text: '#2b1c10', muted: '#6e5636', accent: '#3b2f8f', onAccent: '#fff6df', bad: '#b3141c' },
  fonts: { body: 'type', title: 'type' }, radius: { control: 3, card: 3 } } }
export const samples = { './loans': [
  { title: 'The Sea Around Us', author: 'Carson, R.', shelf: '551.46', stamps: [today(-37), today(-16), today(2)], back: '' }, { title: 'Pattern Language, A', author: 'Alexander, C.', shelf: '720.1', stamps: [today(-3)], back: '' },
  { title: 'Bread Matters', author: 'Whitley, A.', shelf: '641.815', stamps: [today(12)], back: '' }, { title: 'Akenfield', author: 'Blythe, R.', shelf: '942.64', stamps: [today(-60), today(-39)], back: today(-41) } ] }
const MONTHS = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' '), WEEKS = 3, FINE = 0.2, MOST = 4
const stamp = d => `${d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`, days = d => Math.round((Date.parse(d) - Date.parse(today())) / 864e5)

function Slip({ loan, onStamp, onBack, onRemove }) {
  const due = loan.stamps.at(-1), left = days(due), late = left < 0 && !loan.back, w = screen.narrow ? screen.width - 28 : 330, full = loan.stamps.length > MOST
  return (
    <Stack w={w} h={452}>
      <Col x={16} y={0} w={w - 32} h={330} bg="#fbf5e3" border="#d8c79c" shadow={{ y: 2, blur: 6, color: '#2b1c1055' }}>
        <Row w="fill" h={36} justify="center" border="text" borders="b" borderW={1.5}><Text size={16} weight={700} track={5}>DATE DUE</Text></Row>
        <Draw w={w - 34} h={290} label={`Stamps: ${loan.stamps.join(', ')}`}>
          {Array.from({ length: 6 }, (_, i) => <Line key={i} x1={0} x2={w - 34} y1={(i + 1) * 44} y2={(i + 1) * 44} stroke="#a9bccb" strokeW={1} />)}<Line x1={(w - 34) / 2} x2={(w - 34) / 2} y1={0} y2={290} stroke="#c98b84" strokeW={1} />
          {loan.stamps.slice(-10).map((d, i) => { const last = d === due && i === Math.min(10, loan.stamps.length) - 1, ink = last && late ? 'bad' : 'accent', seed = +d.slice(8) * 7; return <Fragment key={i}>
            <Label x={14 + (i % 2) * (w - 34) / 2 + seed % 9} y={30 + Math.floor(i / 2) * 44 + seed % 7 - 3} size={17} weight={700} track={0.5} color={ink} opacity={last ? 1 : 0.55 + seed % 4 / 10}>{stamp(d)}</Label>
            {!last && <Line x1={10 + (i % 2) * (w - 34) / 2} x2={(i % 2 + 1) * (w - 34) / 2 - 12} y1={26 + Math.floor(i / 2) * 44} y2={22 + Math.floor(i / 2) * 44} stroke="text" strokeW={1.2} opacity={0.5} />}</Fragment> })}
        </Draw>
      </Col>
      <Col x={0} y={196} w={w} h={256} bg="surface" border="line" radius={[2, 2, 4, 4]} shadow={{ y: 8, blur: 18, color: '#2b1c1077' }} pad={18} justify="between">
        <Row w="fill" gap={10} align="start"><Col grow gap={2}><Text size={20} weight={700} leading={1.15} lines={2}>{loan.title}</Text><Text size={15} color="muted" lines={1}>{loan.author}</Text></Col><Text size={15} weight={700}>{loan.shelf}</Text></Row>
        <Col w="fill" gap={0}>
          <Text size={38} weight={700} leading={1.05} color={late ? 'bad' : 'text'}>{loan.back ? 'Returned' : late ? `${-left} ${left === -1 ? 'day' : 'days'} late` : left ? `${left} ${left === 1 ? 'day' : 'days'}` : 'Today'}</Text>
          <Text size={15} color="muted">{loan.back ? stamp(loan.back) : late ? `You owe ${(-left * FINE).toFixed(2)}` : full ? 'No more renewals. It has to go home.' : `until it is due. Renewed ${loan.stamps.length - 1} ${loan.stamps.length === 2 ? 'time' : 'times'}`}</Text>
        </Col>
        <Row w="fill" gap={6}>{loan.back ? <Button icon="undo" onPress={onStamp}>Borrow again</Button> : <><Button kind="primary" off={full} onPress={onStamp}>Stamp it again</Button><Button onPress={onBack}>Taken back</Button></>}<Space /><Icon name="trash" size={17} color="muted" label="Remove" onPress={onRemove} /></Row>
      </Col>
    </Stack>
  )
}
export default function DateDue() {
  const loans = useRecords('./loans')
  const [form, setForm] = useState(null)
  const due = l => l.stamps.at(-1), out = loans.filter(l => !l.back).sort((a, b) => due(a) < due(b) ? -1 : 1), home = loans.filter(l => l.back), late = out.filter(l => days(due(l)) < 0), owe = late.reduce((n, l) => n - days(due(l)) * FINE, 0)
  const save = () => { if (!form.title.trim()) return; loans.add({ title: form.title.trim(), author: form.author.trim(), shelf: form.shelf.trim(), stamps: [today(WEEKS * 7)], back: '' }); setForm(null) }
  return (
    <Col w="fill" minH={screen.height} pad={screen.narrow ? [14, 20, 40, 14] : [44, 40]} gap={screen.narrow ? 22 : 34}>
      <Row w="fill" gap={16} align="end" wrap>
        <Col grow minW={220} gap={2}><Text size={screen.narrow ? 28 : 40} weight={700} leading={1.1} color="#fbeccb">{out.length ? `${out.length} out on your card` : 'Your card is clear'}</Text><Text size={16} color="#eccfae">{late.length ? `${late.length} late, ${owe.toFixed(2)} to pay at the desk` : out.length ? days(due(out[0])) ? `Next one back in ${days(due(out[0]))} ${days(due(out[0])) === 1 ? 'day' : 'days'}` : 'One goes back today' : 'Go and borrow something'}</Text></Col>
        <Button size="lg" bg="surface" border="surface" color="text" icon="plus" onPress={() => setForm({ title: '', author: '', shelf: '' })}>Borrow</Button>
      </Row>
      <Row w="fill" gap={screen.narrow ? 24 : 28} wrap align="start">
        {[...out, ...home].slice(0, 80).map(l => <Slip key={l.id} loan={l} onStamp={() => loans.put(l.id, l.back ? { back: '', stamps: [today(WEEKS * 7)] } : { stamps: [...l.stamps, today(WEEKS * 7)] })} onBack={() => loans.put(l.id, { back: today() })} onRemove={() => loans.remove(l.id)} />)}
      </Row>
      {loans.length > 80 && <Text color="#eccfae">The first 80 of {loans.length}</Text>}
      {form && <Dialog title="Out on loan" onClose={() => setForm(null)} actions={<Button kind="primary" off={!form.title.trim()} onPress={save}>Stamp {stamp(today(WEEKS * 7))}</Button>}><Input focus placeholder="Title" value={form.title} onChange={title => setForm({ ...form, title })} /><Row w="fill" gap={8}><Input grow placeholder="Author" value={form.author} onChange={author => setForm({ ...form, author })} /><Input w={120} placeholder="Shelf mark" value={form.shelf} onChange={shelf => setForm({ ...form, shelf })} /></Row></Dialog>}
    </Col>
  )
}
