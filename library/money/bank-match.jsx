export const page = { title: 'Bank Match', icon: 'link', about: 'Tie each line of the statement to your books', style: {
  dark: false, colors: { bg: '#eceff5', surface: '#ffffff', raised: '#dfe4ee', line: '#cdd4e2', text: '#1b2438', muted: '#5f6b85', accent: '#1b2438', onAccent: '#ffffff', tie: '#00a37a', loose: '#d9480f' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 6, card: 0 } } }
export const samples = {
  './bank': [
    { id: 'b1', day: '12-02', what: 'STRIPE PAYOUT 88213', sum: 1240, tie: 'k1' }, { id: 'b2', day: '12-03', what: 'DD VODAFONE LTD', sum: -38.4, tie: 'k2' }, { id: 'b3', day: '12-05', what: 'CARD ROYAL MAIL 0441', sum: -16.75 },
    { id: 'b4', day: '12-09', what: 'FPI H MARLOWE INV 204', sum: 560, tie: 'k3' }, { id: 'b5', day: '12-11', what: 'BANK CHARGES NOV', sum: -9 }, { id: 'b6', day: '12-15', what: 'CARD PAPERCHASE WS', sum: -212.3, tie: 'k4' }, { id: 'b7', day: '12-19', what: 'STRIPE PAYOUT 88790', sum: 873.2 },
  ],
  './books': [
    { id: 'k1', what: 'Web shop, week 48', sum: 1240 }, { id: 'k2', what: 'Phone', sum: -38.4 }, { id: 'k3', what: 'Invoice 204, Marlowe', sum: 560 }, { id: 'k4', what: 'Card stock for spring', sum: -212.3 },
    { id: 'k5', what: 'Postage, eleven parcels', sum: -16.75 }, { id: 'k6', what: 'Web shop, week 50', sum: 873.2 }, { id: 'k7', what: 'Train to the print fair', sum: -44.9 },
  ] }
