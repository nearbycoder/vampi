export const page = { title: 'Travel Wallet', icon: 'wallet', about: 'Foreign cash in your pocket, in your own money', style: {
  dark: true, colors: { bg: '#17110d', surface: '#241a14', raised: '#33251c', line: '#4a3628', text: '#f7ebdd', muted: '#b39a84', accent: '#e8b26a', onAccent: '#17110d', hide: '#6b3f24', fold: '#59331c', stitch: '#c98f5c' },
  fonts: { body: 'geo', title: 'slab' }, radius: { control: 8, card: 14 } } }
export const samples = { './cash': [
  { id: 'THB', name: 'Baht', left: 3240, had: 6000, rate: 37.4 }, { id: 'VND', name: 'Dong', left: 1150000, had: 2500000, rate: 30400 }, { id: 'MYR', name: 'Ringgit', left: 86, had: 300, rate: 4.83 }, { id: 'SGD', name: 'Singapore dollar', left: 52, had: 100, rate: 1.52 },
] }
const INKS = [['#e9d9b0', '#8a5a1c'], ['#bfe0dc', '#1d6b68'], ['#f0c4b8', '#9c3a2a'], ['#d3cdea', '#4c3f8f'], ['#cfe3b4', '#46701f'], ['#f3d08f', '#8a4b0c']]
const fmt = n => n.toLocaleString('en-US', { maximumFractionDigits: n < 100 ? 2 : 0 })

function Bill({ c, i, w, on, onPress }) {
  const [paper, ink] = INKS[i % INKS.length], h = w * 0.46
  return (
    <Draw w={w} h={h} onPress={onPress} label={`${c.name}, ${fmt(c.left)}`} cursor="pointer">
      <Rect x={0} y={0} w={w} h={h} r={5} fill={paper} /><Rect x={7} y={7} w={w - 14} h={h - 14} r={2} stroke={ink} strokeW={on ? 2.5 : 1} />
      {Array.from({ length: 12 }, (_, k) => <Path key={k} d={`M7 ${h * 0.3 + k * 7}C${w * 0.3} ${h * 0.1 + k * 12} ${w * 0.6} ${h * 0.9 - k * 9} ${w - 7} ${h * 0.3 + k * 6}`} stroke={ink} strokeW={0.7} opacity={0.3} />)}
      {[0.3, 0.24, 0.18, 0.12].map(r => <Circle key={r} cx={w * 0.8} cy={h * 0.62} r={h * r} stroke={ink} strokeW={1} opacity={0.6} />)}
      <Label x={20} y={screen.narrow ? 33 : 42} size={screen.narrow ? 22 : 30} font="title" weight={700} color={ink}>{fmt(c.left)}</Label>
      <Label x={w - 20} y={screen.narrow ? 30 : 38} anchor="end" size={screen.narrow ? 16 : 20} font="title" weight={700} color={ink}>{c.id}</Label>
    </Draw>
  )
}

