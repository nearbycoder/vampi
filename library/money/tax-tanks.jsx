export const page = { title: 'Tax Tanks', icon: 'drop', about: 'Put tax aside each quarter before it is due', style: {
  dark: false, colors: { bg: '#fff3c9', surface: '#fffaf0', raised: '#ffe59a', line: '#e3c56b', text: '#3b0b24', muted: '#7d4a5b', accent: '#d81e5b', onAccent: '#ffffff', juice: '#e5376f', deep: '#b3124a' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 999, card: 16 } } }
const YEAR = today().slice(0, 4)
export const samples = {
  './jobs': [{ day: '-01-22', who: 'Brew Lab', sum: 4200 }, { day: '-03-05', who: 'Ferris & Co', sum: 3100 }, { day: '-04-18', who: 'City Library', sum: 5400 }, { day: '-06-02', who: 'Brew Lab', sum: 2600 }, { day: '-07-14', who: 'Moss Studio', sum: 3900 }, { day: '-09-09', who: 'Ferris & Co', sum: 4700 }, { day: '-10-20', who: 'City Library', sum: 3300 }, { day: '-12-11', who: 'Moss Studio', sum: 5100 }].map(j => ({ ...j, day: YEAR + j.day })).filter(j => j.day <= today()),
  './aside': [{ id: YEAR + '-0', sum: 2190 }, { id: YEAR + '-1', sum: 1620 }, { id: YEAR + '-2', sum: 1950 }, { id: YEAR + '-3', sum: 2730 }] }
const usd = n => '$' + Math.round(n).toLocaleString('en-US'), DUE = [['Apr 15', 0, 3, 15], ['Jun 15', 0, 5, 15], ['Sep 15', 0, 8, 15], ['Jan 15', 1, 0, 15]], SPAN = ['Jan to Mar', 'Apr and May', 'Jun to Aug', 'Sep to Dec'], q = d => [0, 0, 0, 1, 1, 2, 2, 2, 3, 3, 3, 3][+d.slice(5, 7) - 1]

