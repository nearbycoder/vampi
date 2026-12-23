export const page = { title: 'Loan Burndown', icon: 'trending-down', about: 'Pull the curve down and see the interest vanish', style: {
  dark: false, colors: { bg: '#fff4e8', surface: '#fffaf3', raised: '#fde3cb', line: '#f0cfae', text: '#3b1206', muted: '#8a5a44', accent: '#e8440c', onAccent: '#fff4e8', soft: '#ffc89b' },
  fonts: { body: 'geo', title: 'didone' }, radius: { control: 999, card: 0 } } }
const eur = n => '€' + Math.round(n).toLocaleString('en-US')
// Month by month: what is left, and the interest so far.
const run = (debt, rate, pay) => { const left = [debt]; let sum = 0; for (let m = 0; m < 480 && left.at(-1) > 0.5; m++) { const i = left.at(-1) * rate / 1200; if (pay <= i) return { left, interest: Infinity, months: Infinity }; sum += i; left.push(Math.max(0, left.at(-1) + i - pay)) } return { left, interest: sum, months: left.length - 1 } }
const long = m => m === Infinity ? 'never' : [Math.floor(m / 12) && `${Math.floor(m / 12)} year${m >= 24 ? 's' : ''}`, m % 12 && `${m % 12} month${m % 12 > 1 ? 's' : ''}`].filter(Boolean).join(' ') || 'now'

export default function LoanBurndown() {
  const [debt, setDebt] = useSaved('debt', 18400)
  const [rate, setRate] = useSaved('rate', 6.9)
  const [pay, setPay] = useSaved('pay', 280)
  const [extra, setExtra] = useSaved('extra', 90)
  const narrow = screen.narrow, slow = useMemo(() => run(debt, rate, pay), [debt, rate, pay]), fast = useMemo(() => run(debt, rate, pay + extra), [debt, rate, pay, extra])
  const span = Math.max(12, slow.months === Infinity ? 480 : slow.months), saved = slow.interest === Infinity ? null : slow.interest - fast.interest
  const end = new Date(Date.parse(today()) + (fast.months === Infinity ? 0 : fast.months) * 30.44 * 864e5)
  const curve = (l, w, h, y0) => l.map((v, i) => `${i ? 'L' : 'M'}${(i / span * w).toFixed(1)} ${(y0 + (h - y0) * (1 - v / (debt || 1))).toFixed(1)}`).filter((_, i) => i % 2 === 0 || i === l.length - 1).join('')
  // Dragging along the ground sets the month the debt is gone.
  const pull = e => { const m = Math.max(3, Math.min(span, Math.round(e.x / e.w * span))), i = rate / 1200, need = i ? debt * i / (1 - (1 + i) ** -m) : debt / m; setExtra(Math.max(0, Math.round((need - pay) / 5) * 5)) }
  const H = narrow ? 300 : Math.max(300, screen.height - 430)
  const Num = ({ label, value, set, step }) => (
    <Col gap={2} grow pad={[0, 10, 0, 0]} border="text" borders="t">
      <Text size="sm" color="muted" lines={1}>{label}</Text>
      <Entry w="fill" type="number" label={label} size={narrow ? 22 : 30} font="title" value={String(value)} onChange={v => set(Math.max(0, parseFloat(v) || 0))} />
    </Col>
  )
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Col w="fill" pad={narrow ? [24, 18, 0, 18] : [44, 64, 0, 64]} gap={narrow ? 10 : 14}>
        {fast.months === Infinity
          ? <Text font="title" size={narrow ? 34 : 60} leading={1.08} maxW={860}>That payment does not even cover the interest.</Text>
          : <Text font="title" size={narrow ? 34 : 60} leading={1.08} maxW={900} track={-1}>{debt < 1 ? 'Nothing is owed.' : <>With <Text color="accent">{eur(extra)}</Text> more each month you are free in {long(fast.months)}.</>}</Text>}
        <Text size={narrow ? 15 : 18} color="muted">{saved === null ? 'Without the extra the debt would grow.' : saved < 1 ? `It costs ${eur(slow.interest)} in interest. Drag the curve to the left.` : `${eur(saved)} less interest, and ${long(slow.months - fast.months)} sooner: ${end.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}.`}</Text>
      </Col>
      <Draw w="fill" h={H} label="Debt over time" onDrag={pull} onPress={pull} cursor="pointer">
        {({ w, h }) => { const g = h - 34, x = Math.min(1, fast.months / span) * w; return <>
          <Path d={curve(slow.left, w, g, 30) + `L${w} ${g}L0 ${g}Z`} fill="raised" />
          <Path d={curve(slow.left, w, g, 30)} stroke="soft" strokeW={2} dash={[3, 6]} />
          <Path d={curve(fast.left, w, g, 30) + `L0 ${g}Z`} fill="accent" />
          {Array.from({ length: Math.floor(span / 12) + 1 }, (_, i) => (span < 130 || i % 5 === 0) && i > 0 && i * 12 / span * w < w - 20 ? <Fragment key={i}><Line x1={i * 12 / span * w} x2={i * 12 / span * w} y1={g} y2={g + 7} stroke="text" strokeW={1} /><Label x={i * 12 / span * w} y={h - 8} anchor="center" size={13} color="muted">{i} y</Label></Fragment> : null)}
          <Line x1={0} x2={w} y1={g} y2={g} stroke="text" strokeW={1} />
          {fast.months < Infinity && <><Circle cx={Math.min(w - 16, x)} cy={g} r={15} fill="text" /><Path d={`M${Math.min(w - 16, x) - 3} ${g - 5}l-4 5l4 5M${Math.min(w - 16, x) + 3} ${g - 5}l4 5l-4 5`} stroke="bg" strokeW={1.8} /></>}
          <Label x={narrow ? 18 : 64} y={g - 18} size={14} weight={500} color="onAccent">{eur(debt)} today</Label>
        </> }}
      </Draw>
      <Grid cols={narrow ? 2 : 4} gap={narrow ? 18 : 36} pad={narrow ? [18, 16] : [64, 24]}>
        <Num label="Still owed" value={debt} set={setDebt} /><Num label="Interest, % a year" value={rate} set={v => setRate(Math.min(60, v))} /><Num label="You pay each month" value={pay} set={setPay} /><Num label="Extra each month" value={extra} set={setExtra} />
      </Grid>
    </Col>
  )
}
