export const page = { title: 'Gig settlement', icon: 'receipt', about: 'What the door brought and who gets what', style: {
  dark: false, colors: { bg: '#3f6f8f', surface: '#fdfdf8', raised: '#eceadf', line: '#b9c4cc', text: '#1c2a5a', muted: '#5d6a8c', accent: '#1c2a5a', onAccent: '#fdfdf8', bad: '#b3261e' },
  fonts: { body: 'type', title: 'type' }, sizes: { sm: 14, md: 16, lg: 18 }, radius: { control: 0, card: 0 } } }
export const samples = {
  './nights': [{ id: 'n1', room: 'Hafenkeller, Hamburg', day: today(-4), sold: 214, price: 16, floor: 900, cut: 70, tax: 7 }, { id: 'n2', room: 'Saal Nord, Berlin', day: today(-3), sold: 96, price: 18, floor: 1100, cut: 80, tax: 7 }],
  './costs': [['n1', 'Sound engineer', 180], ['n1', 'Support act', 250], ['n1', 'Posters', 65], ['n2', 'Sound engineer', 220], ['n2', 'Room hire', 300]].map(([night, what, sum]) => ({ night, what, sum })),
  './people': [['Noor', 3], ['Elif', 3], ['Jonas', 3], ['Mara', 3], ['Van and fuel', 2]].map(([name, share]) => ({ name, share })) }
const COPIES = [['White', '#fdfdf8', 'Settlement'], ['Yellow', '#fbeea6', 'Band copy'], ['Pink', '#f9cfd6', 'Costs']], money = v => `${v < 0 ? '-' : ''}${Math.abs(v).toFixed(2).replace(/\B(?=(\d{3})+\.)/g, ',')}`

const Line2 = ({ a, b, bold, top }) => <Row w="fill" minH={34} gap={10} border="text" borders={top ? 't' : 'b'} borderW={top ? 2 : 1} pad={top ? [0, 6] : 0}><Text grow weight={bold ? 700 : 400}>{a}</Text>{typeof b === 'string' ? <Text weight={bold ? 700 : 400}>{b}</Text> : b}</Row>
const Num = ({ value, onChange, label, unit }) => <Row gap={4}><Entry w={74} type="number" align="right" label={label} value={String(value)} onChange={v => onChange(Math.max(0, Number(v) || 0))} weight={700} size={17} bg="raised/60" pad={[6, 4]} />{unit && <Text w={26}>{unit}</Text>}</Row>

