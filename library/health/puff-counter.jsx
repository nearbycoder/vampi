export const page = { title: 'Puffs', icon: 'wind', about: 'A counter for each inhaler', style: {
  dark: false, colors: { bg: '#c9ced4', surface: '#e3e7eb', raised: '#b9c0c8', line: '#98a2ad', text: '#1c232b', muted: '#4c5966', accent: '#2566a8', onAccent: '#ffffff', warn: '#b03a1c', bad: '#a8321f' },
  fonts: { body: 'sans', title: 'mono' }, radius: { control: 8, card: 16 } } }

export const samples = {
  './inhalers': [{ name: 'Blue, when needed', full: 200, left: 137, body: '#2f73b8', cap: '#a9cdea', plan: 0 }, { name: 'Brown, every day', full: 120, left: 26, body: '#8a5233', cap: '#e0c3a8', plan: 4 }],
  './puffs': [[0, 1, 's2'], [0, 1, 's2'], [1, 4, 's2'], [2, 4, 's2'], [3, 3, 's2'], [4, 4, 's2'], [5, 4, 's2'], [6, 4, 's2'], [1, 2, 's1'], [4, 1, 's1'], [5, 3, 's1']].map(([ago, n, of]) => ({ day: today(-ago), n, of })),
}
const INKS = [['#2f73b8', '#a9cdea'], ['#8a5233', '#e0c3a8'], ['#7a3f86', '#dcbce2'], ['#2f7d5b', '#b5dcc9'], ['#b8413a', '#f0bdb8']]

// Three number wheels behind a window; each shows the edge of the digits before and after.
function Wheels({ value, w, h }) {
  const digits = String(value).padStart(3, '0').split('').map(Number), each = w / 3
  return (
    <Draw w={w} h={h} radius={6} bg="#0e1216" label={`${value} left`}>
      {digits.map((d, i) => (
        <Fragment key={i}>
          <Rect x={i * each + 2} y={0} w={each - 4} h={h} fill={{ from: '#b8b5ab', via: '#fdfbf3', to: '#a8a59b', angle: 180 }} />
          {[-1, 0, 1].map(k => <Label key={k} x={(i + 0.5) * each} y={h / 2 + k * h * 0.86} anchor="center" base="middle" size={h * 0.7} weight={500} font="mono" color={value < 30 ? 'warn' : '#14181c'}>{(d + k + 10) % 10}</Label>)}
        </Fragment>))}
      <Rect x={0} y={0} w={w} h={h * 0.2} fill={{ from: '#0e1216aa', to: '#0e121600', angle: 180 }} />
      <Rect x={0} y={h * 0.8} w={w} h={h * 0.2} fill={{ from: '#0e121600', to: '#0e1216aa', angle: 180 }} />
    </Draw>
  )
}

