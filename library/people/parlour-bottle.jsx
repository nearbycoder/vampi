export const page = { title: 'Parlour bottle', icon: 'dice', about: 'Spin it: who begins, and what the room plays', style: {
  dark: false, colors: { bg: '#f36c4f', surface: '#ffe3d3', raised: '#f98a6e', line: '#c94a30', text: '#2a1033', muted: '#5a2437', accent: '#2a1033', onAccent: '#ffe3d3', bad: '#7a0f1f' },
  fonts: { body: 'grotesk', title: 'black' }, radius: { control: 24, card: 20 }, sizes: { md: 16, sm: 15 } } }
const GAMES = [['Charades', 4, 20, 30, 'loud', 'paper', 'One mimes a title, the others shout. Two teams, a minute each.'], ['Wink murder', 6, 20, 10, 'quiet', '', 'Draw lots in secret. The murderer winks; the winked at die beautifully. Accuse with a second.'], ['Twenty questions', 2, 12, 10, 'quiet', '', 'Think of a thing. Yes or no answers only, twenty of them.'], ['Sardines', 5, 15, 20, 'wild', '', 'One hides, everyone seeks. Whoever finds the hider squeezes in beside them.'], ['Dictionary', 4, 10, 40, 'quiet', 'paper', 'Read out a strange word. Each writes a meaning; vote for the true one.'], ['Human knot', 6, 14, 10, 'wild', '', 'Stand in a ring, take two different hands across it, then untangle without letting go.'], ['Two truths and a lie', 3, 12, 20, 'quiet', '', 'Say three things about yourself. The room picks the lie.'], ['Consequences', 3, 10, 20, 'quiet', 'paper', 'Write a line, fold it over, pass it left. Read the stories at the end.'], ['Kitchen band', 4, 16, 15, 'loud', '', 'Each finds something that makes a noise. One conducts. Three minutes to learn a song.'], ['Name in the hat', 6, 20, 40, 'loud', 'paper', 'Five names each in a hat. Round one: describe. Round two: one word. Round three: mime.'], ['Musical statues', 5, 20, 10, 'wild', '', 'Dance until the humming stops. Whoever moves hums next.'], ['Story, one word each', 3, 12, 5, 'quiet', '', 'Go round the ring. Everyone adds one word. The one who begins also ends it.']]
const MOODS = ['quiet', 'loud', 'wild'], HUES = ['#ffe3d3', '#ffc93c', '#8fd3c8', '#f7a8c4', '#b8b4f0', '#fff5e6']
export const samples = { './players': ['Isolde', 'Kwabena', 'Tuuli', 'Marcin', 'Xiomara', 'Nabil', 'Orla'].map(name => ({ name })) }

