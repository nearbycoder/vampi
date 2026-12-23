export const page = { title: 'Plain ink', icon: 'pen', about: 'One paragraph at a time, and a goal for the day', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f2f2f0', line: '#e2e2df', text: '#0a0a0a', muted: '#767672', accent: '#0a0a0a', onAccent: '#ffffff' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 0, card: 0 } } }
export const samples = {
  './pieces': [
    { title: 'The keeper of the lock', edited: today(), paras: ['Nobody had told the new lock-keeper about the eels.', 'They came up in October, on the first night of real rain, and by morning the grass between the cottage and the water was silver with them. She stood at the door in her socks and counted until she lost her place.', 'In the ledger her predecessor had written only: eels, as usual.'] },
    { title: 'Notes for a talk on maps', edited: today(-3), paras: ['Every map is an argument about what may be left out.'] } ],
  './days': [820, 0, 412, 655, 503, 0, 238, 710, 540, 90, 604, 377, 512].map((words, i) => ({ id: today(i - 13), words })).concat([{ id: today(), words: 186 }]) }
const count = t => t.split(/\s+/).filter(Boolean).length

export default function PlainInk() {
  const pieces = useRecords('./pieces').by('-edited'), days = useRecords('./days')
  const [goal, setGoal] = useSaved('goal', 500)
  const [open, setOpen] = useSaved('open', null)
  const [at, setAt] = useState(null)
  const [list, setList] = useState(false)
  const piece = pieces.get(open) ?? pieces[0], paras = piece?.paras ?? [''], here = Math.min(at ?? paras.length - 1, paras.length - 1)
  const wide = Math.min(660, screen.width - 48), size = screen.narrow ? 19 : 22, done = days.get(today())?.words ?? 0
  const save = f => piece ? pieces.put(piece.id, { ...f, edited: today() }) : setOpen(pieces.add({ title: '', paras: [''], edited: today(), ...f }))
  // Two returns end a paragraph; the pen moves to the new one.
  const write = v => {
    const cut = v.split(/\n\s*\n/), next = paras.toSpliced(here, 1, ...cut), more = count(next.join(' ')) - count(paras.join(' '))
    save({ paras: next })
    if (more) days.put(today(), { words: Math.max(0, done + more) })
    if (cut.length > 1) setAt(here + cut.length - 1)
  }
  const start = () => { setOpen(pieces.add({ title: '', paras: [''], edited: today() })); setAt(null); setList(false) }
  const step = by => setAt(Math.max(0, Math.min(paras.length - 1, here + by)))
  const month = Array.from({ length: 14 }, (_, i) => days.get(today(i - 13))?.words ?? 0), top = Math.max(goal * 1.4, ...month)
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between">
      <Draw w="fill" h={5}>{({ w }) => <Rect x={0} y={0} w={w * Math.min(1, done / goal)} h={5} fill="text" motion="smooth" />}</Draw>
      <Col w={wide} minH={screen.height - 170} gap={size} pad={[screen.narrow ? 40 : 88, 0, 40, 0]}>
        <Entry value={piece?.title ?? ''} onChange={title => save({ title })} placeholder="Untitled" label="Title" size={screen.narrow ? 23 : 38} weight={600} />
        {paras.map((p, i) => i === here
          ? <Entry key={i} focus value={p} onChange={write} onEnter={() => p.trim() && write(p + '\n\n')} lines={Math.max(2, p.split('\n').reduce((n, l) => n + Math.ceil((l.length + 1) / (wide / size / (screen.narrow ? 0.56 : 0.48))), 0))} size={size} label="Paragraph" placeholder="Begin." />
          : <Text key={i} size={size} leading={1.45} color="#a3a39f" hover={{ color: 'text' }} onPress={() => setAt(i)}>{p || '¶'}</Text>)}
        <Row gap={18} h={40}>
          <Text size={14} color="muted" onPress={() => { save({ paras: paras.toSpliced(here + 1, 0, '') }); setAt(here + 1) }}>New paragraph</Text>
          {here > 0 && <Text size={14} color="muted" onPress={() => step(-1)}>Up</Text>}
          {here < paras.length - 1 && <Text size={14} color="muted" onPress={() => step(1)}>Down</Text>}
          {paras.length > 1 && <Text size={14} color="muted" onPress={() => { save({ paras: paras.toSpliced(here, 1) }); setAt(Math.max(0, here - 1)) }}>Strike out</Text>}
        </Row>
      </Col>
      <Row w="fill" pad={screen.narrow ? [24, 16] : [48, 28]} gap={24} align="end" wrap={screen.narrow}>
        <Col gap={0} grow minW={150}>
          <Row gap={6} align="baseline"><Text size={screen.narrow ? 32 : 40} leading={1} weight={600}>{done}</Text><Text color="muted" size={15}>of</Text>
            <Entry type="number" w={64} size={15} value={String(goal)} onChange={v => setGoal(Math.max(50, Math.round(+v) || 50))} label="Words a day" color="muted" /></Row>
          <Text size={14} color="muted">{done >= goal ? 'Enough for today' : `${goal - done} words to go`}</Text>
        </Col>
        <Draw w={14 * 9} h={42} label="Words on the last fourteen days">
          {month.map((n, i) => <Line key={i} x1={4 + i * 9} x2={4 + i * 9} y1={41} y2={41 - Math.max(1, n / top * 40)} stroke={i === 13 ? 'text' : n >= goal ? '#6f6f6b' : '#cfcfcb'} strokeW={3} cap="butt" />)}
          <Line x1={0} x2={126} y1={41 - goal / top * 40} y2={41 - goal / top * 40} stroke="text" strokeW={0.6} dash={[2, 3]} />
        </Draw>
        <Button kind="outline" onPress={() => setList(true)}>{pieces.length} {pieces.length === 1 ? 'piece' : 'pieces'}</Button>
      </Row>
      {list && (
        <Sheet title="Pieces" onClose={() => setList(false)}>
          {pieces.map(p => (
            <Row key={p.id} w="fill" gap={8} pad={[0, 10]} border="line" borders="b">
              <Col grow onPress={() => { setOpen(p.id); setAt(null); setList(false) }}><Text size={18} weight={p.id === piece?.id ? 700 : 400}>{p.title || 'Untitled'}</Text><Text size={13} color="muted">{count(p.paras.join(' '))} words, {p.edited}</Text></Col>
              <Button kind="quiet" icon="trash" label={`Remove ${p.title || 'Untitled'}`} onPress={() => pieces.remove(p.id)} />
            </Row>))}
          <Button kind="primary" onPress={start}>Begin another</Button>
        </Sheet>)}
    </Col>
  )
}
