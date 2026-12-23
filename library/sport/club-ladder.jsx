export const page = { title: 'Club ladder', icon: 'layers', about: 'Challenge up to three rungs above you', style: {
  dark: false, colors: { bg: '#fbe9a9', surface: '#fff6d2', raised: '#f3d876', line: '#b98a2c', text: '#2c1c05', muted: '#765717', accent: '#1d6f5c', onAccent: '#fff6d2' },
  fonts: { body: 'slab', title: 'slab' }, sizes: { sm: 14, md: 16 }, radius: { control: 4, card: 4 } } }
const START = ['Imogen Farr', 'Rahul Desai', 'Beth Sandoval', 'Karl Nyberg', 'Oona Whyte', 'Felix Amadi', 'Priya Bose', 'Stuart Lamb']
const LOG = [{ day: '2026-12-20', up: 'Rahul Desai', down: 'Beth Sandoval', won: true, score: '3–1' }, { day: '2026-12-18', up: 'Felix Amadi', down: 'Karl Nyberg', won: false, score: '2–3' }, { day: '2026-12-13', up: 'Imogen Farr', down: 'Rahul Desai', won: true, score: '3–2' }]
const nice = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })

export default function ClubLadder() {
  const [rungs, setRungs] = useSaved('rungs', START)
  const [log, setLog] = useSaved('log', LOG)
  const [from, setFrom] = useState(null)
  const [to, setTo] = useState(null)
  const [score, setScore] = useState([3, 1])
  const [name, setName] = useState('')
  const small = screen.narrow, n = rungs.length, step = small ? 56 : Math.max(48, Math.min(74, (screen.height - 90) / Math.max(6, n))), W = small ? screen.width - 28 : 560, H = n * step + 30, rail = small ? 26 : 44
  const can = i => from !== null && i < from && i >= from - 3, me = from !== null && rungs[from], him = to !== null && rungs[to], won = score[0] > score[1]
  const tap = i => { if (can(i)) return setTo(i); setTo(null); setFrom(from === i ? null : i) }
  // The winner of a challenge takes the rung; everyone between moves down one.
  const settle = () => {
    if (!me || !him || score[0] === score[1]) return
    if (won) { const l = rungs.filter((_, i) => i !== from); setRungs([...l.slice(0, to), me, ...l.slice(to)]) }
    setLog([{ day: today(), up: me, down: him, won, score: `${score[0]}–${score[1]}` }, ...log].slice(0, 40)); setFrom(null); setTo(null); setScore([3, 1])
  }
  const add = () => { if (!name.trim() || rungs.includes(name.trim())) return; setRungs([...rungs, name.trim()]); setName('') }
  const form = who => log.filter(g => g.up === who || g.down === who).slice(0, 5).map(g => (g.up === who) === g.won)
  const ladder = (
    <Stack w={W} h={H}>
      <Draw x={0} y={0} w={W} h={H}>
        {[rail, W - rail].map(x => <Fragment key={x}><Line x1={x + 4} x2={x + 4} y1={6} y2={H - 2} stroke="#8f6716" strokeW={small ? 12 : 16} opacity={0.35} /><Line x1={x} x2={x} y1={6} y2={H - 6} stroke="line" strokeW={small ? 12 : 16} /></Fragment>)}
      </Draw>
      {rungs.map((r, i) => { const on = i === from, aim = can(i), hit = i === to, f = form(r); return (
        <Row key={r} x={rail - 8} y={15 + i * step + (step - (small ? 44 : step * 0.78)) / 2} w={W - rail * 2 + 16} h={small ? 44 : step * 0.78} radius={5} gap={12} pad={[small ? 14 : 24, 0]} motion="spring" label={r} onPress={() => tap(i)}
          bg={hit || on ? 'accent' : aim ? 'surface' : 'raised'} border={aim || on ? 'accent' : 'line'} borderW={aim ? 2.5 : 1.5}>
          <Text w={small ? 24 : 40} size={small ? 20 : 30} weight={700} color={hit || on ? 'onAccent' : 'muted'}>{i + 1}</Text>
          <Text grow size={small ? 18 : 24} weight={600} lines={1} color={hit || on ? 'onAccent' : 'text'}>{r}</Text>
          <Row gap={4}>{f.map((w, k) => <Col key={k} w={9} h={9} radius={5} bg={w ? (hit || on ? 'onAccent' : 'accent') : undefined} border={hit || on ? 'onAccent' : 'accent'} borderW={1.5} />)}</Row>
        </Row>) })}
      {!n && <Text w="fill" align="center">An empty ladder. Add the first name.</Text>}
    </Stack>
  )
  const count = (k, label) => <Col grow gap={6} align="center"><Text lines={1} size="sm" color="muted">{label}</Text><Row gap={6}><Button size="sm" icon="minus" label={`Less for ${label}`} onPress={() => setScore(score.map((v, i) => (i === k ? Math.max(0, v - 1) : v)))} /><Text size={40} weight={700} w={40} align="center" leading={1.1}>{score[k]}</Text><Button size="sm" icon="plus" label={`More for ${label}`} onPress={() => setScore(score.map((v, i) => (i === k ? Math.min(9, v + 1) : v)))} /></Row></Col>
  const side = (
    <Col grow={!small} gap={small ? 20 : 34}>
      <Col gap={8}>
        <Text size={small ? 34 : 54} weight={700} leading={1.05}>{him ? `${me.split(' ')[0]} plays ${him.split(' ')[0]}` : me ? `${me.split(' ')[0]} challenges` : 'Who is climbing?'}</Text>
        <Text color="muted" size="lg">{him ? (won ? `A win takes rung ${to + 1}.` : score[0] === score[1] ? 'Somebody has to win.' : 'A loss, and nothing moves.') : me ? (from ? 'Pick one of the three rungs above.' : 'Already at the top. Wait to be challenged.') : 'Tap a name on the ladder.'}</Text>
      </Col>
      {him && <Col gap={16} pad={18} bg="surface" border="line"><Row w="fill" gap={12}>{count(0, me)}{count(1, him)}</Row><Button wide kind="primary" size="lg" off={score[0] === score[1]} onPress={settle}>{won ? 'Climb' : 'Write it down'}</Button></Col>}
      {me && !him && <Row><Button kind="quiet" icon="trash" onPress={() => { setRungs(rungs.filter((_, i) => i !== from)); setFrom(null) }}>{`Remove ${me}`}</Button></Row>}
      <Col gap={0}>{log.slice(0, 5).map((g, i) => <Row key={i} w="fill" minH={44} gap={12} border="line" borders="t"><Text w={small ? 54 : 64} color="muted" size="sm">{nice(g.day)}</Text><Text grow>{g.won ? `${g.up.split(' ')[0]} climbed past ${g.down.split(' ')[0]}` : `${g.down.split(' ')[0]} held off ${g.up.split(' ')[0]}`}</Text><Text weight={700}>{g.score}</Text></Row>)}{!log.length && <Text color="muted">No matches yet.</Text>}</Col>
      <Row w="fill" gap={8}><Input grow placeholder="New member, starts at the foot" value={name} onChange={setName} onEnter={add} /><Button icon="plus" label="Add member" off={n > 13} onPress={add} /></Row>
    </Col>
  )
  return small ? <Col gap={22} pad={[14, 16]}>{ladder}{side}</Col> : <Row w="fill" minH={screen.height} gap={70} pad={[64, 30]} align="center">{ladder}{side}</Row>
}
