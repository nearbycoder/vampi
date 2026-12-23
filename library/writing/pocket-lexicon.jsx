export const page = { title: 'Lexicon', icon: 'book', about: 'A dictionary of the words you met and kept', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#eef3ee', line: '#cdd6cf', text: '#13201a', muted: '#5b6b62', accent: '#0a6b45', onAccent: '#ffffff', bad: '#a8321f' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 4, card: 0 } } }
export const samples = { './words': [
  ['apricity', 'a-PRISS-ity', 'noun', 'The warmth of the sun in winter.', 'In a list of words nobody uses. Used it the same day.'], ['crepuscular', 'kri-PUSS-kyu-lar', 'adjective', 'Active or happening at dusk or dawn.', 'A sign about bats.'], ['desultory', 'DEZ-ul-tree', 'adjective', 'Going from one thing to another without a plan. From a Roman rider who leapt between horses.', 'A review of a concert'],
  ['ephemera', 'ef-EM-era', 'noun', 'Printed things meant to be thrown away: tickets, menus, posters.', 'Library catalogue'], ['fettle', 'FET-l', 'verb', 'To put in order; to trim the rough edges off a casting or a pot.', 'My neighbour, about a gate'], ['fug', 'fug', 'noun', 'The warm, stale air of a room with too many people in it.', 'Orwell'],
  ['gloaming', 'GLOH-ming', 'noun', 'Twilight.', 'A song'], ['inchoate', 'in-KOH-ate', 'adjective', 'Only just begun, and not yet formed.', 'My own school report'], ['liminal', 'LIM-in-al', 'adjective', 'On the threshold between two states.', 'Everywhere, lately'], ['petrichor', 'PET-ri-kor', 'noun', 'The smell of rain on dry ground.', 'The gardener'],
  ['quotidian', 'kwo-TID-ian', 'adjective', 'Of every day; ordinary.', 'Notebook, June'], ['susurrus', 'soo-SUR-us', 'noun', 'A whispering or rustling sound.', 'A poem about reeds'], ['tacit', 'TASS-it', 'adjective', 'Understood without being said.', 'A contract'], ['velleity', 'vel-EE-ity', 'noun', 'A wish that is not strong enough to lead to action.', 'Found it and recognised myself.'],
].map(([word, say, kind, means, met], i) => ({ word, say, kind, means, met, knew: i % 4 === 1 ? 3 : i % 3 })) }
const AZ = [...'abcdefghijklmnopqrstuvwxyz'], first = w => (w.normalize('NFD')[0] ?? 'a').toLowerCase()

export default function Lexicon() {
  const words = useRecords('./words').by('word')
  const [letter, setLetter] = useState(null)
  const [test, setTest] = useState(false)
  const [shown, setShown] = useState(null)
  const [form, setForm] = useState(null)
  const has = new Set(words.map(w => first(w.word))), list = letter ? words.filter(w => first(w.word) === letter) : words, weak = [...words].sort((a, b) => a.knew - b.knew), card = weak[0]
  const save = () => { if (!form.word.trim() || !form.means.trim()) return; const { id, ...f } = { ...form, word: form.word.trim().toLowerCase() }; if (id) words.put(id, f); else words.add({ ...f, knew: 0 }); setForm(null) }
  const answer = ok => { words.put(card.id, { knew: ok ? card.knew + 1 : Math.max(0, card.knew - 1) - 0.1 }); setShown(null) }
  const edit = w => setForm(w ?? { word: '', say: '', kind: 'noun', means: '', met: '' })
  const tab = screen.narrow ? 34 : 44, cols = screen.narrow ? 1 : 2, half = Math.ceil(list.length / cols)
  const Word = w => {
    const fresh = first(w.word) !== first(list[list.indexOf(w) - 1]?.word ?? '~')
    return (
      <Col key={w.id} w="fill" gap={0} pad={[0, 0, 15, 0]}>
        {fresh && !letter && <Text font="didone" weight={900} size={34} leading={1.2} color="accent">{first(w.word).toUpperCase()}{first(w.word)}</Text>}
        <Text size={17} leading={1.45} onPress={() => edit(w)} label={`Edit ${w.word}`}><Text weight={700} size={20}>{w.word}</Text>{w.say ? <Text color="muted"> /{w.say}/</Text> : ''}<Text italic color="accent"> {w.kind} </Text>{w.means}{w.met ? <Text italic color="muted"> [{w.met}]</Text> : ''}</Text>
      </Col>)
  }
  if (test && card) return (
    <Col w="fill" h={screen.height} bg="accent" align="center" justify="between" pad={screen.narrow ? [20, 26] : [50, 40]}>
      <Row w="fill"><Text grow size={16} color="onAccent">{words.filter(w => w.knew >= 3).length} of {words.length} words are yours</Text><Text size={16} underline color="onAccent" onPress={() => { setTest(false); setShown(null) }}>Back to the book</Text></Row>
      <Col w="fill" align="center" gap={18}>
        <Text font="didone" weight={700} size={Math.min(screen.narrow ? 62 : 130, (screen.width - 40) / Math.max(4, card.word.length) * 1.75)} leading={1.05} color="onAccent" align="center">{card.word}</Text>
        {shown === card.id ? <Text maxW={620} size={screen.narrow ? 21 : 26} leading={1.4} align="center" color="onAccent">{card.means}</Text> : <Text size={20} italic color="onAccent">{card.kind}. Say what it means, out loud.</Text>}
      </Col>
      {shown === card.id ? <Row gap={10}><Button size="lg" bg="accent" color="onAccent" border="onAccent" onPress={() => answer(false)}>I did not know</Button><Button size="lg" bg="#ffffff" color="accent" border="#ffffff" onPress={() => answer(true)}>I knew it</Button></Row> : <Button size="lg" bg="#ffffff" color="accent" border="#ffffff" onPress={() => setShown(card.id)}>Show me</Button>}
    </Col>)
  return (
    <Row w="fill" minH={screen.height} align="start" gap={0}>
      <Col grow pad={screen.narrow ? [16, 18, 40, 18] : [60, 34, 50, 60]} gap={screen.narrow ? 14 : 22}>
        <Row w="fill" gap={8} border="text" borders="b" borderW={2} pad={[0, 0, 8, 0]} wrap>
          <Text grow minW={130} size={screen.narrow ? 19 : 23} weight={700}>{list[0]?.word ?? 'empty'}</Text>{!screen.narrow && <Text grow align="center" size={16} color="muted">{list.length} {list.length === 1 ? 'word' : 'words'}</Text>}
          <Row gap={6}><Button kind="quiet" off={!words.length} onPress={() => setTest(true)}>Test me</Button><Button kind="primary" icon="plus" onPress={() => edit()}>Word</Button></Row>
        </Row>
        <Row w="fill" align="start" gap={44}>{Array.from({ length: cols }, (_, c) => <Col key={c} grow gap={0}>{list.slice(c * half, (c + 1) * half).map(Word)}</Col>)}</Row>
        {!list.length && <Text size={20} italic color="muted">{letter ? `Nothing under ${letter.toUpperCase()} yet.` : 'A dictionary with no words in it. Add the last one you had to look up.'}</Text>}
      </Col>
      <Col w={tab} h={screen.height} justify="between" gap={0}>
        {AZ.map((l, i) => { const on = l === letter, there = has.has(l); return <Stack key={l} w={tab} h={(screen.height - 8) / 26} align="end" onPress={() => setLetter(on ? null : l)} label={`Words with ${l}`}>
          <Draw w={tab} h={(screen.height - 8) / 26}>{there && <Circle cx={tab + (on ? 0 : 6)} cy={screen.height / 52} r={on ? tab - 2 : tab * 0.62} fill={on ? 'accent' : 'text'} motion="spring" />}<Label x={tab - 11} y={screen.height / 52} anchor="center" base="middle" size={screen.narrow ? 14 : 16} weight={700} color={there ? '#ffffff' : '#9aa79f'}>{l.toUpperCase()}</Label></Draw></Stack> })}
      </Col>
      {form && <Dialog title={form.id ? form.word : 'A new word'} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="danger" onPress={() => { words.remove(form.id); setForm(null) }}>Remove</Button>}<Button kind="primary" off={!form.word.trim() || !form.means.trim()} onPress={save}>Enter it</Button></>}>
        <Row w="fill" gap={8}><Input grow focus placeholder="Word" value={form.word} onChange={word => setForm({ ...form, word })} /><Input grow placeholder="How it is said" value={form.say} onChange={say => setForm({ ...form, say })} /></Row>
        <Choice wide options={['noun', 'verb', 'adjective', 'other']} value={form.kind} onChange={kind => setForm({ ...form, kind })} /><Input lines={3} placeholder="What it means" value={form.means} onChange={means => setForm({ ...form, means })} /><Input placeholder="Where you met it" value={form.met} onChange={met => setForm({ ...form, met })} /></Dialog>}
    </Row>
  )
}
