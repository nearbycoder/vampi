export const page = { title: 'Goal Stripes', icon: 'target', about: 'Goals of the quarter, pulled forward by hand', style: {
  dark: false, colors: { bg: '#f7d9d9', surface: '#fbeaea', raised: '#f0c4c6', line: '#d99aa0', text: '#4a0d1b', muted: '#8a4552', accent: '#4a0d1b', onAccent: '#fbeaea', bad: '#9c1c1c' },
  fonts: { body: 'sans', title: 'didone' }, weights: { title: 500 }, radius: { control: 0, card: 0 } } }
export const samples = {
  './goals': [{ id: 'g1', name: 'New visitors understand us in a minute' }, { id: 'g2', name: 'The workshop runs without heroes' }],
  './results': [
    { goal: 'g1', name: 'Visitors who reach the second page', from: 22, to: 45, at: 37, unit: '%' }, { goal: 'g1', name: 'Questions to support about prices', from: 60, to: 15, at: 42, unit: ' a week' }, { goal: 'g1', name: 'Interviews with people who left', from: 0, to: 20, at: 18, unit: '' },
    { goal: 'g2', name: 'Orders sent within two days', from: 71, to: 95, at: 88, unit: '%' }, { goal: 'g2', name: 'Evenings worked late', from: 14, to: 2, at: 11, unit: ' a month' }, { goal: 'g2', name: 'Machines with a written guide', from: 3, to: 12, at: 9, unit: '' } ],
}
const part = r => r.to === r.from ? 0 : Math.max(0, Math.min(1, (r.at - r.from) / (r.to - r.from)))

export default function GoalStripes() {
  const goals = useRecords('./goals'), results = useRecords('./results'), small = screen.narrow
  const [edit, setEdit] = useState(null), [f, setF] = useState({}), [name, setName] = useState('')
  const now0 = new Date(Date.parse(today())), q = Math.floor(now0.getUTCMonth() / 3), a = Date.UTC(now0.getUTCFullYear(), q * 3, 1), b = Date.UTC(now0.getUTCFullYear(), q * 3 + 3, 1), gone = (now0.getTime() - a) / (b - a)
  const W = Math.min(screen.width, 1320) - (small ? 32 : 112), of = g => { const l = results.where({ goal: g.id }); return l.length ? l.reduce((n, r) => n + part(r), 0) / l.length : 0 }
  const start = (goal, r) => { setEdit({ goal, id: r?.id }); setF(r ?? { name: '', from: 0, to: 10, at: 0, unit: '' }) }
  const save = () => { if (!f.name.trim()) return; const v = { goal: edit.goal, name: f.name.trim(), from: +f.from || 0, to: +f.to || 0, at: +f.at || 0, unit: f.unit }; if (edit.id) results.put(edit.id, v); else results.add(v); setEdit(null) }
  const pull = (r, e) => { const v = r.from + Math.max(0, Math.min(1, e.x / e.w)) * (r.to - r.from), fine = Math.abs(r.to - r.from) < 5; results.put(r.id, { at: fine ? Math.round(v * 10) / 10 : Math.round(v) }) }
  const h = small ? 74 : 66
  return (
    <Col w="fill" minH={screen.height} align="center" pad={small ? [16, 22] : [56, 38]} gap={small ? 34 : 44}>
      <Row w={W} align="end"><Text size={small ? 15 : 17} grow>Quarter {q + 1}, {Math.ceil((b - now0.getTime()) / 864e5)} days left</Text>{!small && <Text size={15} color="muted">Pull a stripe to where it stands. The thin line is today.</Text>}</Row>
      {goals.map(g => (
        <Col key={g.id} w={W} gap={small ? 12 : 16}>
          <Row w="fill" gap={20} align="end">
            <Text grow font="didone" size={small ? 27 : 42} weight={500} leading={1.08} track={-0.5}>{g.name}</Text>
            <Text font="didone" size={small ? 46 : 84} weight={400} leading={0.86}>{Math.round(of(g) * 100)}</Text>
          </Row>
          <Col gap={3}>
            {results.where({ goal: g.id }).map(r => {
              const p = part(r), bw = W - 47, fill = bw * p, nameW = r.name.length * 8.8 + 32, val = `${r.at}${r.unit}`, inName = fill > nameW, inVal = fill > val.length * 9 + 32 + (small ? 0 : nameW), top = small ? 34 : 0, mid = small ? 54 : h / 2
              return (
                <Row key={r.id} w="fill" gap={3}>
                  <Draw w={W - 47} h={h} onPress={e => pull(r, e)} onDrag={e => pull(r, e)} label={r.name} cursor="pointer">
                    <Rect x={0} y={0} w={bw} h={h} fill="raised" />
                    <Rect x={0} y={top} w={fill} h={h - top} fill="accent" motion="smooth" />
                    {[[top, top + 9], [h - 9, h]].map(([y1, y2]) => <Line key={y1} x1={bw * gone} x2={bw * gone} y1={y1} y2={y2} stroke={p > gone ? 'onAccent' : 'accent'} strokeW={2} cap="butt" />)}
                    {small ? <Label x={12} y={18} base="middle" size={14} weight={500} color="text">{r.name}</Label> : <Label x={inName ? 16 : fill + 16} y={mid} base="middle" size={17} weight={500} color={inName ? 'onAccent' : 'text'}>{r.name}</Label>}
                    <Label x={inVal ? fill - 14 : bw - 16} y={mid} base="middle" anchor="end" size={small ? 14 : 17} weight={600} color={inVal ? 'onAccent' : 'text'}>{val}</Label>
                  </Draw>
                  <Col w={44} h={h} bg="raised" align="center" justify="center" onPress={() => start(g.id, r)} hover={{ bg: 'line' }} label={`Change ${r.name}`}><Icon name="edit" size={16} /></Col>
                </Row>
              )
            })}
          </Col>
          <Row gap={16}><Button kind="quiet" size="sm" icon="plus" onPress={() => start(g.id)}>Add a result</Button><Button kind="quiet" size="sm" onPress={() => { results.where({ goal: g.id }).forEach(r => results.remove(r.id)); goals.remove(g.id) }}>Remove goal</Button></Row>
        </Col>
      ))}
      <Row w={W} h={64} border="text" borders="tb" gap={12}><Entry grow font="didone" size={small ? 22 : 28} placeholder="Another goal" value={name} onChange={setName} onEnter={() => { if (name.trim() && !goals.some(g => g.name === name.trim())) goals.add({ name: name.trim() }); setName('') }} /></Row>
      {edit && <Dialog title={edit.id ? 'Change the result' : 'A result you can count'} onClose={() => setEdit(null)} actions={<>{edit.id && <Button kind="danger" onPress={() => { results.remove(edit.id); setEdit(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Field label="What is counted" value={f.name} onChange={name => setF({ ...f, name })} />
        <Row w="fill" gap={10}>{[['from', 'From'], ['at', 'Now'], ['to', 'To']].map(([k, l]) => <Field key={k} grow label={l} type="number" value={String(f[k])} onChange={v => setF({ ...f, [k]: v })} />)}<Field grow label="Unit" placeholder="%" value={f.unit} onChange={unit => setF({ ...f, unit })} /></Row>
      </Dialog>}
    </Col>
  )
}
