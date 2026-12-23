export const page = { title: 'Clear water', icon: 'compass', about: 'Sound a safe channel through a mined bay', style: {
  dark: false, colors: { bg: '#efe4c6', surface: '#f8f1de', raised: '#e2d3ab', line: '#8f7f5b', text: '#2a2a2e', muted: '#6d6349', accent: '#a4266b', onAccent: '#fff6fb' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 3, card: 3 } } }
export const samples = { './voyages': [{ bay: 'Cove', won: true, secs: 74 }, { bay: 'Bay', won: false, secs: 41 }, { bay: 'Cove', won: true, secs: 58 }] }

const BAYS = { Cove: [9, 11, 14], Bay: [12, 14, 28], Sound: [18, 14, 46] }
const INK = ['', '#1c5b8e', '#2f6b45', '#a4266b', '#4a3a86', '#8a3b1c', '#11706e', '#2a2a2e', '#2a2a2e']
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const around = (i, w, h) => { const o = [], x = i % w, y = Math.floor(i / w); for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if ((a || b) && x + a >= 0 && x + a < w && y + b >= 0 && y + b < h) o.push((y + b) * w + x + a); return o }
const newBay = bay => ({ bay, mines: [], seen: [], marks: [], end: '' })
// Mines are laid after the first sounding, never under it or beside it.
function lay(bay, first) {
  const [w, h, n] = BAYS[bay], keep = [first, ...around(first, w, h)], free = Array.from({ length: w * h }, (_, i) => i).filter(i => !keep.includes(i))
  for (let i = free.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [free[i], free[j]] = [free[j], free[i]] }
  return free.slice(0, n)
}
function open(from, seen, marks, count, w, h) {
  const got = new Set(seen), todo = [...from]
  while (todo.length) { const i = todo.pop(); if (got.has(i) || marks.includes(i)) continue; got.add(i); if (!count[i]) todo.push(...around(i, w, h)) }
  return [...got]
}

