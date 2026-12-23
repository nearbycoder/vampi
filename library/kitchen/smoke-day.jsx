export const page = { title: 'Smoke day', icon: 'flame', about: 'Log the probe, see when it will be done', style: {
  dark: true, colors: { bg: '#161514', surface: '#211f1d', raised: '#2e2b28', line: '#45403b', text: '#f2ece4', muted: '#a79d92', accent: '#ff6a1a', onAccent: '#161514', good: '#c3d67a' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 3, card: 3 }, sizes: { md: 16, sm: 14 } } }
const h = n => now() - n * 36e5
export const samples = {
  './cooks': [{ id: 'k1', name: 'Pork shoulder, 3.2 kg', wood: 'Cherry and oak', goal: 95, began: h(7) }],
  './reads': [[7, 6, 104], [6, 24, 112], [5, 43, 118], [4, 58, 115], [3, 66, 121], [2.2, 69, 119], [1.4, 71, 117], [0.6, 74, 122], [0.1, 77, 121]].map(([a, meat, pit]) => ({ cook: 'k1', at: h(a), meat, pit })) }
const hm = t => { const d = new Date(t); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }, span = ms => { const m = Math.max(0, Math.round(ms / 6e4)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` }
// The last ninety minutes say how fast it is climbing now; through the stall that is slower than the start.
const forecast = (r, goal) => { if (r.length < 2) return null; const z = r.at(-1), near = r.filter(x => z.at - x.at <= 5.4e6), a = near.length > 1 ? near[0] : r.at(-2), rate = (z.meat - a.meat) / ((z.at - a.at) / 36e5); return z.meat >= goal ? { done: true, rate } : rate > 0.4 ? { at: z.at + (goal - z.meat) / rate * 36e5, rate } : { rate } }

function Log({ reads, goal, f, high, time }) {
  return (
    <Draw w="fill" h={high} label="Meat and pit temperature over the day">{({ w }) => {
      const t0 = reads[0].at, t1 = Math.max(time + 36e5, Math.min(f?.at ?? 0, time + 216e5)), x = t => 44 + (t - t0) / (t1 - t0) * (w - 60), y = v => high - 30 - v / 140 * (high - 50)
      const path = k => reads.map((r, i) => `${i ? 'L' : 'M'}${x(r.at).toFixed(1)} ${y(r[k]).toFixed(1)}`).join(''), z = reads.at(-1), first = new Date(t0).setMinutes(60, 0, 0), hours = Array.from({ length: Math.ceil((t1 - t0) / 36e5) }, (_, i) => first + i * 36e5).filter(t => t < t1), step = hours.length > w / 60 ? 2 : 1
      return <>
        <Rect x={44} y={y(74)} w={w - 60} h={y(65) - y(74)} fill="raised" opacity={0.7} /><Label x={w - 22} y={y(69.5)} base="middle" anchor="end" size={12} color="muted">the stall</Label>
        {[0, 40, 80, 120].map(v => <Fragment key={v}><Line x1={44} x2={w - 16} y1={y(v)} y2={y(v)} stroke="line" strokeW={0.7} /><Label x={34} y={y(v)} anchor="end" base="middle" size={12} color="muted">{String(v)}</Label></Fragment>)}
        {hours.map((t, i) => i % step === 0 && <Label key={t} x={x(t)} y={high - 8} anchor="center" size={12} color="muted">{hm(t)}</Label>)}
        <Line x1={44} x2={w - 16} y1={y(goal)} y2={y(goal)} stroke="good" strokeW={1.5} dash={[6, 5]} /><Label x={50} y={y(goal) - 8} size={13} weight={600} color="good">{`Pull at ${goal}°`}</Label>
        <Path d={path('pit')} stroke="muted" strokeW={1.5} />
        <Path d={path('meat') + `L${x(z.at)} ${y(0)}L${x(t0)} ${y(0)}Z`} fill={{ from: '#ff6a1a66', to: '#ff6a1a00' }} /><Path d={path('meat')} stroke="accent" strokeW={4} />
        {f?.at && <Line x1={x(z.at)} y1={y(z.meat)} x2={x(Math.min(f.at, t1))} y2={y(z.meat + f.rate * (Math.min(f.at, t1) - z.at) / 36e5)} stroke="accent" strokeW={2.5} dash={[2, 7]} />}
        {reads.map(r => <Circle key={r.id} cx={x(r.at)} cy={y(r.meat)} r={3.5} fill="bg" stroke="accent" strokeW={2} />)}<Circle cx={x(z.at)} cy={y(z.meat)} r={8} fill="accent" />
      </>
    }}</Draw>
  )
}
export default function Smoke() {
  const cooks = useRecords('./cooks', { sort: '-began' }), all = useRecords('./reads', { sort: 'at' }), time = useNow(30000), small = screen.narrow
  const [at, setAt] = useSaved('at', 'k1')
  const [meat, setMeat] = useState(null)
  const [pit, setPit] = useState(null)
  const c = cooks.get(at) ?? cooks[0], reads = c ? all.where({ cook: c.id }) : [], z = reads.at(-1), f = c && forecast(reads, c.goal), pad = small ? 18 : 56
  const m = meat ?? z?.meat ?? 5, p = pit ?? z?.pit ?? 115
  const light = () => { const id = cooks.add({ name: 'New cook', wood: '', goal: 93, began: now() }); all.add({ cook: id, at: now(), meat: 5, pit: 110 }); setAt(id); setMeat(null); setPit(null) }
  const log = () => { all.add({ cook: c.id, at: now(), meat: m, pit: p }); setMeat(null); setPit(null) }
  if (!c) return <Col w="fill" minH={screen.height} align="center" justify="center" gap={20}><Icon name="flame" size={44} color="accent" /><Text size={28} weight={600}>The pit is cold</Text><Button kind="primary" size="lg" onPress={light}>Light it</Button></Col>
  const say = f?.done ? 'Take it off' : f?.at ? hm(f.at) : reads.length < 2 ? 'Early yet' : 'Stalled', Flow = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={[0, small ? 18 : 40]} gap={small ? 18 : 24} justify="between">
      <Flow w="fill" pad={[pad, 0]} gap={small ? 12 : 40} align={small ? 'start' : 'end'}>
        <Col grow={!small} gap={2}><Text color="muted">{f?.done ? 'It has reached its temperature' : f?.at ? `At ${f.rate.toFixed(1)}° an hour, ready about` : reads.length < 2 ? 'Log once more to see when' : 'Not climbing. Wait, or wrap it'}</Text><Text size={small ? 72 : 128} weight={700} leading={0.92} track={-3} color="accent">{say}</Text></Col>
        <Row gap={small ? 24 : 44}>{[[`${z ? z.meat : '–'}°`, 'in the meat'], [`${z ? z.pit : '–'}°`, 'in the pit'], [span(time - c.began), 'on the smoke']].map(([v, n]) => <Col key={n} w="hug" gap={0}><Text size={small ? 26 : 38} weight={600} leading={1.1}>{v}</Text><Text size="sm" color="muted">{n}</Text></Col>)}</Row>
      </Flow>
      {reads.length > 0 && <Log reads={reads} goal={c.goal} f={f} high={small ? 280 : 340} time={time} />}
      <Grid cols={small ? 1 : ['fill', 'fill']} gap={small ? 20 : 60} pad={[pad, 0]}>
        <Col gap={10}>
          <Row w="fill" gap={12}><Text w={small ? 92 : 110}>Meat {m}°</Text><Col grow><Slider value={m} min={0} max={105} onChange={setMeat} label="Meat temperature" /></Col></Row>
          <Row w="fill" gap={12}><Text w={small ? 92 : 110}>Pit {p}°</Text><Col grow><Slider value={p} min={60} max={180} onChange={setPit} label="Pit temperature" color="muted" /></Col></Row>
          <Row w="fill" gap={8}><Button size="lg" kind="primary" icon="plus" onPress={log}>Log it now</Button>{reads.length > 1 && <Button size="lg" kind="quiet" icon="undo" onPress={() => all.remove(z.id)}>Take back the last</Button>}</Row>
        </Col>
        <Col gap={10}>
          <Row w="fill" gap={8}><Input grow label="Cook" value={c.name} onChange={name => cooks.put(c.id, { name })} /><Input w={small ? 146 : 180} placeholder="Wood" value={c.wood} onChange={wood => cooks.put(c.id, { wood })} /></Row>
          <Row w="fill" gap={8}><Text grow color="muted">Pull at</Text><Stepper value={c.goal} min={50} max={105} onChange={goal => cooks.put(c.id, { goal })} /></Row>
          <Row w="fill" gap={8}><Select w={small ? 200 : 260} value={c.id} options={cooks.map(k => ({ value: k.id, label: k.name }))} onChange={setAt} /><Space />{cooks.length < 30 && <Button icon="flame" onPress={light}>New fire</Button>}<Button kind="quiet" icon="trash" label="Delete this cook" onPress={() => { reads.forEach(r => all.remove(r.id)); cooks.remove(c.id) }} /></Row>
        </Col>
      </Grid>
    </Col>
  )
}
