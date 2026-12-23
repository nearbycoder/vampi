export const page = { title: 'Shrinking Note', icon: 'dollar', about: 'What a sum will still buy after years of inflation', style: {
  dark: false, colors: { bg: '#edf0f2', surface: '#ffffff', raised: '#dde3e7', line: '#c3ccd2', text: '#22302b', muted: '#61706b', accent: '#22302b', onAccent: '#edf0f2', note: '#b5642c', pale: '#f3d9bf', dark: '#5f2f10' },
  fonts: { body: 'sans', title: 'didone' }, radius: { control: 999, card: 0 } } }
export const samples = { './things': [{ name: 'Coffee and a roll', price: 6.8 }, { name: 'Cinema ticket', price: 14 }, { name: 'Tank of petrol', price: 78 }, { name: 'Running shoes', price: 120 }] }
const fmt = n => n.toLocaleString('en-US', { minimumFractionDigits: n % 1 && n < 1000 ? 2 : 0, maximumFractionDigits: n < 1000 ? 2 : 0 })

// The banknote, drawn at any size. Fine lines and a rosette, and the sum in two corners.
function Note({ x, y, w, sum, plain }) {
  const h = w * 0.46, c = [x + w * 0.7, y + h / 2], R = h * 0.36
  if (plain) return <Rect x={x} y={y} w={w} h={h} stroke="note" strokeW={1} dash={[4, 5]} opacity={0.75} />
  return (
    <>
      <Rect x={x} y={y} w={w} h={h} fill="pale" stroke="note" strokeW={2} motion="smooth" /><Rect x={x + w * 0.018} y={y + w * 0.018} w={w * 0.964} h={h - w * 0.036} stroke="note" strokeW={1} motion="smooth" />
      {Array.from({ length: 14 }, (_, k) => <Path key={k} d={Array.from({ length: 31 }, (_, i) => `${i ? 'L' : 'M'}${(x + w * (0.03 + i / 30 * 0.94)).toFixed(1)} ${(y + h * (0.5 + 0.33 * Math.sin(i * 0.42 + k * 0.22) * Math.cos(k * 0.24))).toFixed(1)}`).join('')} stroke="note" strokeW={0.8} opacity={0.35} />)}
      {Array.from({ length: 20 }, (_, k) => <Circle key={'r' + k} cx={c[0] + Math.cos(k * Math.PI / 10) * R * 0.5} cy={c[1] + Math.sin(k * Math.PI / 10) * R * 0.5} r={R * 0.5} stroke="note" strokeW={0.8} opacity={0.8} />)}
      <Circle cx={c[0]} cy={c[1]} r={R * 0.3} fill="pale" stroke="note" strokeW={1} />
      <Label x={x + w * 0.05} y={y + h * 0.27} size={Math.max(11, w * 0.085)} font="title" weight={700} color="dark">{sum}</Label>
      <Label x={x + w * 0.95} y={y + h * 0.92} anchor="end" size={Math.max(11, w * 0.05)} font="title" weight={700} color="dark">{sum}</Label>
    </>
  )
}

