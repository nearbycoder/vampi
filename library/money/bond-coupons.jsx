export const page = { title: 'Bond Coupons', icon: 'scissors', about: 'Clip coupons, and see what a bond really yields', style: {
  dark: false, colors: { bg: '#a9b9a4', surface: '#f8f3df', raised: '#e9e4c8', line: '#7f9a7c', text: '#12382a', muted: '#4c6b57', accent: '#12382a', onAccent: '#f8f3df', gold: '#b88a2c' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { md: 15, sm: 13 }, radius: { control: 2, card: 0 } } }
export const samples = { './bonds': [
  { id: 'b1', name: 'Tyne Water Board', face: 1000, rate: 4.5, start: 2022, end: 2032, price: 962, cut: [2023, 2024, 2025, 2026] }, { id: 'b2', name: 'Harbour City Council', face: 1000, rate: 3, start: 2021, end: 2031, price: 948, cut: [2022, 2023, 2024, 2025, 2026] }, { id: 'b3', name: 'Alder & Sons Foundry', face: 500, rate: 7.25, start: 2024, end: 2030, price: 521, cut: [2025] },
] }
const NOW = () => +today().slice(0, 4), eur = n => '€' + n.toLocaleString('en-GB', { maximumFractionDigits: 2 })
// The rate at which everything still to come is worth today's price.
const yieldOf = b => { const n = Math.max(1, b.end - NOW()), c = b.face * b.rate / 100; let lo = -0.5, hi = 2; for (let i = 0; i < 60; i++) { const y = (lo + hi) / 2; let v = b.face / (1 + y) ** n; for (let k = 1; k <= n; k++) v += c / (1 + y) ** k; if (v > b.price) lo = y; else hi = y } return (lo + hi) * 50 }

function Rosette({ size }) {
  const c = size / 2
  return <Draw w={size} h={size}>{Array.from({ length: 18 }, (_, k) => <Circle key={k} cx={c + Math.cos(k * Math.PI / 9) * c * 0.42} cy={c + Math.sin(k * Math.PI / 9) * c * 0.42} r={c * 0.55} stroke="gold" strokeW={0.8} opacity={0.8} />)}<Circle cx={c} cy={c} r={c * 0.3} fill="surface" stroke="gold" strokeW={1} /></Draw>
}

export default function BondCoupons() {
  const bonds = useRecords('./bonds')
  const [at, setAt] = useSaved('at', 'b1')
  const [edit, setEdit] = useState(false)
  const narrow = screen.narrow, b = bonds.get(at) ?? bonds[0], year = NOW()
  const years = b ? Array.from({ length: Math.max(1, Math.min(30, b.end - b.start)) }, (_, i) => b.start + 1 + i) : [], coupon = b ? b.face * b.rate / 100 : 0
  const y = b ? yieldOf(b) : 0, ready = bonds.reduce((a, x) => a + Array.from({ length: Math.max(0, Math.min(year, x.end) - x.start) }, (_, i) => x.start + 1 + i).filter(v => !x.cut.includes(v)).length * x.face * x.rate / 100, 0)
  const cut = v => { if (v <= year) bonds.put(b.id, { cut: b.cut.includes(v) ? b.cut.filter(c => c !== v) : [...b.cut, v] }) }
  const make = () => { setAt(bonds.add({ name: 'New bond', face: 1000, rate: 4, start: year, end: year + 5, price: 1000, cut: [] })); setEdit(true) }
  const num = k => v => bonds.put(b.id, { [k]: Math.max(0, Math.min(k === 'start' || k === 'end' ? 2200 : 1e9, parseFloat(v) || 0)) })
  const tabs = (
    <Scroll dir="x" w="fill" gap={narrow ? 18 : 30}>
      {bonds.map(x => <Col key={x.id} gap={0} pad={[0, 6]} border={x.id === b?.id ? 'text' : 'line'} borders="b" borderW={2} onPress={() => { setAt(x.id); setEdit(false) }} label={x.name}><Text weight={600} lines={1}>{x.name}</Text><Text size="sm" color="text">{x.rate}% until {x.end}</Text></Col>)}
      <Button kind="outline" icon="plus" onPress={make}>Add a bond</Button>
    </Scroll>
  )
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [14, 18] : [56, 34]} gap={narrow ? 16 : 24}>
      {tabs}
      {b ? <>
        <Stack w="fill" bg="surface" shadow={{ y: 10, blur: 24, color: '#12382a44' }}>
          <Draw w="fill" h="fill">{({ w, h }) => <>{[8, 12, 22].map((m, i) => <Rect key={m} x={m} y={m} w={w - 2 * m} h={h - 2 * m} stroke="text" strokeW={i === 1 ? 2 : 0.8} />)}{Array.from({ length: Math.floor((w - 44) / 10) }, (_, i) => <Circle key={i} cx={27 + i * 10} cy={17} r={2.6} stroke="text" strokeW={0.7} />)}{Array.from({ length: Math.floor((w - 44) / 10) }, (_, i) => <Circle key={'b' + i} cx={27 + i * 10} cy={h - 17} r={2.6} stroke="text" strokeW={0.7} />)}</>}</Draw>
          <Row w="fill" pad={narrow ? [36, 38] : [64, 46]} gap={40}>
            <Col grow gap={narrow ? 6 : 10}>
              {edit ? <Entry w="fill" label="Name" font="title" size={narrow ? 27 : 46} value={b.name} onChange={v => bonds.put(b.id, { name: v })} /> : <Text font="title" size={narrow ? 30 : 50} leading={1.05}>{b.name}</Text>}
              <Text italic size={narrow ? 15 : 18}>pays the bearer {eur(coupon)} each year and {eur(b.face)} in {b.end}</Text>
              <Space h={narrow ? 6 : 12} />
              <Row gap={narrow ? 22 : 54} align="end">
                <Col gap={0}><Text size="sm" color="muted">Yields until {b.end}</Text><Text font="title" size={narrow ? 46 : 78} leading={1}>{y.toFixed(2)}%</Text></Col>
                <Col gap={0}><Text size="sm" color="muted">Price today</Text><Row gap={2}><Text font="title" size={narrow ? 26 : 36}>€</Text><Entry w={narrow ? 74 : 110} type="number" label="Price" font="title" size={narrow ? 26 : 36} value={String(b.price)} onChange={num('price')} /></Row></Col>
              </Row>
              <Text color="muted">{b.price < b.face ? `Bought ${eur(b.face - b.price)} under its face, so it yields more than its ${b.rate}%.` : b.price > b.face ? `Costs ${eur(b.price - b.face)} over its face, so it yields less than its ${b.rate}%.` : 'At its face it yields exactly what it pays.'}</Text>
            </Col>
            {!narrow && <Rosette size={190} />}
          </Row>
        </Stack>
        {edit && <Row w="fill" gap={10} align="end"><Field label="Face" type="number" value={String(b.face)} onChange={num('face')} /><Field label="Pays %" type="number" value={String(b.rate)} onChange={num('rate')} /><Field label="From" type="number" value={String(b.start)} onChange={num('start')} /><Field label="Until" type="number" value={String(b.end)} onChange={num('end')} /></Row>}
        <Grid minCol={narrow ? 104 : 150} gap={0}>
          {years.map(v => { const gone = b.cut.includes(v), due = v <= year; return (
            <Stack key={v} w="fill" h={narrow ? 74 : 88} onPress={() => cut(v)} label={`Coupon ${v}${gone ? ', clipped' : due ? ', due' : ''}`}>
              <Draw w="fill" h="fill">{({ w, h }) => <>{!gone && <Rect x={0} y={0} w={w} h={h} fill={due ? '#f5dc8c' : 'surface'} />}<Rect x={0.5} y={0.5} w={w - 1} h={h - 1} stroke={gone ? 'line' : 'text'} strokeW={1.2} dash={[5, 4]} /></>}</Draw>
              <Col w="fill" h="fill" pad={[12, 9]} gap={0} justify="between"><Row w="fill"><Text size="sm" color={gone ? 'text' : 'muted'} grow>{v}</Text>{(due || gone) && <Icon name={gone ? 'check' : 'scissors'} size={15} />}</Row><Text font="title" size={narrow ? 20 : 26} strike={gone}>{eur(coupon)}</Text></Col>
            </Stack>) })}
        </Grid>
        <Row w="fill" gap={8}><Text grow>{ready > 0 ? `${eur(ready)} in coupons is ready to clip.` : 'Every coupon that is due has been clipped.'}</Text><Button kind="outline" icon="edit" onPress={() => setEdit(!edit)}>{edit ? 'Done' : 'Change'}</Button><Button kind="outline" icon="trash" label="Delete bond" onPress={() => { bonds.remove(b.id); setEdit(false) }} /></Row>
      </> : <Text font="title" size={34}>The safe is empty.</Text>}
    </Col>
  )
}
