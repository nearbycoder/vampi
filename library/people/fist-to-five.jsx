export const page = { title: 'Fist to five', icon: 'users', about: 'A group decides with hands: a fist stops it, five fingers carry it' }
export const samples = {
  './ideas': [{ text: 'We meet every second Thursday instead of every week', made: today(), state: 'open', note: '' }, { text: 'The hall is painted white, not cream', made: today(-7), state: 'agreed', note: 'Average 3.9' }, { text: 'Subscriptions go up to 30 a year', made: today(-21), state: 'dropped', note: 'Stopped by Zeynep' }],
  './members': ['Zeynep', 'Hamish', 'Lucía', 'Kwabena', 'Yuki', 'Petra', 'Imran', 'Solveig'].map((name, i) => ({ name, at: i, hand: [4, 5, 2, 4, null, 3, 5, null][i] })) }
const MEAN = ['A fist. I stop this.', 'I have grave doubts.', 'I want something changed first.', 'I can live with it.', 'I am for it.', 'I will help do it.']
const X = [30, 43, 56, 69], TOP = [22, 14, 18, 28]

// Fingers go up as people really count: the first finger, then the rest, the thumb last.
function Hand({ n, size, tone }) {
  const none = n == null, c = none ? 'line' : tone, up = none ? 0 : n
  return (
    <Draw w={size} h={size * 1.1} view={[100, 110]}>
      {X.map((x, i) => (i < up ? <Line key={x} x1={x} y1={TOP[i]} x2={x} y2={66} stroke={c} strokeW={11} cap="round" /> : null))}
      {up === 5 && <Line x1={13} y1={48} x2={32} y2={72} stroke={c} strokeW={11} cap="round" />}
      <Rect x={24} y={52} w={51} h={46} r={14} fill={none ? undefined : c} stroke={none ? 'line' : undefined} strokeW={2} />
      {!none && X.map((x, i) => (i >= up ? <Rect key={x} x={x - 5.5} y={50} w={11} h={19} r={5.5} fill={c} stroke="bg" strokeW={2} /> : null))}
      {!none && up < 5 && <Line x1={31} y1={78} x2={57} y2={78} stroke="bg" strokeW={13} cap="round" />}{!none && up < 5 && <Line x1={29} y1={78} x2={57} y2={78} stroke={c} strokeW={9.5} cap="round" />}
    </Draw>)
}

