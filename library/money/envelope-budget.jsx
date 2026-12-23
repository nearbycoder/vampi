export const page = { title: 'Envelope Budget', icon: 'mail', about: 'Cash in envelopes, one for each part of the month', style: {
  dark: true, colors: { bg: '#1e3a2f', surface: '#264638', raised: '#2f5344', line: '#3f6655', text: '#f3ead6', muted: '#a9c0b0', accent: '#f0c65a', onAccent: '#1e3a2f', kraft: '#c99b63', flap: '#b98a53', seam: '#8f6638', ink: '#2c1d0c', note: '#a9cfae', noteEdge: '#5f8f68' },
  fonts: { body: 'grotesk', title: 'slab' }, radius: { control: 4, card: 6 } } }
export const samples = { './envelopes': [
  { id: 'e1', name: 'Groceries', plan: 420, left: 138 }, { id: 'e2', name: 'Eating out', plan: 160, left: 22 }, { id: 'e3', name: 'Transport', plan: 90, left: 41 },
  { id: 'e4', name: 'Clothes', plan: 80, left: 80 }, { id: 'e5', name: 'Presents', plan: 200, left: 65 }, { id: 'e6', name: 'House repairs', plan: 120, left: 104 },
] }
const cash = n => '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 })

function Envelope({ e, on, onPress }) {
  const full = Math.max(0, Math.min(1, e.left / (e.plan || 1))), high = screen.narrow ? 128 : 206
  return (
    <Draw w="fill" h={high} onPress={onPress} label={`${e.name}, ${cash(e.left)} left of ${cash(e.plan)}`} cursor="pointer" clip={false}>
      {({ w, h }) => {
        const top = h * 0.36, notes = Math.ceil(full * 5), rise = on ? 8 : 0
        return (
          <>
            <Rect x={0} y={top - 8} w={w} h={h - top + 8} r={4} fill="flap" />
            {Array.from({ length: notes }, (_, i) => { const y = top - 8 - (top - 22) * full * (1 - i / 6) - rise, x = 14 + i * 3; return <Fragment key={i}><Rect x={x} y={y} w={w - 40 - i * 2} h={h - y - 20} r={2} fill="note" stroke="noteEdge" strokeW={1} motion="smooth" /><Circle cx={x + 15} cy={y + 12} r={6} stroke="noteEdge" strokeW={1} motion="smooth" /></Fragment> })}
            <Path d={`M0 ${top}L${w * 0.42} ${top + h * 0.2}Q${w / 2} ${top + h * 0.25} ${w * 0.58} ${top + h * 0.2}L${w} ${top}V${h - 4}Q${w} ${h} ${w - 4} ${h}H4Q0 ${h} 0 ${h - 4}Z`} fill="kraft" stroke={on ? 'accent' : 'seam'} strokeW={on ? 3 : 1} />
            <Path d={`M2 ${h - 2}L${w * 0.4} ${top + h * 0.21}M${w - 2} ${h - 2}L${w * 0.6} ${top + h * 0.21}`} stroke="seam" strokeW={1} opacity={0.35} />
            <Label x={14} y={h - (screen.narrow ? 13 : 19)} size={screen.narrow ? 13 : 16} weight={600} color="ink">{e.name}</Label>
            <Label x={w - 14} y={h - (screen.narrow ? 13 : 18)} anchor="end" size={screen.narrow ? 17 : 26} font="title" weight={700} color={e.left < 0 ? '#8c1d12' : 'ink'}>{cash(e.left)}</Label>
          </>
        )
      }}
    </Draw>
  )
}

export default function EnvelopeBudget() {
  const envs = useRecords('./envelopes')
  const [pool, setPool] = useSaved('pool', 230)
  const [at, setAt] = useState('e1')
  const [sum, setSum] = useState('')
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const narrow = screen.narrow, e = envs.get(at), n = Math.round(parseFloat(sum) * 100) / 100, ok = e && n > 0
  const used = envs.reduce((a, x) => a + x.plan - x.left, 0), plan = envs.reduce((a, x) => a + x.plan, 0)
  const spend = () => { if (ok) { envs.put(at, { left: e.left - n }); setSum('') } }
  const fill = v => { if (e && v > 0) { envs.put(at, { left: e.left + v }); setPool(pool - v); setSum('') } }
  const pay = () => { if (n > 0) { setPool(pool + n); setSum('') } }
  const make = () => { if (name.trim()) setAt(envs.add({ name: name.trim(), plan: n > 0 ? n : 100, left: 0 })); setName(''); setAdding(false); setSum('') }
  const need = e ? Math.max(0, Math.min(pool, e.plan - e.left)) : 0
  const desk = (
    <Grid cols={narrow ? 2 : 3} gap={narrow ? [14, 18] : [26, 34]} w="fill">
      {envs.map(x => <Envelope key={x.id} e={x} on={x.id === at} onPress={() => setAt(x.id)} />)}
      <Col h={narrow ? 82 : 132} align="center" justify="center" gap={6} border="line" borderW={2} radius={4} onPress={() => setAdding(true)} label="New envelope" hover={{ border: 'muted' }}><Icon name="plus" color="muted" /><Text color="muted" size="sm">New envelope</Text></Col>
    </Grid>
  )
  const side = (
    <Col w={narrow ? 'fill' : 300} gap={narrow ? 12 : 18}>
      <Row w="fill" align="end" gap={10}>
        <Col grow gap={0}><Text color="muted">Not in an envelope</Text><Text font="title" weight={700} size={narrow ? 40 : 60} leading={1.05} color={pool < 0 ? '#ffb1a0' : 'text'} lines={1}>{cash(pool)}</Text></Col>
      </Row>
      <Text color="muted">{cash(used)} of {cash(plan)} spent this month</Text>
      <Divider />
      {e ? <Text size="xl" font="title" weight={600}>{e.name}</Text> : <Text color="muted">Pick an envelope.</Text>}
      <Row w="fill" h={52} pad={[14, 0]} gap={6} bg="surface" radius="control"><Text size={24} font="title" color="muted">$</Text><Entry grow size={24} font="title" type="number" label="Amount" placeholder="0" value={sum} onChange={setSum} onEnter={spend} /></Row>
      <Row w="fill" gap={8}><Button kind="primary" wide size="lg" off={!ok} onPress={spend}>Take out</Button><Button wide size="lg" off={!ok} onPress={() => fill(n)}>Put in</Button></Row>
      <Button wide off={!need} onPress={() => fill(need)}>{need ? `Fill up with ${cash(need)}` : 'Nothing to fill up'}</Button>
      <Row w="fill" gap={8}><Button kind="quiet" icon="wallet" off={!(n > 0)} onPress={pay}>Add as income</Button><Space />
        {e && <Button kind="quiet" icon="trash" label={`Delete ${e.name}`} onPress={() => { setPool(pool + e.left); envs.remove(at); setAt(envs.find(x => x.id !== at)?.id) }} />}</Row>
    </Col>
  )
  return (
    <Row w="fill" minH={screen.height} pad={narrow ? [16, 20] : [48, 44]} align="start" justify="center">
      {narrow ? <Col grow gap={22}>{side}{desk}</Col> : <Row grow maxW={1160} align="start" gap={56}>{side}<Col grow>{desk}</Col></Row>}
      {adding && <Dialog title="New envelope" onClose={() => setAdding(false)} actions={<Button kind="primary" onPress={make}>Make it</Button>}><Field label="What it is for" focus value={name} onChange={setName} onEnter={make} /><Field label="Each month" type="number" placeholder="100" value={sum} onChange={setSum} onEnter={make} /></Dialog>}
    </Row>
  )
}
