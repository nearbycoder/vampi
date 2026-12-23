export const page = { title: 'Launch cards', icon: 'rocket', about: 'Deploy checks read aloud, as pilots do', style: {
  dark: false, colors: { bg: '#2f3a35', surface: '#f6c915', raised: '#e4b800', line: '#1a1a12', text: '#17170f', muted: '#5b4f0c', accent: '#17170f', onAccent: '#f6c915', good: '#0f5c33', bad: '#a81d12' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 13, sm: 15, md: 18, lg: 21, xl: 28, title: 36, hero: 64 }, radius: { control: 4, card: 10 }, control: { h: 40, touch: 48, pad: 18 } } }
export const samples = {
  './checks': [['Before', 'Tests', 'all green on main'], ['Before', 'Migrations', 'run on a copy, timed'], ['Before', 'Backup', 'taken today, restored once'], ['Before', 'On-call', 'named and awake'], ['Before', 'Support', 'told what changes'], ['Release', 'Traffic to new hosts', '5 %, then wait 10 min'], ['Release', 'Error rate', 'below 0.2 %'], ['Release', 'Traffic to new hosts', '100 %'], ['Release', 'Queue length', 'falling'], ['After', 'Sign in and buy once', 'by hand'], ['After', 'Release notes', 'published'], ['After', 'Old hosts', 'off after one hour'], ['Abort', 'Traffic', 'back to old hosts'], ['Abort', 'Migration', 'reversed if it was run'], ['Abort', 'Team', 'told in the release room']].map(([card, say, answer], n) => ({ card, say, answer, n })),
  './flights': [{ name: '4.1.7', day: '2026-12-12', took: 41, end: 'released' }, { name: '4.1.6', day: '2026-12-03', took: 18, end: 'aborted at Error rate' }, { name: '4.1.5', day: '2026-11-26', took: 36, end: 'released' }] }
const CARDS = ['Before', 'Release', 'After', 'Abort']

