export const page = { title: 'Only the points', icon: 'quote', about: 'A text with every word taken away', style: {
  dark: false, colors: { bg: '#bdebd3', surface: '#d9f5e6', raised: '#a2dcc0', line: '#0e2b1f', text: '#0e2b1f', muted: '#386350', accent: '#f0442c', onAccent: '#ffffff', bad: '#a8321f' },
  fonts: { body: 'geo', title: 'didone' }, radius: { control: 20, card: 0 } } }
export const samples = { './texts': [
  { title: 'Bleak House', by: 'Charles Dickens', text: 'London. Michaelmas Term lately over, and the Lord Chancellor sitting in Lincoln’s Inn Hall. Implacable November weather. As much mud in the streets as if the waters had but newly retired from the face of the earth, and it would not be wonderful to meet a Megalosaurus, forty feet long or so, waddling like an elephantine lizard up Holborn Hill. Fog everywhere. Fog up the river, where it flows among green aits and meadows; fog down the river, where it rolls defiled among the tiers of shipping and the waterside pollutions of a great (and dirty) city.' },
  { title: 'Alice in Wonderland', by: 'Lewis Carroll', text: '“In that direction,” the Cat said, waving its right paw round, “lives a Hatter: and in that direction,” waving the other paw, “lives a March Hare. Visit either you like: they’re both mad.” “But I don’t want to go among mad people,” Alice remarked. “Oh, you can’t help that,” said the Cat: “we’re all mad here. I’m mad. You’re mad.” “How do you know I’m mad?” said Alice. “You must be,” said the Cat, “or you wouldn’t have come here.”' },
  { title: 'The Tell-Tale Heart', by: 'Edgar Allan Poe', text: 'True! – nervous – very, very dreadfully nervous I had been and am; but why will you say that I am mad? The disease had sharpened my senses – not destroyed – not dulled them. Above all was the sense of hearing acute. I heard all things in the heaven and in the earth. I heard many things in hell. How, then, am I mad? Hearken! and observe how healthily – how calmly I can tell you the whole story.' } ] }
