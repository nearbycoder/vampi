export const page = { title: 'Tax Stairs', icon: 'percent', about: 'See which part of an income each rate takes', style: {
  dark: false, colors: { bg: '#f7f8fa', surface: '#ffffff', raised: '#e8ebf2', line: '#ccd2de', text: '#0b1220', muted: '#5b6474', accent: '#0a3cff', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'geo' }, radius: { control: 6, card: 6 } } }
export const samples = { './steps': [
  { id: 'b1', to: 12400, rate: 10 }, { id: 'b2', to: 50400, rate: 12 }, { id: 'b3', to: 105700, rate: 22 }, { id: 'b4', to: 201775, rate: 24 }, { id: 'b5', to: 256225, rate: 32 }, { id: 'b6', to: 640600, rate: 35 }, { id: 'b7', to: 9999999, rate: 37 },
] }
const usd = n => '$' + Math.round(n).toLocaleString('en-US'), k = n => '$' + Math.round(n / 1000) + 'k'

export default function TaxStairs() {
  const steps = useRecords('./steps', { sort: 'to' })
  const [income, setIncome] = useSaved('income', 118000)
  const [off, setOff] = useSaved('deduction', 16100)
  const [edit, setEdit] = useState(false)
  const narrow = screen.narrow, taxed = Math.max(0, income - off)
  const parts = steps.map((s, i) => { const from = i ? steps[i - 1].to : 0; return { ...s, from, part: Math.max(0, Math.min(taxed, s.to) - from) } }).map(s => ({ ...s, tax: s.part * s.rate / 100 }))
  const tax = parts.reduce((a, s) => a + s.tax, 0), top = parts.findLast(s => s.part > 0)
  const max = Math.max(200000, Math.ceil(income * 1.18 / 50000) * 50000), H = narrow ? 400 : screen.height - 96
  // Income climbs, rates go to the right, so the blue area is the tax itself.
  const stairs = (
    <Draw w="fill" h={H} label="Income" cursor="pointer" onPress={e => setIncome(Math.max(0, Math.round((1 - (e.y - 20) / (e.h - 50)) * max / 500) * 500))} onDrag={e => setIncome(Math.max(0, Math.min(2e6, Math.round((1 - (e.y - 20) / (e.h - 50)) * max / 500) * 500)))}>
      {({ w, h }) => {
        const y = v => 20 + (h - 50) * (1 - v / max), x = r => 46 + (w - 46) * r / 40
        return (
          <>
            {[0, 10, 20, 30, 40].map(r => <Fragment key={r}><Line x1={x(r)} x2={x(r)} y1={20} y2={h - 30} stroke="line" strokeW={1} /><Label x={Math.min(x(r), w - 2)} y={h - 10} anchor={r === 40 ? 'end' : 'center'} size={12} color="muted">{r}%</Label></Fragment>)}
            {Array.from({ length: Math.min(9, max / 50000) }, (_, i) => i * max / Math.min(9, max / 50000)).map(v => <Label key={v} x={0} y={y(v)} base="middle" size={12} color="muted">{k(v)}</Label>)}
            <Rect x={46} y={y(Math.min(income, off))} w={w - 46} h={y(0) - y(Math.min(income, off))} fill="raised" />
            {income > off / 2 && <Label x={w - 10} y={y(Math.min(income, off) / 2)} anchor="end" base="middle" size={12} color="muted">Not taxed</Label>}
            {parts.filter(s => s.from + off < max).map(s => { const a = y(Math.min(max, s.to + off)), b = y(s.from + off); return (
              <Fragment key={s.id}>
                <Rect x={46} y={a} w={x(s.rate) - 46} h={b - a} stroke="line" strokeW={1} fill="surface" />
                {s.part > 0 && <Rect x={46} y={y(s.from + s.part + off)} w={x(s.rate) - 46} h={b - y(s.from + s.part + off)} fill="accent" opacity={0.45 + 0.55 * s.rate / 37} motion="smooth" />}
                {b - a > 20 && <Label x={x(s.rate) + 8} y={(a + b) / 2} base="middle" size={13} weight={600} color={s.part > 0 ? 'accent' : 'muted'}>{s.rate}%</Label>}
              </Fragment>) })}
            <Line x1={46} x2={w} y1={y(income)} y2={y(income)} stroke="text" strokeW={2} />
            <Rect x={w - 118} y={y(income) - 15} w={118} h={30} r={6} fill="text" /><Label x={w - 59} y={y(income)} anchor="center" base="middle" size={14} weight={600} color="surface">{usd(income)}</Label>
          </>
        )
      }}
    </Draw>
  )
  const words = (
    <Col w={narrow ? 'fill' : 400} gap={narrow ? 14 : 26}>
      <Col gap={2}><Text color="muted">US federal tax, one person</Text><Text font="title" size={narrow ? 68 : 104} weight={600} leading={0.95} track={-3} color="accent" lines={1}>{usd(tax)}</Text></Col>
      <Text size={narrow ? 16 : 20} leading={1.45}>Of {usd(income)} you keep {usd(income - tax)}. That is {(tax / (income || 1) * 100).toFixed(1)}% in tax overall, and {top ? top.rate : 0}% on the next dollar.</Text>
      {!narrow && <Col gap={0}>
        {parts.filter(s => s.part > 0).map(s => <Row key={s.id} w="fill" pad={[0, 7]} border="line" borders="b"><Text w={54} weight={600}>{s.rate}%</Text><Text grow color="muted">on {usd(s.part)}</Text><Text>{usd(s.tax)}</Text></Row>)}
      </Col>}
      <Row w="fill" gap={12} align="end"><Field label="Income" type="number" value={String(income)} onChange={v => setIncome(Math.max(0, parseInt(v) || 0))} /><Field label="Deduction" type="number" value={String(off)} onChange={v => setOff(Math.max(0, parseInt(v) || 0))} /><Button icon="sliders" label="Change the brackets" onPress={() => setEdit(true)} /></Row>
    </Col>
  )
  return (
    <Row w="fill" minH={screen.height} pad={narrow ? [16, 20] : [56, 48]} justify="center" align="start">
      {narrow ? <Col grow gap={20}>{words}{stairs}</Col> : <Row grow maxW={1200} gap={72} align="start">{words}<Col grow>{stairs}</Col></Row>}
      {edit && (
        <Sheet title="Brackets" onClose={() => setEdit(false)}>
          <Text color="muted">These are the 2026 US brackets for one person. Change them for another year or country.</Text>
          {steps.map((s, i) => (
            <Row key={s.id} w="fill" gap={8}>
              {i === steps.length - 1 ? <Text grow color="muted">Above that</Text> : <Input grow type="number" label="Up to" value={String(s.to)} onChange={v => steps.put(s.id, { to: parseInt(v) || 0 })} />}
              <Input w={90} type="number" label="Rate" end={<Text color="muted">%</Text>} value={String(s.rate)} onChange={v => steps.put(s.id, { rate: Math.min(40, parseFloat(v) || 0) })} />
              <Button kind="quiet" icon="minus" label="Remove bracket" off={steps.length < 2 || i === steps.length - 1} onPress={() => steps.remove(s.id)} />
            </Row>
          ))}
          <Button icon="plus" onPress={() => steps.add({ to: (steps.at(-2)?.to ?? 0) + 50000, rate: steps.at(-2)?.rate ?? 20 })}>Add a bracket</Button>
        </Sheet>
      )}
    </Row>
  )
}