export default function LaunchCards() {
  const n = screen.narrow, checks = useRecords('./checks').by('n'), flights = useRecords('./flights')
  const [run, setRun] = useSaved('run', { name: '4.2.0', start: null, done: {} })
  const [card, setCard] = useSaved('card', 'Before')
  const [edit, setEdit] = useState(false)
  const [word, setWord] = useState('')
  const time = useNow(1000), abort = card === 'Abort', list = checks.filter(c => c.card === card), ordered = checks.filter(c => c.card !== 'Abort'), next = list.find(c => !run.done[c.id]), did = ordered.filter(c => run.done[c.id]).length
  const mins = ms => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`, hm = t => { const d = new Date(t); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }
  const tick = c => { const done = { ...run.done }; if (done[c.id]) delete done[c.id]; else done[c.id] = now(); setRun({ ...run, done, start: run.start ?? now() }); const left = list.some(x => !done[x.id]), i = CARDS.indexOf(card); if (!left && i < 2) setCard(CARDS[i + 1]) }
  const end = how => { const stop = ordered.find(c => !run.done[c.id]); flights.add({ name: run.name || 'no name', day: today(), took: run.start ? Math.max(1, Math.round((now() - run.start) / 60000)) : 0, end: how ? 'released' : `aborted${stop ? ` at ${stop.say}` : ''}` }); setRun({ name: '', start: null, done: {} }); setCard('Before') }
  const add = () => { const [say, ...a] = word.split(':'); if (say.trim()) checks.add({ card, say: say.trim(), answer: a.join(':').trim() || 'checked', n: Math.max(0, ...checks.map(c => c.n)) + 1 }); setWord('') }
  const move = (c, d) => { const i = list.indexOf(c), o = list[i + d]; if (o) { checks.put(c.id, { n: o.n }); checks.put(o.id, { n: c.n }) } }
  useKey('space', () => next && !edit && tick(next))
  return (
    <Row w="fill" minH={screen.height} pad={n ? [10, 14] : 32} gap={n ? 16 : 32} align="start" wrap={n}>
      <Col w={n ? '100%' : undefined} grow={!n} maxW={n ? undefined : 760} gap={0}>
        <Row gap={4} pad={[n ? 8 : 24, 0]} align="end">{CARDS.map(k => <Row key={k} h={k === card ? 46 : 40} pad={[n ? 12 : 22, 0]} radius={[8, 8, 0, 0]} bg={k === 'Abort' ? 'bad' : k === card ? 'surface' : 'raised'} label={k} onPress={() => setCard(k)}><Text size={n ? 'md' : 'lg'} weight={600} color={k === 'Abort' ? '#ffffff' : k === card ? 'text' : 'muted'}>{k}</Text></Row>)}</Row>
        <Col w="fill" bg={abort ? 'bad' : 'surface'} radius="card" pad={n ? [14, 18] : [34, 26]} gap={0} color={abort ? '#ffffff' : 'text'}>
          <Row w="fill" gap={12} pad={[0, 0, 12, 0]} border={abort ? '#ffffff' : 'line'} borders="b" borderW={3}><Text size="xl" weight={700} grow>{abort ? 'Abort the release' : card === 'Release' ? 'During the release' : `${card} the release`}</Text><Button size="sm" kind="outline" border={abort ? '#ffffff' : 'line'} color={abort ? '#ffffff' : 'text'} onPress={() => setEdit(!edit)}>{edit ? 'Done' : 'Change'}</Button></Row>
          {list.map((c, i) => { const done = run.done[c.id], me = !edit && c === next, ink = me ? (abort ? 'bad' : 'onAccent') : abort ? '#ffffff' : 'text'; return (
            <Row key={c.id} w="fill" minH={me ? (n ? 74 : 96) : n ? 48 : 68} gap={n ? 8 : 14} pad={[me ? 16 : 4, 6]} bg={me ? (abort ? '#ffffff' : 'accent') : undefined} radius={me ? 4 : 0} motion="smooth" label={c.say} onPress={edit ? undefined : () => tick(c)}>
              {edit ? <><Entry grow label="Check" value={c.say} onChange={v => checks.put(c.id, { say: v })} weight={600} color={ink} /><Entry grow label="Answer" value={c.answer} onChange={v => checks.put(c.id, { answer: v })} color={ink} /><Icon name="arrow-up" size={18} color={ink} label={`Move ${c.say} up`} onPress={() => move(c, -1)} /><Icon name="close" size={18} color={ink} label={`Remove ${c.say}`} onPress={() => checks.remove(c.id)} /></> : <>
                <Text size={me ? (n ? 22 : 30) : n ? 18 : 22} weight={600} color={ink} strike={!!done} maxW={n ? 170 : 400}>{c.say}</Text>
                <Draw grow h={6}>{({ w }) => <Line x1={2} y1={3} x2={w - 2} y2={3} stroke={ink} strokeW={2} dash={[0.1, 8]} />}</Draw>
                <Text size={me ? (n ? 18 : 24) : n ? 16 : 20} weight={me ? 600 : 500} color={ink} align="end" maxW={n ? 140 : 300}>{done ? hm(done) : c.answer}</Text></>}
            </Row>) })}
          {!list.length && <Text w="100%" align="center">This card has no checks yet.</Text>}
          {edit && <Entry w="fill" h={46} label="New check" placeholder="Check: answer" value={word} onChange={setWord} onEnter={add} color={abort ? '#ffffff' : 'text'} border={abort ? '#ffffff' : 'line'} pad={[12, 0]} />}
        </Col>
      </Col>
      <Styled with={{ colors: { text: '#f2efdf', muted: '#b9c2b4', line: '#56655c', accent: '#f6c915', onAccent: '#17170f', raised: '#3d4a44' } }}>
        <Col w={n ? '100%' : 330} gap={n ? 16 : 22} pad={n ? 6 : [46, 0, 0, 0]}>
          <Col w="fill" gap={0}><Text size="sm" color="muted">Release</Text><Entry w="fill" label="Name of the release" placeholder="4.2.0" value={run.name} onChange={v => setRun({ ...run, name: v })} size={n ? 44 : 64} weight={700} color="text" pad={0} /></Col>
          <Row w="fill" gap={28}><Col gap={0}><Text size="sm" color="muted">Checked</Text><Text size="xl" weight={600} color="text">{did} of {ordered.length}</Text></Col><Col gap={0}><Text size="sm" color="muted">Since the first check</Text><Text size="xl" weight={600} color="text">{run.start ? mins(time - run.start) : 'not begun'}</Text></Col></Row>
          <Text color="muted">{abort ? 'Read each line, do it, press it. Then close the release.' : next ? `Read “${next.say}” aloud, wait for the answer, then press it${n ? '' : ' or the space bar'}.` : 'This card is complete.'}</Text>
          <Row gap={8} wrap><Button kind="primary" off={did < ordered.length || !ordered.length} onPress={() => end(true)}>Released</Button><Button kind="outline" color="text" off={!run.start} onPress={() => end(false)}>Aborted</Button></Row>
          <Col w="fill" gap={0} border="line" borders="t">{flights.toSorted((a, b) => b.day.localeCompare(a.day)).slice(0, 8).map(f => <Row key={f.id} w="fill" minH={44} gap={10} border="line" borders="b"><Text w={52} weight={600} color="text" lines={1}>{f.name}</Text><Text grow size="sm" color={f.end === 'released' ? 'muted' : 'accent'}>{f.end}, {f.took} min</Text><Icon name="close" size={14} color="muted" label={`Remove ${f.name}`} onPress={() => flights.remove(f.id)} /></Row>)}</Col>
        </Col>
      </Styled>
    </Row>
  )
}