export default function ShrinkingNote() {
  const things = useRecords('./things')
  const [sum, setSum] = useSaved('sum', 100)
  const [rate, setRate] = useSaved('rate', 3.2)
  const [years, setYears] = useSaved('years', 18)
  const [earn, setEarn] = useSaved('earn', 1.5)
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const narrow = screen.narrow, k = y => (1 + rate / 100) ** -y, worth = sum * k(years), kept = sum * (1 + earn / 100) ** years * k(years), then = +today().slice(0, 4) + years
  const add = () => { const n = parseFloat(price); if (name.trim() && n > 0) { things.add({ name: name.trim(), price: n }); setName(''); setPrice('') } }
  const half = rate > 0 ? Math.round(Math.log(2) / Math.log(1 + rate / 100)) : null
  const stage = (
    <Draw w="fill" h={narrow ? 190 : 400} label={`${sum} is worth ${fmt(worth)} after ${years} years`} cursor="pointer" onDrag={e => setYears(Math.max(0, Math.min(50, Math.round((1 - e.x / e.w) * 50))))} onPress={e => setYears(Math.max(0, Math.min(50, Math.round((1 - e.x / e.w) * 50))))}>
      {({ w, h }) => { const full = Math.min(w - 4, (h - 6) / 0.46), at = y => full * Math.sqrt(k(y)), low = h - 3; return <>
        {[0, 10, 20, 30, 40, 50].filter(y => Math.abs(y - years) > 1).map(y => <Fragment key={y}><Note x={2} y={low - at(y) * 0.46} w={at(y)} plain /><Label x={at(y) - 6} y={low - at(y) * 0.46 + 16} anchor="end" size={12} color={y < years ? 'muted' : 'bg/0'}>{y ? `${y} years` : 'today'}</Label></Fragment>)}
        <Note x={2} y={low - at(years) * 0.46} w={at(years)} sum={fmt(sum)} />
      </> }}
    </Draw>
  )
  const Dial = ({ t, v, show, set, max, step }) => <Col gap={6} w="fill"><Row w="fill"><Text color="muted" grow>{t}</Text><Text weight={600}>{show}</Text></Row><Slider label={t} value={v} max={max} step={step} onChange={set} color="note" /></Col>
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 22] : [60, 40]} gap={narrow ? 20 : 34}>
      <Row w="fill" align="end" gap={30}>
        <Text font="title" size={narrow ? 31 : 56} leading={1.12} track={-0.5} grow>In {then} a {fmt(sum)} note buys what <Text color="note">{fmt(worth)}</Text> buys today.</Text>
        {!narrow && <Col w={150} gap={0}><Text color="muted">The sum</Text><Entry w="fill" type="number" label="The sum" font="title" size={34} value={String(sum)} onChange={v => setSum(Math.max(0, parseFloat(v) || 0))} /></Col>}
      </Row>
      <Grid cols={narrow ? 1 : ['fill', 300]} gap={narrow ? 22 : 60} align="end">
        {stage}
        <Col gap={narrow ? 14 : 22}>
          <Dial t="Years from now" v={years} show={years} set={setYears} max={50} step={1} /><Dial t="Prices rise each year" v={rate} show={rate + '%'} set={setRate} max={12} step={0.1} /><Dial t="Your account pays" v={earn} show={earn + '%'} set={setEarn} max={12} step={0.1} />
          <Text leading={1.5}>{half ? `It is half gone after ${half === 1 ? 'a year' : `${half} years`}. ` : ''}In the account it would be worth {fmt(kept)} in today's money{kept >= sum - 0.005 ? ', so it keeps up.' : ', still a loss.'}</Text>
          {narrow && <Field label="The sum" type="number" value={String(sum)} onChange={v => setSum(Math.max(0, parseFloat(v) || 0))} />}
        </Col>
      </Grid>
      <Grid cols={narrow ? 1 : Math.max(2, Math.min(5, things.length + 1))} gap={narrow ? 0 : 28}>
        {things.slice(0, narrow ? 9 : 9).map(t => <Col key={t.id} gap={0} pad={[0, 10]} border="line" borders="t"><Row w="fill"><Text color="muted" grow lines={1}>{t.name}</Text><Icon name="minus" size={13} color="muted" label={`Remove ${t.name}`} onPress={() => things.remove(t.id)} /></Row><Row gap={8} align="baseline"><Text font="title" size={26}>{fmt(Math.round(t.price / k(years) * 100) / 100)}</Text><Text size="sm" color="muted">now {fmt(t.price)}</Text></Row></Col>)}
        <Col gap={2} pad={[0, 10]} border="line" borders="t"><Entry w="fill" label="Another thing" placeholder="Another thing" value={name} onChange={setName} onEnter={add} /><Row w="fill" gap={6}><Entry grow type="number" label="Costs today" placeholder="costs today" value={price} onChange={setPrice} onEnter={add} /><Icon name="plus" label="Add it" onPress={add} /></Row></Col>
      </Grid>
    </Col>
  )
}