export default function TravelWallet() {
  const cash = useRecords('./cash')
  const [home, setHome] = useSaved('home', 'EUR')
  const [at, setAt] = useSaved('at', 'THB')
  const [sum, setSum] = useState('')
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, c = cash.get(at), n = parseFloat(sum) || 0, total = cash.reduce((a, x) => a + x.left / x.rate, 0), had = cash.reduce((a, x) => a + x.had / x.rate, 0)
  const W = narrow ? 350 : 540, bw = W - (narrow ? 34 : 56), tuck = narrow ? 46 : 60, H = tuck * Math.max(1, cash.length) + (narrow ? 176 : 250)
  // The chosen note stands highest, the others keep their place in the fold.
  const spend = () => { if (c && n > 0 && n <= c.left) { cash.put(at, { left: Math.round((c.left - n) * 100) / 100 }); setSum('') } }
  const draw = () => { if (c && n > 0) { cash.put(at, { left: c.left + n, had: c.had + n }); setSum('') } }
  const make = () => { const id = form.code.trim().toUpperCase().slice(0, 3), r = parseFloat(form.rate), v = parseFloat(form.left) || 0; if (id && r > 0) { cash.put(id, { name: form.name.trim() || id, rate: r, left: v, had: v }); setAt(id); setForm(null) } }
  const wallet = (
    <Stack w={W} h={H}>
      <Col x={0} y={narrow ? 40 : 52} w={W} h={H - (narrow ? 40 : 52)} radius={18} bg="fold" />
      {cash.length > 60 && <Text color="muted">The first 60 of {cash.length}</Text>}{cash.slice(0, 60).map((x, i) => <Col key={x.id} x={(W - bw) / 2 + (i % 2 ? 5 : -5)} y={i * tuck + (x.id === at ? 0 : narrow ? 12 : 18)} w={bw} shadow={{ y: 3, blur: 8, color: '#00000066' }} motion="spring"><Bill c={x} i={i} w={bw} on={x.id === at} onPress={() => setAt(x.id)} /></Col>)}
      <Stack x={0} y={H - (narrow ? 128 : 186)} w={W} h={narrow ? 128 : 186} radius={[6, 6, 18, 18]} bg={{ from: '#7a4a2b', to: '#5c361e' }} shadow={{ y: -4, blur: 14, color: '#00000077' }}>
        <Draw w="fill" h="fill">{({ w, h }) => <Rect x={10} y={10} w={w - 20} h={h - 20} r={12} stroke="stitch" strokeW={1.6} dash={[7, 6]} />}</Draw>
        <Col w="fill" h="fill" justify="center" pad={[narrow ? 26 : 40, 0]} gap={0}><Text color="#e6c9ae">In here you carry</Text><Row gap={8} align="baseline"><Text font="title" size={narrow ? 42 : 68} weight={700} leading={1.05}>{fmt(Math.round(total * 100) / 100)}</Text><Entry w={64} label="Your own currency" size={narrow ? 18 : 24} font="title" color="#e6c9ae" value={home} onChange={v => setHome(v.toUpperCase().slice(0, 3))} /></Row></Col>
      </Stack>
    </Stack>
  )
  const pad = (
    <Col w={narrow ? 'fill' : 380} gap={narrow ? 14 : 22}>
      {c ? <>
        <Col gap={2}><Row w="fill"><Text font="title" size={narrow ? 24 : 34} weight={600} grow>{c.name}</Text><Button kind="quiet" icon="trash" label={`Take ${c.name} out`} onPress={() => { cash.remove(at); setAt(cash.find(x => x.id !== at)?.id) }} /></Row><Text color="muted">{fmt(c.left)} left of {fmt(c.had)}, about {fmt(Math.round(c.left / c.rate * 100) / 100)} {home}</Text></Col>
        <Progress value={c.had ? c.left / c.had : 0} h={8} />
        <Row w="fill" h={64} pad={[18, 0]} gap={10} bg="surface" radius={12} border="line"><Entry grow type="number" label="Price here" placeholder="Price here" size={26} font="title" value={sum} onChange={setSum} onEnter={spend} /><Text size={18} color="accent" lines={1}>{n ? `${fmt(Math.round(n / c.rate * 100) / 100)} ${home}` : c.id}</Text></Row>
        <Row w="fill" gap={8}><Button kind="primary" size="lg" wide off={!(n > 0 && n <= c.left)} onPress={spend}>{n > c.left ? 'Not enough of it' : 'Pay'}</Button><Button size="lg" wide off={!(n > 0)} onPress={draw}>From the machine</Button></Row>
        <Row w="fill" gap={8}><Text color="muted" grow>One {home} buys</Text><Input w={120} type="number" label="Rate" value={String(c.rate)} onChange={v => { const r = parseFloat(v); if (r > 0) cash.put(at, { rate: r }) }} /><Text color="muted" w={36}>{c.id}</Text></Row>
      </> : <Text color="muted">Put some cash in the wallet.</Text>}
      <Row w="fill"><Text color="muted" grow>{fmt(Math.round((had - total) * 100) / 100)} {home} spent so far</Text><Button kind="outline" icon="plus" onPress={() => setForm({ code: '', name: '', rate: '', left: '' })}>Currency</Button></Row>
    </Col>
  )
  return (
    <>
      {narrow ? <Col w="fill" minH={screen.height} pad={[20, 20]} gap={22}>{wallet}{pad}</Col> : <Row w="fill" minH={screen.height} justify="center" align="center" gap={90} pad={[50, 30]}>{wallet}{pad}</Row>}
      {form && <Dialog title="Another currency" onClose={() => setForm(null)} actions={<Button kind="primary" onPress={make}>Put it in</Button>}><Row w="fill" gap={12}><Field label="Code" w={100} placeholder="JPY" value={form.code} onChange={v => setForm({ ...form, code: v })} /><Field label="Name" placeholder="Yen" value={form.name} onChange={v => setForm({ ...form, name: v })} /></Row><Row w="fill" gap={12}><Field label={`For one ${home}`} type="number" value={form.rate} onChange={v => setForm({ ...form, rate: v })} /><Field label="You have" type="number" value={form.left} onChange={v => setForm({ ...form, left: v })} /></Row></Dialog>}
    </>
  )
}
