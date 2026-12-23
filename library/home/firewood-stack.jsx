export const page = { title: 'Firewood stack', icon: 'flame', about: 'How long the wood lasts, and which of it is dry', style: {
  dark: true, colors: { bg: '#1c1a17', surface: '#292520', raised: '#39332b', line: '#4f463a', text: '#f3e7d3', muted: '#b8a68c', accent: '#e8893a', onAccent: '#1c1208', bad: '#ef8a6a' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 4, card: 6 }, sizes: { sm: 15, md: 17, lg: 20 } } }
// Months until it burns well, bark, wood, heart, and kilowatt hours in a stacked cubic metre.
const WOOD = { Birch: [12, '#d8d2c6', '#e3bf8c', '#cf9f63', 1900], Beech: [18, '#7f786c', '#dba873', '#b97f4a', 2100], Oak: [24, '#574535', '#c08a52', '#8f5c30', 2100], Spruce: [9, '#6b4a33', '#ecd09a', '#d9ad66', 1500], Ash: [12, '#8a8575', '#e6cda0', '#c49b63', 2100] }
export const samples = { './stacks': [{ wood: 'Birch', cut: today(-650).slice(0, 7), m3: 2.4, full: 4 }, { wood: 'Beech', cut: today(-680).slice(0, 7), m3: 1.6, full: 2 }, { wood: 'Oak', cut: today(-340).slice(0, 7), m3: 3, full: 3 }], './burnt': Array.from({ length: 12 }, (_, i) => ({ id: today(i - 12), n: [2, 1, 2, 3, 2, 1, 0, 2, 3, 3, 2, 2][i] })) }
const BASKET = 0.05, MON = 'January February March April May June July August September October November December'.split(' '), monthsTo = (cut, wait) => { const [y, m] = cut.split('-').map(Number), [a, b] = today().split('-').map(Number); return y * 12 + m + wait - a * 12 - b }
const dayFrom = n => { const d = today(n); return `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}` }

// The cut ends of the logs, packed row on row between two posts. A log is one basket.
function Pile({ s, w, h }) {
  const [, bark, wood, heart] = WOOD[s.wood], n = Math.round(s.m3 / BASKET), most = Math.max(1, Math.round(s.full / BASKET)), per = Math.max(4, Math.ceil(Math.sqrt(most * (w - 24) / (h - 26) / 1.13))), r = (w - 26) / (per + 0.5) / 2
  return (
    <Draw w={w} h={h} label={`${s.wood}, ${s.m3.toFixed(2)} cubic metres`}>
      <Rect x={0} y={0} w={8} h={h} fill="#5b4a38" /><Rect x={w - 8} y={0} w={8} h={h} fill="#5b4a38" /><Rect x={0} y={h - 9} w={w} h={9} fill="#5b4a38" />
      {Array.from({ length: n }, (_, i) => {
        const row = Math.floor(i / per), k = i % per, x = 13 + r + (k + (row % 2) * 0.5) * r * 2, y = h - 10 - r - row * r * 1.75, q = r * (0.86 + ((i * 37) % 11) / 80), a = (i * 53) % 360
        return y > -r && <Fragment key={i}><Circle cx={x} cy={y} r={q} fill={wood} stroke={bark} strokeW={r * 0.17} /><Circle cx={x + q * 0.08} cy={y} r={q * 0.5} stroke={heart} strokeW={1.2} /><Circle cx={x + q * 0.08} cy={y} r={q * 0.18} fill={heart} />{i % 3 === 0 && <Line x1={x} y1={y} x2={x + Math.cos(a) * q * 0.75} y2={y + Math.sin(a) * q * 0.75} stroke={heart} strokeW={1.4} />}</Fragment>
      })}
    </Draw>
  )
}

