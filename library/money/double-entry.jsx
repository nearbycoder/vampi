export const page = { title: 'Double Entry', icon: 'book', about: 'A ledger where every entry balances', style: {
  dark: false, colors: { bg: '#e6efe2', surface: '#f3f8ef', raised: '#d6e4d2', line: '#a9c4a8', text: '#17301f', muted: '#54705b', accent: '#17301f', onAccent: '#f3f8ef', red: '#b3261e', rule: '#cfe0cb' },
  fonts: { body: 'serif', title: 'slab' }, radius: { control: 2, card: 0 } } }
export const samples = { './entries': [
  { id: 'e1', day: '2026-12-01', note: 'Opening money in the bank', debit: 'Bank', credit: 'Capital', sum: 4200 },
  { id: 'e2', day: '2026-12-03', note: 'Studio rent, December', debit: 'Rent', credit: 'Bank', sum: 640 },
  { id: 'e3', day: '2026-12-08', note: 'Clay and glaze, on account', debit: 'Materials', credit: 'Suppliers', sum: 218.4 },
  { id: 'e4', day: '2026-12-12', note: 'Christmas market takings', debit: 'Bank', credit: 'Sales', sum: 1386.5 },
  { id: 'e5', day: '2026-12-17', note: 'Paid the clay merchant', debit: 'Suppliers', credit: 'Bank', sum: 218.4 },
  { id: 'e6', day: '2026-12-21', note: 'Dinner set for the Harpers', debit: 'Customers', credit: 'Sales', sum: 480 },
] }
const ACCOUNTS = ['Bank', 'Customers', 'Suppliers', 'Capital', 'Sales', 'Materials', 'Rent', 'Travel', 'Fees']
const fmt = n => n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const monthOf = e => `${FULL[+e.day.slice(5, 7) - 1]} ${e.day.slice(0, 4)}`, spanOf = l => !l.length ? 'No entries yet' : monthOf(l[0]) === monthOf(l[l.length - 1]) ? monthOf(l[0]) : `${monthOf(l[0])} to ${monthOf(l[l.length - 1])}`
const dayOf = d => `${+d.slice(8)} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+d.slice(5, 7) - 1]}`

function Money({ children, w, color }) { return <Text w={w} align="right" lines={1} font="mono" size={13} color={color}>{children}</Text> }

// One account as a T: what came in on the left, what went out on the right.
function TAccount({ name, entries, on, onPress }) {
  const left = entries.filter(e => e.debit === name), right = entries.filter(e => e.credit === name)
  const net = left.reduce((a, e) => a + e.sum, 0) - right.reduce((a, e) => a + e.sum, 0)
  return (
    <Col gap={0} pad={[12, 10]} bg={on ? 'surface' : undefined} onPress={onPress} label={`Account ${name}`} hover={{ bg: 'surface' }}>
      <Text font="title" weight={600} align="center" w="fill">{name}</Text>
      <Row w="fill" border="text" borders="t" borderW={1.5} gap={0} align="stretch" minH={44}>
        <Col grow gap={1} pad={[4, 8, 4, 0]} border="text" borders="r" borderW={1.5}>{left.slice(-3).map(e => <Money key={e.id} w="fill">{fmt(e.sum)}</Money>)}</Col>
        <Col grow gap={1} pad={[4, 0, 4, 8]}>{right.slice(-3).map(e => <Money key={e.id} w="fill">{fmt(e.sum)}</Money>)}</Col>
      </Row>
      <Row w="fill" gap={6}><Text size="sm" italic color="muted" grow>{net >= 0 ? 'debit' : 'credit'}</Text><Money color={net < 0 ? 'red' : 'text'}>{fmt(Math.abs(net))}</Money></Row>
    </Col>
  )
}

