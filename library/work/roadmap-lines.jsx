export const page = { title: 'Roadmap Lines', icon: 'train', about: 'A year of plans as an underground map', style: {
  dark: false, colors: { bg: '#fbfcfd', surface: '#ffffff', raised: '#eef1f4', line: '#dbe0e6', text: '#1a2233', muted: '#667085', accent: '#1a2233', onAccent: '#ffffff', bad: '#9c1c1c' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 6, card: 10 } } }
export const samples = {
  './lines': [{ id: 'l1', name: 'Shop', ink: '#e4002b', order: 1 }, { id: 'l2', name: 'Workshop', ink: '#0077c8', order: 2 }, { id: 'l3', name: 'Mobile', ink: '#00965e', order: 3 }, { id: 'l4', name: 'People', ink: '#f2a900', order: 4 }],
  './stations': [
    { line: 'l1', at: 0, name: 'New basket', done: true }, { line: 'l1', at: 2, name: 'Pay by transfer' }, { line: 'l1', at: 5, name: 'Gift cards', meets: 'l3' }, { line: 'l1', at: 9, name: 'Autumn range' }, { line: 'l2', at: 1, name: 'Second press', done: true }, { line: 'l2', at: 4, name: 'Night shift', meets: 'l4' }, { line: 'l2', at: 8, name: 'Own dye house' },
    { line: 'l3', at: 2, name: 'First test' }, { line: 'l3', at: 3, name: 'In the stores' }, { line: 'l3', at: 7, name: 'Tablets' }, { line: 'l4', at: 0, name: 'Hire a cutter' }, { line: 'l4', at: 6, name: 'Summer school' }, { line: 'l4', at: 10, name: 'Ten in the team' } ],
}
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), INKS = ['#7b4b94', '#00a3ad', '#8d6e4a', '#e56db1']

