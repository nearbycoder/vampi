export const page = { title: 'Quote to Sign', icon: 'pen', about: 'A quote with choices, signed on the spot', style: {
  dark: false, colors: { bg: '#6d8295', surface: '#fffefa', raised: '#eef1f2', line: '#cdd6dc', text: '#1b2730', muted: '#56656f', accent: '#1d4ed8', onAccent: '#ffffff', ok: '#1d7a4c' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { sm: 14, md: 16, lg: 19 }, radius: { control: 4, card: 2 }, control: { h: 40, touch: 46, pad: 16 } } }
export const samples = { './quotes': [
  { no: 218, to: 'The Harris family', job: 'Bookcase wall, living room', day: today(-3), lines: [{ t: 'Measuring, drawing and one visit', sum: 180, must: true }, { t: 'Oak carcass, 340 × 260 cm', sum: 2650, must: true }, { t: 'Eleven shelves, 28 mm', sum: 740, must: true }, { t: 'Ladder on a brass rail', sum: 560, on: true }, { t: 'Lights under every shelf', sum: 420, on: false }, { t: 'Oil finish, two coats', sum: 290, on: true }, { t: 'Taking the old shelves away', sum: 95, on: false }], sign: [], signed: null },
  { no: 219, to: 'Café Lumen', job: 'Counter top, ash', day: today(-1), lines: [{ t: 'Ash top, 4.2 m, one joint', sum: 1380, must: true }, { t: 'Rounded front edge', sum: 160, on: true }, { t: 'Fitting on a Sunday', sum: 220, on: false }], sign: [], signed: null }] }
const VAT = 0.21, eur = n => n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const later = (iso, d) => { const x = new Date(Date.parse(iso) + d * 864e5); return `${x.getUTCDate()} ${MON[x.getUTCMonth()]} ${x.getUTCFullYear()}` }
const SW = 420, SH = 120

export default function QuoteToSign() {
  const quotes = useRecords('./quotes').by('no')
  const [at, setAt] = useSaved('at', null)
  const [pen, setPen] = useState(null)
  const [t, setT] = useState('')
  const [sum, setSum] = useState('')
  const narrow = screen.narrow, q = quotes.get(at) ?? quotes.find(x => !x.signed) ?? quotes[0]
  const fresh = () => setAt(quotes.add({ no: Math.max(200, ...quotes.map(x => x.no)) + 1, to: 'New customer', job: 'What we will make', day: today(), lines: [], sign: [], signed: null }))
  if (!q) return <Col w="fill" minH={screen.height} align="center" justify="center"><Button kind="primary" size="lg" icon="plus" onPress={fresh}>Write a quote</Button></Col>
  const put = f => quotes.put(q.id, f), taken = q.lines.filter(l => l.must || l.on), net = taken.reduce((a, l) => a + l.sum, 0), all = net * (1 + VAT), old = Math.round((Date.parse(today()) - Date.parse(q.day)) / 864e5), late = old > 30 && !q.signed
  const line = (i, f) => put({ lines: q.lines.map((l, k) => k === i ? { ...l, ...f } : l) })
  const add = () => { const n = parseFloat(sum); if (t.trim() && n > 0) { put({ lines: [...q.lines, { t: t.trim(), sum: n, on: true }] }); setT(''); setSum('') } }
  // Strokes are kept as points in the units of the line they are written on.
  const write = e => { if (q.signed) return; const p = [Math.round(e.x / e.w * SW), Math.round(e.y / e.h * SH)]; if (e.phase === 'start') setPen([p]); else if (pen) { const l = [...pen, p]; if (e.phase === 'end') { if (l.length > 2) put({ sign: [...q.sign, l] }); setPen(null) } else setPen(l) } }
  const stroke = (l, k) => l.map((p, i) => `${i ? 'L' : 'M'}${(p[0] * k).toFixed(1)} ${p[1]}`).join('')
  const pw = narrow ? screen.width - 24 : 720
  const paper = (
    <Col w={narrow ? 'fill' : pw} bg="surface" pad={narrow ? [20, 26] : [56, 44]} gap={narrow ? 20 : 26} shadow={{ y: 14, blur: 40, color: '#1b273055' }}>
      <Row w="fill" align="start" gap={16}><Col grow gap={0}><Text color="muted">Quote {q.no}, {later(q.day, 0)}</Text><Entry w="fill" size={narrow ? 22 : 34} weight={700} h={narrow ? 34 : 48} label="Job" value={q.job} onChange={v => put({ job: v })} /><Row w="fill" gap={6}><Text size="lg">for</Text><Entry grow size={19} label="Customer" value={q.to} onChange={v => put({ to: v })} /></Row></Col>
        {q.signed && <Col border="ok" borderW={3} radius={4} pad={[12, 6]} align="center"><Text size={22} weight={700} color="ok">Agreed</Text></Col>}</Row>
      <Col w="fill" gap={0} border="text" borders="t" borderW={2}>
        {q.lines.map((l, i) => { const on = l.must || l.on; return (
          <Row key={i} w="fill" minH={48} gap={12} border="line" borders="b" onPress={l.must || q.signed ? undefined : () => line(i, { on: !l.on })} label={l.t}>
            {l.must ? <Stack w={22} h={22} align="center" justify="center"><Icon name="check" size={16} color="muted" /></Stack> : <Stack w={22} h={22} radius={3} border={on ? 'accent' : 'muted'} borderW={2} bg={on ? 'accent' : undefined} align="center" justify="center" motion="smooth">{on && <Icon name="check" size={15} color="onAccent" stroke={2.6} />}</Stack>}
            <Text grow size={17} color={on ? 'text' : 'muted'}>{l.t}</Text><Text size={17} color={on ? 'text' : 'muted'} strike={!on}>{eur(l.sum)}</Text>
            {!q.signed && !narrow && <Menu items={[{ label: l.must ? 'Let them choose' : 'Always included', icon: 'lock', onPress: () => line(i, l.must ? { must: false, on: true } : { must: true }) }, { label: 'Remove the line', icon: 'trash', danger: true, onPress: () => put({ lines: q.lines.filter((_, k) => k !== i) }) }]} />}
          </Row>) })}
        {!q.signed && <Row w="fill" h={48} gap={12}><Icon name="plus" size={18} color="muted" /><Entry grow size={17} placeholder="Another line" label="Another line" value={t} onChange={setT} onEnter={add} /><Entry w={80} size={17} align="right" type="number" placeholder="0.00" label="Its price" value={sum} onChange={setSum} onEnter={add} />{t.trim() && parseFloat(sum) > 0 ? <Button size="sm" onPress={add}>Add</Button> : null}</Row>}
      </Col>
      <Row w="fill" align="end" gap={20} wrap={narrow}>
        <Col grow minW={narrow ? 300 : 0} gap={2}><Text color="muted">Without tax {eur(net)}, tax {eur(net * VAT)}</Text><Text color="muted">Half when we begin, {eur(all / 2)}, half when it stands.</Text><Text color={late ? 'accent' : 'muted'}>{late ? 'This price ran out. Date it again below.' : `This price holds until ${later(q.day, 30)}.`}</Text></Col>
        <Text size={narrow ? 42 : 50} weight={700} leading={1.05}>€{eur(all)}</Text>
      </Row>
      <Col w="fill" gap={6}>
        <Draw w="fill" h={SH} onDrag={write} cursor="crosshair" label="Sign here">{({ w }) => <><Line x1={6} x2={w - 6} y1={96} y2={96} stroke="muted" strokeW={1} /><Path d="M8 80L18 90M18 80L8 90" stroke="muted" strokeW={1.5} />{[...q.sign, ...(pen ? [pen] : [])].map((l, i) => <Path key={i} d={stroke(l, w / SW)} stroke="accent" strokeW={2.6} />)}</>}</Draw>
        <Row w="fill" gap={10}><Text grow color="muted" size="sm">{q.signed ? `Signed on ${later(q.signed, 0)}` : q.sign.length ? 'Looks good?' : 'Write your name on the line'}</Text>{!q.signed && q.sign.length > 0 && <Button size="sm" kind="quiet" onPress={() => put({ sign: [] })}>Wipe it</Button>}{q.signed ? <Button size="sm" onPress={() => put({ signed: null, sign: [] })}>Open it again</Button> : late ? <Button onPress={() => put({ day: today() })}>Date it today</Button> : <Button kind="primary" off={!q.sign.length || !taken.length} onPress={() => put({ signed: today() })}>Agree to €{eur(all)}</Button>}</Row>
      </Col>
    </Col>
  )
  const pile = (
    <Col w={narrow ? 'fill' : 280} gap={12}>
      <Row w="fill"><Text weight={600} size={22} color="#ffffff" grow>Quotes</Text><Button size="sm" icon="plus" bg="surface" onPress={fresh}>New</Button></Row>
      {quotes.toReversed().map(x => { const s = x.lines.filter(l => l.must || l.on).reduce((a, l) => a + l.sum, 0) * (1 + VAT), me = x.id === q.id; return <Col key={x.id} w="fill" pad={[16, 12]} gap={2} bg={me ? 'surface' : '#ffffff/20'} radius={2} onPress={() => setAt(x.id)} label={`Quote ${x.no}`}><Text weight={600} color={me ? 'text' : '#ffffff'} lines={1}>{x.job}</Text><Row w="fill"><Text size="sm" grow color={me ? 'muted' : '#ffffff'}>{x.signed ? 'Agreed' : x.to}</Text><Text size="sm" color={me ? 'muted' : '#ffffff'}>€{eur(s)}</Text></Row></Col> })}
      <Row><Button size="sm" kind="outline" color="#ffffff" border="#ffffff/50" icon="trash" onPress={() => { quotes.remove(q.id); setAt(null) }}>Throw this one away</Button></Row>
    </Col>
  )
  return narrow ? <Col w="fill" pad={[12, 16]} gap={24}>{paper}{pile}</Col> : <Row w="fill" minH={screen.height} pad={[48, 36]} gap={56} align="start" justify="center">{pile}{paper}</Row>
}
