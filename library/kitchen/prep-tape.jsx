export const page = { title: 'Prep list', icon: 'clipboard', about: 'Have, need, make: station by station', style: {
  dark: false, colors: { bg: '#dfe3e4', surface: '#ffffff', raised: '#f1f3f3', line: '#b7bfc2', text: '#13233a', muted: '#53636f', accent: '#1d5fb4', onAccent: '#ffffff', good: '#1f8a5a', bad: '#c93a2b' },
  fonts: { body: 'geo', title: 'hand' }, radius: { control: 4, card: 2 } } }
export const samples = { './prep': [
  { name: 'Shallots, brunoise', at: 'Garnish', par: 2, have: 0.5, unit: 'l' }, { name: 'Picked dill', at: 'Garnish', par: 3, have: 1, unit: 'tubs' }, { name: 'Pickled radish', at: 'Garnish', par: 2, have: 2, unit: 'l' }, { name: 'Fennel, shaved', at: 'Garnish', par: 1, have: 0, unit: 'tub' },
  { name: 'Veal jus', at: 'Sauce', par: 4, have: 3, unit: 'l' }, { name: 'Beurre blanc base', at: 'Sauce', par: 2, have: 0, unit: 'l' }, { name: 'Brown butter', at: 'Sauce', par: 1.5, have: 1.5, unit: 'l' },
  { name: 'Hake, portioned', at: 'Fish', par: 18, have: 6, unit: 'pcs' }, { name: 'Mussels, cleaned', at: 'Fish', par: 5, have: 0, unit: 'kg' }, { name: 'Parfait, glazed', at: 'Cold', par: 12, have: 9, unit: 'pcs' }, { name: 'Chocolate mousse', at: 'Cold', par: 16, have: 16, unit: 'pcs' }] }
const TAPE = ['#5fb0e8', '#f6d94a', '#f59a9a', '#8fd19a', '#f5b25e', '#cda6e8'], need = p => Math.max(0, +(p.par - p.have).toFixed(1))

