export const page = { title: 'Dose ring', icon: 'clock', about: 'The day as a ring, with what is due', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#eef1fb', line: '#c9d2f0', text: '#1a36c9', muted: '#5c6fd0', accent: '#1a36c9', onAccent: '#ffffff', bad: '#1a36c9' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 99, card: 0 } } }

export const samples = {
  './doses': [{ name: 'Levothyroxine', amount: '75 µg', at: 390 }, { name: 'Iron', amount: '1 tablet', at: 660 }, { name: 'Eye drops', amount: '1 drop each side', at: 780 },
    { name: 'Eye drops', amount: '1 drop each side', at: 1200 }, { name: 'Atorvastatin', amount: '20 mg', at: 1290 }],
  './log': [{ id: `${today()}-s1`, at: 402 }],
}
const clock = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const on = (c, r, m) => { const a = (m / 1440 * 360 - 90) * Math.PI / 180; return [c + r * Math.cos(a), c + r * Math.sin(a)] }

function Face({ size, doses, taken, minute, next, onPick }) {
  const c = size / 2, r = c - 30
  const pick = e => { const m = ((Math.atan2(e.y - c, e.x - c) * 180 / Math.PI + 90 + 360) % 360) * 4; const near = [...doses].sort((a, b) => Math.abs(a.at - m) - Math.abs(b.at - m))[0]; if (near && Math.abs(near.at - m) < 60 && Math.hypot(e.x - c, e.y - c) > r * 0.7) onPick(near.id) }
  return (
    <Draw x={0} y={0} w={size} h={size} onPress={pick} label="Doses around the day" cursor="pointer">
      {Array.from({ length: 96 }, (_, i) => { const [a, b] = on(c, r + 13, i * 15), [d, e] = on(c, r + (i % 4 ? 17 : 23), i * 15); return <Line key={i} x1={a} y1={b} x2={d} y2={e} stroke="accent" strokeW={i % 4 ? 0.7 : 1.4} opacity={i * 15 <= minute ? 1 : 0.4} /> })}
      <Circle cx={c} cy={c} r={r} stroke="line" strokeW={1} />
      <Arc cx={c} cy={c} r={r} from={-90} to={-90 + minute / 4} stroke="accent" strokeW={3} cap="butt" />
      {[0, 6, 12, 18].map(h => { const [x, y] = on(c, r - 36, h * 60); return <Label key={h} x={x} y={y} anchor="center" base="middle" size={13} color="muted">{String(h).padStart(2, '0')}</Label> })}
      {doses.map(d => { const [x, y] = on(c, r, d.at), done = taken(d.id), here = d.id === next; return (
        <Fragment key={d.id}>
          {here && <Circle cx={x} cy={y} r={24} fill="accent/15" />}
          <Circle cx={x} cy={y} r={15} fill={done ? 'accent' : 'bg'} stroke="accent" strokeW={2.5} motion="smooth" />
          {done && <Path d={`M${x - 6} ${y}l4 4l8 -8`} stroke="onAccent" strokeW={2.4} />}
        </Fragment>) })}
    </Draw>
  )
}

export default function DoseRing() {
  const s = useStyle(), doses = useRecords('./doses').by('at'), log = useRecords('./log')
  const [picked, setPicked] = useState(null)
  const [form, setForm] = useState(null)
  const t = new Date(useNow(20000)), minute = t.getUTCHours() * 60 + t.getUTCMinutes(), key = id => `${today()}-${id}`
  const taken = id => !!log.get(key(id)), open = doses.filter(d => !taken(d.id))
  const next = doses.get(picked) ?? open[0]
  const mark = id => { if (taken(id)) log.remove(key(id)); else { log.put(key(id), { at: minute }); setPicked(null) } }
  const save = () => { if (!form.name.trim()) return; const { id, ...f } = form; if (id) doses.put(id, f); else doses.add(f); setForm(null) }
  const Flow = screen.narrow ? Col : Row
  const size = screen.narrow ? Math.min(358, screen.width - 32) : Math.min(620, screen.height - 100)
  const late = next && !taken(next.id) ? next.at - minute : null
  return (
    <Flow w="fill" minH={screen.height} justify="center" align="center" gap={screen.narrow ? 24 : 72} pad={screen.narrow ? [16, 24] : [48, 40]}>
      <Stack w={size} h={size} align="center" justify="center">
        <Face size={size} doses={doses} taken={taken} minute={minute} next={next?.id} onPick={setPicked} />
        <Col w={size * 0.56} align="center" gap={screen.narrow ? 6 : 10}>
          {next ? <>
            <Text size="sm">{taken(next.id) ? `Taken at ${clock(log.get(key(next.id)).at)}` : late > 0 ? `In ${late >= 60 ? Math.floor(late / 60) + ' h ' : ''}${late % 60} min` : `Due since ${clock(next.at)}`}</Text>
            <Text size={screen.narrow ? 56 : 92} weight={500} leading={0.95} track={-2}>{clock(next.at)}</Text>
            <Text align="center" weight={500} size={screen.narrow ? 14 : 18}>{next.name}</Text>
            <Text align="center" size="sm" color="muted">{next.amount}</Text>
            <Button kind={taken(next.id) ? 'outline' : 'primary'} onPress={() => mark(next.id)}>{taken(next.id) ? 'Undo' : 'Taken'}</Button>
          </> : <Text align="center" size={screen.narrow ? 18 : 26} weight={500}>{doses.length ? 'All done for today' : 'Add a dose to begin'}</Text>}
        </Col>
      </Stack>
      <Col w={screen.narrow ? 'fill' : Math.max(340, s.sizes.md * 20)} gap={0}>
        <Row w="fill" pad={[0, 0, 12, 0]} border="accent" borders="b" borderW={2}><Text grow size="xl" weight={500}>Today</Text><Text>{doses.length - open.length} of {doses.length}</Text></Row>
        {doses.map(d => (
          <Row key={d.id} w="fill" gap={14} minH={60} border="line" borders="b" onPress={() => setPicked(d.id)} label={`Show ${d.name} at ${clock(d.at)}`} opacity={taken(d.id) ? 0.7 : 1}>
            <Text minW={52} weight={500} lines={1}>{clock(d.at)}</Text>
            <Col grow><Text weight={500} strike={taken(d.id)}>{d.name}</Text><Text size="sm" color="muted">{d.amount}</Text></Col>
            <Button kind="quiet" size="sm" icon="edit" label={`Edit ${d.name}`} onPress={() => setForm({ ...d })} />
          </Row>
        ))}
        <Row pad={[0, 14]}><Button kind="outline" icon="plus" onPress={() => setForm({ name: '', amount: '', at: 480 })}>Add a dose</Button></Row>
      </Col>
      {form && (
        <Dialog title={form.id ? 'Edit dose' : 'Add a dose'} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="outline" onPress={() => { doses.remove(form.id); setForm(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
          <Field label="What" value={form.name} onChange={name => setForm({ ...form, name })} />
          <Field label="How much" value={form.amount} onChange={amount => setForm({ ...form, amount })} />
          <Row w="fill"><Text grow size="sm">Every day at</Text><Text size={32} weight={500}>{clock(form.at)}</Text></Row>
          <Slider label="Time" min={0} max={1425} step={15} value={form.at} onChange={at => setForm({ ...form, at })} />
        </Dialog>
      )}
    </Flow>
  )
}