export default function RoadmapLines() {
  const lines = useRecords('./lines').by('order'), stations = useRecords('./stations').by('at'), small = screen.narrow
  const [sel, setSel] = useState(null), [draft, setDraft] = useState(null), [name, setName] = useState('')
  const n = Math.max(1, lines.length), W = screen.width - (small ? 24 : 80), H = small ? 12 * 62 + 60 : Math.max(420, screen.height - 210), idx = id => lines.findIndex(l => l.id === id)
  // Time runs to the right on a wide screen and downwards on a phone.
  const step = small ? 62 : (W - 200) / 11.5, gap = small ? (W - 130) / n : (H - 110) / n, along = m => (small ? 50 : 130) + m * step, across = i => (small ? 30 : 88) + i * gap, pt = (m, i) => small ? { x: across(i), y: along(m) } : { x: along(m), y: across(i) }
  // Where two lines meet, both bend to one place between them.
  const lane = (l, m) => { const i = idx(l.id), s = stations.find(s => s.at === m && s.meets && idx(s.meets) >= 0 && (s.line === l.id || s.meets === l.id)); return s ? (idx(s.line) + idx(s.meets)) / 2 : i }
  const track = l => {
    let d = '', was = null
    for (let m = -0.6; m <= 11.4; m += 0.1) { const a = Math.max(0, Math.min(11, Math.floor(m))), b = Math.min(11, a + 1), f = Math.max(0, Math.min(1, ((m - a) - 0.25) / 0.5)), v = lane(l, a) + (lane(l, b) - lane(l, a)) * f, p = pt(m, v); d += `${was === null ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`; was = v }
    return d
  }
  const one = stations.get(sel), now0 = +today().slice(5, 7) - 1, add = () => { if (draft?.name.trim()) setSel(stations.add({ line: draft.line, at: draft.at, name: draft.name.trim() })); setDraft(null) }
  const press = e => { const m = Math.round(((small ? e.y : e.x) - along(0)) / step), i = Math.round(((small ? e.x : e.y) - across(0)) / gap); if (m < 0 || m > 11 || !lines[i]) return; const s = stations.find(s => s.at === m && (s.line === lines[i].id || s.meets === lines[i].id)); if (s) setSel(s.id); else setDraft({ line: lines[i].id, at: m, name: '' }) }
  return (
    <Col w="fill" minH={screen.height} pad={small ? [12, 18] : [40, 30]} gap={small ? 12 : 14}>
      <Row w="fill" gap={small ? 8 : 12} wrap>
        {lines.map(l => <Row key={l.id} h={small ? 38 : 34} pad={[14, 0]} radius={6} bg={l.ink}><Text size={15} weight={600} color={l.ink === '#f2a900' ? '#1a2233' : '#fff'}>{l.name}</Text></Row>)}
        <Row w={150} h={34} gap={6} pad={[6, 0]}><Icon name="plus" size={15} color="muted" /><Entry grow size={15} placeholder="New line" value={name} onChange={setName} onEnter={() => { if (name.trim() && lines.length < 7 && !lines.some(l => l.name === name.trim())) lines.add({ name: name.trim(), ink: INKS[lines.length % 4], order: (lines.at(-1)?.order ?? 0) + 1 }); setName('') }} /></Row>
        {!small && <><Space /><Text size={15} color="muted">Press a line to build a station.</Text></>}
      </Row>
      <Draw w={W} h={H} onPress={press} cursor="pointer" label="Roadmap">
        {MON.map((m, i) => { const p = pt(i, 0); return <Fragment key={m}>{i % 3 === 0 && !small && <Rect x={p.x - step / 2} y={0} w={step * 3} h={H} fill={i % 2 ? 'bg' : 'raised'} opacity={0.7} />}<Label x={small ? W - 6 : p.x} y={small ? p.y : 24} base="middle" anchor={small ? 'end' : 'center'} size={small ? 12 : 14} weight={i === now0 ? 700 : 400} color={i === now0 ? 'text' : 'muted'}>{m}</Label></Fragment> })}
        {lines.map(l => <Path key={l.id} d={track(l)} stroke={l.ink} strokeW={small ? 8 : 11} />)}
        {stations.filter(s => idx(s.line) >= 0).map(s => {
          const l = lines[idx(s.line)], p = pt(s.at, lane(l, s.at)), big = s.meets && idx(s.meets) >= 0, r = big ? (small ? 11 : 15) : small ? 8 : 10, words = s.name.split(' '), half = Math.ceil(words.length / 2), two = !small && s.name.length > 11 && words.length > 1
          return (
            <Fragment key={s.id}>
              <Circle cx={p.x} cy={p.y} r={r} fill={s.done ? 'text' : 'bg'} stroke="text" strokeW={big ? 4.5 : 3.5} />
              {sel === s.id && <Circle cx={p.x} cy={p.y} r={r + 7} stroke={l.ink} strokeW={2.5} />}
              {(two ? [words.slice(0, half).join(' '), words.slice(half).join(' ')] : [s.name]).map((t, k) => {
                const fs = small ? 12 : 15, tw = t.length * fs * 0.56 + 6, before = stations.filter(o => o.at === s.at && idx(o.line) < idx(s.line)).length, x = small ? p.x + r + 6 : p.x - tw / 2, y = small ? p.y + (before % 2 ? 11 : -11) : p.y + r + 16 + k * 17
                return <Fragment key={k}>{(small || big) && <Rect x={x} y={y - 8} w={tw} h={16} r={3} fill="bg" opacity={0.92} />}<Label x={x + 3} y={y} base="middle" size={fs} weight={big ? 700 : 500} color="text">{t}</Label></Fragment>
              })}
            </Fragment>
          )
        })}
      </Draw>
      {!stations.length && <Text color="muted">No stations yet.</Text>}
      {one && <Dialog title={MON[one.at]} onClose={() => setSel(null)} actions={<><Button kind="danger" onPress={() => { stations.remove(one.id); setSel(null) }}>Close station</Button><Button kind="primary" onPress={() => { stations.put(one.id, { done: !one.done }); setSel(null) }}>{one.done ? 'Not reached' : 'Reached'}</Button></>}>
        <Input value={one.name} label="Name" onChange={name => stations.put(one.id, { name })} />
        <Row gap={8}><Button icon="arrow-left" off={one.at < 1} onPress={() => stations.put(one.id, { at: one.at - 1 })}>Earlier</Button><Button iconEnd="arrow-right" off={one.at > 10} onPress={() => stations.put(one.id, { at: one.at + 1 })}>Later</Button></Row>
        <Row gap={6} wrap><Text color="muted">Meets</Text>{lines.filter(l => l.id !== one.line).map(l => <Button key={l.id} size="sm" kind={one.meets === l.id ? 'primary' : 'outline'} onPress={() => stations.put(one.id, { meets: one.meets === l.id ? undefined : l.id })}>{l.name}</Button>)}</Row>
      </Dialog>}
      {draft && <Dialog title={`${lines[idx(draft.line)]?.name}, ${MON[draft.at]}`} onClose={() => setDraft(null)} actions={<Button kind="primary" onPress={add}>Build the station</Button>}><Input focus placeholder="What is reached here" value={draft.name} onChange={name => setDraft({ ...draft, name })} onEnter={add} /></Dialog>}
    </Col>
  )
}