const POINTS = { ',': 'commas', '.': 'full stops', ';': 'semicolons', ':': 'colons', '!': 'exclamations', '?': 'questions', '“': 'speech opened', '”': 'speech closed', '(': 'brackets', ')': 'brackets closed', '’': 'apostrophes', '–': 'dashes', '…': 'ellipses' }
// Straight marks are turned into the ones a printer would set.
const setType = t => t.replaceAll('...', '…').replace(/(^|\s)"/g, '$1“').replaceAll('"', '”').replaceAll("'", '’').replace(/ - |--| ?— ?/g, ' – ')
const pointsOf = t => [...setType(t)].filter(c => POINTS[c])

export default function OnlyThePoints() {
  const texts = useRecords('./texts')
  const [open, setOpen] = useState(null)
  const [on, setOn] = useState(null)
  const [form, setForm] = useState(null)
  const t = texts.get(open) ?? texts[0], all = t ? pointsOf(t.text) : [], shown = all.slice(0, 260), words = t?.text.split(/\s+/).filter(Boolean).length ?? 0
  const tally = Object.keys(POINTS).map(p => [p, all.filter(x => x === p).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1])
  const W = screen.width - (screen.narrow ? 36 : 120), H = screen.narrow ? 430 : screen.height - 300
  // The largest cell that still lets every mark stand on the sheet.
  let cell = 150
  while (cell > 14 && Math.ceil(shown.length / Math.floor(W / cell)) * cell * 1.05 > H) cell -= 1
  const cols = Math.max(1, Math.floor(W / cell)), wide = W / cols, deep = cell * 1.05
  const save = () => { if (!form.text.trim()) return; const f = { title: form.title.trim() || 'Untitled', by: form.by.trim(), text: form.text.trim().slice(0, 6000) }; if (form.id) texts.put(form.id, f); else setOpen(texts.add(f)); setForm(null); setOn(null) }
  const say = p => `${POINTS[p][0].toUpperCase()}${POINTS[p].slice(1)}: ${all.filter(x => x === p).length}, one every ${Math.round(words / Math.max(1, all.filter(x => x === p).length))} words`
  return (
    <Col w="fill" minH={screen.height} justify="between" pad={screen.narrow ? [18, 20] : [60, 36]} gap={20}>
      <Row w="fill" gap={12} align="start" wrap>
        <Col grow minW={220} gap={0}><Text font="didone" italic size={screen.narrow ? 28 : 40} leading={1.1}>{t?.title ?? 'No text'}</Text><Text size={16} color="muted">{t ? `${t.by ? t.by + '. ' : ''}${words} words, ${all.length} points` : 'Bring one and lose the words'}</Text></Col>
        <Row gap={6}>{t && <Button kind="quiet" color="text" icon="edit" label="The words" onPress={() => setForm({ ...t })} />}<Button kind="outline" icon="plus" onPress={() => setForm({ title: '', by: '', text: '' })}>A text</Button></Row>
      </Row>
      {all.length ? <Draw w={W} h={Math.ceil(shown.length / cols) * deep + 4} label={`The points of ${t.title}, in order`} onPress={e => { const p = shown[Math.floor(e.y / deep) * cols + Math.floor(e.x / wide)]; setOn(p === on ? null : p ?? null) }}>
        {shown.map((p, i) => { const low = ',.;:…'.includes(p), high = '“”’'.includes(p); return <Label key={i} x={(i % cols + 0.5) * wide} y={(Math.floor(i / cols) + (high ? 1.02 : ';:'.includes(p) ? 0.82 : low ? 0.66 : 0.8)) * deep} anchor="center" size={cell * (low || high ? 1.35 : 0.95)} font="didone" weight={900} color={on === null ? '?!'.includes(p) ? 'accent' : 'text' : on === p ? 'accent' : 'text/18'}>{p}</Label> })}
      </Draw> : <Text size={24} color="muted">{t ? 'Not one point in it. A brave way to write.' : 'The sheet is blank.'}</Text>}
      <Col w="fill" gap={12}>
        <Text size={17}>{on ? say(on) : tally.length ? `One point every ${(words / all.length).toFixed(1)} words. Press one to pick out its kind.` : ''}</Text>
        <Row w="fill" gap={screen.narrow ? 6 : 10} wrap>{tally.map(([p, n]) => <Row key={p} h={42} pad={[12, 0]} gap={8} radius={21} bg={on === p ? 'accent' : 'surface'} onPress={() => setOn(on === p ? null : p)} label={say(p)} motion="smooth"><Text font="didone" weight={900} size={24} leading={1} color={on === p ? 'onAccent' : 'text'}>{p}</Text><Text size={15} color={on === p ? 'onAccent' : 'text'}>{n}</Text></Row>)}</Row>
        <Row w="fill" gap={22} wrap border="line" borders="t" pad={[0, 14, 0, 0]}>{texts.map(x => <Text key={x.id} size={17} weight={x.id === t?.id ? 700 : 400} onPress={() => { setOpen(x.id); setOn(null) }}>{x.title}</Text>)}</Row>
      </Col>
      {form && <Dialog title={form.id ? 'With its words' : 'A text'} w={560} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="danger" onPress={() => { texts.remove(form.id); setForm(null); setOpen(null) }}>Remove</Button>}<Button kind="primary" off={!form.text.trim()} onPress={save}>Take the words away</Button></>}><Row w="fill" gap={8}><Input grow placeholder="Title" value={form.title} onChange={title => setForm({ ...form, title })} /><Input grow placeholder="By" value={form.by} onChange={by => setForm({ ...form, by })} /></Row><Input lines={9} placeholder="A page of anything, your own too" value={form.text} onChange={text => setForm({ ...form, text })} /></Dialog>}
    </Col>
  )
}
