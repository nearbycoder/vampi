export const page = { title: 'Energy Meter', icon: 'plug', about: 'Set the dials as you read them, know the bill early', style: {
  dark: false, colors: { bg: '#cfd2cd', surface: '#dfe1dc', raised: '#c1c5be', line: '#a5aaa1', text: '#1c211d', muted: '#565d55', accent: '#1c211d', onAccent: '#eef0eb', case: '#23282a', face: '#f7f7f2', hand: '#c8102e' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 14, md: 16, lg: 19 }, radius: { control: 4, card: 8 } } }
export const samples = { './reads': [
  { day: today(-175), at: 41208 }, { day: today(-144), at: 41391 }, { day: today(-112), at: 41570 }, { day: today(-83), at: 41788 }, { day: today(-52), at: 42061 }, { day: today(-22), at: 42402 },
] }
const span = (a, b) => Math.max(1, Math.round((Date.parse(b) - Date.parse(a)) / 864e5)), eur = n => '€' + n.toFixed(2), M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// Every other dial runs backwards, as on the real thing.
function Dial({ digit, part, back, size, unit, onSet }) {
  const c = size / 2, dir = back ? -1 : 1, spot = v => (dir * v * 36 - 90) * Math.PI / 180, a = spot(digit + part)
  const turn = e => { const g = Math.atan2(e.y - e.h / 2, e.x - e.w / 2) * 180 / Math.PI + 90; onSet(Math.floor(((dir * g / 36) % 10 + 10.02) % 10)) }
  return (
    <Col w={size} align="center" gap={4}>
      <Draw w={size} h={size} label={`${unit} dial, ${digit}`} onPress={turn} onDrag={turn} cursor="pointer">
        <Circle cx={c} cy={c} r={c - 1} fill="face" />
        {Array.from({ length: 50 }, (_, i) => { const b = i * 7.2 * Math.PI / 180, big = i % 5 === 0; return <Line key={i} x1={c + Math.cos(b) * (c - 4)} y1={c + Math.sin(b) * (c - 4)} x2={c + Math.cos(b) * (c - (big ? 11 : 7))} y2={c + Math.sin(b) * (c - (big ? 11 : 7))} stroke="case" strokeW={big ? 1.6 : 0.8} cap="butt" /> })}
        {Array.from({ length: 10 }, (_, i) => <Label key={i} x={c + Math.cos(spot(i)) * (c * 0.7)} y={c + Math.sin(spot(i)) * (c * 0.7)} anchor="center" base="middle" size={Math.max(11, size * 0.125)} weight={600} color="case">{i}</Label>)}
        <Line x1={c - Math.cos(a) * c * 0.2} y1={c - Math.sin(a) * c * 0.2} x2={c + Math.cos(a) * c * 0.56} y2={c + Math.sin(a) * c * 0.56} stroke="hand" strokeW={Math.max(3, size * 0.03)} motion="smooth" />
        <Circle cx={c} cy={c} r={size * 0.055} fill="case" />
      </Draw>
      <Text size={13} color="#b9c0b8" lines={1}>{unit}</Text>
    </Col>
  )
}

