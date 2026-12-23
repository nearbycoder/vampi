export const page = { title: 'Invoice Sheet', icon: 'file', about: 'Write an invoice on the page it is sent on', style: {
  dark: false, colors: { bg: '#d9dadb', surface: '#ffffff', raised: '#ededee', line: '#d2d3d5', text: '#0a0a0a', muted: '#6a6c70', accent: '#e30613', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 0, card: 0 } } }
export const samples = {
  './invoices': [
    { id: 'i1', no: 118, to: 'Halden & Roth Architects', street: 'Limmatquai 42, 8001 Zürich', day: '2026-12-14', days: 30, vat: 8.1, state: 'Sent' },
    { id: 'i2', no: 117, to: 'Kiosk Verlag', street: 'Aarbergergasse 9, 3011 Bern', day: '2026-11-20', days: 14, vat: 8.1, state: 'Paid' },
    { id: 'i3', no: 119, to: 'Museum für Druckkunst', street: 'Seefeldstrasse 201, 8008 Zürich', day: '2026-12-22', days: 30, vat: 8.1, state: 'Draft' },
  ],
  './lines': [
    { invoice: 'i1', what: 'Wayfinding concept, three floors', qty: 4, rate: 960 }, { invoice: 'i1', what: 'Sign drawings for fabrication', qty: 6.5, rate: 960 }, { invoice: 'i1', what: 'Site visit and measuring', qty: 1, rate: 480 },
    { invoice: 'i2', what: 'Cover series, four titles', qty: 4, rate: 1200 }, { invoice: 'i2', what: 'Print supervision', qty: 1, rate: 850 },
    { invoice: 'i3', what: 'Exhibition poster', qty: 1, rate: 2400 },
  ] }
const fmt = n => n.toLocaleString('de-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replaceAll('’', ' ')
const plus = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10)
const NEXT = { Draft: 'Sent', Sent: 'Paid', Paid: 'Draft' }

