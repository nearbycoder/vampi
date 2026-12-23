export const page = { title: 'Street notices', icon: 'note', about: 'What the neighbours have put up, with tabs to tear off', style: {
  dark: false, colors: { bg: '#e6e9ea', surface: '#ffffff', raised: '#d6dbdd', line: '#b6bec1', text: '#16181a', muted: '#545c60', accent: '#16181a', onAccent: '#ffffff', bad: '#b3261e' },
  fonts: { body: 'grotesk', title: 'black' }, radius: { control: 0, card: 0 } } }
export const samples = { './notices': [
  { kind: 'Offer', head: 'Quinces, take a bag', words: 'The tree has gone mad again. Crates by the gate, help yourself before the frost does.', door: '14', until: today(4), taken: [0, 3] },
  { kind: 'Event', head: 'Lantern walk', words: 'Sunday at five, from the pump to the river and back. Bring a jar and a candle. Soup after, at Wanjiru’s.', door: '3', until: today(5), taken: [1, 2, 4] },
  { kind: 'Lost', head: 'Grey cat, answers to Pim', words: 'White left paw, torn ear. Last seen on the wall behind number 20. Please look in your shed.', door: '20', until: today(9), taken: [5] },
  { kind: 'Wanted', head: 'Someone who can hem curtains', words: 'Two pairs, long ones. I pay, or I bake.', door: '8b', until: today(12), taken: [] },
  { kind: 'Notice', head: 'Water off Thursday', words: 'Nine until noon, both sides of the street. Fill a pan the evening before.', door: '1', until: today(1), taken: [] },
  { kind: 'Offer', head: 'Piano lessons', words: 'Beginners of any age. The first one is free. Ask for Tadeusz.', door: '31', until: today(20), taken: [0, 1, 2] },
  { kind: 'Wanted', head: 'Lift to the hospital', words: 'Tuesdays at ten, for four weeks. It is twelve minutes by car.', door: '17', until: today(6), taken: [2] }] }
const KINDS = { Offer: ['#ffd02e', '#16181a'], Wanted: ['#ff9db0', '#16181a'], Event: ['#2340cf', '#ffffff'], Lost: ['#16181a', '#ffffff'], Notice: ['#ffffff', '#16181a'] }
const left = d => Math.round((Date.parse(d) - Date.parse(today())) / 864e5)
const says = n => (n < 0 ? 'Over' : n === 0 ? 'Last day' : n === 1 ? 'Until tomorrow' : `${n} more days`)

function Paper({ n, w, onTear, onEdit }) {
  const [bg, ink] = KINDS[n.kind], each = Math.floor(w / 6)
  return (
    <Col w={w} gap={0} enter="rise">
      <Col w={w} pad={[18, 18, 26, 18]} gap={10} bg={bg}>
        <Row w="fill"><Text grow weight={600} color={ink}>{n.kind}</Text><Text color={ink}>{says(left(n.until))}</Text><Button kind="quiet" size="sm" icon="edit" color={ink} hover={{ opacity: 0.6 }} label={`Change ${n.head}`} onPress={onEdit} /></Row>
        <Text font="title" size={n.head.length < 14 ? 44 : n.head.length < 20 ? 34 : 27} leading={1} track={-0.5} color={ink}>{n.head}</Text>
        <Text color={ink} size={15}>{n.words}</Text>
      </Col>
      <Row w={w} gap={0} align="start">
        {[0, 1, 2, 3, 4, 5].map(i => { const gone = n.taken.includes(i); return (
          <Col key={i} w={i === 5 ? w - each * 5 : each} h={62} align="center" justify="center" gap={0} bg={gone ? undefined : bg} border={gone ? 'line/0' : ink + (ink === '#ffffff' ? '88' : '55')} borders={i ? 'tl' : 't'} onPress={gone ? undefined : () => onTear(i)}
            label={gone ? 'This tab is gone' : `Tear off a tab, ask at ${n.door}`} hover={gone ? undefined : { opacity: 0.75 }} motion="smooth">
            {!gone && <><Text size={12} color={ink}>Door</Text><Text font="title" size={17} color={ink}>{n.door}</Text></>}
          </Col>) })}
      </Row>
    </Col>
  )
}

