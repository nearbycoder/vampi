export const page = { title: 'Cap Table', icon: 'layers', about: 'How each round thins the founders out', style: {
  dark: false, colors: { bg: '#f9d5d3', surface: '#fce6e4', raised: '#f2c0bd', line: '#d99b98', text: '#3a0a18', muted: '#8a4452', accent: '#3a0a18', onAccent: '#f9d5d3' },
  fonts: { body: 'sans', title: 'didone' }, radius: { control: 2, card: 2 }, chart: ['#3a0a18', '#7a1230', '#b8294a', '#e2603f', '#f09a3e', '#2f6f73', '#5aa39a', '#8fc7b8'] } }
export const samples = {
  './rounds': [{ id: 'r0', name: 'Founding', at: 0, raise: 0, pre: 0 }, { id: 'r1', name: 'Angels', at: 1, raise: 0.4, pre: 3.6 }, { id: 'r2', name: 'Seed', at: 2, raise: 2, pre: 8 }],
  './holders': [{ id: 'h1', name: 'Maren', round: 'r0', shares: 4500 }, { id: 'h2', name: 'Dev', round: 'r0', shares: 3500 }, { id: 'h3', name: 'Team pool', round: 'r0', shares: 2000 }] }
const pct = n => (n * 100).toFixed(n < 0.1 ? 1 : 0) + '%', mio = n => '€' + +n.toFixed(2) + 'M'

export default function CapTable() {
  const rounds = useRecords('./rounds', { sort: 'at' }), founders = useRecords('./holders')
  const [raise, setRaise] = useSaved('raise', 6)
  const [pre, setPre] = useSaved('pre', 24)
  const [at, setAt] = useState(null)
  const [name, setName] = useState('')
  const { chart } = useStyle(), narrow = screen.narrow
  const all = [...rounds, { id: 'next', name: 'Next', raise, pre, plan: true }]
  // Shares of everyone after each round, as parts of one.
  let parts = founders.map(f => ({ id: f.id, name: f.name, v: f.shares })), sum = parts.reduce((a, p) => a + p.v, 0) || 1
  const steps = all.map(r => { if (r.raise > 0) { const fresh = sum * r.raise / (r.pre || 1); parts = [...parts, { id: r.id, name: r.plan ? 'New money' : r.name, v: fresh }]; sum += fresh } return parts.map(p => ({ ...p, v: p.v / sum })) })
  const last = steps.at(-1), post = pre + raise, H = narrow ? 380 : Math.max(420, screen.height - 290)
  const close = () => { if (raise > 0 && pre > 0) { rounds.add({ name: `Round ${rounds.length}`, at: rounds.length, raise, pre }); setPre(Math.round(post * 2)); setRaise(Math.round(post * 0.5 * 10) / 10) } }
  const river = (
    <Draw w="fill" h={H} label="Ownership after each round">
      {({ w, h }) => {
        const bw = narrow ? 34 : 74, gapX = (w - bw) / Math.max(1, steps.length - 1), X = i => i * gapX, y0 = 26, high = h - y0 - 4
        const y = (i, k) => y0 + high * steps[i].slice(0, k).reduce((a, p) => a + p.v, 0)
        return <>
          {last.map((p, k) => steps.map((s, i) => {
            const now = s[k]; if (!now) return null
            const ink = chart[k % chart.length], a = y(i, k), b = a + now.v * high, on = !at || at === p.id, prev = steps[i - 1]?.[k]
            return (
              <Fragment key={p.id + i}>
                {i > 0 && (() => { const x1 = X(i - 1) + bw, x2 = X(i), m = (x1 + x2) / 2, c = prev ? y(i - 1, k) : y0 + high, d = prev ? c + prev.v * high : y0 + high; return <Path d={`M${x1} ${c}C${m} ${c} ${m} ${a} ${x2} ${a}V${b}C${m} ${b} ${m} ${d} ${x1} ${d}Z`} fill={ink} opacity={on ? 0.34 : 0.1} /> })()}
                <Rect x={X(i)} y={a} w={bw} h={Math.max(1, b - a - 1)} fill={ink} opacity={on ? 1 : 0.25} onPress={() => setAt(at === p.id ? null : p.id)} />
                {b - a > 20 && <Label x={X(i) + bw / 2} y={(a + b) / 2} anchor="center" base="middle" size={narrow ? 11 : 15} weight={600} color={k === 4 || k > 5 ? 'text' : '#ffffff'}>{pct(now.v)}</Label>}
              </Fragment>
            )
          }))}
          {all.map((r, i) => <Label key={r.id} x={i === all.length - 1 ? w : X(i)} y={13} anchor={i === all.length - 1 ? 'end' : 'start'} size={narrow ? 12 : 14} weight={600} color={r.plan ? '#b8294a' : 'text'}>{r.name}</Label>)}
        </>
      }}
    </Draw>
  )
  const Dial = ({ label, v, set, max, step }) => <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={4}><Row w="fill"><Text color="muted" grow>{label}</Text><Text font="title" size={narrow ? 20 : 26}>{mio(v)}</Text></Row><Slider label={label} value={v} min={step} max={max} step={step} onChange={set} color="#b8294a" /></Col>
  const lead = last.find(p => p.id === (at ?? founders[0]?.id)), before = steps.at(-2)?.find(p => p.id === lead?.id)
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [18, 22] : [56, 38]} gap={narrow ? 18 : 24}>
      <Text font="title" size={narrow ? 30 : 48} leading={1.1} track={-0.5}>{lead ? before ? `${lead.name} goes from ${pct(before.v)} to ${pct(lead.v)}, worth ${mio(lead.v * post)}.` : `${lead.name} would hold ${pct(lead.v)} for ${mio(lead.v * post)}.` : 'Nobody owns anything yet.'}</Text>
      <Grid cols={narrow ? 1 : ['fill', 270]} gap={narrow ? 20 : 48}>
        {river}
        <Col gap={0}>
          {last.map((p, k) => <Row key={p.id} w="fill" minH={38} gap={10} border="line" borders="b" onPress={() => setAt(at === p.id ? null : p.id)} label={p.name}><Col w={12} h={12} bg={chart[k % chart.length]} /><Text grow lines={1} weight={at === p.id ? 700 : 400}>{p.name}</Text><Text>{pct(p.v)}</Text><Text w={62} align="right" color="muted" lines={1}>{mio(p.v * post)}</Text></Row>)}
          <Row w="fill" gap={8} pad={[0, 12]}><Input grow placeholder="New holder" value={name} onChange={setName} onEnter={() => { if (name.trim()) { founders.add({ name: name.trim(), round: 'r0', shares: 1000 }); setName('') } }} />{at && at !== 'next' && at !== 'r0' && <Button icon="trash" label="Remove" onPress={() => { founders.remove(at); rounds.remove(at); setAt(null) }} />}</Row>
        </Col>
      </Grid>
      <Frame><Dial label="You raise" v={raise} set={setRaise} max={30} step={0.5} /><Dial label="Worth before" v={pre} set={setPre} max={100} step={1} /><Button kind="primary" size="lg" onPress={close}>Close this round</Button></Frame>
    </Col>
  )
}
function Frame({ children }) { return screen.narrow ? <Col w="fill" gap={14}>{children}</Col> : <Row w="fill" gap={48} align="end">{children}</Row> }
