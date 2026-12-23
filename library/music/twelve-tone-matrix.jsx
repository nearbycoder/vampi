export const page = { title: 'Twelve tone matrix', icon: 'table', about: 'One row, and the forty-eight forms it hides', style: {
  dark: false, colors: { bg: '#efefec', surface: '#ffffff', raised: '#e0e0db', line: '#c9c9c2', text: '#191317', muted: '#6b6267', accent: '#8b1e3f', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'didone' }, radius: { control: 0, card: 0 } } }
const NOTES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
export const samples = { './rows': [{ name: 'Study in fourths', row: [0, 5, 10, 3, 8, 1, 6, 11, 4, 9, 2, 7] }, { name: 'Row for the quartet', row: [4, 5, 7, 1, 6, 3, 8, 2, 11, 0, 9, 10] }, { name: 'All eleven steps', row: [0, 11, 1, 10, 2, 9, 3, 8, 4, 7, 5, 6] }] }
// Twelve tones of one ink, paper to plum, so that a pitch is seen as well as read.
const mix = p => { const k = p / 11, a = [247, 238, 226], b = [76, 18, 46]; return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join('') }, on = p => p > 5 ? '#fdf6ee' : '#2b1019'
const FORMS = { P: 'Prime', R: 'Reversed', I: 'Mirrored', RI: 'Both' }

export default function TwelveToneMatrix() {
  const rows = useRecords('./rows'), n = screen.narrow, Box = n ? Col : Row, size = n ? 362 : 684
  const [row, setRow] = useSaved('row', samples['./rows'][1].row)
  const [form, setForm] = useState({ kind: 'P', i: 0 })
  const [name, setName] = useState('')
  const full = row.length === 12, cell = (r, c) => (row[0] - row[r] + row[c] + 24) % 12, across = form.kind === 'P' || form.kind === 'R', back = form.kind[0] === 'R'
  const line = full ? Array.from({ length: 12 }, (_, i) => { const k = back ? 11 - i : i; return across ? cell(form.i, k) : cell(k, form.i) }) : row
  const steps = line.slice(1).map((p, i) => (p - line[i] + 12) % 12), all = full && new Set(steps).size === 11, here = rows.find(r => r.row.join() === row.join())
  const press = p => setRow(row.includes(p) ? row.slice(0, row.indexOf(p)) : [...row, p])
  const pick = e => { const c = Math.min(11, Math.floor(e.x / e.w * 12)), r = Math.min(11, Math.floor(e.y / e.h * 12)); setForm(f => across ? { kind: f.kind, i: r } : { kind: f.kind, i: c }) }
  const number = full ? (across ? cell(form.i, 0) : cell(0, form.i)) : 0
  return (
    <Box w="fill" minH={screen.height} gap={n ? 18 : 52} pad={n ? [14, 18] : [56, 0]} align="center" justify={n ? 'start' : 'center'}>
      {full ? <Draw w={size} h={size} cursor="pointer" label="Matrix" onPress={pick}>
        {Array.from({ length: 144 }, (_, k) => { const r = Math.floor(k / 12), c = k % 12, s = size / 12, p = cell(r, c), lit = across ? r === form.i : c === form.i; return <Fragment key={k}><Rect x={c * s} y={r * s} w={s + 0.5} h={s + 0.5} fill={mix(p)} opacity={lit ? 1 : 0.8} />{(lit || !n) && <Label x={(c + 0.5) * s} y={(r + 0.5) * s} anchor="center" base="middle" size={n ? 13 : lit ? 19 : 14} weight={lit ? 700 : 400} color={on(p)}>{NOTES[p]}</Label>}</Fragment> })}
        <Rect x={across ? 1.5 : form.i * size / 12} y={across ? form.i * size / 12 : 1.5} w={across ? size - 3 : size / 12} h={across ? size / 12 : size - 3} stroke="accent" strokeW={3} />
      </Draw> : <Col w={size} h={n ? 240 : size} bg="surface" border="line" align="center" justify="center" gap={6}><Text font="title" size={n ? 60 : 120} leading={1}>{12 - row.length}</Text><Text color="muted">{row.length === 11 ? 'tone is' : 'tones are'} still missing</Text></Col>}
      <Col grow={!n} w={n ? 'fill' : undefined} gap={n ? 18 : 26}>
        <Col gap={2}><Text font="title" size={n ? 34 : 46} leading={1.1}>{full ? `${form.kind}${number}` : 'A new row'}</Text><Text color="muted">{full ? `${FORMS[form.kind]}, ${back ? 'ending' : 'starting'} on ${NOTES[number]}${all ? '. Every interval once' : ''}` : 'Press each of the twelve tones once'}</Text></Col>
        {full && <Row w="fill" gap={0} border="text">{Object.keys(FORMS).map(k => <Col key={k} grow h={42} align="center" justify="center" bg={form.kind === k ? 'text' : undefined} onPress={() => setForm({ kind: k, i: form.i })} label={FORMS[k]}><Text size={n ? 13 : 14} weight={600} lines={1} color={form.kind === k ? 'surface' : 'text'}>{FORMS[k]}</Text></Col>)}</Row>}
        <Draw w="fill" h={150} label="The row as a line">{({ w }) => { const g = w / 12, y = p => 128 - p * 9.6; return <>{[0, 6, 11].map(p => <Line key={p} x1={0} x2={w} y1={y(p)} y2={y(p)} stroke="line" strokeW={1} dash={[2, 4]} />)}
          <Path d={line.map((p, i) => `${i ? 'L' : 'M'}${(i + 0.5) * g} ${y(p)}`).join('') || 'M0 0'} stroke="accent" strokeW={2} />{line.map((p, i) => <Circle key={i} cx={(i + 0.5) * g} cy={y(p)} r={5} fill="accent" />)}{steps.map((s, i) => <Label key={i} x={(i + 1) * g} y={148} anchor="center" size={12} color="muted">{s}</Label>)}</> }}</Draw>
        <Grid cols={6} gap={4}>{NOTES.map((x, p) => { const at = row.indexOf(p); return <Col key={x} h={n ? 50 : 54} align="center" justify="center" gap={0} bg={at < 0 ? 'surface' : mix(p)} border={at < 0 ? 'line' : mix(p)} onPress={() => press(p)} label={x}><Text weight={600} color={at < 0 ? 'text' : on(p)}>{x}</Text><Text size={11} color={at < 0 ? 'muted' : on(p)}>{at < 0 ? '-' : at + 1}</Text></Col> })}</Grid>
        <Row w="fill" gap={6}><Button onPress={() => { setRow([]); setForm({ kind: 'P', i: 0 }) }}>Start over</Button><Button onPress={() => setRow([...NOTES.keys()].map(p => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map(x => x[1]))}>Draw lots</Button></Row>
        {full && !here && <Row w="fill" gap={6}><Input grow placeholder="Name this row" value={name} onChange={setName} onEnter={() => { rows.add({ name: name || 'Untitled', row }); setName('') }} /><Button kind="primary" onPress={() => { rows.add({ name: name || 'Untitled', row }); setName('') }}>Keep</Button></Row>}
        <Col w="fill" gap={0}>{rows.map(r => <Row key={r.id} w="fill" h={36} border="line" borders="t" onPress={() => { setRow(r.row); setForm({ kind: 'P', i: 0 }) }} label={r.name}><Text grow lines={1} weight={r.id === here?.id ? 700 : 400}>{r.name}</Text>{r.id === here?.id && <Icon name="trash" size={15} color="muted" label="Remove this row" onPress={() => rows.remove(r.id)} />}</Row>)}</Col>
      </Col>
    </Box>
  )
}
