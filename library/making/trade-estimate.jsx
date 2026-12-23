export const page = { title: 'Trade estimate', icon: 'receipt', about: 'What a job costs, and what to ask for it', style: {
  dark: false, colors: { bg: '#e4efe2', surface: '#f6faf3', raised: '#cfe0cc', line: '#9cba9a', text: '#123524', muted: '#4c6b57', accent: '#d9622b', onAccent: '#fffaf3', bad: '#a8321a' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 2, card: 2 }, sizes: { sm: 14, md: 16, lg: 19 } } }
const J = (what, qty, unit, rate, kind) => ({ what, qty, unit, rate, kind })
export const samples = { './lines': [J('Carpenter', 5, 'days', 280, 'work'), J('Helper', 2, 'days', 190, 'work'), J('Larch boards, 21 mm', 38, 'm²', 34, 'stuff'), J('Joists 45 × 145', 62, 'm', 4.6, 'stuff'), J('Screws and hangers', 1, 'lot', 145, 'stuff'), J('Skip, 6 m³', 1, 'hire', 260, 'hire'), J('Ground screws driver', 2, 'days', 85, 'hire')] }
const KINDS = { work: ['Labour', '#123524'], stuff: ['Materials', '#3f7a57'], hire: ['Hire', '#8db28a'] }
const money = v => '€' + Math.round(v).toLocaleString('en-GB')
function Num({ value, onChange, label, w = 64 }) {
  const [t, setT] = useState('')
  return <Entry label={label} type="number" w={w} h={36} align="end" size={16} value={t !== '' && Number(t) === value ? t : value ? String(value) : ''} onChange={v => { setT(v); onChange(Math.max(0, Number(v) || 0)) }} />
}
export default function TradeEstimate() {
  const lines = useRecords('./lines'), n = screen.narrow,
    [name, setName] = useSaved('name', 'Garden deck, Mill Road 4'),
    [over, setOver] = useSaved('overhead', 12), [margin, setMargin] = useSaved('margin', 18), [tax, setTax] = useSaved('tax', 21),
    [round, setRound] = useSaved('round', true)
  const by = Object.fromEntries(Object.keys(KINDS).map(k => [k, lines.filter(l => l.kind === k).reduce((s, l) => s + l.qty * l.rate, 0)])),
    cost = by.work + by.stuff + by.hire, office = cost * over / 100, base = cost + office
  // A margin is a share of the price, not of the cost, so the cost is divided by what is left.
  const raw = base / (1 - margin / 100), price = round ? Math.ceil(raw / 50) * 50 : raw,
    profit = price - base,
    mark = base ? profit / base * 100 : 0,
    days = lines.filter(l => l.kind === 'work' && l.unit === 'days').reduce((s, l) => Math.max(s, l.qty), 0)
  const parts = [...Object.entries(KINDS).map(([k, v]) => [v[0], by[k], v[1]]), ['Office and van', office, '#c5c98a'], ['Profit', profit, '#d9622b']].filter(p => p[1] > 0)
  const tall = n ? 250 : Math.max(460, screen.height - 80)
  const Tower = () => (
    <Draw w={n ? screen.width - 32 : 300} h={tall} label="What the price is made of">
      {({ w }) => { let y = tall; const bw = n ? 130 : 128; return parts.map(([l, v, c]) => { const h = v / Math.max(1, price) * tall, top = y - h; y = top; return <Fragment key={l}><Rect x={0} y={top + 1} w={bw} h={Math.max(1, h - 2)} fill={c} />
        {h > 16 && <><Label x={bw + 14} y={top + h / 2 - (h > 36 ? 9 : 0)} base="middle" size={n ? 14 : 16} weight={600}>{h > 36 ? l : `${l}, ${money(v)}`}</Label>{h > 36 && <Label x={bw + 14} y={top + h / 2 + 11} base="middle" size={n ? 14 : 16} color="muted">{`${money(v)}, ${Math.round(v / Math.max(1, price) * 100)}%`}</Label>}</>}</Fragment> }) }}
    </Draw>)
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="start" gap={n ? 22 : 20} pad={n ? [16, 20] : [48, 40]}>
      {!n && <Tower />}
      <Col grow minW={300} gap={n ? 16 : 22}>
        <Row w="fill" wrap={n} gap={20} align="end">
          <Col grow minW={260} gap={2}><Entry label="Name of the job" value={name} onChange={setName} size={19} weight={600} color="muted" h={32} /><Text font="slab" weight={700} size={n ? 66 : 104} leading={.9} track={-2}>{money(price)}</Text><Text color="muted">before tax. {money(price * (1 + tax / 100))} with {tax}% tax.</Text></Col>
          <Button kind="primary" icon="copy" onPress={() => app.copy(`${name}\n\n${lines.map(l => `${l.what}, ${l.qty} ${l.unit}`).join('\n')}\n\nPrice ${money(price)} before tax, ${money(price * (1 + tax / 100))} with ${tax}% tax.\nHolds for 30 days.`)}>Copy for the customer</Button>
        </Row>
        {n && <Tower />}
        <Col gap={0} border="text" borders="t" borderW={2}>
          {Object.entries(KINDS).map(([k, [title, ink]]) => <Fragment key={k}>
            <Row w="fill" h={44} gap={10} border="line" borders="b"><Col w={12} h={12} bg={ink} /><Text weight={700} grow>{title}</Text><Text weight={700}>{money(by[k])}</Text><Icon name="plus" size={18} label={`Add to ${title.toLowerCase()}`} onPress={() => lines.add(J(k === 'work' ? 'Another pair of hands' : 'New line', 1, k === 'work' ? 'days' : 'pcs', 100, k))} /></Row>
            {lines.filter(l => l.kind === k).map(l => <Row key={l.id} w="fill" h={42} gap={n ? 6 : 12} border="line" borders="b">
              <Entry grow label="What" value={l.what} onChange={what => lines.put(l.id, { what })} />
              <Num label={`${l.what}, how much`} w={n ? 34 : 56} value={l.qty} onChange={qty => lines.put(l.id, { qty })} />{!n && <Entry w={52} label="Unit" value={l.unit} onChange={unit => lines.put(l.id, { unit })} color="muted" />}<Text color="muted">×</Text>
              <Num label={`${l.what}, price each`} w={n ? 46 : 64} value={l.rate} onChange={rate => lines.put(l.id, { rate })} />{!n && <Text w={72} align="end">{money(l.qty * l.rate)}</Text>}
              <Icon name="close" size={15} color="muted" label={`Remove ${l.what}`} onPress={() => lines.remove(l.id)} /></Row>)}
          </Fragment>)}
        </Col>
        <Grid cols={n ? 1 : 2} gap={[36, 12]}>
          <Row w="fill" gap={12}><Text w={90}>Overheads</Text><Slider label="Overheads" value={over} min={0} max={40} onChange={setOver} color="#c5c98a" /><Text w={40} align="end" weight={700}>{over}%</Text></Row>
          <Row w="fill" gap={12}><Text w={90}>Margin</Text><Slider label="Margin" value={margin} min={0} max={50} onChange={setMargin} /><Text w={40} align="end" weight={700}>{margin}%</Text></Row>
          <Row w="fill"><Text grow>Tax, %</Text><Stepper value={tax} max={27} onChange={setTax} /></Row>
          <Row w="fill"><Text grow>Round up to the next 50</Text><Switch checked={round} onChange={setRound} label="Round up to the next 50" /></Row>
        </Grid>
        <Text leading={1.5} color={profit < cost * .05 ? 'bad' : 'muted'}>{base ? `You add ${mark.toFixed(0)}% to your costs to keep ${(profit / price * 100).toFixed(0)}% of the price${days ? `. That is ${money(profit / days)} ${days === 1 ? 'for the one' : `for each of ${days}`} ${days === 1 ? 'day' : 'days'}` : ''}.` : 'Add labour, materials or hire to see a price.'}</Text>
      </Col>
    </Row>
  )
}