export default function Board() {
  const notices = useRecords('./notices', { sort: 'until' }), small = screen.narrow
  const [pocket, setPocket] = useSaved('pocket', [])
  const [kind, setKind] = useState('')
  const [draft, setDraft] = useState(null)
  const live = notices.filter(n => left(n.until) >= 0), shown = live.filter(n => !kind || n.kind === kind)
  const pad = small ? 16 : 40, gap = small ? 16 : 22, cols = small ? 1 : Math.max(2, Math.min(4, Math.floor((screen.width - 60) / 270))), w = Math.floor((screen.width - pad * 2 - gap * (cols - 1)) / cols)
  // Each paper goes to the column that is shortest so far.
  const stacks = Array.from({ length: cols }, () => ({ h: 0, list: [] }))
  for (const n of shown.slice(0, 80)) { const s = stacks.reduce((a, b) => (b.h < a.h ? b : a)); s.list.push(n); s.h += 210 + n.words.length * 21 / (w / 8) + (n.head.length > 14 ? 30 : 0) }
  const tear = (n, i) => { notices.put(n.id, { taken: [...n.taken, i] }); if (!pocket.some(p => p.id === n.id)) setPocket([...pocket, { id: n.id, i }]) }
  const back = p => { const n = notices.get(p.id); setPocket(pocket.filter(q => q.id !== p.id)); if (n) notices.put(n.id, { taken: n.taken.filter(i => i !== p.i) }) }
  const save = () => {
    if (!draft.head.trim() || !draft.door.trim()) { app.notify('A notice needs a headline and a door number'); return }
    const { id, days, ...f } = draft, all = { ...f, until: today(days) }
    id ? notices.put(id, all) : notices.add({ ...all, taken: [] }); setDraft(null)
  }
  return (
    <Col w="fill" minH={screen.height} gap={small ? 18 : 30} pad={[small ? 20 : 34, pad, 100, pad]}>
      <Row w="fill" gap={14} wrap={small} align="end">
        <Text font="title" size={small ? 38 : 58} leading={0.95} track={-1.5} grow minW={small ? 340 : 0}>Alder Row</Text>
        <Row gap={small ? 14 : 20} wrap={small}>{['', ...Object.keys(KINDS)].map(k => <Col key={k} gap={4} pad={[0, 6]} onPress={() => setKind(k)} label={k || 'All notices'}><Text size={15} weight={kind === k ? 700 : 400}>{k ? `${k} ${live.filter(n => n.kind === k).length}` : 'All'}</Text><Col w="fill" h={3} bg={kind === k ? 'text' : 'bg'} /></Col>)}</Row>
        <Button kind="primary" size="lg" icon="plus" onPress={() => setDraft({ kind: 'Offer', head: '', words: '', door: '', days: 7 })}>Put one up</Button>
      </Row>
      <Row w="fill" gap={gap} align="start">{stacks.map((s, i) => <Col key={i} w={w} gap={gap}>{s.list.map(n => <Paper key={n.id} n={n} w={w} onTear={k => tear(n, k)} onEdit={() => setDraft({ ...n, days: Math.max(0, left(n.until)) })} />)}</Col>)}</Row>
      {shown.length > 80 && <Text color="muted">The first 80 of {shown.length}</Text>}
      {!shown.length && <Text size={22} weight={600}>Nothing up under this heading. The board is free.</Text>}
      {pocket.length > 0 && <Layer place="bottom"><Row w={screen.width} pad={[10, pad]} gap={10} bg="text"><Text color="bg" weight={600} size={small ? 13 : 15}>In your pocket</Text>
        <Scroll dir="x" gap={8}>{pocket.map(p => { const n = notices.get(p.id); return <Row key={p.id} h={44} pad={[14, 0]} gap={8} bg={n ? KINDS[n.kind][0] : 'raised'} border="bg" borderW={n?.kind === 'Lost' ? 1 : 0} onPress={() => back(p)} label="Put the tab back" tip="Put the tab back"><Text font="title" size={16} color={n ? KINDS[n.kind][1] : 'text'}>{n?.door ?? '–'}</Text><Text lines={1} color={n ? KINDS[n.kind][1] : 'text'}>{n?.head ?? 'Taken down'}</Text><Icon name="close" size={14} color={n ? KINDS[n.kind][1] : 'text'} /></Row> })}</Scroll></Row></Layer>}
      {draft && <Dialog title={draft.id ? 'Change this notice' : 'A new notice'} w={480} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" icon="trash" onPress={() => { notices.remove(draft.id); setPocket(pocket.filter(p => p.id !== draft.id)); setDraft(null) }}>Take down</Button>}<Button kind="primary" onPress={save}>{draft.id ? 'Save' : 'Put it up'}</Button></>}>
        <Row wrap gap={6}>{Object.entries(KINDS).map(([k, [bg, ink]]) => <Row key={k} h={38} pad={[14, 0]} bg={bg} border={draft.kind === k ? 'text' : 'line'} borderW={draft.kind === k ? 3 : 1} onPress={() => setDraft({ ...draft, kind: k })} label={k}><Text weight={600} color={ink}>{k}</Text></Row>)}</Row>
        <Field label="Headline" value={draft.head} onChange={head => setDraft({ ...draft, head })} focus />
        <Field label="What it says" lines={3} value={draft.words} onChange={words => setDraft({ ...draft, words })} />
        <Row w="fill" gap={16} align="end"><Field w={130} label="Ask at door" value={draft.door} onChange={door => setDraft({ ...draft, door: door.slice(0, 4) })} /><Field label="Days on the board"><Stepper value={draft.days} min={0} max={60} onChange={days => setDraft({ ...draft, days })} /></Field></Row>
      </Dialog>}
    </Col>
  )
}
