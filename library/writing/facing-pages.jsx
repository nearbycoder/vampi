export const page = { title: 'Facing pages', icon: 'columns', about: 'A translation, sentence against sentence', style: {
  dark: false, colors: { bg: '#34454f', surface: '#fbf6ea', raised: '#f0e7d2', line: '#d8cbb0', text: '#241f19', muted: '#756a59', accent: '#b4431f', onAccent: '#fffaf0' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 4, card: 2 } } }
export const samples = {
  './lines': [
    ['Als Gregor Samsa eines Morgens aus unruhigen Träumen erwachte, fand er sich in seinem Bett zu einem ungeheueren Ungeziefer verwandelt.', 'When Gregor Samsa woke one morning from uneasy dreams, he found himself changed in his bed into a monstrous vermin.', true],
    ['Er lag auf seinem panzerartig harten Rücken und sah, wenn er den Kopf ein wenig hob, seinen gewölbten, braunen, von bogenförmigen Versteifungen geteilten Bauch.', 'He lay on his back, which was hard as armour plate, and when he raised his head a little he saw his domed brown belly, divided by stiff arches.', true],
    ['»Was ist mit mir geschehen?« dachte er.', '“What has happened to me?” he thought.', true], ['Es war kein Traum.', 'It was not a dream.', false],
    ['Sein Zimmer, ein richtiges, nur etwas zu kleines Menschenzimmer, lag ruhig zwischen den vier wohlbekannten Wänden.', 'His chamber, a proper human one, only somewhat too small,', false], ['Gregors Blick richtete sich dann zum Fenster, und das trübe Wetter machte ihn ganz melancholisch.', '', false],
  ].map(([from, to, done], i) => ({ from, to, done, place: i + 1 })),
  './terms': [{ from: 'Ungeziefer', to: 'vermin' }, { from: 'Traum', to: 'dream' }, { from: 'Zimmer', to: 'room' }, { from: 'Fenster', to: 'window' }] }
const low = s => s.toLowerCase()