export default function EnergyMeter() {
  const reads = useRecords('./reads', { sort: 'day' })
  const last = reads.at(-1), [price, setPrice] = useSaved('price', 0.31)
  const [fix, setFix] = useSaved('fix', 11.9)
  const [pays, setPays] = useSaved('pays', 85)
  const [now5, setNow] = useState(() => 42688)
  const narrow = screen.narrow, digits = String(now5).padStart(5, '0').split('').map(Number), size = narrow ? 104 : 178
  const set = i => v => setNow(Number(digits.map((d, k) => k === i ? v : d).join('')))
  const used = last ? now5 - last.at : 0, days = last ? span(last.day, today()) : 1, rate = Math.max(0, used) / days, month = rate * 30.4 * price + fix
  const spans = reads.slice(1).map((r, i) => ({ id: r.id, day: r.day, kwh: r.at - reads[i].at, days: span(reads[i].day, r.day) })), top = Math.max(1, rate, ...spans.map(s => s.kwh / s.days))
  const save = () => { if (last?.day === today()) reads.put(last.id, { at: now5 }); else if (used >= 0) reads.add({ day: today(), at: now5 }) }
  const bars = [...spans.slice(-7), ...(last && last.day !== today() && used > 0 ? [{ id: 'now', day: today(), kwh: used, days, live: true }] : [])]
  const meter = (
    <Col w="fill" bg="case" radius={narrow ? 14 : 22} pad={narrow ? [14, 20] : [40, 34]} gap={narrow ? 14 : 24} shadow={{ y: 16, blur: 30, color: '#1c211d55' }}>
      <Row w="fill"><Text color="#b9c0b8" grow>Kilowatt hours</Text><Row gap={3}>{digits.map((d, i) => <Stack key={i} w={narrow ? 26 : 38} h={narrow ? 36 : 52} bg="#0d1011" align="center" justify="center"><Text size={narrow ? 24 : 36} weight={500} color="#f7f7f2">{d}</Text></Stack>)}</Row></Row>
      {narrow ? <><Row w="fill" justify="between">{[0, 1, 2].map(i => <Dial key={i} digit={digits[i]} part={+('0.' + digits.slice(i + 1).join(''))} back={i % 2 === 1} size={size} unit={['10,000', '1,000', '100', '10', '1'][i]} onSet={set(i)} />)}</Row><Row w="fill" justify="center" gap={14}>{[3, 4].map(i => <Dial key={i} digit={digits[i]} part={i === 3 ? digits[4] / 10 : 0} back={i % 2 === 1} size={size} unit={['', '', '', '10', '1'][i]} onSet={set(i)} />)}</Row></>
        : <Row w="fill" justify="between">{digits.map((d, i) => <Dial key={i} digit={d} part={+('0.' + digits.slice(i + 1).join('') + '0')} back={i % 2 === 1} size={size} unit={['10,000', '1,000', '100', '10', '1'][i]} onSet={set(i)} />)}</Row>}
    </Col>
  )
  const bad = used < 0
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [14, 16] : [56, 40]} gap={narrow ? 20 : 48} justify={narrow ? 'start' : 'center'}>
      {meter}
      <Grid cols={narrow ? 1 : ['fill', 'fill', 250]} gap={narrow ? 22 : 56} align="end">
        <Col gap={4}>
          <Text size={narrow ? 54 : 84} weight={500} leading={0.95} color={bad ? 'hand' : 'text'}>{bad ? 'Too low' : eur(month)}</Text>
          <Text size={narrow ? 16 : 19}>{bad ? `The last reading was ${last.at}. Check the dials.` : `a month at this pace. ${used} kWh in ${days} day${days === 1 ? '' : 's'}, ${rate.toFixed(1)} a day. You pay ${eur(pays)}, so ${month > pays ? `you will owe about ${eur((month - pays) * 12)} after a year.` : `about ${eur((pays - month) * 12)} comes back after a year.`}`}</Text>
        </Col>
        <Draw w="fill" h={narrow ? 130 : 150} label="Kilowatt hours a day">
          {({ w, h }) => bars.map((b, i) => { const s = w / Math.max(1, bars.length), v = b.kwh / b.days, y = 18 + (h - 40) * (1 - v / top); return <Fragment key={b.id}><Rect x={i * s} y={y} w={s - 5} h={h - 22 - y} fill={b.live ? 'hand' : 'text'} motion="smooth" onPress={b.live ? undefined : () => reads.remove(b.id)} /><Label x={i * s + (s - 5) / 2} y={y - 5} anchor="center" size={13} color="text">{v.toFixed(1)}</Label><Label x={i * s + (s - 5) / 2} y={h - 5} anchor="center" size={13} color="muted">{b.live ? 'Now' : M[(+b.day.slice(5, 7) + 10) % 12]}</Label></Fragment> })}
        </Draw>
        <Col gap={8}>
          {[['Price of a kWh', price, setPrice], ['Fixed each month', fix, setFix], ['What you pay now', pays, setPays]].map(([t, v, f]) => <Row key={t} w="fill" border="line" borders="b" pad={[0, 3]}><Text color="muted" grow>{t}</Text><Text>€</Text><Entry w={56} align="right" type="number" label={t} value={String(v)} onChange={x => f(Math.max(0, parseFloat(x) || 0))} /></Row>)}
          <Button kind="primary" wide size="lg" off={bad} onPress={save}>{last?.day === today() ? 'Correct today' : 'Save this reading'}</Button>
        </Col>
      </Grid>
    </Col>
  )
}