export default function Fist() {
  const ideas = useRecords('./ideas', { sort: '-made' }), members = useRecords('./members', { sort: 'at' }), small = screen.narrow
  const [text, setText] = useState('')
  const [name, setName] = useState('')
  const [on, setOn] = useState(null)
  const idea = ideas.find(x => x.state === 'open'), past = ideas.filter(x => x.state !== 'open'), up = members.filter(m => m.hand != null), none = members.length - up.length
  const fists = up.filter(m => m.hand === 0), low = up.filter(m => m.hand === 1 || m.hand === 2), avg = up.length ? up.reduce((n, m) => n + m.hand, 0) / up.length : 0, names = l => l.map(m => m.name).join(l.length === 2 ? ' and ' : ', ')
  const all = up.length > 0 && !none, verdict = !up.length ? 'Hands, please.' : fists.length ? `${names(fists)} ${fists.length > 1 ? 'stop' : 'stops'} it.` : low.length ? `Hear ${names(low)} first.` : none ? `So far nobody objects. ${none} to go.` : avg >= 4 ? 'Carried, with help.' : 'Carried.'
  const tone = fists.length ? 'bad' : low.length ? 'warn' : 'good', m = members.get(on)
  const close = state => { ideas.put(idea.id, { state, note: state === 'agreed' ? `Average ${avg.toFixed(1)}` : fists.length ? `Stopped by ${names(fists)}` : 'Withdrawn' }); members.forEach(x => members.put(x.id, { hand: null })); setOn(null) }
  const ask = () => { if (!text.trim()) return; ideas.add({ text: text.trim(), made: today(), state: 'open', note: '' }); setText('') }
  const join = () => { if (!name.trim()) return; members.add({ name: name.trim(), at: (members.at(-1)?.at ?? 0) + 1, hand: null }); setName('') }
  const cols = small ? 3 : Math.min(8, Math.max(4, members.length)), W = Math.min(1080, screen.width - (small ? 32 : 112)), w = Math.floor((W - (cols - 1) * 10) / cols)
  return (
    <Col w="fill" align="center" minH={screen.height} pad={small ? [16, 22] : [56, 48]} gap={0}>
      <Col w={W} gap={small ? 20 : 34} grow>
        {idea ? <Col w="fill" gap={8}><Entry w="fill" lines={small ? 3 : 2} value={idea.text} onChange={v => ideas.put(idea.id, { text: v })} label="The proposal" size={small ? 27 : 42} weight={600} /><Text size={small ? 19 : 24} weight={600} color={up.length ? tone : 'muted'}>{verdict}</Text></Col>
          : <Col w="fill" gap={14}><Text size={small ? 29 : 42} weight={600} leading={1.15}>What should we decide?</Text><Row w="fill" gap={8}><Input grow h={44} placeholder="Say it as a whole sentence" value={text} onChange={setText} onEnter={ask} /><Button size="lg" kind="primary" onPress={ask}>Ask</Button></Row></Col>}
        <Grid cols={Array.from({ length: cols }, () => w)} gap={10}>{members.map(x => <Col key={x.id} w={w} align="center" gap={4} pad={[4, 12]} radius="card" bg={x.id === on ? 'raised' : undefined} onPress={() => setOn(x.id === on ? null : x.id)} label={`${x.name}, ${x.hand == null ? 'no hand yet' : x.hand + ' fingers'}`} hover={{ bg: 'raised' }}><Hand n={x.hand} size={Math.min(small ? 86 : 104, w - 8)} tone={x.hand === 0 ? 'bad' : x.hand < 3 ? 'warn' : 'text'} /><Text weight={600} lines={1}>{x.name}</Text></Col>)}</Grid>
        {m && <Col w="fill" gap={10}><Text color="muted">{m.name}{m.hand == null ? ' shows' : `: ${MEAN[m.hand]}`}</Text><Row gap={6} wrap>{[0, 1, 2, 3, 4, 5].map(n => <Button key={n} w={46} h={44} kind={m.hand === n ? 'primary' : 'outline'} label={MEAN[n]} onPress={() => { members.put(m.id, { hand: n }); const nx = members.find(x => x.hand == null && x.id !== m.id); if (nx) setOn(nx.id) }}>{n}</Button>)}<Button h={44} kind="quiet" onPress={() => members.put(m.id, { hand: null })}>Lower it</Button><Button h={44} kind="quiet" onPress={() => { members.remove(m.id); setOn(null) }}>Leaves the group</Button></Row></Col>}
        <Row w="fill" gap={8} wrap>{idea && <><Button size="lg" kind="primary" off={!all || !!fists.length} onPress={() => close('agreed')}>Write it down</Button><Button size="lg" kind="outline" onPress={() => close('dropped')}>Drop it</Button></>}<Input w={small ? 150 : 190} h={44} icon="plus" placeholder="New member" value={name} onChange={setName} onEnter={join} /></Row>
        <Space />
        {past.length > 0 && <Col w="fill" gap={0}><Text weight={600} color="muted">Decided before</Text>{past.slice(0, 5).map(x => <Row key={x.id} w="fill" minH={44} gap={12} border="line" borders="b" pad={[0, 8]}><Icon name={x.state === 'agreed' ? 'check' : 'close'} size={18} color={x.state === 'agreed' ? 'good' : 'bad'} /><Text grow lines={2}>{x.text}</Text>{!small && <Text size="sm" color="muted">{x.note}</Text>}<Button kind="quiet" size="sm" icon="undo" label="Ask this again" off={!!idea} onPress={() => ideas.put(x.id, { state: 'open', made: today() })} /></Row>)}</Col>}
      </Col>
    </Col>)
}