const fmt = n => (n < 0 ? '\u2212' : '') + Math.abs(n).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function BankMatch() {
  const bank = useRecords('./bank', { sort: 'day' }), books = useRecords('./books')
  const [left, setLeft] = useState(null)
  const [right, setRight] = useState(null)
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, H = narrow ? 58 : 54, gap = narrow ? 44 : 150
  const owner = id => bank.find(b => b.tie === id), tied = bank.filter(b => books.get(b.tie))
  const open = bank.filter(b => !books.get(b.tie)), spare = books.filter(k => !owner(k.id))
  const off = open.reduce((a, b) => a + b.sum, 0) - spare.reduce((a, k) => a + k.sum, 0)
  const tie = (b, k) => { bank.put(b, { tie: k }); setLeft(null); setRight(null) }
  const pickLeft = b => books.get(b.tie) ? bank.put(b.id, { tie: null }) : right ? tie(b.id, right) : setLeft(left === b.id ? null : b.id)
  const pickRight = k => { const o = owner(k.id); if (o) bank.put(o.id, { tie: null }); else if (left) tie(left, k.id); else setRight(right === k.id ? null : k.id) }
  const auto = () => { const free = [...spare]; for (const b of open) { const i = free.findIndex(k => k.sum === b.sum); if (i >= 0) { bank.put(b.id, { tie: free[i].id }); free.splice(i, 1) } } }
  const could = open.filter(b => spare.some(k => k.sum === b.sum)).length
  const save = () => { const n = parseFloat(form.sum); if (!form.what.trim() || !n) return; if (form.side === 'bank') bank.add({ day: today().slice(5), what: form.what.trim().toUpperCase(), sum: n }); else books.add({ what: form.what.trim(), sum: n }); setForm(null) }
  const book = b => { const id = books.add({ what: b.what[0] + b.what.slice(1).toLowerCase(), sum: b.sum }); bank.put(b.id, { tie: id }); setLeft(null) }
  const Line = ({ x, on, done, side, onPress }) => (
    <Row w="fill" h={H} gap={10} pad={[narrow ? 8 : 16, 0]} bg={on ? 'accent' : done ? undefined : 'surface'} color={on ? 'onAccent' : done ? 'muted' : 'text'} border={done ? 'line' : 'loose'} borders={side === 'l' ? 'r' : 'l'} borderW={done ? 1 : 3} onPress={onPress} label={x.what}>
      {!narrow && x.day && <Text size="sm" color={on ? 'onAccent' : 'muted'} w={46}>{x.day.slice(3)} {['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+x.day.slice(0, 2)]}</Text>}
      {narrow ? <Col grow gap={0}><Text size={12} lines={1} mono={side === 'l'}>{x.what}</Text><Text weight={700}>{fmt(x.sum)}</Text></Col>
        : <><Text grow lines={1} size={side === 'l' ? 13 : 14} mono={side === 'l'}>{x.what}</Text><Text weight={600} lines={1}>{fmt(x.sum)}</Text></>}
    </Row>
  )
  const Head = ({ t, side }) => <Row w="fill" h={40}><Text weight={700} size={narrow ? 14 : 18} grow lines={1}>{t}</Text><Icon name="plus" label={`Add to ${t}`} onPress={() => setForm({ side, what: '', sum: '' })} /></Row>
  return (
    <Row w="fill" minH={screen.height} align="start" justify="center" pad={narrow ? [12, 20] : [48, 40]}>
      <Col grow maxW={1120} gap={narrow ? 18 : 30}>
        <Row w="fill" gap={20} align="end">
          <Col grow gap={0}><Text color="muted">{open.length + spare.length ? 'Still unexplained' : 'Everything is explained'}</Text><Text size={narrow ? 44 : 76} weight={600} leading={1} track={-2} color={Math.abs(off) < 0.005 && !open.length && !spare.length ? 'tie' : 'text'} lines={1}>{fmt(off)}</Text></Col>
          <Button kind="primary" size="lg" icon="link" off={!could} onPress={auto}>{could ? `Match ${could} by amount` : 'No equal amounts'}</Button>
        </Row>
        <Row w="fill" gap={0} align="start">
          <Col grow gap={0}><Head t="Statement" side="bank" />{bank.map(b => <Line key={b.id} x={b} side="l" on={left === b.id} done={!!books.get(b.tie)} onPress={() => pickLeft(b)} />)}</Col>
          <Draw w={gap} h={40 + Math.max(bank.length, books.length, 1) * H} label="Matches">
            {tied.map(b => { const y = 40 + (bank.findIndex(x => x.id === b.id) + 0.5) * H, z = 40 + (books.findIndex(k => k.id === b.tie) + 0.5) * H, same = b.sum === books.get(b.tie).sum; return <Fragment key={b.id}><Path d={`M4 ${y}C${gap * 0.55} ${y} ${gap * 0.45} ${z} ${gap - 4} ${z}`} stroke={same ? 'tie' : 'loose'} strokeW={2.5} dash={same ? undefined : [5, 5]} /><Circle cx={5} cy={y} r={4} fill={same ? 'tie' : 'loose'} /><Circle cx={gap - 5} cy={z} r={4} fill={same ? 'tie' : 'loose'} /></Fragment> })}
          </Draw>
          <Col grow gap={0}><Head t="Books" side="books" />{books.map(k => <Line key={k.id} x={k} side="r" on={right === k.id} done={!!owner(k.id)} onPress={() => pickRight(k)} />)}</Col>
        </Row>
        <Row w="fill" gap={12} minH={40}>
          <Text color="muted" grow>{left || right ? 'Now tap what it belongs to on the other side.' : 'Tap a line, then its match. Tap a matched line to part it.'}</Text>
          {left && bank.get(left) && <Button onPress={() => book(bank.get(left))}>Add to books</Button>}
          {(left || right) && <Button kind="quiet" icon="trash" label="Delete line" onPress={() => { if (left) bank.remove(left); else books.remove(right); setLeft(null); setRight(null) }} />}
        </Row>
      </Col>
      {form && <Dialog title={form.side === 'bank' ? 'New line on the statement' : 'New line in the books'} onClose={() => setForm(null)} actions={<Button kind="primary" onPress={save}>Add</Button>}><Field label="What" focus value={form.what} onChange={v => setForm({ ...form, what: v })} /><Field label="Amount" help="Money out has a minus." type="number" value={form.sum} onChange={v => setForm({ ...form, sum: v })} onEnter={save} /></Dialog>}
    </Row>
  )
}
