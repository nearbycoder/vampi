export const page = { title: 'Who should meet', icon: 'users', about: 'Two people you know who ought to know each other, and why', style: {
  dark: false, colors: { bg: '#dfebf7', surface: '#f7fbff', raised: '#cddff1', line: '#a9c0d8', text: '#0d2240', muted: '#4b617d', accent: '#e4401b', onAccent: '#ffffff', bad: '#b3261e' },
  fonts: { body: 'grotesk', title: 'serif' }, radius: { control: 22, card: 6 }, sizes: { md: 16, sm: 14 } } }
export const samples = { './people': [
  ['Inés Duarte', 'Portuguese', 'bookbinding', 'choir, cycling'], ['Tomasz Wrona', 'bookbinding', 'sailing', 'chess, choir'], ['Adaeze Obi', 'accounting', 'pottery', 'allotments, chess'],
  ['Lars Nyholm', 'sailing', 'Portuguese', 'birds, cycling'], ['Mei-Ling Tan', 'pottery', 'accounting', 'birds, film club'], ['Rashid Karimi', 'bicycle repair', 'bread', 'cycling, film club'],
  ['Greta Vogel', 'bread', 'bicycle repair', 'allotments'], ['Pita Tamihana', 'guitar', 'bread', 'choir, film club'], ['Odile Marchand', 'French', 'guitar', 'chess, allotments']].map(([name, gives, wants, likes]) => ({ name, gives, wants, likes })),
'./pairs': [{ id: 's1+s4', state: 'met', on: today(-40) }, { id: 's3+s9', state: 'no', on: today(-12) }] }
const list = s => s.toLowerCase().split(',').map(x => x.trim()).filter(Boolean), first = p => p.name.split(' ')[0], same = (a, b) => a.trim() && a.trim().toLowerCase() === b.trim().toLowerCase()
// A lesson to give weighs three, a thing in common one. Both ways round is the best there is.
const why = (a, b) => {
  const r = [], both = list(a.likes).filter(x => list(b.likes).includes(x))
  if (same(a.gives, b.wants)) r.push([3, `${first(b)} wants to learn ${b.wants}. ${first(a)} can teach it.`])
  if (same(b.gives, a.wants)) r.push([3, `${first(a)} wants to learn ${a.wants}. ${first(b)} can teach it.`])
  if (both.length) r.push([both.length, `They both like ${both.join(' and ')}.`])
  return { score: r.reduce((s, x) => s + x[0], 0), words: r.map(x => x[1]) }
}

