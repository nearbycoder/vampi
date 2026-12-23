export const page = { title: 'Mark book', icon: 'table', about: 'Class 9B, every mark on one sheet', style: {
  dark: false, colors: { bg: '#f7faf5', surface: '#ffffff', raised: '#dcebdb', line: '#bcd3bb', text: '#17301f', muted: '#5c7864', accent: '#17603a', onAccent: '#ffffff', bad: '#c0301c' },
  fonts: { body: 'mono', title: 'mono' }, radius: { control: 0, card: 0 }, sizes: { sm: 12, md: 13 } } }

const R = (name, ...m) => ({ name, marks: { a: m[0], b: m[1], c: m[2], d: m[3], e: m[4] } })
export const samples = {
  './work': [{ id: 'a', name: 'Essay 1', weight: 2 }, { id: 'b', name: 'Quiz', weight: 1 }, { id: 'c', name: 'Reading log', weight: 1 }, { id: 'd', name: 'Talk', weight: 2 }, { id: 'e', name: 'Term test', weight: 4 }],
  './pupils': [R('Abara, Chidi', 72, 81, 90, 68, 74), R('Berg, Sanna', 88, 92, 85, 90, 91), R('Castro, Inés', 65, 58, 70, null, 61), R('Dvorak, Petr', 45, 52, 60, 55, 43), R('Eriksen, Mads', 78, 70, null, 82, 69), R('Farouk, Leila', 94, 88, 95, 91, 97), R('Gupta, Rohan', 81, 77, 80, 74, 85), R('Hughes, Megan', 59, 66, 72, 63, 48), R('Ito, Haruka', 90, 95, 88, 79, 93), R('Jansen, Bram', 38, 49, 55, 60, 52), R('Keane, Aoife', 76, 84, 91, 88, 80), R('Lopes, Rita', 69, 73, 64, 70, 66), R('Moreau, Jules', 83, 61, 77, 85, 72), R('Novak, Ema', 55, 71, 68, 59, 64)] }