export default function InvoiceSheet() {
  const invoices = useRecords('./invoices', { sort: '-no' }), lines = useRecords('./lines')
  const [at, setAt] = useSaved('open', 'i1')
  const narrow = screen.narrow, inv = invoices.get(at) ?? invoices[0]
  const sumOf = id => lines.where({ invoice: id }).reduce((a, l) => a + l.qty * l.rate, 0)
  const make = () => { const no = Math.max(100, ...invoices.map(i => i.no)) + 1; const id = invoices.add({ no, to: 'New client', street: 'Address', day: today(), days: 30, vat: 8.1, state: 'Draft' }); lines.add({ invoice: id, what: 'Work done', qty: 1, rate: 900 }); setAt(id) }
  const drop = () => { lines.where({ invoice: inv.id }).forEach(l => lines.remove(l.id)); invoices.remove(inv.id) }
  const Tab = ({ i }) => {
    const on = i.id === inv?.id, late = i.state === 'Sent' && plus(i.day, i.days) < today()
    return (
      <Col w={narrow ? 150 : 'fill'} gap={2} pad={[0, 12]} border={on ? 'accent' : 'muted'} borders="t" borderW={on ? 4 : 1} onPress={() => setAt(i.id)} label={`Invoice ${i.no}`}>
        <Row w="fill"><Text weight={700} grow>{i.no}</Text><Text size="sm" color={late ? 'accent' : 'text'}>{late ? 'Late' : i.state}</Text></Row>
        <Text size="sm" lines={1}>{i.to}</Text>
        <Text size="sm" color="muted">{fmt(sumOf(i.id) * (1 + i.vat / 100))}</Text>
      </Col>
    )
  }
  const Frame = narrow ? Col : Row
  const mine = inv ? lines.where({ invoice: inv.id }) : [], net = inv ? sumOf(inv.id) : 0, vat = net * (inv?.vat ?? 0) / 100
  const cols = narrow ? ['fill', 40, 84] : ['fill', 80, 100, 130, 28]
  return (
    <Frame w="fill" minH={screen.height} align="stretch" gap={0}>
      <Col w={narrow ? 'fill' : 236} pad={narrow ? [16, 14] : [28, 32]} gap={narrow ? 12 : 22}>
        <Row w="fill"><Text size={narrow ? 22 : 28} weight={700} track={-0.8} grow>Invoices</Text><Button kind="primary" icon="plus" label="New invoice" onPress={make} /></Row>
        {narrow ? <Scroll dir="x" gap={14} w="fill">{invoices.map(i => <Tab key={i.id} i={i} />)}</Scroll> : <Col gap={8}>{invoices.map(i => <Tab key={i.id} i={i} />)}</Col>}
      </Col>
      {inv ? (
        <Col grow={!narrow} w={narrow ? 'fill' : undefined} pad={narrow ? 0 : [28, 32, 32, 8]}>
          <Col w="fill" minH={narrow ? 600 : screen.height - 60} bg="surface" pad={narrow ? [20, 24] : [56, 48]} gap={narrow ? 26 : 40} shadow={{ y: 1, blur: 3, color: '#00000022' }}>
            <Grid cols={narrow ? 1 : ['fill', 238]} gap={20}>
              <Col gap={0}>
                <Entry w="fill" label="Client" size={narrow ? 24 : 34} weight={700} value={inv.to} onChange={v => invoices.put(inv.id, { to: v })} />
                <Entry w="fill" label="Address" color="muted" value={inv.street} onChange={v => invoices.put(inv.id, { street: v })} />
              </Col>
              <Col gap={3}>
                {[['Number', inv.no], ['Date', inv.day], ['Due', plus(inv.day, inv.days)]].map(([k, v]) => <Row key={k} w="fill"><Text color="muted" w={90}>{k}</Text><Text weight={k === 'Due' ? 700 : 400}>{v}</Text></Row>)}
              </Col>
            </Grid>
            <Col gap={0} grow>
              <Grid cols={cols} gap={10} pad={[0, 0, 0, 6]} border="text" borders="b" borderW={2}>
                {(narrow ? ['Work', 'Days', 'CHF'] : ['Work', 'Days', 'Rate', 'CHF', '']).map((t, i) => <Text key={i} size="sm" weight={700} w="fill" align={i ? 'right' : 'left'}>{t}</Text>)}
              </Grid>
              {mine.map(l => (
                <Grid key={l.id} cols={cols} gap={10} pad={[0, 7]} align="center" border="line" borders="b">
                  <Entry w="fill" label="Work" value={l.what} onChange={v => lines.put(l.id, { what: v })} />
                  <Entry w="fill" label="Days" align="right" type="number" value={l.qty} onChange={v => lines.put(l.id, { qty: parseFloat(v) || 0 })} />
                  {!narrow && <Entry w="fill" label="Rate" align="right" type="number" value={l.rate} onChange={v => lines.put(l.id, { rate: parseFloat(v) || 0 })} />}
                  <Text w="fill" align="right" lines={1}>{fmt(l.qty * l.rate)}</Text>
                  {!narrow && <Icon name="close" size={14} color="muted" label="Remove line" onPress={() => lines.remove(l.id)} />}
                </Grid>
              ))}
              <Row h={40} gap={6} onPress={() => lines.add({ invoice: inv.id, what: 'Work done', qty: 1, rate: mine.at(-1)?.rate ?? 900 })}><Icon name="plus" size={15} color="accent" /><Text color="accent" weight={600}>Add a line</Text></Row>
            </Col>
            <Frame w="fill" align="end" gap={20}>
              <Row gap={8} grow={!narrow} w={narrow ? 'fill' : undefined}>
                <Button kind="primary" onPress={() => invoices.put(inv.id, { state: NEXT[inv.state] })}>{{ Draft: 'Mark as sent', Sent: 'Mark as paid', Paid: 'Reopen' }[inv.state]}</Button>
                <Button kind="quiet" icon="trash" label="Delete invoice" onPress={drop} />
              </Row>
              <Col w={narrow ? 'fill' : 300} gap={4}>
                <Row w="fill"><Text color="muted" grow>Net</Text><Text>{fmt(net)}</Text></Row>
                <Row w="fill"><Text color="muted" grow>VAT {inv.vat} %</Text><Text>{fmt(vat)}</Text></Row>
                <Row w="fill" pad={[0, 12, 0, 0]} border="text" borders="t" borderW={2} align="end"><Text weight={700} grow>Total CHF</Text><Text size={narrow ? 30 : 34} weight={700} track={-1} leading={1.1} lines={1}>{fmt(net + vat)}</Text></Row>
              </Col>
            </Frame>
          </Col>
        </Col>
      ) : <Col grow justify="center"><Empty icon="file" title="No invoices" action={<Button kind="primary" onPress={make}>Write the first one</Button>} /></Col>}
    </Frame>
  )
}