export default function Meet() {
  const people = useRecords('./people'), pairs = useRecords('./pairs'), small = screen.narrow
  const [who, setWho] = useState(null)
  const [pick, setPick] = useState(null)
  const [draft, setDraft] = useState(null)
  const all = people.flatMap((a, i) => people.slice(i + 1).map(b => { const id = [a.id, b.id].sort().join('+'); return { id, a, b, ...why(a, b), state: pairs.get(id)?.state } })).filter(x => x.score > 0).sort((x, y) => y.score - x.score)
  const mine = all.filter(x => !who || x.a.id === who || x.b.id === who), open = mine.filter(x => !x.state), now1 = mine.find(x => x.id === pick) ?? open[0], met = all.filter(x => x.state === 'met').length, me = people.get(who)
  const tell = () => { app.copy(`${first(now1.a)}, this is ${now1.b.name}. ${first(now1.b)}, this is ${now1.a.name}. ${now1.words.join(' ')} I will leave you to it.`); pairs.put(now1.id, { state: 'met', on: today() }); setPick(now1.id); app.notify('The introduction is copied, ready to send') }
  const save = () => { if (!draft.name.trim()) { app.notify('A name first'); return } const { id, ...f } = draft; if (id) people.put(id, f); else setWho(people.add(f)); setPick(null); setDraft(null) }
  const W = screen.width - (small ? 32 : 128), H = small ? 210 : 270, step = W / Math.max(1, people.length), x = i => step * (i + .5), base = H - (small ? 40 : 44), at = id => people.findIndex(p => p.id === id)
  const big = small ? 45 : 84
  return (
    <Col w="fill" minH={screen.height} pad={small ? [16, 20] : [64, 36]} gap={small ? 16 : 18}>
      <Row w="fill" gap={10}><Text grow color="muted">{who && me ? `For ${me.name}` : `${open.length} good introductions left`}{met ? `, ${met} made` : ''}</Text>
        {me && <Button kind="plain" h={small ? 44 : 36} onPress={() => setDraft(me)}>Change {first(me)}</Button>}<Button kind="outline" h={small ? 44 : 36} icon="plus" label="Add a person" onPress={() => setDraft({ name: '', gives: '', wants: '', likes: '' })}>{small ? undefined : 'Someone new'}</Button></Row>
      <Col grow w="fill" gap={small ? 14 : 20} justify="center">
        {now1 ? <>
          <Col w="fill" gap={0}><Text font="title" size={big} leading={1.16} track={-big * .025} lines={2}>{now1.a.name}</Text><Text font="title" italic size={big * .5} leading={1.15} color="accent">{now1.state === 'met' ? 'has met' : now1.state ? 'would not suit' : 'should meet'}</Text><Text font="title" size={big} leading={1.16} track={-big * .025} lines={2}>{now1.b.name}</Text></Col>
          <Col gap={2}>{now1.words.map(w => <Text key={w} size={small ? 16 : 19} leading={1.45}>{w}</Text>)}</Col>
          <Row gap={8} wrap>{now1.state ? <><Text color="muted">{now1.state === 'met' ? 'Introduced' : 'Set aside'} on {now1.state && pairs.get(now1.id).on.split('-').reverse().slice(0, 2).map(Number).join('/')}</Text><Button kind="outline" h={44} onPress={() => pairs.remove(now1.id)}>Undo</Button><Button kind="plain" h={44} iconEnd="arrow-right" off={!open.length} onPress={() => setPick(null)}>Next pair</Button></>
            : <><Button size="lg" kind="primary" onPress={tell}>Introduce them</Button><Button size="lg" kind="outline" onPress={() => { pairs.put(now1.id, { state: 'no', on: today() }); setPick(null) }}>Not these two</Button></>}</Row>
        </> : <Text font="title" size={big * .6} leading={1.1}>{people.length < 2 ? 'Write down a few people first.' : `Nobody left to introduce${me ? ` to ${first(me)}` : ''}.`}</Text>}
      </Col>
      {people.length > 1 && <Stack w={W} h={H}>
        <Draw w={W} h={H} label="Everyone, and who has something for whom">
          {[...all].reverse().map(p => { const a = x(at(p.a.id)), b = x(at(p.b.id)), l = Math.min(a, b), r = Math.max(a, b), on = p === now1, h = Math.min(base - 8, (r - l) * .56); return <Path key={p.id} d={`M${l} ${base}C${l} ${base - h * 1.3} ${r} ${base - h * 1.3} ${r} ${base}`} stroke={on ? 'accent' : p.state === 'met' ? 'text' : 'muted'} strokeW={on ? 4 : p.state === 'met' ? 2 : p.score * .45} dash={p.state === 'no' ? [2, 5] : undefined} opacity={on || p.state === 'met' ? 1 : mine.includes(p) ? .6 : .15} /> })}
          {people.map((p, i) => <Circle key={p.id} cx={x(i)} cy={base} r={small ? 6 : 8} fill={now1 && (now1.a === p || now1.b === p) ? 'accent' : 'text'} />)}
        </Draw>
        {people.map((p, i) => <Col key={p.id} x={x(i) - step / 2} y={base - 16} w={step} h={H - base + 16} justify="end" align="center" onPress={() => { setWho(who === p.id ? null : p.id); setPick(null) }} label={p.name}><Text size={small ? 13 : 15} weight={who === p.id ? 700 : 400} underline={who === p.id} lines={1}>{small ? p.name.split(' ').map(s => s[0]).join('').slice(0, 2) : first(p)}</Text></Col>)}
      </Stack>}
      {draft && <Dialog title={draft.id ? draft.name : 'Someone new'} w={460} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { people.remove(draft.id); setWho(null); setPick(null); setDraft(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Col w="fill" gap={12}>{[['name', 'Name', 'First and last'], ['gives', 'Could teach', 'bread'], ['wants', 'Wants to learn', 'sailing'], ['likes', 'Likes', 'chess, choir, birds']].map(([k, l, h]) => <Field key={k} label={l}><Input value={draft[k]} placeholder={h} onChange={v => setDraft({ ...draft, [k]: v })} /></Field>)}</Col></Dialog>}
    </Col>)
}