// A strip of masking tape with torn ends, written on with a marker.
function Tape({ words, ink, w, size = 30, tilt = 0 }) {
  const h = size * 1.35, tear = x => Array.from({ length: 7 }, (_, i) => [x + (i % 2 ? 3 : -1), i * h / 6])
  return <Draw w={w} h={h + 6}><Poly closed points={[...tear(4), ...tear(w - 7).reverse()].map(([x, y]) => [x, y + 2 + x / w * tilt])} fill={ink} opacity={0.92} /><Label x={16} y={h / 2 + 3 + tilt / 2} base="middle" font="hand" weight={700} size={size} color="#13233a">{words}</Label></Draw>
}
export default function Prep() {
  const prep = useRecords('./prep'), small = screen.narrow
  const [covers, setCovers] = useSaved('covers', 60)
  const [who, setWho] = useSaved('who', {})
  const [text, setText] = useState('')
  const [to, setTo] = useState('Garnish')
  const [edit, setEdit] = useState(null)
  const busy = covers / 60, scaled = p => ({ ...p, par: p.unit === 'pcs' ? Math.ceil(p.par * busy) : Math.ceil(p.par * busy * 2) / 2 })
  const all = prep.map(scaled), stations = [...new Set(all.map(p => p.at))], todo = all.filter(p => need(p) > 0), e = prep.get(edit)
  const add = () => { const m = text.trim().match(/^(.*?)\s*([\d.]+)\s*(\S*)$/); const name = m && m[1] ? m[1] : text.trim(); if (name && !prep.some(p => p.name === name && p.at === to)) prep.add({ name, par: m ? Math.max(0.5, +m[2] || 1) : 1, unit: m?.[3] || 'tub', have: 0, at: to }); setText('') }
  const cw = small ? screen.width - 28 : (Math.min(1136, screen.width - 64) - 24 * (Math.min(4, Math.max(1, stations.length)) - 1)) / Math.min(4, Math.max(1, stations.length))
  const Flow = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} align="center" pad={small ? 14 : [32, 28]} gap={small ? 18 : 26} bg={{ from: '#eceff0', via: '#d9dee0', to: '#e6eaeb', angle: 100 }}>
      <Flow w="fill" maxW={1136} gap={small ? 10 : 24} align={small ? 'start' : 'center'}>
        <Tape words={todo.length ? `${todo.length} left to make` : 'All in place'} ink={todo.length ? '#5fb0e8' : '#8fd19a'} w={small ? 290 : 400} size={small ? 38 : 52} tilt={-3} />
        {!small && <Space />}
        <Row gap={12}><Text color="muted">Tonight</Text><Stepper value={covers} min={10} max={300} step={5} onChange={setCovers} /><Text color="muted">covers</Text></Row>
      </Flow>
      <Grid cols={small ? 1 : Math.min(4, Math.max(1, stations.length))} gap={24} w="fill" maxW={1136}>
        {stations.map((s, k) => { const list = all.filter(p => p.at === s).sort((a, b) => (need(b) > 0) - (need(a) > 0)); return (
          <Col key={s} gap={8}>
            <Tape words={s} ink={TAPE[k % TAPE.length]} w={cw} size={32} tilt={k % 2 ? 2 : -2} />
            <Entry label={`Who is on ${s}`} placeholder="Who is on it" value={who[s] ?? ''} color="muted" pad={[14, 2]} onChange={v => setWho({ ...who, [s]: v })} />
            {list.map(p => { const n = need(p); return (
              <Row key={p.id} w="fill" bg={n ? 'surface' : 'surface/45'} radius="card" pad={[14, 10, 10, 14]} gap={8} align="center" motion="smooth" shadow={n ? { y: 2, blur: 6, color: '#13233a1c' } : undefined}>
                <Col grow gap={2} onPress={() => setEdit(p.id)} label={`Change ${p.name}`}><Text weight={600} color={n ? 'text' : 'muted'} strike={!n}>{p.name}</Text><Text size="sm" color="muted">{p.have} of {p.par} {p.unit}</Text></Col>
                {n > 0 ? <Row gap={6} h={44} pad={[12, 0]} radius="control" bg="accent" onPress={() => prep.put(p.id, { have: p.par })} label={`Made ${n} ${p.unit}`}><Text size={27} font="hand" weight={700} color="onAccent" leading={1}>{n}</Text><Icon name="check" size={15} color="onAccent" /></Row>
                  : <Button kind="quiet" icon="undo" label={`${p.name} is not ready`} onPress={() => prep.put(p.id, { have: 0 })} />}
              </Row>) })}
          </Col>) })}
      </Grid>
      {!stations.length && <Empty icon="clipboard" title="Nothing to prep">Write the first line below.</Empty>}
      <Space />
      <Flow w="fill" maxW={1136} gap={8}><Input grow={!small} placeholder="Lemon gel 2 tubs" value={text} onChange={setText} onEnter={add} /><Row gap={8}><Select w={150} value={to} options={[...new Set([...stations, 'Garnish', 'Sauce', 'Fish', 'Meat', 'Cold', 'Pastry'])]} onChange={setTo} /><Button kind="primary" icon="plus" onPress={add}>Add</Button><Button onPress={() => prep.forEach(p => prep.put(p.id, { have: 0 }))}>New day</Button></Row></Flow>
      {e && (
        <Dialog title={e.name} onClose={() => setEdit(null)} actions={<><Button kind="danger" onPress={() => { prep.remove(edit); setEdit(null) }}>Remove</Button><Button kind="primary" onPress={() => setEdit(null)}>Done</Button></>}>
          <Input label="Name" value={e.name} onChange={name => prep.put(edit, { name })} />
          <Row w="fill"><Text grow>On hand</Text><Stepper value={e.have} step={e.unit === 'pcs' ? 1 : 0.5} onChange={have => prep.put(edit, { have })} /></Row>
          <Row w="fill"><Text grow>Needed for 60 covers</Text><Stepper value={e.par} min={0.5} step={e.unit === 'pcs' ? 1 : 0.5} onChange={par => prep.put(edit, { par })} /></Row>
        </Dialog>)}
    </Col>
  )
}