export default function FirewoodStack() {
  const stacks = useRecords('./stacks'), burnt = useRecords('./burnt', { sort: 'id' })
  const [last, setLast] = useSaved('last', today(105)), spring = Math.max(0, Math.round((Date.parse(last) - Date.parse(today())) / 864e5))
  const [form, setForm] = useState(null)
  const dry = stacks.filter(s => monthsTo(s.cut, WOOD[s.wood][0]) <= 0), ready = dry.reduce((a, s) => a + s.m3, 0), past = Array.from({ length: 14 }, (_, i) => burnt.get(today(i - 13))?.n ?? 0), fires = past.slice(0, 13).filter((n, i) => i > 0), pace = fires.reduce((a, n) => a + n, 0) / fires.length || 1
  const days = Math.floor(ready / BASKET / pace), fine = days >= spring, todayN = past[13]
  const burn = s => { if (s.m3 < BASKET - 0.001) return; stacks.put(s.id, { m3: Math.max(0, +(s.m3 - BASKET).toFixed(2)) }); burnt.put(today(), { n: todayN + 1 }) }
  const save = () => { stacks.add({ wood: form.wood, cut: `${form.year}-${String(form.month).padStart(2, '0')}`, m3: form.m3, full: form.m3 }); setForm(null) }
  const cols = screen.narrow ? 1 : Math.max(3, stacks.length), w = screen.narrow ? screen.width - 32 : (Math.min(1120, screen.width - 96) - (cols - 1) * 24) / cols, h = screen.narrow ? 190 : 330
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" gap={screen.narrow ? 26 : 30} pad={screen.narrow ? [16, 22] : [48, 40]}>
      <Row w="fill" maxW={1120} gap={24} align="end">
        <Col grow gap={6}><Text size={screen.narrow ? 38 : 68} weight={700} leading={1} track={-1.5}>{!ready ? 'No dry wood' : `Warm until ${dayFrom(days)}`}</Text>
          <Text size={screen.narrow ? 16 : 20} color="muted">{ready.toFixed(1)} m³ is dry. At {pace.toFixed(1)} baskets a day {fine ? `it outlasts the winter by ${days - spring} ${days - spring === 1 ? 'day' : 'days'}.` : `it runs out ${spring - days} ${spring - days === 1 ? 'day' : 'days'} before the last fire.`}</Text></Col>
        {!screen.narrow && <Button size="lg" icon="plus" onPress={() => setForm({ wood: 'Birch', month: +today().slice(5, 7), year: +today().slice(0, 4), m3: 2 })}>Delivery</Button>}
      </Row>
      <Grid w="fill" maxW={1120} cols={cols} gap={24}>
        {stacks.map(s => { const wait = monthsTo(s.cut, WOOD[s.wood][0]), [y, m] = s.cut.split('-').map(Number), d = m - 1 + WOOD[s.wood][0]
          return (
            <Col key={s.id} gap={12} opacity={wait > 0 ? 0.62 : 1}>
              <Pile s={s} w={w} h={h} />
              <Row w="fill" gap={10}><Col grow gap={0}><Text size="lg" weight={700}>{s.wood}, {s.m3.toFixed(2)} m³</Text><Text size="sm" color="muted" lines={1}>{wait > 0 ? `Dry in ${MON[d % 12]} ${y + Math.floor(d / 12)}` : `Split in ${MON[m - 1]} ${y}, ${Math.round(s.m3 * WOOD[s.wood][4]).toLocaleString('en')} kWh`}</Text></Col>
                {s.m3 < BASKET ? <Button kind="quiet" onPress={() => stacks.remove(s.id)}>Clear away</Button> : <Button kind={wait > 0 ? 'quiet' : 'primary'} icon="basket" onPress={() => burn(s)}>Basket</Button>}</Row>
            </Col>) })}
        {!stacks.length && <Text color="muted">The shed is empty. Order in spring, burn next winter.</Text>}
      </Grid>
      <Row w="fill" maxW={1120} gap={screen.narrow ? 18 : 44} align="end" wrap>
        <Row gap={5} align="end" h={58}>{past.map((n, i) => <Col key={i} align="center" justify="end" h={58} gap={3}><Col w={screen.narrow ? 14 : 18} h={4 + n * 12} radius={2} bg={i === 13 ? 'accent' : 'line'} motion="smooth" /></Col>)}</Row>
        <Text color="muted">{todayN ? `${todayN} ${todayN === 1 ? 'basket' : 'baskets'} today` : 'No fire yet today'}</Text>{!screen.narrow && <Space />}
        <Row gap={12}><Text color="muted">Last fire of the winter, {dayFrom(spring)}</Text><Stepper value={spring} min={0} max={200} step={5} onChange={n => setLast(today(n))} /></Row>
        {screen.narrow && <Button wide icon="plus" onPress={() => setForm({ wood: 'Birch', month: 3, year: +today().slice(0, 4), m3: 2 })}>Delivery</Button>}
      </Row>
      {form && (
        <Dialog title="A delivery" onClose={() => setForm(null)} actions={<Button kind="primary" onPress={save}>Stack it</Button>}>
          <Choice wide value={form.wood} options={Object.keys(WOOD)} onChange={wood => setForm({ ...form, wood })} />
          <Row w="fill"><Text grow>Stacked cubic metres</Text><Stepper value={form.m3} min={0.5} max={20} step={0.5} onChange={m3 => setForm({ ...form, m3 })} /></Row>
          <Row w="fill" gap={8}><Text grow>Split in</Text><Select value={form.month} options={MON.map((label, i) => ({ value: i + 1, label }))} onChange={month => setForm({ ...form, month })} /><Stepper value={form.year} min={2015} max={+today().slice(0, 4)} onChange={year => setForm({ ...form, year })} /></Row>
          <Text color="muted">{form.wood} needs {WOOD[form.wood][0]} months to dry.</Text>
        </Dialog>
      )}
    </Col>
  )
}
