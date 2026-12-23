export const page = { title: 'Names I met', icon: 'users', about: 'Remember what people are called: a clue, a blank for each letter, and another try in some days', style: {
  dark: false, colors: { bg: '#cdeedd', surface: '#e9f9f0', raised: '#b3e0c9', line: '#7fb89c', text: '#0a2a20', muted: '#3f6857', accent: '#e8482c', onAccent: '#ffffff', good: '#0f6b46', bad: '#b52a12' },
  fonts: { body: 'grotesk', title: 'didone' }, radius: { control: 22, card: 8 }, sizes: { md: 16, sm: 14 } } }
export const samples = { './met': [['Rosalind Achterberg', 'Keeps bees on the roof of the post office', 'Tenants’ evening', 0, 0], ['Babak', 'Red scarf, laughs before the joke is over', 'Train to Rosenau', 1, 0], ['Ngaire', 'Drives the library van, brother in the fire brigade', 'Library steps', 2, -1], ['Zdeněk', 'Carved the new sign for the bakery', 'Market', 0, -1], ['Philippa Osei', 'Teaches trombone, always early', 'School concert', 3, 6], ['Matteo', 'Runs with the grey dog, two sons at our school', 'Riverside', 2, 3], ['Hyacinth', 'Told me about the flood of 1968', 'Bus 14', 4, 30]].map(([name, clue, where, box, due]) => ({ name, clue, where, box, due: today(due), last: '' })) }
const WAIT = [1, 3, 7, 21, 60, 180], letter = c => /[\p{L}\p{N}]/u.test(c)

export default function Names() {
  const met = useRecords('./met', { sort: 'due' }), small = screen.narrow
  const [open, setOpen] = useState(0)
  const [pick, setPick] = useState(null)
  const [draft, setDraft] = useState(null)
  const [helped, setHelped] = useState(false)
  const due = met.filter(m => m.due <= today()), m = met.get(pick) ?? due[0], chars = m ? [...m.name] : [], total = chars.filter(letter).length, full = open >= total, days = d => Math.round((Date.parse(d) - Date.parse(today())) / 864e5)
  const show = n => setOpen(Math.min(total, Math.max(0, n)))
  // Known without help goes a step further. With letters shown it stays. Not known begins again tomorrow.
  const mark = knew => { const box = knew ? Math.min(5, m.box + (helped ? 0 : 1)) : 0; met.put(m.id, { box, due: today(knew ? WAIT[box] : 1), last: today() }); setOpen(0); setHelped(false); setPick(null) }
  const save = () => { if (!draft.name.trim() || !draft.clue.trim()) { app.notify('A name, and something to know them by'); return } const { id, ...f } = draft; f.name = f.name.trim(); if (id) met.put(id, f); else met.add({ ...f, box: 0, due: today(), last: '' }); setDraft(null) }
  const W = screen.width - (small ? 32 : 128), words = m ? m.name.split(' ') : [], longest = Math.max(4, ...words.map(w => w.length)), cw = Math.min(small ? 38 : 74, Math.floor(W / longest) - (small ? 4 : 8)), size = cw * 1.12
  let seen = 0
  useKey('space', () => m && (setHelped(helped || open + 1 < total), show(open + 1)))
  return (
    <Col w="fill" minH={screen.height} pad={small ? [16, 18] : [64, 36]} gap={small ? 18 : 24}>
      <Row w="fill" gap={10}><Text grow color="muted">{due.length ? `${due.length} to remember today` : 'Nothing to remember today'}</Text>{m && <Button kind="plain" h={small ? 44 : 36} onPress={() => setDraft(m)}>Change</Button>}<Button kind="outline" h={small ? 44 : 36} icon="plus" onPress={() => setDraft({ name: '', clue: '', where: '' })}>{small ? 'New' : 'I met somebody'}</Button></Row>
      <Col w="fill" grow justify="center" gap={small ? 26 : 40}>
        {m ? <>
          <Col w="fill" gap={8}><Text font="title" size={small ? 33 : 58} leading={1.14} weight={700} track={small ? -.3 : -1}>{m.clue}</Text><Text size={small ? 16 : 18} color="muted">{m.where}</Text></Col>
          <Row w="fill" gap={small ? 18 : cw * .6} wrap>{words.map((w, i) => <Row key={i} gap={small ? 4 : 8} align="end">{[...w].map((c, j) => { const l = letter(c), k = l ? seen++ : -1, on = !l || k < open; return <Col key={j} w={l ? cw : cw * .4} h={size * 1.45} align="center" justify="end" border={l ? (on ? 'line' : 'text') : undefined} borders="b" borderW={l ? 3 : 0}><Text font="title" size={size} weight={700} leading={1.2} color="accent">{on ? c : ' '}</Text></Col> })}</Row>)}</Row>
          <Row gap={8} wrap>{full ? <><Button size="lg" h={52} kind="primary" onPress={() => mark(true)}>I knew it</Button><Button size="lg" h={52} kind="outline" onPress={() => mark(false)}>I did not</Button></> : <><Button size="lg" h={52} kind="primary" onPress={() => show(total)}>Show the name</Button><Button size="lg" h={52} kind="outline" onPress={() => { setHelped(true); show(open + 1) }}>One letter</Button></>}</Row>
        </> : <Col gap={16}><Text font="title" size={small ? 38 : 68} weight={700} leading={1.1}>{met.length ? 'You know them all for today.' : 'Whose name do you want to keep?'}</Text>{met[0] && <Text size={18} color="muted">The next one comes {days(met[0].due) === 1 ? 'tomorrow' : `in ${days(met[0].due)} days`}.</Text>}</Col>}
      </Col>
      <Row w="fill" gap={small ? 14 : 28} wrap>{met.map(x => { const now1 = x === m, d = days(x.due); return <Col key={x.id} minH={44} gap={5} justify="end" onPress={() => { setPick(x.id); setOpen(0); setHelped(false) }} label={`${x.clue}, step ${x.box}`}><Row gap={3}>{[0, 1, 2, 3, 4].map(i => <Col key={i} w={small ? 12 : 16} h={6} bg={i < x.box ? 'text' : 'raised'} />)}</Row><Text size={small ? 12 : 13} weight={now1 ? 700 : 400} color={now1 ? 'text' : 'muted'}>{d <= 0 ? 'today' : `${d} ${d === 1 ? 'day' : 'days'}`}</Text></Col> })}</Row>
      {draft && <Dialog title={draft.id ? 'Change' : 'I met somebody'} w={460} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { met.remove(draft.id); setPick(null); setOpen(0); setDraft(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Col w="fill" gap={12}>{[['name', 'Name', 'As they said it'], ['clue', 'How you will know them', 'Red scarf, plays the cello'], ['where', 'Where it was', 'On the ferry']].map(([k, l, h]) => <Field key={k} label={l}><Input value={draft[k]} placeholder={h} onChange={v => setDraft({ ...draft, [k]: v })} /></Field>)}</Col></Dialog>}
    </Col>)
}