export default function TaxTanks() {
  const jobs = useRecords('./jobs', { sort: '-day' }), aside = useRecords('./aside')
  const [rate, setRate] = useSaved('rate', 30)
  const [at, setAt] = useState(q(today()))
  const [who, setWho] = useState('')
  const [sum, setSum] = useState('')
  const [put, setPut] = useState('')
  const narrow = screen.narrow, year = +today().slice(0, 4), mine = jobs.filter(j => j.day.startsWith(String(year)))
  const tanks = SPAN.map((span, i) => { const earned = mine.filter(j => q(j.day) === i).reduce((a, j) => a + j.sum, 0), [due, y, m, d] = DUE[i], days = Math.round((Date.UTC(year + y, m, d) - Date.parse(today())) / 864e5); return { i, span, due, days, earned, need: earned * rate / 100, have: aside.get(`${year}-${i}`)?.sum ?? 0 } })
  const top = Math.max(1000, ...tanks.map(t => Math.max(t.need, t.have))) * 1.18, sel = tanks[at], lack = Math.max(0, sel.need - sel.have), short = tanks.reduce((a, t) => a + Math.max(0, t.need - t.have), 0)
  const save = n => { if (n) { aside.put(`${year}-${at}`, { sum: Math.max(0, Math.round((sel.have + n) * 100) / 100) }); setPut('') } }
  const book = () => { const n = parseFloat(sum); if (who.trim() && n > 0) { jobs.add({ who: who.trim(), sum: n, day: today() }); setWho(''); setSum(''); setAt(q(today())) } }
  const H = narrow ? 330 : Math.max(400, screen.height - 210)
  const glass = (
    <Draw w="fill" h={H} label="Tax set aside in each quarter" cursor="pointer" onPress={e => setAt(Math.max(0, Math.min(3, Math.floor(e.x / e.w * 4))))}>
      {({ w, h }) => tanks.map(t => {
        const s = w / 4, gw = Math.min(s - (narrow ? 10 : 30), 150), x = t.i * s + (s - gw) / 2, g = h - 48, y0 = 14, tall = g - y0, Y = v => g - Math.min(1, v / top) * (tall - 16), on = at === t.i, lvl = Y(t.have), r = narrow ? 14 : 24, full = t.have >= t.need - 0.5
        const inner = Math.max(0, g - lvl)
        return (
          <Fragment key={t.i}>
            <Path d={`M${x} ${y0}V${g - r}Q${x} ${g} ${x + r} ${g}H${x + gw - r}Q${x + gw} ${g} ${x + gw} ${g - r}V${y0}`} fill="surface" stroke={on ? 'text' : 'line'} strokeW={on ? 3 : 2} />
            {inner > r && <Path d={`M${x + 5} ${lvl}C${x + gw * 0.3} ${lvl - 8} ${x + gw * 0.62} ${lvl + 8} ${x + gw - 5} ${lvl}V${g - r}Q${x + gw - 5} ${g - 5} ${x + gw - r} ${g - 5}H${x + r}Q${x + 5} ${g - 5} ${x + 5} ${g - r}Z`} fill={full ? 'juice' : { from: '#f07ba0', to: '#e5376f' }} motion="smooth" />}
            {[0.25, 0.5, 0.75].map(k => <Line key={k} x1={x + gw - (narrow ? 12 : 22)} x2={x + gw - 6} y1={y0 + tall * k} y2={y0 + tall * k} stroke="text" strokeW={1.2} opacity={0.35} />)}
            {t.need > 0 && <><Line x1={x - 5} x2={x + gw + 5} y1={Y(t.need)} y2={Y(t.need)} stroke="text" strokeW={2} dash={[5, 5]} /><Label x={x + gw / 2} y={Y(t.need) - 9} anchor="center" size={narrow ? 12 : 15} weight={600} color={lvl < Y(t.need) - 12 ? '#ffffff' : 'text'}>{usd(t.need)}</Label></>}
            {inner > 46 && <Label x={x + gw / 2} y={g - 22} anchor="center" size={narrow ? 15 : 24} weight={600} color="#ffffff">{usd(t.have)}</Label>}
            <Label x={x + gw / 2} y={h - 26} anchor="center" size={narrow ? 12 : 15} weight={on ? 700 : 500} color="text">{narrow ? `Q${t.i + 1}` : t.span}</Label><Label x={x + gw / 2} y={h - 7} anchor="center" size={narrow ? 11 : 13} color="muted">{t.days < 0 ? 'was due' : 'due'} {t.due}</Label>
          </Fragment>)
      })}
    </Draw>
  )
  const side = (
    <Col w={narrow ? 'fill' : 360} gap={narrow ? 14 : 24}>
      <Col gap={6}><Text size={narrow ? 25 : 38} weight={600} leading={1.12} track={-0.8}>{lack > 0.5 ? <>Put <Text color="deep">{usd(lack)}</Text> more aside for {sel.span}.</> : sel.earned ? `${sel.span} is covered.` : `Nothing earned in ${sel.span} yet.`}</Text><Text color="muted">{sel.days >= 0 ? `The tax is due ${sel.days ? `in ${sel.days} day${sel.days === 1 ? '' : 's'}` : 'today'}.` : `The tax was due on ${sel.due}.`} You earned {usd(sel.earned)}.{short > lack + 1 ? ` All quarters together lack ${usd(short)}.` : ''}</Text></Col>
      <Row w="fill" gap={8}><Input grow type="number" placeholder="Amount" label="Set aside" value={put} onChange={setPut} onEnter={() => save(parseFloat(put))} /><Button kind="primary" size="lg" onPress={() => save(parseFloat(put) || lack)}>{put || !lack ? 'Pour in' : `Pour in ${usd(lack)}`}</Button><Button size="lg" icon="minus" label="Take out" off={!parseFloat(put)} onPress={() => save(-parseFloat(put))} /></Row>
      <Col gap={6}><Row w="fill"><Text color="muted" grow>Part kept for tax</Text><Text weight={600}>{rate}%</Text></Row><Slider label="Part kept for tax" value={rate} min={5} max={55} onChange={setRate} /></Col>
      <Col gap={0}>
        <Row w="fill" gap={8} pad={[0, 0, 8, 0]}><Input grow placeholder="Who paid you" value={who} onChange={setWho} /><Input w={96} type="number" placeholder="Sum" value={sum} onChange={setSum} onEnter={book} /><Button icon="plus" label="Add income" onPress={book} /></Row>
        {mine.filter(j => q(j.day) === at).slice(0, 5).map(j => <Row key={j.id} w="fill" minH={36} gap={8} border="line" borders="t"><Text grow lines={1}>{j.who}</Text><Text color="muted" size="sm">{+j.day.slice(5, 7)}/{+j.day.slice(8)}</Text><Text w={68} align="right" weight={600}>{usd(j.sum)}</Text><Icon name="minus" size={14} color="muted" label={`Remove ${j.who}`} onPress={() => jobs.remove(j.id)} /></Row>)}
      </Col>
    </Col>
  )
  return narrow ? <Col w="fill" minH={screen.height} pad={[16, 20]} gap={18}>{glass}{side}</Col> : <Row w="fill" minH={screen.height} pad={[56, 40]} gap={64} align="center"><Col grow>{glass}</Col>{side}</Row>
}
