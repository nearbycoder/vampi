export const page = { title: 'Runway Fuse', icon: 'flame', about: 'How long the money burns, month by month', style: {
  dark: true, colors: { bg: '#171311', surface: '#211b18', raised: '#2e2622', line: '#43372f', text: '#fbeee2', muted: '#ab9789', accent: '#ff6a1a', onAccent: '#1a0d05', ash: '#4a3f38', spark: '#ffd36b' },
  fonts: { body: 'sans', title: 'condensed' }, radius: { control: 6, card: 6 } } }
export const samples = { './costs': [
  { name: 'Two salaries', sum: 9800, on: true }, { name: 'Studio', sum: 1450, on: true }, { name: 'Servers and tools', sum: 620, on: true }, { name: 'Contract designer', sum: 2800, on: true }, { name: 'Accountant', sum: 240, on: true }, { name: 'First sales hire', sum: 4600, on: false },
] }
const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], usd = n => (n < 0 ? '-' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US')

export default function RunwayFuse() {
  const costs = useRecords('./costs')
  const [cash, setCash] = useSaved('cash', 96000)
  const [income, setIncome] = useSaved('income', 5200)
  const [grow, setGrow] = useSaved('grow', 4)
  const [name, setName] = useState('')
  const [sum, setSum] = useState('')
  const narrow = screen.narrow, out = costs.reduce((a, c) => a + (c.on ? c.sum : 0), 0), MAX = 24, row = narrow ? 4 : 8
  const left = [cash]; let earn = income
  while (left.length <= MAX && left.at(-1) > 0) { left.push(left.at(-1) + earn - out); earn *= 1 + grow / 100 }
  const safe = left.at(-1) > 0, whole = left.length - 2, months = safe ? MAX : Math.max(0, whole + (left[whole] > 0 ? left[whole] / (left[whole] - left[whole + 1] || 1) : 0))
  const m0 = +today().slice(5, 7) - 1, y0 = +today().slice(0, 4), when = k => `${M[(m0 + Math.floor(k)) % 12]} ${y0 + Math.floor((m0 + k) / 12)}`
  const add = () => { const n = parseFloat(sum); if (name.trim() && n > 0) { costs.add({ name: name.trim(), sum: n, on: true }); setName(''); setSum('') } }
  const top = Math.max(...left, 1)
  // The fuse goes to and fro across the page. It is as thick as the money that is left.
  const fuse = (
    <Draw w="fill" h={(MAX / row) * (narrow ? 62 : 104) + 10} label={`Money for ${months.toFixed(1)} months`} clip={false}>
      {({ w }) => {
        const gap = narrow ? 62 : 104, R = gap / 2, W = w - 2 * R - 4, len = W + Math.PI * R, unit = W / row
        const at = k => { const r = Math.min(MAX / row - 1, Math.floor(k / row)), f = k - r * row, x = f * unit; return { x: r % 2 ? R + 2 + W - x : R + 2 + x, y: 24 + r * gap } }
        const bits = Array.from({ length: Math.ceil(months * 4) }, (_, i) => i / 4)
        const thick = k => { const i = Math.floor(k), v = left[i] + ((left[i + 1] ?? left[i]) - left[i]) * (k - i); return Math.max(2, Math.min(1, Math.max(0, v) / top) * (narrow ? 20 : 34)) }
        return <>
          {Array.from({ length: MAX / row }, (_, r) => { const y = 24 + r * gap; return <Fragment key={r}><Line x1={R + 2} x2={R + 2 + W} y1={y} y2={y} stroke="ash" strokeW={1.5} dash={[2, 7]} />{r < MAX / row - 1 && <Arc cx={r % 2 ? R + 2 : R + 2 + W} cy={y + R} r={R} from={r % 2 ? 270 : -90} to={r % 2 ? 90 : 90} stroke={months >= (r + 1) * row ? 'accent' : 'ash'} strokeW={months >= (r + 1) * row ? thick((r + 1) * row - 0.01) : 1.5} dash={months >= (r + 1) * row ? undefined : [2, 7]} cap="butt" />}</Fragment> })}
          {bits.map(k => { const e = Math.min(k + 0.25, months), a = at(k), b = at(Math.min(e, (Math.floor(k / row) + 1) * row - 0.001)); return <Line key={k} x1={a.x} x2={b.x + Math.sign(b.x - a.x)} y1={a.y} y2={b.y} stroke="accent" strokeW={thick(k)} cap="butt" /> })}
          {Array.from({ length: MAX }, (_, k) => { const p = at(k); return <Fragment key={k}><Line x1={p.x} x2={p.x} y1={p.y - 4} y2={p.y + 4} stroke={k < months ? 'onAccent' : 'ash'} strokeW={1.5} />{(!narrow || k % 2 === 0) && <Label x={p.x} y={p.y + (narrow ? 25 : 36)} anchor="center" size={12} color={k < months ? 'text' : 'muted'}>{M[(m0 + k) % 12]}</Label>}</Fragment> })}
          {!safe && months > 0 && [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const p = at(months - 0.001), a = i * Math.PI / 4; return <Line key={i} x1={p.x + Math.cos(a) * 9} y1={p.y + Math.sin(a) * 9} x2={p.x + Math.cos(a) * (i % 2 ? 16 : 23)} y2={p.y + Math.sin(a) * (i % 2 ? 16 : 23)} stroke="spark" strokeW={2.5} /> })}
          {!safe && <Circle cx={at(Math.max(0, months - 0.001)).x} cy={at(Math.max(0, months - 0.001)).y} r={5} fill="spark" />}
        </>
      }}
    </Draw>
  )
  const Num = ({ label, v, set, mark }) => <Col grow gap={0} border="line" borders="t" pad={[0, 10, 0, 0]}><Text size="sm" color="muted" lines={1}>{label}</Text><Row w="fill" gap={3}><Text font="title" size={narrow ? 24 : 30} color="muted">{mark}</Text><Entry grow type="number" label={label} font="title" size={narrow ? 24 : 30} weight={500} value={String(v)} onChange={t => set(parseFloat(t) || 0)} /></Row></Col>
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [18, 22] : [56, 36]} gap={narrow ? 20 : 26}>
      <Row w="fill" gap={24} align="end">
        <Text font="title" weight={600} size={narrow ? 40 : 72} leading={1} grow>{safe ? 'Money for two years and more' : months < 0.1 ? 'The money is gone' : `Out of money in ${when(months)}`}</Text>
        {!narrow && <Col align="end" gap={0}><Text font="title" size={44} weight={500} leading={1} color="accent">{safe ? '24+' : months.toFixed(1)}</Text><Text color="muted">months</Text></Col>}
      </Row>
      {fuse}
      <Grid cols={narrow ? 1 : ['fill', 440]} gap={narrow ? 22 : 64}>
        <Col gap={16}>
          <Row w="fill" gap={narrow ? 14 : 28}><Num label="In the bank" v={cash} set={setCash} mark="$" /><Num label="Income a month" v={income} set={setIncome} mark="$" /><Num label="Income grows by" v={grow} set={v => setGrow(Math.max(-50, Math.min(50, v)))} mark="%" /></Row>
          <Text color="muted">{usd(out)} goes out and {usd(income)} comes in, so {usd(Math.abs(income - out))} {income >= out ? 'is added' : 'burns'} this month.{!safe && out > income ? ` Breaking even takes ${usd(out)} a month.` : ''}</Text>
        </Col>
        <Col gap={0}>
          {costs.map(c => <Row key={c.id} w="fill" minH={34} gap={12}><Switch checked={c.on} label={c.name} onChange={v => costs.put(c.id, { on: v })} /><Text grow lines={1} color={c.on ? 'text' : 'muted'}>{c.name}</Text><Text color={c.on ? 'text' : 'muted'}>{usd(c.sum)}</Text><Icon name="trash" size={15} color="muted" label={`Remove ${c.name}`} onPress={() => costs.remove(c.id)} /></Row>)}
          <Row w="fill" gap={8} pad={[0, 8, 0, 0]}><Input grow placeholder="Another cost" value={name} onChange={setName} onEnter={add} /><Input w={112} type="number" placeholder="A month" value={sum} onChange={setSum} onEnter={add} /><Button icon="plus" label="Add cost" onPress={add} /></Row>
        </Col>
      </Grid>
    </Col>
  )
}
