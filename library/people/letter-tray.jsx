export const page = { title: 'Letter tray', icon: 'send', about: 'Letters you mean to write, from blank page to post', style: {
  dark: false, colors: { bg: '#2f4a3f', surface: '#fbf6ea', raised: '#eadfc8', line: '#cdbf9f', text: '#22302a', muted: '#6a6f60', accent: '#c4452f', onAccent: '#fff8ec', bad: '#a93423' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 3, card: 3 }, sizes: { md: 16, sm: 15 } } }
export const samples = { './letters': [
  ['Aunt Philippa', 'Rose Cottage\nFenwick Lane\nOld Quay', 'To say thank you', 'Dear Aunt Philippa,\n\nThe gloves came on Tuesday, the same morning as the frost. I wore them to the market and the fish man asked where they were from.\n\nI have been meaning to tell you about the garden', 4, 0, 'write'],
  ['Desmond Achebe', '14 Tannery Row\nWhitcombe', 'His father died', '', 6, 1, 'write'], ['Frau Lindner', 'Am Anger 3\nRosenau', 'She taught me piano', 'Dear Frau Lindner,\n\nYou will not remember me, but I still count aloud.', 30, 2, 'write'],
  ['Mr and Mrs Yılmaz', 'Flat 6, Harbour House\nPort Avel', 'We are moving', 'Dear neighbours,\n\nFrom the first of March our lights will be on in another street.\n\nWith love from the third floor', 9, 3, 'seal'], ['Little Noa', 'The Yellow House\nKestrel Bay', 'She wrote first', 'Dear Noa,\n\nThank you for the drawing of the whale. I agree about the hat.', 2, 4, 'post']].map(([to, place, why, words, ago, ink, stage]) => ({ to, place, why, words, since: today(-ago), ink, stage })) }
const PAPERS = ['#fbf6ea', '#e3ebf0', '#f6e3da', '#ece6f2', '#e6eedb'], STAMPS = [['#c4452f', '#f9e3c8'], ['#2c5a7c', '#dcebf2'], ['#7b4a86', '#f0e2f3'], ['#b98021', '#fbf0d3'], ['#3c6e50', '#e0eedd']]
const days = d => Math.max(0, Math.round((Date.parse(today()) - Date.parse(d)) / 864e5)), count = t => t.trim().split(/\s+/).filter(Boolean).length

function Stamp({ i, s, post }) {
  const [a, b] = STAMPS[i % 5]
  return <Draw w={s} h={s * 1.2} view={[50, 60]}><Rect x={0} y={0} w={50} h={60} fill={b} />{Array.from({ length: 9 }, (_, k) => [[0, k * 7.5], [50, k * 7.5]]).flat().map(([x, y]) => <Circle key={x + ' ' + y} cx={x} cy={y} r={2} fill="surface" />)}<Rect x={6} y={6} w={38} h={48} fill={a} />
    {i % 5 === 0 && <Path d="M25 14L37 28H33V44H17V28H13Z" fill={b} />}{i % 5 === 1 && <Path d="M10 38Q17 30 25 38T40 38V46H10ZM24 12V32L36 32Z" fill={b} />}{i % 5 === 2 && [0, 1, 2, 3, 4].map(k => <Circle key={k} cx={25 + Math.cos(k * 1.257) * 8} cy={30 + Math.sin(k * 1.257) * 8} r={6} fill={b} />)}{i % 5 === 3 && <Path d="M13 42Q14 22 30 20L38 14L36 26Q34 42 13 42Z" fill={b} />}{i % 5 === 4 && <Path d="M25 12L36 30H30L38 42H12L20 30H14Z" fill={b} />}
    {post && <Path d="M-4 20q8 -6 16 0t16 0t16 0t16 0M-4 30q8 -6 16 0t16 0t16 0t16 0M-4 40q8 -6 16 0t16 0t16 0t16 0" stroke="#22302a" strokeW={1.6} opacity={0.75} />}</Draw>
}