export default function DoubleEntry() {
  const entries = useRecords('./entries', { sort: 'day' })
  const [only, setOnly] = useState(null)
  const [note, setNote] = useState('')
  const [sum, setSum] = useState('')
  const [debit, setDebit] = useState('Bank')
  const [credit, setCredit] = useState('Sales')
  const narrow = screen.narrow, n = parseFloat(sum), ready = note.trim() && n > 0 && debit !== credit
  const shown = only ? entries.filter(e => e.debit === only || e.credit === only) : entries
  const used = ACCOUNTS.filter(a => entries.some(e => e.debit === a || e.credit === a))
  const total = shown.reduce((a, e) => a + e.sum, 0)
  const post = () => { if (!ready) return; entries.add({ day: today(), note: note.trim(), debit, credit, sum: Math.round(n * 100) / 100 }); setNote(''); setSum('') }
  const Line = ({ e }) => (
    <Row w="fill" gap={0} minH={narrow ? 62 : 38} align="stretch" border="rule" borders="b">
      <Row w={narrow ? 64 : 84} pad={[narrow ? 10 : 16, 0]} border="red" borders="r"><Text size="sm" color="muted" lines={1}>{dayOf(e.day)}</Text></Row>
      <Col grow justify="center" gap={0} pad={[12, 4]}>
        <Text lines={1}>{e.note}</Text>
        {narrow && <Text size="sm" italic color="muted" lines={1}>{e.debit} from {e.credit}</Text>}
      </Col>
      {!narrow && <Row w={210}><Text italic color="muted" lines={1}>{e.debit} from {e.credit}</Text></Row>}
      <Row w={narrow ? 92 : 120} justify="end" pad={[10, 0]} border="line" borders="l"><Money>{fmt(e.sum)}</Money></Row>
      <Row w={36} justify="center" onPress={() => entries.remove(e.id)} label={`Strike out ${e.note}`}><Icon name="close" size={13} color="muted" /></Row>
    </Row>
  )
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" pad={narrow ? [16, 18] : [36, 26]} align="end" border="text" borders="b" borderW={3}>
        <Text font="title" size={narrow ? 26 : 38} weight={700} leading={1} grow>General Ledger</Text>
        <Text italic color="muted">{only ? `${only} only` : spanOf(entries)}</Text>
      </Row>
      <Grid cols={narrow ? 1 : ['fill', 330]} gap={0} w="fill" grow={!narrow}>
        <Col gap={0} bg="surface" border="text" borders={narrow ? 'b' : 'r'}>
          {shown.map(e => <Line key={e.id} e={e} />)}
          {!shown.length && <Row w="fill" h={90} justify="center"><Text italic color="muted">No entries yet. Post the first one below.</Text></Row>}
          {!narrow && Array.from({ length: Math.max(0, 11 - shown.length) }, (_, i) => <Row key={i} w="fill" h={38} align="stretch" border="rule" borders="b"><Row w={84} border="red" borders="r" /><Space /><Row w={120} border="line" borders="l" /><Space w={36} /></Row>)}
          <Row w="fill" h={44} pad={[0, 46, 0, 16]} border="text" borders="t" borderW={1.5}>
            <Text italic grow>Debits equal credits</Text>
            <Text font="mono" size={13} weight={700} underline lines={1}>{fmt(total)}</Text>
          </Row>
          <Col gap={12} pad={narrow ? 16 : [36, 20]} bg="raised" w="fill">
            <Row w="fill" gap={10}>
              <Input grow w={narrow ? 'fill' : undefined} placeholder="What happened" value={note} onChange={setNote} onEnter={post} />
              <Input w={narrow ? 108 : 130} wide={false} type="number" placeholder="Amount" value={sum} onChange={setSum} onEnter={post} />
            </Row>
            <Row w="fill" gap={10}>
              <Text italic color="muted">Into</Text><Select w={narrow ? 124 : 150} value={debit} options={ACCOUNTS} onChange={setDebit} label="Debit account" />
              <Text italic color="muted">from</Text><Select w={narrow ? 124 : 150} value={credit} options={ACCOUNTS} onChange={setCredit} label="Credit account" />
              {!narrow && <Space />}
              {!narrow && <Button kind="primary" off={!ready} onPress={post}>Post entry</Button>}
            </Row>
            {narrow && <Button kind="primary" size="lg" wide off={!ready} onPress={post}>Post entry</Button>}
            {debit === credit && <Text size="sm" color="red">Choose two different accounts.</Text>}
          </Col>
        </Col>
        <Col gap={0} pad={[8, 12]}>
          <Grid cols={narrow ? 2 : 1} gap={0}>
            {used.slice(0, narrow ? 8 : 6).map(a => <TAccount key={a} name={a} entries={entries} on={only === a} onPress={() => setOnly(only === a ? null : a)} />)}
          </Grid>
        </Col>
      </Grid>
    </Col>
  )
}