function Chart2({ w, h, c, game, count, onCell }) {
  const m = 26, W = w * c + m * 2, H = h * c + m * 2, seen = new Set(game.seen), over = !!game.end
  return (
    <Draw w={W} h={H} label="Sea chart" cursor="crosshair" onPress={e => { const x = Math.floor((e.x - m) / c), y = Math.floor((e.y - m) / c); if (x >= 0 && y >= 0 && x < w && y < h) onCell(y * w + x) }}>
      <Rect x={1} y={1} w={W - 2} h={H - 2} stroke="text" strokeW={1.5} fill="surface" />
      {Array.from({ length: w }, (_, i) => <Fragment key={'t' + i}>{i % 2 === 0 && <><Rect x={m + i * c} y={m - 8} w={c} h={6} fill="text" /><Rect x={m + i * c} y={H - m + 2} w={c} h={6} fill="text" /></>}{i % 3 === 1 && <Label x={m + (i + 0.5) * c} y={m - 11} anchor="center" size={11} color="muted">{14 + i}′</Label>}</Fragment>)}
      {Array.from({ length: h }, (_, i) => i % 2 === 0 && <Fragment key={'s' + i}><Rect y={m + i * c} x={m - 8} h={c} w={6} fill="text" /><Rect y={m + i * c} x={W - m + 2} h={c} w={6} fill="text" /></Fragment>)}
      <Rect x={m} y={m} w={w * c} h={h * c} fill="#a9cdd6" stroke="text" strokeW={1} />
      {Array.from({ length: w * h }, (_, i) => {
        const x = m + i % w * c, y = m + Math.floor(i / w) * c, X = x + c / 2, Y = y + c / 2, mine = game.mines.includes(i), mark = game.marks.includes(i)
        if (seen.has(i) && !mine) return <Fragment key={i}><Rect x={x} y={y} w={c + 0.5} h={c + 0.5} fill={count[i] ? '#dcebe9' : '#f8f6ea'} />{count[i] > 0 && <Label x={X} y={Y} anchor="center" base="middle" italic size={c * 0.56} weight={600} color={INK[count[i]]}>{count[i]}</Label>}</Fragment>
        if (mine && over && !mark) return <Fragment key={i}><Rect x={x} y={y} w={c} h={c} fill={seen.has(i) ? '#e7a7a0' : '#8fbac5'} /><Circle cx={X} cy={Y} r={c * 0.2} fill="text" /><Path d={`M${X - c * 0.33} ${Y}h${c * 0.66}M${X} ${Y - c * 0.33}v${c * 0.66}M${X - c * 0.23} ${Y - c * 0.23}l${c * 0.46} ${c * 0.46}M${X + c * 0.23} ${Y - c * 0.23}l${-c * 0.46} ${c * 0.46}`} stroke="text" strokeW={1.6} /></Fragment>
        return <Fragment key={i}><Path d={`M${x + c * 0.22} ${Y + (i * 7 % 5 - 2) * 2}q${c * 0.14} ${-c * 0.12} ${c * 0.28} 0t${c * 0.28} 0`} stroke="#7fb0bd" strokeW={1.2} />
          {mark && <><Path d={`M${X} ${y + c * 0.14}L${X + c * 0.24} ${y + c * 0.5}L${X} ${y + c * 0.86}L${X - c * 0.24} ${y + c * 0.5}Z`} fill="accent" /><Line x1={X - c * 0.24} x2={X + c * 0.24} y1={Y} y2={Y} stroke="surface" strokeW={2} />{over && !mine && <Path d={`M${x + 5} ${y + 5}L${x + c - 5} ${y + c - 5}`} stroke="text" strokeW={2.5} />}</>}</Fragment>
      })}
      {Array.from({ length: w - 1 }, (_, i) => <Line key={'v' + i} x1={m + (i + 1) * c} x2={m + (i + 1) * c} y1={m} y2={m + h * c} stroke="#5d8d9b" strokeW={0.5} opacity={0.6} />)}
      {Array.from({ length: h - 1 }, (_, i) => <Line key={'h' + i} y1={m + (i + 1) * c} y2={m + (i + 1) * c} x1={m} x2={m + w * c} stroke="#5d8d9b" strokeW={0.5} opacity={0.6} />)}
    </Draw>
  )
}
const Rose = ({ size }) => (
  <Draw w={size} h={size} view={[100, 100]}>
    <Circle cx={50} cy={50} r={47} stroke="accent" strokeW={0.8} /><Circle cx={50} cy={50} r={38} stroke="accent" strokeW={0.5} />
    {Array.from({ length: 32 }, (_, i) => { const a = i * Math.PI / 16; return <Line key={i} x1={50 + 38 * Math.cos(a)} y1={50 + 38 * Math.sin(a)} x2={50 + (i % 4 ? 42 : 47) * Math.cos(a)} y2={50 + (i % 4 ? 42 : 47) * Math.sin(a)} stroke="accent" strokeW={0.8} /> })}
    <Path d="M50 8L57 43L92 50L57 57L50 92L43 57L8 50L43 43Z" stroke="accent" strokeW={0.8} /><Path d="M50 8L50 50L43 43ZM92 50L50 50L57 43ZM50 92L50 50L57 57ZM8 50L50 50L43 57Z" fill="accent" />
  </Draw>
)

