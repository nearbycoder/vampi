export const page = { title: 'Balance Tide', icon: 'calendar', about: 'How high the account stands on each day of the month', style: {
  dark: false, colors: { bg: '#fbfbf7', surface: '#ffffff', raised: '#eef1ee', line: '#d6dcd8', text: '#0a2a33', muted: '#5f777d', accent: '#00a6b4', onAccent: '#ffffff', sea: '#7fd6d8', deep: '#00a6b4', dry: '#ff6b57' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 8, card: 0 } } }
export const samples = { './moves': [
  { what: 'Pay', sum: 2480, day: 25 }, { what: 'Rent', sum: -960, day: 1 }, { what: 'Electricity', sum: -84, day: 5 }, { what: 'Internet', sum: -35, day: 8 }, { what: 'Car insurance', sum: -71, day: 12 }, { what: 'Nursery', sum: -390, day: 15 }, { what: 'Phone', sum: -18, day: 18 }, { what: 'Savings', sum: -250, day: 27 }, { what: 'Freelance, Holm', sum: 320, day: 19 },
] }
const N = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], fmt = n => (n < 0 ? '\u2212' : '') + Math.abs(Math.round(n)).toLocaleString('en-US')

export default function BalanceTide() {
  const moves = useRecords('./moves')
  const [start, setStart] = useSaved('start', 1890)
  const [daily, setDaily] = useSaved('daily', 24)
  const [ahead, setAhead] = useState(0)
  const [at, setAt] = useState(null)
  const [what, setWhat] = useState('')
  const [sum, setSum] = useState('')
  const narrow = screen.narrow, t = today(), first = new Date(Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1 + ahead, 1)), y = first.getUTCFullYear(), m = first.getUTCMonth()
  const count = k => new Date(Date.UTC(+t.slice(0, 4), +t.slice(5, 7) + k, 0)).getUTCDate(), len = count(ahead), lead = (first.getUTCDay() + 6) % 7
  const on = (d, n) => moves.filter(x => Math.min(x.day, n) === d)
  let now1 = start
  for (let k = 0; k < ahead; k++) now1 += moves.reduce((a, x) => a + x.sum, 0) - daily * count(k)
  const days = Array.from({ length: len }, (_, i) => { const list = on(i + 1, len); now1 += list.reduce((a, x) => a + x.sum, 0) - daily; return { d: i + 1, list, left: now1 } })
  const high = Math.max(1, ...days.map(d => d.left)), low = days.reduce((a, d) => d.left < a.left ? d : a, days[0]), sel = days.find(d => d.d === at)
  const add = () => { const n = parseFloat(sum); if (what.trim() && n && at) { moves.add({ what: what.trim(), sum: n, day: at }); setWhat(''); setSum('') } }
  const rows = Math.ceil((lead + len) / 7), H = narrow ? 68 : Math.max(76, (screen.height - 250) / rows)
  const Day = ({ d }) => {
    const h = Math.max(0, d.left / high), here = ahead === 0 && d.d === +t.slice(8), big = [...d.list].sort((a, b) => Math.abs(b.sum) - Math.abs(a.sum))[0]
    return (
      <Stack w="fill" h={H} onPress={() => setAt(at === d.d ? null : d.d)} label={`${d.d} ${N[m]}, ${fmt(d.left)}`} bg={d.left < 0 ? 'dry' : 'raised'}>
        <Draw w="fill" h={H}>{({ w }) => d.left < 0 ? null : <><Rect x={0} y={H * (1 - h * 0.86)} w={w} h={H * h * 0.86} fill={d === low ? 'dry' : 'sea'} motion="smooth" />{(H * h * 0.86 > 32 || H * h * 0.86 < 8) && <Rect x={0} y={H * (1 - h * 0.86)} w={w} h={2.5} fill={d === low ? '#c93a26' : 'deep'} motion="smooth" />}</>}</Draw>
        <Col w="fill" h={H} pad={narrow ? [5, 4] : [10, 8]} gap={0} border={at === d.d ? 'text' : 'line/0'} borderW={2}>
          <Row w="fill" gap={4}>{here ? <Stack w={22} h={22} radius={11} bg="text" align="center" justify="center"><Text size={12} weight={700} color="surface">{d.d}</Text></Stack> : <Text size={narrow ? 13 : 15} weight={600}>{d.d}</Text>}<Space />{!narrow && big && <Text size={13} weight={600} lines={1} color="text">{big.sum > 0 ? '+' : ''}{fmt(big.sum)}</Text>}{narrow && big && <Col w={7} h={7} radius={4} bg={big.sum > 0 ? 'deep' : 'text'} />}</Row>
          {!narrow && big && <Text size={13} lines={1}>{big.what}{d.list.length > 1 ? ` +${d.list.length - 1}` : ''}</Text>}
          <Space /><Text size={narrow ? 11 : 13} lines={1}>{fmt(d.left)}</Text>
        </Col>
      </Stack>
    )
  }
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [14, 18] : [48, 34]} gap={narrow ? 14 : 20}>
      <Row w="fill" gap={narrow ? 6 : 12} align="end">
        <Col grow gap={0}><Text size={narrow ? 26 : 44} weight={600} leading={1.1} track={-1}>{N[m]}{!narrow && ` ${y}`}</Text><Text size={narrow ? 14 : 17} color="muted">{low.left < 0 ? `Runs dry: ${fmt(low.left)} on the ${low.d}.` : `Lowest on the ${low.d}, with ${fmt(low.left)} left.`}</Text></Col>
        <Button kind="quiet" icon="chevron-left" label="Month before" off={!ahead} onPress={() => { setAhead(ahead - 1); setAt(null) }} /><Button kind="quiet" icon="chevron-right" label="Month after" off={ahead > 23} onPress={() => { setAhead(ahead + 1); setAt(null) }} />
      </Row>
      <Grid cols={7} gap={narrow ? 3 : 5} w="fill">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(x => <Text key={x} size={13} color="muted">{narrow ? x[0] : x}</Text>)}
        {Array.from({ length: lead }, (_, i) => <Col key={'e' + i} h={H} />)}{days.map(d => <Day key={d.d} d={d} />)}
      </Grid>
      {sel ? (
        <Col w="fill" gap={8}>
          <Row w="fill" gap={narrow ? 8 : 14} wrap><Text weight={600} size="lg">Each month on the {sel.d}</Text>{sel.list.map(x => <Row key={x.id} h={34} pad={[12, 0]} gap={8} bg="raised" radius={999}><Text>{x.what} {fmt(x.sum)}</Text><Icon name="minus" size={14} label={`Remove ${x.what}`} onPress={() => moves.remove(x.id)} /></Row>)}</Row>
          <Row w="fill" gap={8}><Input grow placeholder="What" value={what} onChange={setWhat} onEnter={add} /><Input w={narrow ? 104 : 150} type="number" placeholder={narrow ? '-50' : 'Out has a minus'} label="Amount" value={sum} onChange={setSum} onEnter={add} /><Button kind="primary" icon="plus" label="Add" onPress={add} /></Row>
        </Col>
      ) : (
        <Row w="fill" gap={narrow ? 16 : 40}>
          <Row gap={6}><Text color="muted">{narrow ? 'Started with' : 'The month started with'}</Text><Entry w={56} type="number" weight={600} label="Balance at the start" value={String(start)} onChange={v => setStart(parseFloat(v) || 0)} /></Row>
          <Row gap={6}><Text color="muted">{narrow ? 'Daily' : 'Everyday spending'}</Text><Entry w={48} type="number" weight={600} label="Everyday spending" value={String(daily)} onChange={v => setDaily(Math.max(0, parseFloat(v) || 0))} />{!narrow && <Text color="muted">a day</Text>}</Row>
          {!narrow && <><Space /><Text color="muted">Tap a day to add what falls on it.</Text></>}
        </Row>
      )}
    </Col>
  )
}