export default function Bottle() {
  const players = useRecords('./players'), small = screen.narrow
  const [mood, setMood] = useSaved('mood', '')
  const [paper, setPaper] = useSaved('paper', true)
  const [played, setPlayed] = useSaved('played', [])
  const [turn, setTurn] = useState(38)
  const [goal, setGoal] = useState(null)
  const [pick, setPick] = useState(6)
  const [name, setName] = useState('')
  const n = players.length, fits = GAMES.map((g, i) => ({ g, i })).filter(({ g }) => n >= g[1] && n <= g[2] && (!mood || g[4] === mood) && (paper || !g[5]))
  // The bottle slows down as it nears the angle it was given, and stops there.
  useInterval(() => { const left = goal - turn; if (left < .6) { setTurn(goal % 360); setGoal(null) } else setTurn(turn + Math.max(.5, left * .055)) }, goal === null ? null : 24)
  const spin = () => { if (goal !== null || !n) return; setGoal(turn + 900 + Math.random() * 720); const fresh = fits.filter(f => !played.includes(f.i) && f.i !== pick), l = fresh.length ? fresh : fits; if (l.length) setPick(l[Math.floor(Math.random() * l.length)].i) }
  useKey('space', spin)
  const D = small ? screen.width - 24 : Math.min(680, screen.height - 60), C = D / 2, R = C - (small ? 34 : 52), S = small ? 58 : 88, spinning = goal !== null
  const seat = i => { const a = (i / Math.max(1, n) * 360 - 90) * Math.PI / 180; return [C + Math.cos(a) * R, C + Math.sin(a) * R] }
  const who = n ? Math.round((((turn + 0) % 360) / 360) * n) % n : -1, g = GAMES[pick], a = turn * Math.PI / 180, k = D / 680
  const p = (x, y) => `${(C + (x * Math.cos(a) - y * Math.sin(a)) * k).toFixed(1)} ${(C + (x * Math.sin(a) + y * Math.cos(a)) * k).toFixed(1)}` // the bottle lies with its neck at the turn
  const add = () => { if (name.trim() && n < 20) players.add({ name: name.trim() }); setName('') }
  const ring = (
    <Stack w={D} h={D} onPress={spin} label="Spin the bottle" cursor="pointer">
      <Draw x={0} y={0} w={D} h={D}><Circle cx={C} cy={C} r={R} stroke="line" strokeW={2} dash={[2, 9]} />
        <Path d={`M${p(-34, 110)}L${p(-34, -30)}Q${p(-34, -70)} ${p(-13, -92)}L${p(-13, -152)}L${p(13, -152)}L${p(13, -92)}Q${p(34, -70)} ${p(34, -30)}L${p(34, 110)}Q${p(34, 122)} ${p(22, 122)}L${p(-22, 122)}Q${p(-34, 122)} ${p(-34, 110)}Z`} fill="#1f5d4c" /><Path d={`M${p(-16, -152)}L${p(16, -152)}L${p(16, -166)}L${p(-16, -166)}Z`} fill="text" /><Path d={`M${p(-34, -8)}L${p(34, -8)}L${p(34, 74)}L${p(-34, 74)}Z`} fill="surface" /><Path d={`M${p(-22, 14)}L${p(22, 14)}M${p(-22, 32)}L${p(22, 32)}M${p(-22, 50)}L${p(8, 50)}`} stroke="text" strokeW={3 * k} /><Path d={`M${p(23, -30)}L${p(23, -14)}`} stroke="#ffffff" strokeW={5 * k} opacity={0.5} /></Draw>
      {players.map((q, i) => { const [x, y] = seat(i), on = !spinning && i === who; return <Stack key={q.id} x={x - S / 2} y={y - S / 2} w={S} h={S} radius={S / 2} bg={on ? 'text' : HUES[i % 6]} align="center" justify="center" motion="smooth" onPress={() => players.remove(q.id)} label={`${q.name}, press to leave the ring`}><Text weight={700} size={small ? 12 : 16} lines={1} maxW={S - 8} color={on ? 'surface' : 'text'}>{q.name}</Text></Stack> })}
    </Stack>)
  const fit = fits.some(f => f.i === pick)
  const words = (
    <Col w={small ? 'fill' : 400} gap={small ? 18 : 24}>
      {n < 2 ? <Text font="title" size={34} leading={1.05}>Put a few people in the ring</Text> : <Col gap={8} w="fill" opacity={spinning ? 0.25 : 1} motion="smooth"><Text size={18} weight={600}>{players[who]?.name} begins</Text><Text font="title" size={small ? 38 : 54} leading={0.98} track={-1}>{fit ? g[0] : 'Nothing fits'}</Text><Text size={18} leading={1.4}>{fit ? g[6] : 'Ask fewer things of the evening, or more people into the room.'}</Text>{fit && <Text weight={600}>{g[1]} to {g[2]} {g[2] === 1 ? 'person' : 'people'}, {g[3]} minutes{g[5] ? ', needs paper' : ''}</Text>}</Col>}
      <Row gap={8} wrap><Button size="lg" kind="primary" onPress={spin}>Spin</Button>{fit && <Button size="lg" kind="outline" border="text" onPress={() => setPlayed(played.includes(pick) ? played.filter(x => x !== pick) : [...played, pick])}>{played.includes(pick) ? 'Not played after all' : 'We played it'}</Button>}</Row>
      <Row gap={8} wrap>{['', ...MOODS].map(m => <Row key={m} h={small ? 42 : 38} pad={[16, 0]} radius="control" bg={mood === m ? 'text' : 'raised'} onPress={() => setMood(m)}><Text weight={600} color={mood === m ? 'surface' : 'text'}>{m ? m[0].toUpperCase() + m.slice(1) : 'Any mood'}</Text></Row>)}</Row>
      <Row wrap gap={20}><Switch checked={paper} onChange={setPaper}>We have paper</Switch><Text>{fits.length} games fit {n} {n === 1 ? 'person' : 'people'}</Text></Row>
      <Input placeholder="Someone joins the ring" icon="plus" value={name} onChange={setName} onEnter={add} />
      <Row gap={14} wrap>{fits.map(f => <Text key={f.i} weight={f.i === pick ? 700 : 400} strike={played.includes(f.i)} onPress={() => setPick(f.i)}>{f.g[0]}</Text>)}</Row>
    </Col>)
  return <Row w="fill" minH={screen.height} wrap={small} justify="center" align={small ? 'start' : 'center'} gap={small ? 16 : 56} pad={small ? [12, 14] : 30}>{ring}{words}</Row>
}
