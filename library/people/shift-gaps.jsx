export const page = { title: 'Shift gaps', icon: 'clock', about: 'A volunteer day where the holes are what you see', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#eceff1', line: '#c7ced3', text: '#0e1720', muted: '#55616c', accent: '#ff5a1f', onAccent: '#0e1720', bad: '#c22f0b' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 0, card: 0 }, sizes: { md: 15, sm: 14 } } }
export const samples = { './shifts': [['Door', 8, 11, 'Salma'], ['Door', 11, 14, 'Piotr'], ['Sorting', 7, 12, 'Nkechi'], ['Sorting', 8, 11, 'Owen'], ['Sorting', 13, 16, 'Lucía'], ['Counter', 9, 13, 'Haruto'], ['Counter', 9, 12, 'Bea'], ['Counter', 14, 17, 'Ravi'], ['Driving', 7, 10, 'Magda'], ['Driving', 12, 15, 'Tunde']].map(([job, from, to, who]) => ({ job, from, to, who })), './jobs': [['Door', 1, 8, 17], ['Sorting', 2, 7, 16], ['Counter', 2, 9, 17], ['Driving', 1, 7, 15]].map(([name, need, from, to]) => ({ id: name, name, need, from, to })) }
const A = 6, B = 20, hour = h => `${Math.floor(h)}:${h % 1 ? '30' : '00'}`

export default function Shifts() {
  const jobs = useRecords('./jobs'), shifts = useRecords('./shifts', { sort: 'from' }), small = screen.narrow
  const [title, setTitle] = useSaved('title', 'Food bank, Thursday')
  const [draft, setDraft] = useState(null)
  const [job, setJob] = useState(null)
  const side = small ? 0 : 190, W = small ? screen.width - 32 : screen.width - 96 - side, X = h => (h - A) / (B - A) * W, lane = small ? 44 : 50
  // Each job has as many lanes as it needs people; a helper takes the first lane that is free then.
  const lay = j => { const rows = Array.from({ length: j.need }, () => []); for (const s of shifts.filter(x => x.job === j.name)) { let r = rows.find(l => l.every(o => o.to <= s.from || o.from >= s.to)); if (!r) rows.push(r = []); r.push(s) } return rows }
  const holes = (j, row) => { const out = []; let at = j.from; for (const s of [...row].sort((a, b) => a.from - b.from)) { if (s.from > at) out.push([at, Math.min(s.from, j.to)]); at = Math.max(at, s.to) } if (at < j.to) out.push([at, j.to]); return out.filter(([a, b]) => b > a) }
  const all = jobs.flatMap(j => lay(j).slice(0, j.need).flatMap(r => holes(j, r).map(([from, to]) => ({ job: j.name, from, to })))), missing = all.reduce((a, h) => a + h.to - h.from, 0)
  const helped = Object.entries(shifts.reduce((o, s) => ({ ...o, [s.who]: (o[s.who] ?? 0) + s.to - s.from }), {})).sort((a, b) => b[1] - a[1])
  const save = () => { if (!draft.who.trim()) { app.notify('Who takes it?'); return } const { id, ...f } = draft; id ? shifts.put(id, f) : shifts.add({ ...f, who: f.who.trim() }); setDraft(null) }
  const saveJob = () => { const { id, ...f } = job, name = f.name.trim(); if (!name || (!id && jobs.get(name))) { app.notify('Give the job a name of its own'); return } jobs.put(id ?? name, { ...f, name: id ?? name }); setJob(null) }
  const span = (v, set) => <Row w="fill" gap={20}><Field w={140} label="From"><Stepper value={v.from} step={0.5} min={A} max={v.to - 0.5} onChange={from => set({ ...v, from })} /></Field><Field w={140} label="Until"><Stepper value={v.to} step={0.5} min={v.from + 0.5} max={B} onChange={to => set({ ...v, to })} /></Field></Row>
  return (
    <Col w="fill" minH={screen.height} gap={small ? 24 : 34} pad={small ? [16, 22] : [48, 40]}>
      <Row w="fill" gap={24} align="end" wrap={small}>
        <Text size={small ? 110 : 190} weight={700} leading={0.8} track={small ? -5 : -10} color={missing ? 'accent' : 'text'}>{missing}</Text>
        <Col grow gap={2} minW={small ? 200 : 0}><Text size={small ? 21 : 30} weight={600} leading={1.1}>{missing ? 'hours with nobody there' : 'gaps. Every hour is covered.'}</Text><Entry w="fill" value={title} onChange={setTitle} label="Which day" size={16} color="muted" /></Col>
        <Row gap={8}><Button kind="outline" size="lg" onPress={() => setJob({ name: '', need: 1, from: 9, to: 17 })}>Add a job</Button><Button kind="primary" size="lg" icon="plus" off={!jobs.length} onPress={() => setDraft({ job: jobs[0].name, from: 9, to: 12, who: '' })}>Add a helper</Button></Row>
      </Row>
      <Col gap={0} w="fill">
        <Row gap={0}><Col w={side} /><Draw w={W} h={24}>{Array.from({ length: small ? 8 : 15 }, (_, i) => { const h = A + i * (small ? 2 : 1); return <Label key={h} x={Math.max(6, Math.min(W - 8, X(h)))} y={16} anchor="center" size={small ? 12 : 13} color="muted">{h}</Label> })}</Draw></Row>
        {jobs.map(j => { const rows = lay(j), H = rows.length * lane + 14, name = <Col w={side || 'fill'} gap={0} pad={[0, small ? 10 : 14, 0, 0]} onPress={() => setJob(j)} label={`Change ${j.name}`}><Text size={small ? 18 : 22} weight={700} leading={1.15}>{j.name}</Text><Text color="muted" size="sm">{j.need} at a time, {hour(j.from)} to {hour(j.to)}</Text></Col>; return (
          <Col key={j.id} w="fill" gap={0} border="text" borders="t" borderW={2}>
            {small && name}
            <Row gap={0} align="start">{!small && name}
              <Stack w={W} h={H}>
                <Draw x={0} y={0} w={W} h={H}>{Array.from({ length: B - A + 1 }, (_, i) => <Line key={i} x1={Math.min(W - .5, X(A + i))} x2={Math.min(W - .5, X(A + i))} y1={0} y2={H} stroke="line" strokeW={1} opacity={0.6} />)}</Draw>
                {rows.map((r, k) => <Fragment key={k}>
                  {k < j.need && holes(j, r).map(([a, b]) => { const w = X(b) - X(a); return <Stack key={a} x={X(a)} y={8 + k * lane} w={w} h={lane - 6} align="center" justify="center" onPress={() => setDraft({ job: j.name, from: a, to: b, who: '' })} label={`${j.name} needs someone, ${hour(a)} to ${hour(b)}`} hover={{ opacity: 0.75 }}>
                    <Draw x={0} y={0} w={w} h={lane - 6}><Rect x={0} y={0} w={w} h={lane} fill="accent/15" />{Array.from({ length: Math.ceil((w + lane) / 9) }, (_, i) => <Line key={i} x1={i * 9} y1={0} x2={i * 9 - lane} y2={lane} stroke="accent" strokeW={1.6} />)}</Draw>{w > 60 && <Row h={24} pad={[8, 0]} bg="bg"><Text size={14} weight={700}>{b - a} h</Text></Row>}</Stack> })}
                  {r.map(s => <Row key={s.id} x={X(s.from) + 1} y={8 + k * lane} w={X(s.to) - X(s.from) - 2} h={lane - 6} pad={[small ? 6 : 12, 0]} gap={8} bg="text" onPress={() => setDraft(s)} label={`${s.who}, ${j.name}, ${hour(s.from)} to ${hour(s.to)}`} motion="smooth"><Text weight={600} color="bg" lines={1} grow size={small ? 13 : 15}>{s.who}</Text>{!small && s.to - s.from > 2 && <Text size="sm" color="bg" opacity={0.7}>{hour(s.from)}</Text>}</Row>)}
                </Fragment>)}
              </Stack></Row></Col>) })}
        {!jobs.length && <Text size={18}>Name the first job, then say how many it needs.</Text>}
      </Col>
      <Row w="fill" gap={small ? 14 : 26} wrap>{helped.map(([n, h]) => <Text key={n}><Text weight={700}>{n}</Text> {h} h</Text>)}</Row>
      {draft && <Dialog title={draft.id ? draft.who : `A helper for ${draft.job.toLowerCase()}`} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { shifts.remove(draft.id); setDraft(null) }}>Cannot come</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Field label="Name" value={draft.who} onChange={who => setDraft({ ...draft, who })} focus /><Row wrap gap={6}>{jobs.map(j => <Button key={j.id} kind={draft.job === j.name ? 'primary' : 'outline'} onPress={() => setDraft({ ...draft, job: j.name })}>{j.name}</Button>)}</Row>{span(draft, setDraft)}</Dialog>}
      {job && <Dialog title={job.id ? job.name : 'A new job'} onClose={() => setJob(null)} actions={<>{job.id && <Button kind="danger" onPress={() => { shifts.filter(s => s.job === job.name).forEach(s => shifts.remove(s.id)); jobs.remove(job.id); setJob(null) }}>Remove job</Button>}<Button kind="primary" onPress={saveJob}>Save</Button></>}>
        {!job.id && <Field label="What needs doing" value={job.name} onChange={name => setJob({ ...job, name })} focus />}<Field label="People at a time"><Stepper value={job.need} min={1} max={6} onChange={need => setJob({ ...job, need })} /></Field>{span(job, setJob)}</Dialog>}
    </Col>)
}