export default function GigSettlement() {
  const nights = useRecords('./nights'), all = useRecords('./costs'), people = useRecords('./people'), n = screen.narrow, Box = n ? Col : Row
  const [open, setOpen] = useSaved('night', 'n1')
  const [copy, setCopy] = useState(0)
  const [what, setWhat] = useState('')
  const [sum, setSum] = useState('')
  const night = nights.get(open) ?? nights[0], put = f => nights.put(night.id, f), costs = night ? all.filter(c => c.night === night.id) : [], spent = costs.reduce((a, c) => a + c.sum, 0)
  // The usual deal: the floor, or a part of what is left after tax and costs, whichever is more.
  const gross = night ? night.sold * night.price : 0, tax = night ? gross - gross / (1 + night.tax / 100) : 0, left = gross - tax - spent, part = night ? Math.max(0, left * night.cut / 100) : 0, fee = night ? Math.max(night.floor, part) : 0
  const shares = people.reduce((a, p) => a + p.share, 0) || 1
  const add = () => { const v = Number(sum); if (!what.trim() || !night) return; all.add({ night: night.id, what: what.trim(), sum: v > 0 ? v : 0 }); setWhat(''); setSum('') }
  const fresh = () => setOpen(nights.add({ room: 'New room', day: today(), sold: 0, price: 15, floor: 0, cut: 70, tax: 7 }))
  return (
    <Box w="fill" minH={screen.height} gap={n ? 22 : 72} pad={n ? [12, 22] : [60, 44]} align={n ? 'stretch' : 'start'} justify={n ? 'start' : 'center'}>
      {!n && <Col w={250} gap={26} color="#ffffff">
        <Col gap={0}><Text color="#cfe0ea">{fee === night?.floor ? 'The floor holds' : 'The door wins'}</Text><Text size={46} weight={700} color="#ffffff" leading={1.1}>{money(fee)}</Text><Text color="#cfe0ea">{night ? `for ${night.sold} tickets` : ''}</Text></Col>
        <Col w="fill" gap={0}>{nights.map(x => <Col key={x.id} w="fill" pad={[0, 12]} gap={0} border="#7fa3ba" borders="t" onPress={() => setOpen(x.id)}><Text color="#ffffff" weight={x.id === night?.id ? 700 : 400}>{x.room}</Text><Text size="sm" color="#cfe0ea">{x.day}</Text></Col>)}</Col>
        <Button icon="plus" onPress={fresh}>New night</Button></Col>}
      {n && <Row w="fill" gap={8}><Select w={250} value={night?.id} options={nights.map(x => ({ value: x.id, label: x.room }))} onChange={setOpen} /><Button icon="plus" label="New night" onPress={fresh} /></Row>}
      {night ? <Stack w={n ? 'fill' : 600} minH={n ? 600 : 690}>
        {[2, 1].map(k => <Col key={k} x={k * (n ? 5 : 12)} y={k * (n ? 5 : 12)} w={n ? 352 : 576} h={n ? 590 : 664} bg={COPIES[(copy + k) % 3][1]} shadow={{ y: 2, blur: 8, color: '#0b203033' }} />)}
        <Col w={n ? 352 : 576} minH={n ? 590 : 664} bg={COPIES[copy][1]} pad={n ? [16, 18] : [40, 30]} gap={14} shadow={{ y: 3, blur: 12, color: '#0b203044' }}>
          <Row w="fill" gap={6}>{COPIES.map(([c, ink, label], k) => <Row key={c} h={30} pad={[10, 0]} gap={6} bg={k === copy ? 'text' : undefined} border="text" onPress={() => setCopy(k)} label={label}><Text size="sm" weight={700} color={k === copy ? '#ffffff' : 'text'}>{label}</Text></Row>)}</Row>
          <Row w="fill" align="end"><Entry grow value={night.room} label="Room" onChange={room => put({ room })} size={n ? 20 : 26} weight={700} />{!n && <Text>{night.day}</Text>}</Row>
          {copy === 0 && <Col w="fill" gap={0}>
            <Line2 a="Tickets sold" b={<Num label="Tickets sold" value={night.sold} onChange={sold => put({ sold })} />} /><Line2 a="Price of a ticket" b={<Num label="Price" value={night.price} onChange={price => put({ price })} />} /><Line2 a="Door" b={money(gross)} bold />
            <Line2 a="Tax in the price" b={<Num label="Tax" value={night.tax} unit="%" onChange={v => put({ tax: v })} />} /><Line2 a="Tax" b={money(-tax)} /><Line2 a={`Costs, ${costs.length} line${costs.length === 1 ? '' : 's'}`} b={money(-spent)} /><Line2 a="Left to divide" b={money(left)} bold />
            <Line2 a="Band's part" b={<Num label="Part of the band" value={night.cut} unit="%" onChange={v => put({ cut: Math.min(100, v) })} />} /><Line2 a="Comes to" b={money(part)} /><Line2 a="Never less than" b={<Num label="Guarantee" value={night.floor} onChange={floor => put({ floor })} />} />
            <Space h={12} /><Line2 top bold a="To the band" b={money(fee)} /><Text size="sm" color={left - fee < 0 ? 'bad' : 'muted'}>{left - fee < 0 ? `The room pays ${money(fee - left)} of its own.` : `The room keeps ${money(left - fee)}.`}</Text></Col>}
          {copy === 1 && <Col w="fill" gap={0}>
            {people.map(p => <Row key={p.id} w="fill" h={46} gap={8} border="text" borders="b"><Entry grow value={p.name} label="Name" onChange={name => people.put(p.id, { name })} size={17} /><Button kind="outline" size="sm" icon="minus" label="Smaller share" onPress={() => p.share > 1 ? people.put(p.id, { share: p.share - 1 }) : people.remove(p.id)} /><Text w={22} align="center">{p.share}</Text><Button kind="outline" size="sm" icon="plus" label="Bigger share" onPress={() => people.put(p.id, { share: p.share + 1 })} /><Text w={78} align="right" weight={700}>{money(fee * p.share / shares)}</Text></Row>)}
            {!people.length && <Text color="muted">Nobody to pay yet.</Text>}<Space h={12} /><Line2 top bold a={`${shares} shares of ${money(fee / shares)}`} b={money(fee)} /><Button kind="outline" icon="plus" onPress={() => people.add({ name: 'Name', share: 1 })}>Add a name</Button></Col>}
          {copy === 2 && <Col w="fill" gap={0}>
            {costs.map(c => <Row key={c.id} w="fill" h={40} gap={8} border="text" borders="b"><Text grow lines={1}>{c.what}</Text><Text weight={700}>{money(c.sum)}</Text><Icon name="trash" size={16} color="muted" label={`Remove ${c.what}`} onPress={() => all.remove(c.id)} /></Row>)}{!costs.length && <Text color="muted">No costs tonight.</Text>}
            <Space h={12} /><Line2 top bold a="Costs" b={money(spent)} /><Row w="fill" gap={6}><Input grow placeholder="Paid for" value={what} onChange={setWhat} onEnter={add} /><Input w={84} placeholder="Sum" type="number" value={sum} onChange={setSum} onEnter={add} /><Button kind="primary" icon="plus" label="Add cost" onPress={add} /></Row></Col>}
          <Space /><Row w="fill"><Text grow size="sm" color="muted">{COPIES[copy][0]} sheet of three</Text><Button kind="quiet" size="sm" icon="trash" onPress={() => nights.remove(night.id)}>Remove night</Button></Row>
        </Col>
      </Stack> : <Col w={n ? 'fill' : 576} bg="surface" pad={30}><Empty icon="receipt" title="No nights to settle" /></Col>}
    </Box>
  )
}
