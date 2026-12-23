export const page = { title: 'Break builder', icon: 'target', about: 'Pot by pot, and what is left on the table', style: {
  colors: { bg: '#0d4a33', surface: '#0a3d2a', raised: '#12593f', line: '#2f7a5c', text: '#f6f1df', muted: '#a9cdb9', accent: '#f6f1df', onAccent: '#0d4a33' },
  fonts: { body: 'sans', title: 'didone' }, sizes: { md: 15 }, radius: { control: 20, card: 8 } } }
const BALLS = { 1: ['Red', '#c8102e'], 2: ['Yellow', '#f4c20d'], 3: ['Green', '#1aa35a'], 4: ['Brown', '#7b4a21'], 5: ['Blue', '#1f5fd0'], 6: ['Pink', '#f49ac1'], 7: ['Black', '#141414'] }
// A frame is a list of shots: a number is a pot, 'end' ends the visit, 'f4' is a foul of four.
const play = shots => {
  let reds = 15, turn = 0, want = 'red', colour = 2, brk = []; const score = [0, 0], best = [0, 0]
  for (const s of shots) {
    if (s === 'end' || s[0] === 'f') { if (s[0] === 'f') score[1 - turn] += +s[1]; turn = 1 - turn; brk = []; want = reds ? 'red' : 'order'; continue }
    score[turn] += s; brk.push(s); best[turn] = Math.max(best[turn], brk.reduce((a, b) => a + b, 0))
    if (want === 'red') { reds--; want = 'any' } else if (want === 'any') want = reds ? 'red' : 'order'; else colour++
  }
  const left = want === 'red' ? reds * 8 + 27 : want === 'any' ? 7 + reds * 8 + 27 : [2, 3, 4, 5, 6, 7].filter(n => n >= colour).reduce((a, b) => a + b, 0)
  return { reds, turn, want, colour, brk, score, best, left, over: want === 'order' && colour > 7 }
}
const START = [1, 7, 1, 5, 1, 'end', 1, 6, 'end', 'f4', 1, 7, 1, 7, 1, 6, 1, 7]

function Ball({ n, size, off, onPress }) {
  const c = size / 2
  return (
    <Draw w={size} h={size} opacity={off ? 0.22 : 1} onPress={off ? undefined : onPress} label={onPress && `Pot the ${BALLS[n][0].toLowerCase()}`} cursor={onPress && !off ? 'pointer' : undefined}>
      <Circle cx={c} cy={c} r={c - 1} fill={BALLS[n][1]} /><Circle cx={c} cy={c} r={c - 1} fill={{ from: '#ffffff33', to: '#00000055', angle: 150 }} />
      <Circle cx={c * 0.7} cy={c * 0.6} r={c * 0.17} fill="#ffffff" opacity={0.75} />
    </Draw>
  )
}

export default function Break() {
  const [names, setNames] = useSaved('names', ['Declan', 'Wen'])
  const [shots, setShots] = useSaved('shots', START)
  const [foul, setFoul] = useState(false)
  const small = screen.narrow, g = play(shots), sum = g.brk.reduce((a, b) => a + b, 0), add = s => { setShots([...shots, s]); setFoul(false) }
  const can = n => !g.over && (g.want === 'red' ? n === 1 : g.want === 'any' ? n > 1 : n === g.colour), lead = g.score[g.turn] - g.score[1 - g.turn]
  const say = g.over ? (g.score[0] === g.score[1] ? 'Level. The black goes back on its spot.' : `${names[g.score[0] > g.score[1] ? 0 : 1]} takes the frame.`)
    : lead < 0 ? (-lead > g.left ? `${names[g.turn]} needs ${Math.ceil((-lead - g.left) / 4)} ${-lead - g.left > 4 ? 'snookers' : 'snooker'}.` : `${names[g.turn]} is ${-lead} behind with ${g.left} on the table.`) : lead > g.left ? `${names[g.turn]} is ${lead} up with only ${g.left} left. That is enough.` : `${lead ? `${lead} ahead` : 'Level'}, ${g.left} still on the table.`
  const side = i => (
    <Col key={i} grow gap={0} align={i ? 'end' : 'start'} pad={[10, 0, 0, 0]} border={i === g.turn && !g.over ? 'text' : 'line'} borders="t" borderW={i === g.turn && !g.over ? 4 : 1}>
      <Entry value={names[i]} onChange={v => setNames(names.map((n, k) => (k === i ? v : n)))} label="Player" align={i ? 'end' : 'start'} size={18} weight={600} />
      <Text font="title" size={small ? 64 : 96} weight={700} leading={1.25}>{g.score[i]}</Text><Text size="sm" color="muted">best break {g.best[i]}</Text>
    </Col>
  )
  return (
    <Col w="fill" minH={screen.height} pad={small ? [16, 20] : [64, 34]} gap={small ? 24 : 22} justify="between">
      <Row w="fill" gap={small ? 16 : 40} align="start">{side(0)}{side(1)}</Row>
      <Col align="center" gap={small ? 8 : 12}>
        <Text color="muted">{g.brk.length ? `${names[g.turn]} at the table` : `${names[g.turn]} to play`}</Text>
        <Text font="title" size={small ? 140 : 170} weight={700} leading={1.2}>{sum}</Text>
        <Row w="fill" justify="center" wrap gap={small ? 5 : 7}>{g.brk.length ? g.brk.map((n, i) => <Ball key={i} n={n} size={small ? 24 : 32} />) : <Text color="muted">{g.reds ? 'A red first.' : `The ${BALLS[Math.min(7, g.colour)][0].toLowerCase()} is next.`}</Text>}</Row>
      </Col>
      <Col gap={small ? 18 : 24} align="center">
        <Row w="fill" justify="center" gap={small ? 6 : 22}>
          {[1, 2, 3, 4, 5, 6, 7].map(n => <Col key={n} align="center" gap={8} w={small ? 46 : 84}><Ball n={n} size={small ? 46 : 80} off={!can(n)} onPress={() => add(n)} /><Text size="sm" color={can(n) ? 'text' : 'muted'}>{n === 1 ? `${g.reds} left` : n}</Text></Col>)}
        </Row>
        <Text align="center">{say}</Text>
        {foul
          ? <Row w="fill" justify="center" gap={8}><Text>Foul worth</Text>{[4, 5, 6, 7].map(n => <Button key={n} kind="primary" onPress={() => add(`f${n}`)}>{n}</Button>)}<Button kind="quiet" icon="undo" label="No foul" onPress={() => setFoul(false)} /></Row>
          : <Row w="fill" justify="center" gap={8} wrap><Button kind="primary" off={g.over} onPress={() => add('end')}>{g.brk.length ? 'End of break' : 'Missed'}</Button><Button kind="outline" off={g.over} onPress={() => setFoul(true)}>Foul</Button><Button kind="outline" icon="undo" off={!shots.length} onPress={() => setShots(shots.slice(0, -1))}>Undo</Button><Button kind="quiet" onPress={() => setShots([])}>New frame</Button></Row>}
      </Col>
    </Col>
  )
}
