export const page = { title: 'Night train', icon: 'bed', about: 'Berths, stops in the dark and when to wake', style: {
  dark: true, colors: { bg: '#0c1233', surface: '#161e4a', raised: '#202a61', line: '#38427f', text: '#f8ecd2', muted: '#a3a9d6', accent: '#f4b860', onAccent: '#2a1a02', good: '#8ed6b0', bad: '#ff8f86' },
  fonts: { body: 'geo', title: 'didone' }, radius: { control: 20, card: 14 } } }
export const samples = {
  './stops': [['Halvorsund', 1325, 1325], ['Eidsberg', 1392, 1395], ['Lindqvist', 1470, 1482], ['Border halt', 1561, 1596], ['Rosenau', 1688, 1692], ['Marienfels', 1765, 1770], ['Vell Junction', 1838, 1841], ['Avel Central', 1912, 1912]].map(([name, arr, dep], n) => ({ name, arr, dep, n })),
  './berths': [{ id: '61', name: 'Ines' }, { id: '65', name: 'Tomas' }] }
const hm = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m) % 60).padStart(2, '0')}`, span = m => `${Math.floor(Math.round(m) / 60)} h ${String(Math.round(m) % 60).padStart(2, '0')}`
const BERTHS = [['61', 'Lower'], ['62', 'Lower'], ['63', 'Middle'], ['64', 'Middle'], ['65', 'Upper'], ['66', 'Upper']]
const mins = s => { const m = String(s).match(/^(\d{1,2}):?(\d\d)$/); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] + (+m[1] < 14 ? 1440 : 0) : null }

export default function Night() {
  const stops = useRecords('./stops', { sort: 'arr' }), berths = useRecords('./berths'), small = screen.narrow
  const [off, setOff] = useSaved('off', 's8')
  const [bed, setBed] = useSaved('bed', 1410)
  const [lead, setLead] = useSaved('lead', 35)
  const [who, setWho] = useState(null)
  const [draft, setDraft] = useState(null)
  const first = stops[0]?.dep ?? 1320, last = stops.at(-1)?.arr ?? 1900, mine = stops.get(off) ?? stops.at(-1), wake = (mine?.arr ?? last) - lead, asleep = Math.max(0, wake - bed), woken = stops.filter(s => s.arr > bed && s.arr < wake)
  const W = screen.width, pad = small ? 26 : 70, H = small ? 300 : 330, ground = H - 58, x = m => pad + (m - first) / Math.max(1, last - first) * (W - pad * 2), moon = m => { const t = (m - first) / Math.max(1, last - first); return [x(m), ground - 50 - Math.sin(t * Math.PI) * (H - 150)] }
  const slide = e => setBed(Math.round(Math.max(first, Math.min(wake - 30, first + (e.x - pad) / (W - pad * 2) * (last - first))) / 5) * 5)
  const save = () => { const a = mins(draft.arr), d = mins(draft.dep || draft.arr); if (!draft.name.trim() || a === null || d === null) { app.notify('A stop needs a name and a time such as 02:40'); return } stops.put(draft.id ?? `t${now()}`, { name: draft.name.trim(), arr: a, dep: Math.max(a, d) }); setDraft(null) }
  const [mx, my] = moon((bed + wake) / 2)
  return (
    <Col w="fill" gap={0}>
      <Row w="fill" pad={small ? [20, 22] : [70, 40]} gap={small ? 18 : 40} align="end" wrap={small}>
        <Col grow gap={6} minW={small ? 340 : 0}><Text font="title" size={small ? 46 : 74} leading={1} weight={500}>{span(asleep)} min asleep</Text>
          <Text size={17} color="muted">{stops[0]?.name ?? 'Start'} to {mine?.name ?? 'the end'}. {woken.length ? `You sleep through ${woken.length} stops, the longest at ${[...woken].sort((a, b) => (b.dep - b.arr) - (a.dep - a.arr))[0].name}.` : 'No stops while you sleep.'}</Text></Col>
        <Col w="hug" gap={0} align={small ? 'start' : 'end'}><Text color="muted" size={16}>Alarm at</Text><Text size={52} weight={600} leading={1} color="accent">{hm(wake)}</Text></Col>
      </Row>
      <Draw w={W} h={H} onDrag={slide} onPress={slide} label="The night. Drag to set when you go to sleep" cursor="ew-resize">
        <Rect x={0} y={0} w={W} h={H} fill={{ from: '#0c1233', via: '#1b2259', to: '#4b3a6e' }} />
        {Array.from({ length: 60 }, (_, i) => <Circle key={i} cx={Math.abs(Math.sin(i * 91.7) * 9301 % 1) * W} cy={Math.abs(Math.sin(i * 47.3) * 7919 % 1) * (ground - 50)} r={i % 7 ? 0.9 : 1.7} fill="text" opacity={0.25 + (i % 5) * 0.12} />)}
        <Circle cx={mx} cy={my} r={small ? 20 : 30} fill="#f8ecd2" /><Circle cx={mx + (small ? 8 : 12)} cy={my - 5} r={small ? 17 : 26} fill="#141b48" />
        <Path d={`M0 ${ground}` + Array.from({ length: 21 }, (_, i) => `L${W * i / 20} ${ground - 14 - Math.abs(Math.sin(i * 1.7)) * 42}`).join('') + `L${W} ${ground}Z`} fill="#10163c" />
        <Rect x={0} y={ground} w={W} h={H - ground} fill="#080c25" />
        <Rect x={x(bed)} y={ground - 22} w={Math.max(4, x(wake) - x(bed))} h={22} r={11} fill="accent" opacity={0.92} />{x(wake) - x(bed) > 120 && <Label x={(x(bed) + x(wake)) / 2} y={ground - 6} anchor="center" size={14} weight={600} color="onAccent">{hm(bed)} to {hm(wake)}</Label>}
        <Line x1={0} x2={W} y1={ground + 6} y2={ground + 6} stroke="muted" strokeW={2} />
        {stops.map((s, i) => <Fragment key={s.id}><Circle cx={x(s.arr)} cy={ground + 6} r={s === mine ? 8 : 5} fill={s === mine ? 'accent' : 'bg'} stroke={s === mine ? 'accent' : 'text'} strokeW={2} />{(!small || i % 2 === 1 || !i) && <Label x={x(s.arr)} y={ground + 32} anchor="center" size={small ? 12 : 14} color={s === mine ? 'accent' : 'muted'}>{hm(s.arr)}</Label>}</Fragment>)}
        <Circle cx={x(bed)} cy={ground - 11} r={15} fill="text" stroke="bg" strokeW={3} />
      </Draw>
      <Grid cols={small ? 1 : ['fill', 400]} gap={small ? 32 : 70} pad={small ? [20, 28] : [70, 36]}>
        <Col gap={0}>
          {stops.map(s => { const night = s.arr > bed && s.arr < wake; return <Row key={s.id} w="fill" minH={44} gap={14} border="line/60" borders="b" onPress={() => setOff(s.id)} label={`Get off at ${s.name}`} hover={{ bg: 'surface' }}>
            <Text w={52} size={16} color={night ? 'muted' : 'text'}>{hm(s.arr)}</Text><Text grow size={17} weight={s === mine ? 600 : 400} color={s === mine ? 'accent' : night ? 'muted' : 'text'}>{s.name}</Text>
            {night && <Icon name="moon" size={15} color="muted" />}{s.dep - s.arr > 5 && <Text color="muted">{s.dep - s.arr} min stop</Text>}<Icon name="edit" size={15} color="muted" label={`Change ${s.name}`} onPress={() => setDraft({ ...s, arr: hm(s.arr), dep: hm(s.dep) })} /></Row> })}
          <Row pad={[0, 14]}><Button icon="plus" onPress={() => setDraft({ name: '', arr: '', dep: '' })}>Add a stop</Button></Row>
        </Col>
        <Col gap={20}>
          <Row w="fill"><Text grow size={16}>Minutes to wash and pack</Text><Stepper value={lead} min={5} max={120} step={5} onChange={setLead} /></Row>
          <Stack w="fill" h={310} bg="surface" radius={[40, 40, 10, 10]} border="line" borderW={2} clip>
            <Col w="fill" h={306} align="center" justify="center"><Col w={small ? 88 : 104} h={210} radius={16} bg="#0a0f2b" border="line" borderW={3} /></Col>
            {BERTHS.map(([n, place], i) => { const b = berths.get(n), w = small ? (screen.width - 44 - 112) / 2 : 134; return <Col key={n} x={i % 2 ? (small ? screen.width - 44 - w : 396 - w) : 0} y={210 - Math.floor(i / 2) * 84} w={w} h={62} pad={[14, 8]} gap={0} bg={b ? 'accent' : 'raised'} radius={i % 2 ? [12, 0, 0, 12] : [0, 12, 12, 0]} onPress={() => b ? berths.remove(n) : setWho(n)} label={`Berth ${n}, ${b ? b.name : 'free'}`} motion="smooth">
              <Text weight={600} size={17} color={b ? 'onAccent' : 'text'} lines={1}>{b?.name ?? n}</Text><Text size="sm" color={b ? 'onAccent' : 'muted'}>{b ? `${n}, ${place.toLowerCase()}` : place}</Text></Col> })}
          </Stack>
          {who && <Input focus placeholder={`Who sleeps in ${who}?`} onEnter={v => { if (v.trim()) berths.put(who, { name: v.trim() }); setWho(null) }} />}
        </Col>
      </Grid>
      {draft && <Dialog title={draft.id ? 'Change stop' : 'New stop'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { stops.remove(draft.id); setDraft(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Field label="Station" value={draft.name} onChange={v => setDraft({ ...draft, name: v })} focus /><Row w="fill" gap={12}><Field grow label="Arrives" value={draft.arr} onChange={v => setDraft({ ...draft, arr: v })} placeholder="02:40" /><Field grow label="Leaves" value={draft.dep} onChange={v => setDraft({ ...draft, dep: v })} placeholder="02:46" /></Row></Dialog>}
    </Col>
  )
}
