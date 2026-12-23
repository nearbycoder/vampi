export const page = { title: 'Share Terminal', icon: 'terminal', about: 'Holdings, prices and profit by command', style: {
  dark: true, colors: { bg: '#050505', surface: '#0d0c09', raised: '#1d1809', line: '#2e2712', text: '#ffb000', muted: '#a57a1c', accent: '#ffb000', onAccent: '#050505', good: '#36d399', bad: '#ff5c4d', cyan: '#5ad1e6' },
  fonts: { body: 'mono', title: 'mono' }, radius: { control: 0, card: 0 }, sizes: { md: 13, sm: 12 } } }
export const samples = { './held': [
  { id: 'HLDN', name: 'Halden Optics', qty: 6, cost: 742.1, prices: [742, 751, 738, 729, 744, 760, 771, 766, 782, 795, 788, 801, 813, 806, 798, 812, 827, 834] },
  { id: 'NRVN', name: 'Norvane Pharma', qty: 40, cost: 88.35, prices: [88, 86, 87, 83, 80, 78, 81, 79, 74, 70, 68, 71, 69, 66, 63, 65, 61, 62.4] },
  { id: 'MTNW', name: 'Marten Wholesale', qty: 3, cost: 871, prices: [871, 880, 892, 886, 899, 905, 921, 917, 909, 924, 938, 930, 942, 951, 947, 960, 955, 968.2] },
  { id: 'TDWL', name: 'Tidewell Energy', qty: 120, cost: 26.8, prices: [26.8, 27.1, 27.5, 27.2, 26.9, 26.4, 26.7, 27.3, 27.9, 28.2, 28, 28.4, 28.1, 27.6, 27.8, 28.3, 28.8, 28.65] },
  { id: 'LUMQ', name: 'Lumo Commerce', qty: 1, cost: 1710, prices: [1710, 1742, 1698, 1720, 1765, 1801, 1788, 1830, 1866, 1851, 1822, 1790, 1814, 1843, 1880, 1902, 1931, 1918] },
] }
const fmt = (n, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
const sign = n => (n >= 0 ? '+' : '-') + fmt(Math.abs(n))

function Curve({ s, h }) {
  return (
    <Draw w="fill" h={h} label={`Price of ${s.id}`}>
      {({ w }) => {
        const p = s.prices, hi = Math.max(...p, s.cost) * 1.01, lo = Math.min(...p, s.cost) * 0.99, W = w - 64
        const y = v => 10 + (h - 20) * (1 - (v - lo) / (hi - lo || 1)), step = W / Math.max(1, p.length)
        return (
          <>
            {[0, 1, 2, 3, 4].map(i => { const v = lo + (hi - lo) * i / 4; return <Fragment key={i}><Line x1={0} x2={W} y1={y(v)} y2={y(v)} stroke="line" strokeW={1} dash={[1, 4]} /><Label x={w} y={y(v)} anchor="end" base="middle" size={11} color="muted">{fmt(v, v < 100 ? 1 : 0)}</Label></Fragment> })}
            {p.map((v, i) => { const was = p[i - 1] ?? s.cost, up = v >= was; return <Fragment key={i}><Line x1={(i + 0.5) * step} x2={(i + 0.5) * step} y1={y(Math.max(v, was) + (hi - lo) * 0.03)} y2={y(Math.min(v, was) - (hi - lo) * 0.03)} stroke={up ? 'good' : 'bad'} strokeW={1} /><Rect x={(i + 0.2) * step} y={Math.min(y(v), y(was))} w={step * 0.6} h={Math.max(2, Math.abs(y(v) - y(was)))} fill={up ? 'good' : 'bad'} /></Fragment> })}
            <Line x1={0} x2={W} y1={y(s.cost)} y2={y(s.cost)} stroke="cyan" strokeW={1} dash={[6, 4]} />
            <Rect x={W + 4} y={y(p.at(-1)) - 9} w={60} h={18} fill="accent" /><Label x={w - 4} y={y(p.at(-1))} anchor="end" base="middle" size={11} weight={700} color="onAccent">{fmt(p.at(-1), p.at(-1) < 1000 ? 2 : 0)}</Label>
          </>
        )
      }}
    </Draw>
  )
}

export default function ShareTerminal() {
  const held = useRecords('./held')
  const [at, setAt] = useSaved('at', 'HLDN')
  const [line, setLine] = useState('')
  const [said, setSaid] = useState('BUY HLDN 2 830  /  SELL NRVN 10  /  PX TDWL 28.9')
  const [wrong, setWrong] = useState(false)
  const narrow = screen.narrow, s = held.get(at) ?? held[0], last = r => r.prices.at(-1)
  const worth = held.reduce((a, r) => a + r.qty * last(r), 0), paid = held.reduce((a, r) => a + r.qty * r.cost, 0)
  const move = d => { const i = held.findIndex(r => r.id === s?.id); if (held.length) setAt(held[(i + d + held.length) % held.length].id) }
  useKey('up', () => move(-1)); useKey('down', () => move(1))
  const run = () => {
    const [verb, code, a, b] = line.trim().toUpperCase().split(/\s+/), r = held.get(code), n = parseFloat(a), say = (t, bad) => { setSaid(t); setWrong(!!bad); if (!bad) setLine('') }
    if (!verb) return
    if (!code) return say('A command needs a code: BUY HLDN 2 830', true)
    if (verb === 'BUY') { const px = parseFloat(b) || (r && last(r)); if (!(n > 0) || !px) return say(`How many, and at what price? BUY ${code} 10 42.50`, true)
      held.put(code, r ? { qty: r.qty + n, cost: (r.qty * r.cost + n * px) / (r.qty + n), prices: [...r.prices, px].slice(-24) } : { name: code, qty: n, cost: px, prices: [px] }); setAt(code); return say(`Bought ${n} ${code} at ${fmt(px)}`) }
    if (!r) return say(`You hold no ${code}`, true)
    if (verb === 'PX') { if (!(n > 0)) return say(`Which price? PX ${code} 42.50`, true); held.put(code, { prices: [...r.prices, n].slice(-24) }); setAt(code); return say(`${code} now ${fmt(n)}`) }
    if (verb === 'SELL') { if (!(n > 0) || n > r.qty) return say(`You hold ${r.qty} ${code}`, true); const px = parseFloat(b) || last(r); if (n === r.qty) held.remove(code); else held.put(code, { qty: r.qty - n }); return say(`Sold ${n} ${code}, result ${sign((px - r.cost) * n)}`) }
    say(`${verb} is not a command. Use BUY, SELL or PX.`, true)
  }
  const Bar = ({ children, end }) => <Row w="fill" h={24} pad={[12, 0]} bg="raised"><Text size="sm" weight={700} grow lines={1}>{children}</Text><Text size="sm" color="muted" lines={1}>{end}</Text></Row>
  const cell = (w, t, color) => <Text w={w} align="right" lines={1} color={color}>{t}</Text>
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" pad={[12, 10]} gap={narrow ? 12 : 28} align="baseline">
        <Text size={narrow ? 26 : 34} weight={700} leading={1} lines={1}>{fmt(worth)}</Text>
        <Text size={narrow ? 13 : 16} color={worth >= paid ? 'good' : 'bad'} lines={1}>{sign(worth - paid)}{paid > 0 && !narrow ? `   ${sign((worth / paid - 1) * 100)}%` : ''}</Text>
        <Space />{!narrow && <Text color="muted">USD  {today()}</Text>}
      </Row>
      <Row w="fill" h={44} pad={[12, 0]} gap={10} bg="surface" border="accent" borders="tb">
        <Text weight={700} color="cyan">&gt;</Text>
        <Entry grow focus={!narrow} label="Command" placeholder="Type a command" value={line} onChange={setLine} onEnter={run} />
        <Row h={26} pad={[12, 0]} bg="accent" onPress={run} label="Run"><Text size="sm" weight={700} color="onAccent">GO</Text></Row>
      </Row>
      <Row w="fill" minH={30} pad={[12, 5]}><Text size="sm" color={wrong ? 'bad' : 'muted'} lines={narrow ? 2 : 1}>{said}</Text></Row>
      {s ? <Grid cols={narrow ? 1 : ['fill', 'fill']} gap={0} grow={!narrow} w="fill">
        <Col gap={0} border="line" borders="r">
          <Bar end="up / down">POSITIONS</Bar>
          {held.map(r => { const pl = (last(r) - r.cost) * r.qty, on = r.id === s.id; return (
            <Row key={r.id} w="fill" h={narrow ? 44 : 40} pad={[12, 0]} gap={8} bg={on ? 'accent' : undefined} color={on ? 'onAccent' : 'text'} border="line" borders="b" onPress={() => setAt(r.id)} label={r.name}>
              <Text w={52} weight={700}>{r.id}</Text>{!narrow && <Text grow lines={1} color={on ? 'onAccent' : 'muted'}>{r.name}</Text>}{narrow && <Space />}
              {cell(40, r.qty)}{cell(78, fmt(last(r)))}{cell(86, sign(pl), on ? 'onAccent' : pl >= 0 ? 'good' : 'bad')}
            </Row>) })}
          {!narrow && <Bar end={`${held.length} codes`}>WEIGHT</Bar>}
          {!narrow && <Col pad={12} gap={12}>{[...held].sort((a, b) => b.qty * last(b) - a.qty * last(a)).map(r => <Row key={r.id} w="fill" gap={12}><Text w={52}>{r.id}</Text><Col grow><Progress value={r.qty * last(r) / worth} h={12} color={r.id === s.id ? 'cyan' : 'accent'} /></Col><Text w={52} align="right">{fmt(r.qty * last(r) / worth * 100, 1)}%</Text></Row>)}</Col>}
        </Col>
        <Col gap={0}>
          <Bar end={`${s.prices.length} prices`}>{s.id}  {s.name}</Bar>
          <Col pad={12} w="fill"><Curve s={s} h={narrow ? 210 : 460} /></Col>
          <Grid cols={2} gap={[24, 8]} pad={12}>
            {[['Average cost', fmt(s.cost), 'cyan'], ['Last', fmt(last(s))], ['Worth', fmt(s.qty * last(s))], ['Share of all', fmt(s.qty * last(s) / worth * 100, 1) + '%'], ['High', fmt(Math.max(...s.prices))], ['Low', fmt(Math.min(...s.prices))]].map(([k, v, c]) => <Row key={k} w="fill"><Text color="muted" size="sm" grow lines={1}>{k}</Text><Text color={c} lines={1}>{v}</Text></Row>)}
          </Grid>
        </Col>
      </Grid> : <Empty icon="terminal" title="No positions">Type BUY, a code, how many and the price.</Empty>}
    </Col>
  )
}