const PASS = 50
export default function MarkBook() {
  const work = useRecords('./work')
  const pupils = useRecords('./pupils', { sort: 'name' })
  const [cell, setCell] = useState(null)
  const [text, setText] = useState('')
  const [by, setBy] = useSaved('order', 'name')
  const [name, setName] = useState('')
  const [task, setTask] = useState('')
  const mean = p => { let s = 0, w = 0; for (const t of work) { const m = p.marks?.[t.id]; if (m != null) { s += m * t.weight; w += t.weight } } return w ? s / w : null }
  const rows = pupils.map(p => ({ ...p, mean: mean(p) })).sort((a, b) => by === 'name' ? a.name.localeCompare(b.name) : (b.mean ?? -1) - (a.mean ?? -1))
  const all = rows.map(r => r.mean).filter(m => m !== null), avg = all.length ? all.reduce((a, b) => a + b, 0) / all.length : 0
  const open = (p, t) => { setCell([p.id, t.id]); setText(String(p.marks?.[t.id] ?? '')) }
  const cur = cell && pupils.get(cell[0]), curT = cell && work.get(cell[1])
  const save = () => {
    if (!cur) return
    const n = text.trim() === '' ? null : Math.max(0, Math.min(100, Math.round(Number(text))))
    if (Number.isNaN(n)) return
    pupils.put(cur.id, { marks: { ...cur.marks, [cell[1]]: n } })
    const i = rows.findIndex(r => r.id === cur.id), next = rows[i + 1]
    if (next) open(next, curT); else setCell(null)
  }
  const RH = screen.narrow ? 40 : 30, CW = screen.narrow ? 78 : 96
  const bins = Array.from({ length: 10 }, (_, i) => all.filter(m => Math.min(9, Math.floor(m / 10)) === i).length), top = Math.max(1, ...bins)
  const Box = screen.narrow ? Col : Row
  return (
    <Box w="fill" minH={screen.height} align={screen.narrow ? 'stretch' : 'start'} gap={screen.narrow ? 20 : 40} pad={screen.narrow ? [12, 16] : [36, 30]}>
      <Col grow={!screen.narrow} gap={0}>
        <Row w="fill" h={48} gap={12}><Text size={20} weight={700} grow>Class 9B</Text><Choice value={by} options={[{ value: 'name', label: 'A to Z' }, { value: 'mean', label: 'By mark' }]} onChange={setBy} size="sm" /></Row>
        <Scroll dir="x" w="fill"><Col gap={0} w={screen.narrow ? 150 + CW * (work.length + 1) : 'fill'}>
          <Row w="fill" h={52} align="end" border="text" borders="b" borderW={2} pad={[0, 0, 6, 0]}>
            <Text w={screen.narrow ? 150 : 210} color="muted" size="sm">{pupils.length} pupils</Text>
            {work.map(t => <Col key={t.id} w={screen.narrow ? CW : undefined} grow={!screen.narrow} align="end" gap={0} pad={[0, 0, 0, 8]}><Text size="sm" weight={700} lines={1}>{t.name}</Text><Text size={11} color="muted">counts {t.weight}</Text></Col>)}
            <Text w={CW} align="end" weight={700}>Mean</Text>
          </Row>
          {rows.map((p, i) => (
            <Row key={p.id} w="fill" h={RH} bg={i % 2 ? undefined : 'raised'}>
              <Text w={screen.narrow ? 150 : 210} lines={1} onPress={() => cur?.id === p.id ? setCell(null) : work[0] && open(p, work[0])}> {p.name}</Text>
              {work.map(t => { const m = p.marks?.[t.id], on = cell?.[0] === p.id && cell?.[1] === t.id; return <Row key={t.id} w={screen.narrow ? CW : undefined} grow={!screen.narrow} h="fill" justify="end" border={on ? 'accent' : undefined} borderW={2} bg={on ? 'surface' : undefined} onPress={() => open(p, t)} label={`${p.name}, ${t.name}`}><Text color={m == null ? 'muted' : m < PASS ? 'bad' : 'text'} weight={m != null && m < PASS ? 700 : 400}>{m ?? '--'}</Text></Row> })}
              <Text w={CW} align="end" weight={700} color={p.mean !== null && p.mean < PASS ? 'bad' : 'text'}>{p.mean === null ? '--' : p.mean.toFixed(1)}</Text>
            </Row>
          ))}
          <Row w="fill" h={36} border="text" borders="t" borderW={2}>
            <Text w={screen.narrow ? 150 : 210} weight={700}> Class mean</Text>
            {work.map(t => { const l = pupils.map(p => p.marks?.[t.id]).filter(m => m != null); return <Text key={t.id} w={screen.narrow ? CW : undefined} grow={!screen.narrow} align="end">{l.length ? (l.reduce((a, b) => a + b, 0) / l.length).toFixed(1) : '--'}</Text> })}
            <Text w={CW} align="end" weight={700}>{avg.toFixed(1)}</Text>
          </Row>
        </Col></Scroll>
      </Col>
      <Col w={screen.narrow ? 'fill' : 250} gap={22} pad={screen.narrow ? 0 : [48, 0, 0, 0]}>
        {cur && curT ? <Col w="fill" gap={10} pad={14} bg="surface" border="accent" borderW={2}>
          <Text weight={700}>{cur.name}</Text><Text color="muted" size="sm">{curT.name}, out of 100</Text>
          <Row w="fill" gap={8}><Input grow type="number" value={text} onChange={setText} onEnter={save} placeholder="no mark" focus /><Button kind="primary" onPress={save}>Next</Button></Row>
          <Row gap={6} wrap><Button size="sm" onPress={() => work.put(curT.id, { weight: curT.weight % 6 + 1 })}>Counts {curT.weight}</Button><Button size="sm" kind="quiet" icon="trash" onPress={() => { work.remove(curT.id); setCell(null) }}>Column</Button><Button size="sm" kind="quiet" icon="trash" onPress={() => { pupils.remove(cur.id); setCell(null) }}>Pupil</Button></Row>
        </Col> : <Text color="muted" size="sm">Tap a mark to change it. Enter goes to the next pupil.</Text>}
        <Col w="fill" gap={6}>
          <Text weight={700} size="sm">How the class is spread</Text>
          <Draw w="fill" h={116}>{({ w }) => bins.map((n, i) => <Fragment key={i}><Rect x={i * w / 10 + 1} y={96 - n / top * 80} w={w / 10 - 2} h={Math.max(1, n / top * 80)} fill={i < 5 ? 'bad' : 'accent'} motion="smooth" />{n > 0 && <Label x={(i + 0.5) * w / 10} y={90 - n / top * 80} anchor="center" size={11}>{n}</Label>}<Label x={(i + 0.5) * w / 10} y={112} anchor="center" size={11} color="muted">{i * 10}</Label></Fragment>)}</Draw>
          <Text size="sm" color="muted">{all.filter(m => m < PASS).length} below the pass mark of {PASS}</Text>
        </Col>
        <Col w="fill" gap={8}>
          <Input value={name} onChange={setName} placeholder="Surname, first name" end={<Icon name="plus" label="Add pupil" onPress={() => { if (name.trim()) pupils.add({ name: name.trim(), marks: {} }); setName('') }} />} />
          <Input value={task} onChange={setTask} placeholder="New piece of work" end={<Icon name="plus" label="Add work" onPress={() => { if (task.trim()) work.add({ name: task.trim(), weight: 1 }); setTask('') }} />} />
        </Col>
      </Col>
    </Box>
  )
}
