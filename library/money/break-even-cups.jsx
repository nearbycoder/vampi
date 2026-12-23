export const page = { title: 'Break-Even Cups', icon: 'coffee', about: 'The cup of the day from which you earn', style: {
  dark: true, colors: { bg: '#24302b', surface: '#2e3c36', raised: '#3a4a43', line: '#50635a', text: '#fdf6ea', muted: '#adbdb3', accent: '#ff9f68', onAccent: '#24302b', cup: '#fdf6ea', coffee: '#8a5232', earn: '#ff9f68' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 999, card: 18 } } }
export const samples = { './days': [{ id: '2026-12-17', n: 118 }, { id: '2026-12-18', n: 131 }, { id: '2026-12-19', n: 164 }, { id: '2026-12-20', n: 172 }, { id: '2026-12-21', n: 74 }, { id: '2026-12-22', n: 109 }, { id: '2026-12-23', n: 106 }] }
const eur = n => (n < 0 ? '\u2212' : '') + '€' + Math.abs(n).toFixed(Math.abs(n) < 1000 ? 2 : 0), DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function BreakEvenCups() {
  const days = useRecords('./days', { sort: 'id' })
  const [price, setPrice] = useSaved('price', 3.4)
  const [make, setMake] = useSaved('make', 0.95)
  const [fixed, setFixed] = useSaved('fixed', 215)
  const narrow = screen.narrow, t = today(), n = days.get(t)?.n ?? 0, each = price - make, need = each > 0 ? Math.ceil(fixed / each) : Infinity, got = n * each - fixed
  const sell = k => days.put(t, { n: Math.max(0, n + k) })
  useKey('space', () => sell(1))
  const cols = narrow ? 10 : 20, total = Math.min(400, Math.ceil((Math.max(n, isFinite(need) ? need : 0) + (narrow ? 5 : 10)) / cols) * cols), rows = Math.ceil(total / cols)
  const H = narrow ? Math.min(560, rows * 35) : Math.min(screen.height - 300, rows * 52)
  const cups = (
    <Draw w="fill" h={H} label={`${n} cups sold`} cursor="pointer" onPress={() => sell(1)}>
      {({ w, h }) => { const sx = w / cols, sy = h / rows, c = Math.min(sx * 0.62, sy * 0.72); return <>
        {Array.from({ length: total }, (_, i) => {
          const x = (i % cols) * sx + sx * 0.12, y = Math.floor(i / cols) * sy + (sy - c) / 2, sold = i < n, win = i >= need - 1, mark = i === need - 1
          const body = `M${x} ${y}h${c}v${c * 0.52}a${c * 0.36} ${c * 0.36} 0 0 1 ${-c * 0.36} ${c * 0.36}h${-c * 0.28}a${c * 0.36} ${c * 0.36} 0 0 1 ${-c * 0.36} ${-c * 0.36}Z`
          return (
            <Fragment key={i}>
              {mark && <Rect x={x - sx * 0.09} y={y - sy * 0.12} w={sx * 0.94} h={c + sy * 0.24} r={8} stroke="earn" strokeW={2} />}
              <Path d={body} fill={sold ? (win ? 'earn' : 'cup') : 'surface'} />
              <Path d={`M${x + c} ${y + c * 0.14}h${c * 0.08}a${c * 0.17} ${c * 0.17} 0 0 1 0 ${c * 0.36}h${-c * 0.08}`} stroke={sold ? (win ? 'earn' : 'cup') : 'surface'} strokeW={Math.max(1.6, c * 0.08)} />
              {sold && <Rect x={x + c * 0.12} y={y + c * 0.1} w={c * 0.76} h={c * 0.13} r={2} fill="coffee" />}
            </Fragment>
          )
        })}
      </> }}
    </Draw>
  )
  const Num = ({ label, v, set }) => <Col grow gap={0} border="line" borders="t" pad={[8, 0, 0, 0]}><Text size={13} color="muted" lines={1}>{label}</Text><Row w="fill" gap={2}><Text size={22} weight={700}>€</Text><Entry grow type="number" label={label} size={22} weight={700} value={String(v)} onChange={x => set(Math.max(0, parseFloat(x) || 0))} /></Row></Col>
  const top = Math.max(1, ...days.slice(-7).map(d => d.n))
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 20] : [56, 34]} gap={narrow ? 18 : 26} justify="between">
      <Row w="fill" gap={narrow ? 12 : 28} align="end">
        <Text size={narrow ? 27 : 46} weight={800} leading={1.1} track={-0.8} grow>{!isFinite(need) ? 'Each cup costs more than it brings.' : n < need ? `${need - n} more cups until today pays for itself.` : got < each ? 'Today pays for itself.' : <>Today has earned <Text color="earn">{eur(got)}</Text>.</>}</Text>
        {!narrow && <Col align="end" gap={0}><Text size={64} weight={800} leading={0.95}>{n}</Text><Text color="muted">cups sold</Text></Col>}
      </Row>
      {cups}
      <Row w="fill" gap={8}>
        <Button kind="primary" size="lg" wide={narrow} icon="plus" onPress={() => sell(1)}>One cup</Button><Button size="lg" onPress={() => sell(5)}>Five</Button><Button size="lg" icon="minus" label="One less" off={!n} onPress={() => sell(-1)} />
        {!narrow && <Text color="muted" grow>{isFinite(need) ? `The ringed cup is number ${need}. From there each one leaves you ${eur(each)}.` : 'Raise the price or make it for less.'}</Text>}
      </Row>
      <Grid cols={narrow ? 1 : ['fill', 330]} gap={narrow ? 20 : 60} align="end">
        <Row w="fill" gap={narrow ? 14 : 28}><Num label="Sold for" v={price} set={setPrice} /><Num label="Costs you" v={make} set={setMake} /><Num label={narrow ? 'Day costs' : 'Rent, wages, power a day'} v={fixed} set={setFixed} /></Row>
        <Draw w="fill" h={72} label="Cups in the last seven days">{({ w, h }) => days.slice(-7).map((d, i) => { const s = w / 7, y = 16 + (h - 34) * (1 - d.n / top); return <Fragment key={d.id}><Rect x={i * s + 2} y={y} w={s - 4} h={h - 18 - y} r={3} fill={d.n >= need ? 'earn' : 'line'} /><Label x={i * s + s / 2} y={y - 4} anchor="center" size={12} color="text">{d.n}</Label><Label x={i * s + s / 2} y={h - 3} anchor="center" size={12} color="muted">{DAY[new Date(d.id).getUTCDay()]}</Label></Fragment> })}</Draw>
      </Grid>
    </Col>
  )
}
