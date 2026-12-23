export const page = { title: 'Rotation', icon: 'refresh', about: 'Six on court, one serves', style: {
  dark: false, colors: { bg: '#ffd23c', surface: '#fff3bf', raised: '#ffc107', line: '#cf9a00', text: '#1b1b3a', muted: '#5d5320', accent: '#1b1b3a', onAccent: '#ffd23c' },
  fonts: { body: 'condensed', title: 'black' }, sizes: { sm: 15, md: 17, lg: 21 }, radius: { control: 30, card: 0 } } }
// Places 1 to 6 as the rules number them: 1 serves, back right; 2 is front right; then against the clock.
const SPOT = { 1: [0.8, 0.76], 2: [0.8, 0.26], 3: [0.5, 0.26], 4: [0.2, 0.26], 5: [0.2, 0.76], 6: [0.5, 0.76] }
const TEAM = [{ no: 7, name: 'Ilse', role: 'Setter' }, { no: 12, name: 'Bruna', role: 'Outside' }, { no: 3, name: 'Hanne', role: 'Middle' }, { no: 9, name: 'Keira', role: 'Opposite' }, { no: 15, name: 'Dayo', role: 'Outside' }, { no: 5, name: 'Marta', role: 'Middle' }]
const ROLES = { Setter: '#e5383b', Outside: '#1b1b3a', Middle: '#0077b6', Opposite: '#6a2fb5' }

