export const page = { title: 'Turned pegs', icon: 'target', about: 'Peg solitaire on a turned board', style: {
  dark: true, colors: { bg: '#20150f', surface: '#2c1d14', raised: '#3b281b', line: '#5a4130', text: '#f3e4cd', muted: '#bfa283', accent: '#e2b56b', onAccent: '#24160c' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 22, card: 22 } } }
export const samples = { './games': [{ board: 'Cross', left: 7, day: '2026-12-19' }, { board: 'Cross', left: 4, day: '2026-12-21' }, { board: 'Triangle', left: 2, day: '2026-12-22' }] }

// Every hole has a place on the board; a jump goes two steps along one of the lines.
const square = rows => rows.flatMap((r, y) => [...r].flatMap((c, x) => c === '.' ? [] : [{ x: x - (r.length - 1) / 2, y: y - (rows.length - 1) / 2, open: c === 'o' }]))
const BOARDS = {
  Cross: { about: 'Thirty-two pegs, the classic board', pitch: 0.122, holes: square(['..###..', '..###..', '#######', '###o###', '#######', '..###..', '..###..']), lines: [[1, 0], [0, 1]] },
  Pyramid: { about: 'Sixteen pegs, a problem to warm up with', pitch: 0.122, holes: square(['..ooo..', '..o#o..', 'oo###oo', 'o#####o', '#######', '..ooo..', '..ooo..']), lines: [[1, 0], [0, 1]] },
  Triangle: { about: 'Fourteen pegs, for a short evening', pitch: 0.155, lines: [[1, 0], [0.5, 0.87], [-0.5, 0.87]],
    holes: Array.from({ length: 5 }, (_, r) => Array.from({ length: r + 1 }, (_, c) => ({ x: c - r / 2, y: (r - 2.5) * 0.87, open: r === 0 }))).flat() },
}
const near = (a, b) => Math.abs(a - b) < 0.05
for (const b of Object.values(BOARDS)) {
  const find = (x, y) => b.holes.findIndex(h => near(h.x, x) && near(h.y, y))
  b.jumps = b.holes.flatMap((h, i) => b.lines.flatMap(([dx, dy]) => [1, -1].map(s => [i, find(h.x + dx * s, h.y + dy * s), find(h.x + 2 * dx * s, h.y + 2 * dy * s)]))).filter(j => j[1] >= 0 && j[2] >= 0)
}
const setUp = name => ({ board: name, pegs: BOARDS[name].holes.map(h => !h.open), past: [] })
const words = n => n === 1 ? 'One peg left. Perfect.' : n === 2 ? 'Two left. Very close.' : n < 5 ? `${n} left. A good game.` : `${n} left, and none can jump.`

function Board({ game, size, from, onHole }) {
  const b = BOARDS[game.board], mid = size / 2, p = size * b.pitch, r = p * 0.36
  const at = h => [mid + h.x * p, mid + h.y * p]
  const reach = b.jumps.filter(j => j[0] === from && game.pegs[j[1]] && !game.pegs[j[2]]).map(j => j[2])
  const press = e => {
    const i = b.holes.findIndex(h => Math.hypot(at(h)[0] - e.x, at(h)[1] - e.y) < p * 0.52)
    if (i >= 0) onHole(i)
  }
  return (
    <Draw w={size} h={size} label="Board" cursor="pointer" onPress={press}>
      <Circle cx={mid} cy={mid} r={mid - 2} fill={{ from: '#b87a45', to: '#7a4622', angle: 150 }} />
      {Array.from({ length: 9 }, (_, i) => <Circle key={i} cx={mid} cy={mid} r={mid * (0.12 + i * 0.095)} stroke={i % 2 ? '#5f3417' : '#d29a62'} strokeW={i % 3 + 0.6} opacity={0.28} />)}
      <Circle cx={mid} cy={mid} r={mid * 0.94} stroke="#4b2911" strokeW={size * 0.016} opacity={0.75} />
      <Circle cx={mid} cy={mid} r={mid * 0.925} stroke="#dba66d" strokeW={1.5} opacity={0.7} />
      {b.holes.map((h, i) => {
        const [x, y] = at(h), on = game.pegs[i], up = i === from ? 5 : 0
        return (
          <Fragment key={i}>
            <Circle cx={x} cy={y} r={r * 0.72} fill={{ from: '#2a1509', to: '#6b3d1e' }} />
            {reach.includes(i) && <Circle cx={x} cy={y} r={r * 0.95} stroke="#ffe1a6" strokeW={2.5} />}
            {on && <Circle cx={x + 3 + up} cy={y + 5 + up} r={r} fill="#2a1207" opacity={0.45} />}
            {on && <Circle cx={x} cy={y - up} r={r} fill={i === from ? { from: '#fff3cf', to: '#d99a3c', angle: 145 } : { from: '#f7e6c4', to: '#a87b45', angle: 145 }} />}
            {on && <Circle cx={x} cy={y - up} r={r * 0.6} stroke="#8a5d2d" strokeW={1.2} opacity={0.5} />}
            {on && <Circle cx={x - r * 0.3} cy={y - up - r * 0.34} r={r * 0.17} fill="#fffaf0" opacity={0.85} />}
          </Fragment>
        )
      })}
    </Draw>
  )
}