export default function ClearWater() {
  const [game, setGame] = useSaved('bay', newBay(screen.narrow ? 'Cove' : 'Bay'))
  const [marking, setMarking] = useState(false)
  const [secs, setSecs] = useState(0)
  const voyages = useRecords('./voyages')
  const [w, h, n] = BAYS[game.bay], small = screen.narrow, live = game.mines.length > 0 && !game.end
  useInterval(() => setSecs(s => s + 1), live ? 1000 : null)
  useKey('space', () => setMarking(!marking))
  const countOf = mines => { const c = Array(w * h).fill(0); mines.forEach(m => around(m, w, h).forEach(i => { c[i]++ })); return c }
  const count = useMemo(() => countOf(game.mines), [game.mines, w])
  const start = bay => { setGame(newBay(bay)); setSecs(0) }
  const sound = (from, mines, c) => {
    const seen = open(from, game.seen, game.marks, c, w, h), hit = seen.some(i => mines.includes(i)), won = !hit && seen.length === w * h - n
    if (hit || won) voyages.add({ bay: game.bay, won, secs: Math.max(1, secs) })
    setGame({ ...game, mines, seen, end: hit ? 'lost' : won ? 'won' : '', marks: won ? mines : game.marks })
  }
  const cell = i => {
    if (game.end) return
    if (game.seen.includes(i)) { const near = around(i, w, h); if (count[i] && near.filter(j => game.marks.includes(j)).length === count[i]) sound(near, game.mines, count); return }
    if (marking) { setGame({ ...game, marks: game.marks.includes(i) ? game.marks.filter(j => j !== i) : [...game.marks, i] }); return }
    if (game.marks.includes(i)) return
    const mines = game.mines.length ? game.mines : lay(game.bay, i)
    sound([i], mines, game.mines.length ? count : countOf(mines))
  }
  const c = small ? (screen.width - 60) / Math.min(w, 12) : Math.min((screen.height - 100) / h, (screen.width - 460) / w, 46), mine = voyages.filter(v => v.bay === game.bay), wins = mine.filter(v => v.won)
  const chart = <Chart2 w={w} h={h} c={c} game={game} count={count} onCell={cell} />
  const tool = (
    <Row w="fill" h={48} border="text" borderW={1.5}>
      {[[false, 'Sound', 'anchor'], [true, 'Mark mine', 'flag']].map(([v, l, icon]) => <Row key={l} grow h="fill" justify="center" gap={8} bg={marking === v ? 'text' : undefined} color={marking === v ? 'surface' : 'text'} onPress={() => setMarking(v)} label={l}><Icon name={icon} size={16} /><Text size={16}>{l}</Text></Row>)}
    </Row>
  )
  const say = game.end === 'won' ? `The bay is clear, in ${clock(mine.at(-1)?.secs ?? secs)}.` : game.end === 'lost' ? 'Struck a mine. The chart shows where the others lie.' : live ? `${n - game.marks.length} mines still unmarked` : 'The first sounding is always safe.'
  return (
    <Col w="fill" minH={screen.height} align="center" justify={small ? 'start' : 'center'} pad={small ? [4, 14] : [40, 24]}>
      <Flow2 small={small}>
        <Col w={small ? screen.width - 24 : 270} gap={small ? 10 : 20} align={small ? 'start' : 'center'}>
          {!small && <Rose size={150} />}
          <Col w="fill" align={small ? 'start' : 'center'} gap={4}>
            <Text size={14} color="muted">{w * h} squares, {n} mines</Text>
            <Text italic size={small ? 30 : 44} leading={1.1}>The {game.bay}</Text>
            <Text size={16} align={small ? 'start' : 'center'} leading={1.4}>{say}</Text>
          </Col>
          {!small && tool}
          <Row w="fill" justify="between"><Text size={24}>{clock(secs)}</Text><Text size={14} color="muted">{wins.length ? `best ${clock(Math.min(...wins.map(v => v.secs)))}, cleared ${wins.length} of ${mine.length}` : 'not yet cleared'}</Text></Row>
          {(!small || game.end) && <Button wide size="lg" kind={game.end ? 'primary' : 'outline'} onPress={() => start(game.bay)}>{game.end ? 'Chart it again' : 'New chart'}</Button>}
          {!small && <Bays at={game.bay} onPick={start} />}
        </Col>
        {small && w > 12 ? <Scroll dir="x" w={screen.width - 8}>{chart}</Scroll> : chart}
        {small && <Col w={screen.width - 24} gap={12}>{tool}<Bays at={game.bay} onPick={start} /></Col>}
      </Flow2>
    </Col>
  )
}
const Flow2 = ({ small, children }) => small ? <Col align="center" gap={10}>{children}</Col> : <Row w="hug" gap={50}>{children}</Row>
const Bays = ({ at, onPick }) => <Row w="fill" justify="between">{Object.keys(BAYS).map(b => <Row key={b} minH={40} pad={[8, 0]} onPress={() => onPick(b)} label={`New ${b}`}><Text size={17} italic underline={b === at} color={b === at ? 'accent' : 'text'}>{b}</Text></Row>)}</Row>