export default function Rotation() {
  const [team, setTeam] = useSaved('team', TEAM)
  const [turn, setTurn] = useSaved('turn', 2)
  const [us, setUs] = useSaved('us', 14)
  const [them, setThem] = useSaved('them', 12)
  const [serve, setServe] = useSaved('serve', true)
  const [sets, setSets] = useSaved('sets', [1, 1])
  const [edit, setEdit] = useState(null)
  const small = screen.narrow, w = small ? screen.width - 28 : 660, h = small ? 340 : 600
  const who = place => (place - 1 + turn) % 6 // the index of the player who stands there
  const goal = sets[0] + sets[1] === 4 ? 15 : 25, won = (a, b) => a >= goal && a - b >= 2, end = won(us, them) || won(them, us)
  const point = mine => {
    if (end) return
    if (mine) { setUs(us + 1); if (!serve) { setTurn((turn + 1) % 6); setServe(true) } } else { setThem(them + 1); setServe(false) }
  }
  const after = [sets[0] + (us > them ? 1 : 0), sets[1] + (us > them ? 0 : 1)], last = after.includes(3)
  const next = () => { setSets(last ? [0, 0] : after); setUs(0); setThem(0) }
  const swap = i => { if (edit === null) return setEdit(i); if (edit !== i) setTeam(team.map((p, k) => (k === i ? team[edit] : k === edit ? team[i] : p))); setEdit(null) }
  const front = [2, 3, 4].map(p => team[who(p)]), set = front.some(p => p.role === 'Setter'), man = edit !== null && team[edit], change = c => setTeam(team.map((p, k) => (k === edit ? { ...p, ...c } : p)))
  const court = (
    <Stack w={w} h={h}>
      <Draw x={0} y={0} w={w} h={h}>
        <Rect x={0} y={0} w={w} h={h} fill="#f27a24" /><Rect x={0} y={0} w={w} h={h * 0.5} fill="#e5641a" />
        <Rect x={3} y={3} w={w - 6} h={h - 6} stroke="#ffffff" strokeW={5} /><Line x1={3} x2={w - 3} y1={h * 0.5} y2={h * 0.5} stroke="#ffffff" strokeW={4} cap="butt" />
        <Line x1={0} x2={w} y1={5} y2={5} stroke="#1b1b3a" strokeW={10} dash={[7, 4]} cap="butt" />
      </Draw>
      {team.map((p, i) => { const place = (i - turn + 6) % 6 + 1, [x, y] = SPOT[place], r = small ? 34 : 54; return (
        <Col key={p.no + p.name} x={x * w - r - 14} y={y * h - r - 6} w={r * 2 + 28} align="center" gap={2} motion="spring" onPress={() => swap(i)} label={`${p.name}, place ${place}`}>
          <Stack w={r * 2} h={r * 2} radius={r} bg={ROLES[p.role]} border={edit === i ? '#ffd23c' : '#ffffff'} borderW={edit === i ? 7 : 4} align="center" justify="center"><Text font="title" size={small ? 26 : 42} color="#ffffff">{p.no}</Text></Stack>
          <Text size={small ? 15 : 19} weight={700}>{p.name}</Text>
          {place === 1 && serve && <Col x={r * 2 - 2} y={2} w={small ? 20 : 28} h={small ? 20 : 28} radius={14} bg="#ffffff" border="text" borderW={3} />}
        </Col>) })}
    </Stack>
  )
  const score = (n, label, mine) => (
    <Col grow gap={2} pad={small ? 12 : 18} bg={mine ? 'text' : 'surface'} onPress={() => point(mine)} label={`A point for ${label}`} hover={{ opacity: 0.92 }}>
      <Row w="fill"><Text grow weight={600} color={mine ? 'bg' : 'text'}>{label}</Text>{serve === mine && <Text color={mine ? 'bg' : 'text'}>serving</Text>}</Row>
      <Text font="title" size={small ? 64 : 124} leading={1} track={-3} color={mine ? 'bg' : 'text'}>{n}</Text>
      <Text color={mine ? 'bg' : 'text'}>{sets[mine ? 0 : 1]} {sets[mine ? 0 : 1] === 1 ? 'set' : 'sets'}</Text>
    </Col>
  )
  const side = (
    <Col grow={!small} gap={small ? 16 : 26}>
      <Row w="fill" gap={0} align="stretch">{score(us, 'Us', true)}{score(them, 'Them', false)}</Row>
      {end ? <Button wide size="lg" kind="primary" onPress={next}>{`${last ? 'Match' : 'Set'} ${us > them ? 'won' : 'lost'}. Next ${last ? 'match' : 'set'}`}</Button>
        : <Text size="lg" weight={600}>{`${team[who(1)].name} ${serve ? 'serves' : 'serves next'}. ${set ? 'The setter is in front, two can attack.' : 'The setter is behind, three can attack.'}`}</Text>}
      <Row gap={8} w="fill" wrap><Button icon="refresh" onPress={() => setTurn((turn + 1) % 6)}>Rotate</Button><Button icon="undo" onPress={() => setTurn((turn + 5) % 6)}>Rotate back</Button><Button kind="outline" onPress={() => setServe(!serve)}>{serve ? 'They serve' : 'We serve'}</Button></Row>
      {man
        ? <Col gap={10} pad={16} bg="surface"><Text color="muted">Tap another player to swap places, or change this one.</Text>
          <Row w="fill" gap={8}><Input w={70} label="Number" type="number" value={String(man.no)} onChange={v => change({ no: Number(v) || 0 })} /><Input grow label="Name" value={man.name} onChange={name => change({ name })} /></Row>
          <Row w="fill" wrap gap={6}>{Object.keys(ROLES).map(r => <Button key={r} size="sm" kind={man.role === r ? 'primary' : 'outline'} onPress={() => change({ role: r })}>{r}</Button>)}<Button size="sm" kind="quiet" color="text" onPress={() => setEdit(null)}>Done</Button></Row></Col>
        : <Row w="fill" gap={16} wrap>{Object.entries(ROLES).map(([r, c]) => <Row key={r} gap={6}><Col w={12} h={12} radius={6} bg={c} /><Text>{r}</Text></Row>)}<Text color="muted">Tap a player to swap or rename.</Text></Row>}
    </Col>
  )
  return small ? <Col gap={18} pad={14}>{court}{side}</Col> : <Row w="fill" minH={screen.height} justify="center" gap={52} pad={[48, 36]}>{court}{side}</Row>
}