export default function FacingPages() {
  const lines = useRecords('./lines').by('place'), terms = useRecords('./terms')
  const [on, setOn] = useState(null)
  const [only, setOnly] = useState(false)
  const [paste, setPaste] = useState(null)
  const [term, setTerm] = useState({ from: '', to: '' })
  const known = terms.filter(t => t.from.trim() && t.to.trim()), termsIn = l => known.filter(t => low(l.from).includes(low(t.from))), missing = l => l.to.trim() ? termsIn(l).filter(t => !low(l.to).includes(low(t.to))) : []
  // The words of the original, with the terms of the glossary picked out.
  const marked = l => { const out = []; let s = l.from; while (s) { const at = known.map(t => [low(s).indexOf(low(t.from)), t]).filter(x => x[0] >= 0).sort((a, b) => a[0] - b[0])[0]; if (!at) { out.push(s); break } out.push(s.slice(0, at[0]), { w: s.slice(at[0], at[0] + at[1].from.length), bad: missing(l).includes(at[1]) }); s = s.slice(at[0] + at[1].from.length) } return out }
  const shown = only ? lines.filter(l => !l.done) : lines, done = lines.filter(l => l.done).length, size = screen.narrow ? 17 : 19, line = lines.get(on)
  const finish = l => { lines.put(l.id, { done: !l.done }); if (!l.done) setOn(lines.find(x => x.place > l.place && !x.done)?.id ?? null) }
  const load = () => { const s = paste.match(/[^.!?…]+[.!?…»”"]*\s*/g)?.map(x => x.trim()).filter(Boolean).slice(0, 80) ?? []; const from = lines.at(-1)?.place ?? 0; s.forEach((t, i) => lines.add({ from: t, to: '', done: false, place: from + i + 1 })); setPaste(null) }
  const half = screen.narrow ? undefined : 1
  const Pair = screen.narrow ? Col : Row
  return (
    <Col w="fill" minH={screen.height} align="center" pad={screen.narrow ? [10, 14, 40, 10] : [40, 30, 50, 40]} gap={screen.narrow ? 14 : 20}>
      <Row w="fill" maxW={1120} gap={10} wrap>
        <Text grow minW={170} size={screen.narrow ? 20 : 24} color="#f4ecd8" weight={600}>{lines.length ? `${done} of ${lines.length} sentences settled` : 'No original yet'}</Text>
        <Button bg="#465a65" border="#465a65" color="#f4ecd8" onPress={() => setOnly(!only)}>{only ? 'Show all' : 'Only the open ones'}</Button><Button bg="#465a65" border="#465a65" color="#f4ecd8" icon="plus" onPress={() => setPaste('')}>Original</Button><Button bg="#465a65" border="#465a65" color="#f4ecd8" icon="copy" label="Copy the translation" onPress={() => app.copy(lines.map(l => l.to).join(' '))} />
      </Row>
      <Stack w="fill" maxW={1120} bg="surface" radius={3} shadow={{ y: 20, blur: 44, color: '#00000077' }}>
        {!screen.narrow && <Draw w="fill" h="fill">{({ w, h }) => <><Rect x={w / 2 - 70} y={0} w={70} h={h} fill={{ from: '#8a765000', to: '#8a765044', angle: 90 }} /><Rect x={w / 2} y={0} w={70} h={h} fill={{ from: '#8a765044', to: '#8a765000', angle: 90 }} /><Line x1={w / 2} x2={w / 2} y1={0} y2={h} stroke="#8a765088" strokeW={1} /></>}</Draw>}
        <Col w="fill" pad={screen.narrow ? [16, 18] : [0, 44]} minH={screen.narrow ? 300 : 560}>
          {shown.length > 120 && <Text color="muted">The first 120 of {shown.length}</Text>}{shown.slice(0, 120).map(l => {
            const open = l.id === on, bad = missing(l)
            return (
              <Pair key={l.id} w="fill" align="start" gap={screen.narrow ? 6 : 0} pad={[0, screen.narrow ? 12 : 9]} border={screen.narrow ? 'line' : undefined} borders="b">
                <Row grow={half} w={screen.narrow ? 'fill' : undefined} align="start" gap={12} pad={screen.narrow ? 0 : [0, 60, 0, 40]} onPress={() => setOn(open ? null : l.id)} label={`Sentence ${l.place}`}>
                  <Text w={20} size={13} color={l.done ? 'accent' : 'muted'} leading={2}>{l.place}</Text>
                  <Text grow size={size} leading={1.5} color={screen.narrow ? 'muted' : 'text'}>{marked(l).map((b, i) => typeof b === 'string' ? <Text key={i}>{b}</Text> : <Text key={i} bg={b.bad ? '#f3b79b' : 'raised'}>{b.w}</Text>)}</Text>
                </Row>
                <Col grow={half} w={screen.narrow ? 'fill' : undefined} gap={6} pad={screen.narrow ? [0, 0, 0, 32] : [0, 40, 0, 60]}>
                  {open ? <Entry focus lines={Math.max(3, Math.ceil(Math.max(l.to.length, l.from.length) / (screen.narrow ? 34 : 46)))} size={size} bg="raised" pad={[10, 6]} value={l.to} onChange={to => lines.put(l.id, { to, done: false })} label="Translation" placeholder="Your sentence" />
                    : <Text size={size} leading={1.5} color={l.to ? 'text' : 'muted'} italic={!l.to} onPress={() => setOn(l.id)}>{l.to || 'Not yet'}</Text>}
                  {open && <Row w="fill" gap={8} wrap><Button size="sm" kind={l.done ? 'plain' : 'primary'} icon="check" off={!l.to.trim()} onPress={() => finish(l)}>{l.done ? 'Open again' : 'Settled'}</Button><Button size="sm" kind="quiet" icon="trash" label="Remove sentence" onPress={() => { lines.remove(l.id); setOn(null) }} /></Row>}
                  {bad.map(t => <Text key={t.id} size={14} color="accent">You chose “{t.to}” for {t.from}</Text>)}
                </Col>
              </Pair>)
          })}
          {!shown.length && <Text w="fill" align="center" size={20} italic color="muted">{lines.length ? 'Every sentence is settled.' : 'Paste the original and it is laid out sentence by sentence.'}</Text>}
        </Col>
      </Stack>
      <Row w="fill" maxW={1120} gap={10} wrap>
        {terms.map(t => <Row key={t.id} h={38} pad={[12, 0]} gap={8} bg={line && termsIn(line).includes(t) ? 'surface' : '#465a65'} radius={4} motion="smooth"><Text size={15} color={line && termsIn(line).includes(t) ? 'text' : '#f4ecd8'}>{t.from} <Text italic>{t.to}</Text></Text><Icon name="close" size={13} color={line && termsIn(line).includes(t) ? 'muted' : '#b7c3c8'} label={`Forget ${t.from}`} onPress={() => terms.remove(t.id)} /></Row>)}
        <Row gap={6}><Input w={118} placeholder="Word" value={term.from} onChange={from => setTerm({ ...term, from })} /><Input w={118} placeholder="Always as" value={term.to} onChange={to => setTerm({ ...term, to })} /><Button kind="primary" icon="plus" label="Add term" off={!term.from.trim() || !term.to.trim()} onPress={() => { terms.add({ from: term.from.trim(), to: term.to.trim() }); setTerm({ from: '', to: '' }) }} /></Row>
      </Row>
      {paste !== null && <Dialog title="The original" onClose={() => setPaste(null)} actions={<Button kind="primary" off={!paste.trim()} onPress={load}>Lay it out</Button>}><Input focus lines={8} placeholder="Paste a page in any language" value={paste} onChange={setPaste} /></Dialog>}
    </Col>
  )
}