export default function Tray() {
  const letters = useRecords('./letters', { sort: 'since' }), small = screen.narrow
  const [on, setOn] = useState('s1')
  const [to, setTo] = useState('')
  const l = letters.get(on) ?? letters.find(x => x.stage === 'write') ?? letters[0], set = f => letters.put(l.id, f)
  const write = letters.filter(x => x.stage === 'write'), seal = letters.filter(x => x.stage === 'seal'), post = letters.filter(x => x.stage === 'post')
  const add = () => { if (!to.trim()) return; setOn(letters.add({ to: to.trim(), place: '', why: '', words: `Dear ${to.trim()},\n\n`, since: today(), ink: letters.length % 5, stage: 'write' })); setTo('') }
  const next = () => { if (l.stage === 'write') { if (count(l.words) < 3) { app.notify('A few words first'); return } set({ stage: 'seal' }) } else if (l.stage === 'seal') { if (!l.place.trim()) { app.notify('It has no address yet'); return } set({ stage: 'post', since: today() }) } }
  const W = small ? screen.width - 24 : Math.min(600, screen.width - 460), paper = PAPERS[l?.ink % 5]
  const sheet = l && (l.stage === 'write' ? (
    <Col w={W} bg={paper} pad={small ? [22, 24] : [54, 46]} gap={14} minH={small ? 420 : 560} shadow={{ y: 12, blur: 28, color: '#00000055' }}>
      <Row w="fill" align="start"><Entry grow value={l.why} onChange={why => set({ why })} placeholder="What it is about" label="What it is about" color="muted" /><Text color="muted" italic>{count(l.words)} word{count(l.words) === 1 ? '' : 's'}</Text></Row>
      <Entry w="fill" lines={small ? 13 : Math.max(8, Math.floor((screen.height - 260) / 33))} value={l.words} onChange={words => set({ words })} placeholder={`Dear ${l.to},`} label="Letter" font="hand" size={small ? 24 : 27} />
      <Space /><Row w="fill" gap={8}><Row gap={6} grow>{PAPERS.map((c, i) => <Col key={c} w={26} h={26} radius={13} bg={c} border={l.ink === i ? 'text' : 'line'} borderW={l.ink === i ? 3 : 1} onPress={() => set({ ink: i })} label={`Paper ${i + 1}`} />)}</Row><Button size="lg" kind="primary" onPress={next}>Fold and seal</Button></Row>
    </Col>) : (
    <Col w={W} bg={paper} pad={small ? 20 : 34} gap={0} minH={small ? 260 : 380} shadow={{ y: 12, blur: 28, color: '#00000055' }}>
      <Row w="fill" align="start"><Text grow italic color="muted">{l.why}</Text><Stamp i={l.ink} s={small ? 54 : 76} post={l.stage === 'post'} /></Row><Space />
      <Col w="fill" pad={[small ? 40 : 170, 10, 0, 20]} gap={0}><Entry w="fill" value={l.to} onChange={v => set({ to: v })} label="Name" font="hand" size={small ? 30 : 38} /><Entry w="fill" lines={4} value={l.place} onChange={place => set({ place })} placeholder={'Street and number\nTown'} label="Address" font="hand" size={small ? 23 : 28} /></Col><Space />
      <Row w="fill" gap={8} wrap><Button size="lg" kind="outline" onPress={() => set({ stage: 'write' })}>{l.stage === 'post' ? 'Write again' : 'Open it again'}</Button>{l.stage === 'seal' ? <Button size="lg" kind="primary" icon="mail" onPress={next}>Post it</Button> : <Text grow align="end" color="muted" italic>Posted {days(l.since) ? `${days(l.since)} days ago` : 'today'}</Text>}</Row>
    </Col>))
  const pile = (title, list, note) => list.length > 0 && (
    <Col key={title} w="fill" gap={6}><Text color="#fbf6ea" size={20} weight={600}>{title}</Text>
      {list.length > 120 && <Text color="muted">The first 120 of {list.length}</Text>}{list.slice(0, 120).map(x => <Row key={x.id} w="fill" minH={54} gap={12} pad={[14, 8]} bg={PAPERS[x.ink % 5]} radius={2} opacity={x.id === l?.id ? 1 : 0.86} border={x.id === l?.id ? 'accent' : PAPERS[x.ink % 5]} borderW={2} onPress={() => setOn(x.id)} label={`Letter to ${x.to}`} hover={{ opacity: 1 }}><Col grow gap={0}><Text weight={600} lines={1} leading={1.3}>{x.to}</Text><Text size="sm" color="muted" lines={1}>{note(x)}</Text></Col><Stamp i={x.ink} s={26} post={x.stage === 'post'} /></Row>)}</Col>)
  const side = (
    <Col w={small ? 'fill' : 340} gap={22}>
      <Text size={small ? 28 : 36} weight={600} leading={1.08} color="#fbf6ea">{write.length ? `${write.length} ${write.length === 1 ? 'letter waits' : 'letters wait'} for you` : 'Nothing left to write'}</Text>
      {pile('To write', write, x => `${x.why || 'No reason given'}, ${days(x.since)} days`)}{pile('Sealed', seal, x => (x.place ? 'Ready for the post' : 'Needs an address'))}{pile('Posted', post, x => (days(x.since) ? `${days(x.since)} days ago` : 'Today'))}
      <Row w="fill" gap={8}><Input grow icon="plus" placeholder="I should write to…" value={to} onChange={setTo} onEnter={add} />{l && <Button kind="plain" h={small ? 44 : 36} icon="trash" label={`Throw away the letter to ${l.to}`} onPress={() => { letters.remove(l.id); setOn(null) }} />}</Row>
    </Col>)
  return <Row w="fill" minH={screen.height} wrap={small} justify="center" align={small ? 'start' : 'center'} gap={small ? 24 : 64} pad={small ? [12, 20] : 32}>{side}{sheet ?? null}</Row>
}
