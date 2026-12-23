export const page = { title: 'VAT Bands', icon: 'percent', about: 'Net, tax and gross: type any one of them', style: {
  dark: false, colors: { bg: '#f3efe6', surface: '#f3efe6', raised: '#e4ddce', line: '#1a1a1a', text: '#151515', muted: '#5d584d', accent: '#151515', onAccent: '#f3efe6', sky: '#8ec5ff', leaf: '#2f7d4f', pink: '#ff9db8' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 0, card: 0 } } }
export const samples = { './kept': [{ note: 'Printer repair', net: 145, rate: 19 }, { note: 'Office plants', net: 62.5, rate: 7 }] }
const fmt = n => (Math.round(n * 100) / 100).toFixed(2), RATES = [0, 5, 7, 10, 19, 20, 21, 25]

export default function VatBands() {
  const kept = useRecords('./kept')
  const [rate, setRate] = useSaved('rate', 19)
  const [from, setFrom] = useSaved('from', 'gross')
  const [text, setText] = useSaved('text', '238')
  const [note, setNote] = useState('')
  const narrow = screen.narrow, n = parseFloat(String(text).replace(',', '.')) || 0, r = rate / 100
  const net = from === 'net' ? n : from === 'tax' ? (r ? n / r : 0) : n / (1 + r), all = { net, tax: net * r, gross: net * (1 + r) }
  const keep = () => { if (net > 0) { kept.add({ note: note.trim() || 'Unnamed', net: Math.round(net * 100) / 100, rate }); setNote('') } }
  const Band = ({ id, name, bg, color, h }) => (
    <Row w="fill" h={h} bg={bg} color={color} pad={narrow ? [18, 0] : [48, 0]} gap={12}>
      <Col w={narrow ? 76 : 260} gap={0}><Text size={narrow ? 20 : 34} weight={500}>{name}</Text><Text size={narrow ? 12 : 15} lines={1}>{{ net: 'before tax', tax: `${rate}% of net`, gross: 'what is paid' }[id]}</Text></Col>
      <Entry grow align="right" type="number" label={name} size={narrow ? 58 : 128} weight={600} value={from === id ? text : fmt(all[id])} onChange={v => { setFrom(id); setText(v) }} />
      {!narrow && <Icon name="copy" size={22} label={`Copy ${name}`} onPress={() => { app.copy(fmt(all[id])); app.notify(`${name} copied`) }} />}
    </Row>
  )
  const tall = narrow ? 150 : Math.max(150, (screen.height - 176) / 3)
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" h={narrow ? 60 : 76} gap={0}>
        {(narrow ? [7, 10, 19, 20, 25] : RATES).map(x => <Stack key={x} grow h="fill" bg={x === rate ? 'text' : undefined} align="center" justify="center" border="line" borders="r" onPress={() => setRate(x)} label={`${x} percent`}><Text size={narrow ? 17 : 22} weight={600} color={x === rate ? 'bg' : 'text'}>{x}%</Text></Stack>)}
        <Row w={narrow ? 70 : 130} h="fill" pad={[narrow ? 8 : 18, 0]}><Entry grow type="number" label="Another rate" size={narrow ? 17 : 22} placeholder="Other" value={RATES.includes(rate) ? '' : String(rate)} onChange={v => { const q = parseFloat(v); if (q >= 0 && q < 100) setRate(q) }} /></Row>
      </Row>
      <Band id="net" name="Net" bg="sky" h={tall} /><Band id="tax" name="Tax" bg="pink" h={tall} /><Band id="gross" name="Gross" bg="leaf" color="#ffffff" h={tall} />
      <Row w="fill" minH={100} pad={narrow ? [18, 16] : [48, 14]} gap={narrow ? 10 : 28}>
        <Row grow={narrow} w={narrow ? undefined : 330} gap={8}><Input grow placeholder="Note this one" value={note} onChange={setNote} onEnter={keep} /><Button kind="primary" icon="plus" label="Keep it" onPress={keep} /></Row>
        {!narrow && <Scroll grow dir="x" gap={28}>{[...kept].reverse().map(k => <Row key={k.id} gap={10} onPress={() => { setRate(k.rate); setFrom('net'); setText(String(k.net)) }} label={k.note}><Col gap={0}><Text weight={600} lines={1}>{k.note}</Text><Text color="muted" lines={1}>{fmt(k.net)} + {k.rate}% = {fmt(k.net * (1 + k.rate / 100))}</Text></Col><Icon name="minus" size={14} color="muted" label={`Forget ${k.note}`} onPress={() => kept.remove(k.id)} /></Row>)}</Scroll>}
      </Row>
      {narrow && <Col gap={0} pad={[0, 18, 24, 18]}>{[...kept].reverse().map(k => <Row key={k.id} w="fill" minH={46} border="raised" borders="t"><Text grow lines={1}>{k.note}</Text><Text>{fmt(k.net * (1 + k.rate / 100))}</Text><Button kind="quiet" icon="minus" label={`Forget ${k.note}`} onPress={() => kept.remove(k.id)} /></Row>)}</Col>}
    </Col>
  )
}