export default function TurnedPegs() {
  const [game, setGame] = useSaved('game', setUp('Cross'))
  const [from, setFrom] = useState(-1)
  const games = useRecords('./games')
  const b = BOARDS[game.board], left = game.pegs.filter(Boolean).length
  const canMove = pegs => b.jumps.some(j => pegs[j[0]] && pegs[j[1]] && !pegs[j[2]])
  const over = !canMove(game.pegs), best = Math.min(...games.filter(g => g.board === game.board).map(g => g.left))
  const hole = i => {
    if (game.pegs[i]) { setFrom(i === from ? -1 : i); return }
    const j = b.jumps.find(k => k[0] === from && k[2] === i && game.pegs[k[1]])
    if (!j) return
    const pegs = game.pegs.map((on, k) => k === i ? true : k === from || k === j[1] ? false : on)
    setGame({ ...game, pegs, past: [...game.past, j] })
    setFrom(b.jumps.some(k => k[0] === i && pegs[k[1]] && !pegs[k[2]]) ? i : -1)
    if (!canMove(pegs)) games.add({ board: game.board, left: pegs.filter(Boolean).length, day: today() })
  }
  const undo = () => {
    const j = game.past.at(-1)
    if (!j) return
    setGame({ ...game, pegs: game.pegs.map((on, k) => k === j[0] || k === j[1] ? true : k === j[2] ? false : on), past: game.past.slice(0, -1) })
    setFrom(-1)
  }
  useKey('mod+z', undo)
  const small = screen.narrow, Flow = small ? Col : Row, size = small ? screen.width - 12 : Math.min(screen.height - 40, screen.width * 0.62)
  return (
    <Flow w="fill" minH={screen.height} align="center" justify={small ? 'start' : 'center'} gap={small ? 14 : 56} pad={small ? [6, 20] : [20, 20]} bg={{ from: '#2c1c13', to: '#17100b', angle: 160 }}>
      <Board game={game} size={size} from={from} onHole={hole} />
      <Col w={small ? screen.width - 48 : 300} gap={small ? 14 : 26}>
        <Row gap={14} align="end">
          <Text size={small ? 76 : 132} weight={300} leading={0.86} color="accent">{left}</Text>
          <Text size={18} color="muted" leading={1.25}>{left === 1 ? 'peg' : 'pegs'}{'\n'}on the board</Text>
        </Row>
        <Text size={over ? 24 : 17} leading={1.35}>{over ? words(left) : from >= 0 ? 'Now a ringed hole: the peg between comes off.' : 'Pick a peg that can jump a neighbour into an empty hole. Finish with one.'}</Text>
        <Row gap={8}>
          <Button kind={over ? 'primary' : 'plain'} icon="refresh" onPress={() => { setGame(setUp(game.board)); setFrom(-1) }}>Set up again</Button>
          <Button kind="quiet" icon="undo" off={!game.past.length} onPress={undo}>Take back</Button>
        </Row>
        <Col w="fill">
          {Object.keys(BOARDS).map(n => (
            <Row key={n} w="fill" minH={58} gap={12} border="line" borders="t" onPress={() => { setGame(setUp(n)); setFrom(-1) }} label={`${n} board`}>
              <Col grow gap={1}><Text size={17} color={n === game.board ? 'accent' : 'text'}>{n}</Text><Text size={13} color="muted">{BOARDS[n].about}</Text></Col>
              {n === game.board && Number.isFinite(best) && <Text size={14} color="muted">best {best}</Text>}
            </Row>
          ))}
        </Col>
      </Col>
    </Flow>
  )
}