export default function Puffs() {
  const inhalers = useRecords('./inhalers'), puffs = useRecords('./puffs')
  const [id, setId] = useSaved('open', 's1')
  const [down, setDown] = useState(false)
  const [form, setForm] = useState(null)
  useInterval(() => setDown(false), down ? 220 : null)
  const one = inhalers.get(id) ?? inhalers[0], narrow = screen.narrow, sum = d => puffs.where({ of: one?.id, day: d }).reduce((a, p) => a + p.n, 0)
  const week = Array.from({ length: 14 }, (_, i) => sum(today(i - 13))), rate = week.reduce((a, b) => a + b, 0) / 14, used = sum(today())
  const puff = () => { if (!one.left) return; inhalers.put(one.id, { left: one.left - 1 }); puffs.add({ of: one.id, day: today(), n: 1 }); setDown(true) }
  const undo = () => { const p = puffs.where({ of: one.id, day: today() }).at(-1); if (p) { if (p.n > 1) puffs.put(p.id, { n: p.n - 1 }); else puffs.remove(p.id); inhalers.put(one.id, { left: Math.min(one.full, one.left + 1) }) } }
  const save = () => { if (!form.name.trim()) return; const { id: old, ...f } = form; if (old) inhalers.put(old, { ...f, left: Math.min(f.left, f.full) }); else setId(inhalers.add(f)); setForm(null) }
  const fresh = () => setForm({ name: '', full: 200, left: 200, body: INKS[2][0], cap: INKS[2][1], plan: 0 })
  const S = narrow ? 0.72 : 1, Flow = narrow ? Col : Row
  if (!one) return <Col w="fill" minH={screen.height} justify="center"><Empty icon="wind" title="No inhaler yet" action={<Button kind="primary" onPress={() => { const [body, cap] = INKS[0]; inhalers.add({ name: 'My inhaler', full: 200, left: 200, plan: 0, body, cap }) }}>Add one</Button>}>Add yours to start counting.</Empty></Col>
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={narrow ? 18 : 90} pad={narrow ? [16, 20] : [60, 36]}>
      <Stack w={340 * S} h={600 * S}>
        <Col x={96 * S} y={(down ? 34 : 4) * S} w={148 * S} h={190 * S} radius={[34 * S, 34 * S, 6, 6]} bg={{ from: '#eef1f3', via: '#c2c9cf', to: '#f3f5f6', angle: 90 }} border="#8e979f" motion="spring" align="center" pad={[0, 22 * S]} onPress={puff} label="Press for one puff">
          <Text size={13} weight={600} color="#3c4650">Press</Text>
        </Col>
        <Col x={70 * S} y={130 * S} w={200 * S} h={360 * S} radius={[18, 18, 26, 26]} bg={one.body} shadow={{ y: 16, blur: 30, color: '#1c232b44' }} />
        <Col x={82 * S} y={146 * S} w={7 * S} h={318 * S} radius={4} bg={one.cap} opacity={0.55} />
        <Col x={116 * S} y={168 * S} w={108 * S} h={10 * S} radius={5} bg="#00000022" />
        <Col x={40 * S} y={472 * S} w={200 * S} h={104 * S} radius={[10, 26, 14, 30]} bg={{ from: one.cap, to: one.body, angle: 170 }} border={one.body} borderW={2} />
        <Stack x={100 * S} y={236 * S} w={140 * S} h={70 * S} align="center" justify="center" onPress={() => setForm({ ...one })} label="Change this inhaler"><Wheels value={one.left} w={140 * S} h={64 * S} /></Stack>
        <Text x={100 * S} y={316 * S} w={140 * S} align="center" size={12} weight={600} color="#ffffff">puffs left</Text>
      </Stack>
      <Col w={narrow ? 'fill' : 420} gap={narrow ? 16 : 26}>
        <Row w="fill" gap={8} wrap>{inhalers.map(n => <Row key={n.id} h={40} gap={8} pad={[12, 0]} radius={20} bg={n.id === one.id ? 'surface' : undefined} border={n.id === one.id ? 'text' : 'line'} onPress={() => setId(n.id)} label={n.name}><Col w={12} h={12} radius={6} bg={n.body} /><Text size="sm" weight={500}>{n.name}</Text></Row>)}<Button kind="quiet" icon="plus" label="Add an inhaler" h={40} onPress={fresh} /></Row>
        <Text size={narrow ? 26 : 38} weight={600} leading={1.15} track={-0.5}>{used ? `${used} ${used === 1 ? 'puff' : 'puffs'} today` : 'None today'}{one.plan ? ` of ${one.plan} planned` : ''}</Text>
        <Text color="muted" size="lg">{one.left === 0 ? 'The counter is at zero.' : rate ? `At this pace the last puff falls around ${today(Math.round(one.left / rate)).split('-').reverse().slice(0, 2).join('.')}, in ${Math.round(one.left / rate)} ${Math.round(one.left / rate) === 1 ? 'day' : 'days'}.` : 'Not used in the last two weeks.'}</Text>
        <Draw w="fill" h={110} label="Puffs a day, two weeks">{({ w }) => <>
          {week.map((n, i) => Array.from({ length: Math.max(1, Math.min(8, n)) }, (_, k) => <Circle key={i + '-' + k} cx={(i + 0.5) * w / 14} cy={84 - k * 11} r={n ? 4 : 1.5} fill={n ? (i === 13 ? 'accent' : 'text') : 'line'} />))}
          {[0, 7, 13].map(i => <Label key={i} x={i === 13 ? w : (i + 0.5) * w / 14} y={106} anchor={i === 13 ? 'end' : 'center'} size={11} color="muted">{i === 13 ? 'today' : i ? '6 days ago' : '13'}</Label>)}</>}</Draw>
        <Row gap={8}><Button size="lg" kind="primary" onPress={puff} off={!one.left}>One puff</Button><Button size="lg" icon="undo" off={!used} onPress={undo}>Undo</Button></Row>
      </Col>
      {form && <Dialog title={form.id ? 'This inhaler' : 'New inhaler'} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="danger" onPress={() => { inhalers.remove(form.id); setForm(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Input label="Name" placeholder="Name" value={form.name} onChange={name => setForm({ ...form, name })} />
        <Row gap={8}>{INKS.map(([body, cap]) => <Col key={body} w={36} h={36} radius={18} bg={body} border={form.body === body ? 'text' : cap} borderW={3} label={`Colour ${body}`} onPress={() => setForm({ ...form, body, cap })} />)}</Row>
        {[['Puffs when full', 'full', 20, 200], ['Left now', 'left', 1, 200], ['Planned a day', 'plan', 1, 16]].map(([t, k, step, max]) => <Row key={k} w="fill"><Text grow>{t}</Text><Stepper value={form[k]} step={step} max={max} onChange={v => setForm({ ...form, [k]: v })} /></Row>)}
        <Button icon="refresh" onPress={() => setForm({ ...form, left: form.full })}>A new canister</Button>
      </Dialog>}
    </Flow>
  )
}
