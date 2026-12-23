export const page = { title: 'Nine by nine', icon: 'newspaper', about: 'Number placement, printed fresh each day', style: {
  dark: false, colors: { bg: '#f3efe4', surface: '#f3efe4', raised: '#e6dfce', line: '#1d1b17', text: '#1d1b17', muted: '#6a6355', accent: '#a3231b', onAccent: '#fbf8f0' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 0, card: 0 } } }
export const samples = { './times': [
  { day: '2026-12-20', level: 'Gentle', secs: 412 }, { day: '2026-12-21', level: 'Steady', secs: 958 }, { day: '2026-12-22', level: 'Gentle', secs: 387 }] }

const GIVEN = { Gentle: 40, Steady: 33, Severe: 27 }
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const ALL = Array.from({ length: 81 }, (_, i) => i), DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9]
const boxOf = i => Math.floor(i / 27) * 3 + Math.floor(i % 9 / 3)
const sees = (a, b) => a !== b && (a % 9 === b % 9 || Math.floor(a / 9) === Math.floor(b / 9) || boxOf(a) === boxOf(b))
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const rng = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647
const mix = (list, r) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

// For each square its row, column and box, and for each set of digits how many are still free.
const ROW = ALL.map(i => Math.floor(i / 9)), COL = ALL.map(i => i % 9), BOX = ALL.map(boxOf), FREE = Array(512).fill(9)
for (let m = 1; m < 512; m++) FREE[m] = FREE[m >> 1] - (m & 1)
// Fills the grid, trying the tightest cell first. Counts solutions up to `most`.
function solve(cells, most, order) {
  const row = Array(9).fill(0), col = Array(9).fill(0), box = Array(9).fill(0), open = []
  for (let i = 0; i < 81; i++) { const v = cells[i]; if (!v) { open.push(i); continue } const b = 1 << v; row[ROW[i]] |= b; col[COL[i]] |= b; box[BOX[i]] |= b }
  let found = 0
  const step = left => {
    if (!left) { found++; return found >= most }
    let best = -1, few = 10, used = 0
    for (let k = 0; k < left; k++) {
      const i = open[k], m = row[ROW[i]] | col[COL[i]] | box[BOX[i]], n = FREE[m >> 1]
      if (n < few) { few = n; best = k; used = m; if (n < 2) break }
    }
    if (!few) return false
    const i = open[best], y = ROW[i], x = COL[i], z = BOX[i]
    open[best] = open[left - 1]; open[left - 1] = i
    for (const v of order) if (!(used >> v & 1)) {
      const b = 1 << v
      row[y] |= b; col[x] |= b; box[z] |= b; cells[i] = v
      if (step(left - 1)) return true
      row[y] ^= b; col[x] ^= b; box[z] ^= b; cells[i] = 0
    }
    open[left - 1] = open[best]; open[best] = i
    return false
  }
  step(open.length)
  return found
}
function print(seed, level) {
  const r = rng(seed), full = Array(81).fill(0)
  mix(DIGITS, r).forEach((v, i) => { full[i] = v })
  solve(full, 1, mix(DIGITS, r))
  const given = [...full]
  let left = 81
  for (const i of mix(ALL, r)) {
    if (left <= GIVEN[level]) break
    // A square may go when no other digit in its place leads to an answer.
    let used = 0; for (let k = 0; k < 9; k++) used |= 1 << given[ROW[i] * 9 + k] | 1 << given[k * 9 + COL[i]] | 1 << given[Math.floor(ROW[i] / 3) * 27 + Math.floor(COL[i] / 3) * 3 + Math.floor(k / 3) * 9 + k % 3]
    let only = true
    for (let v = 1; v < 10 && only; v++) if (!(used >> v & 1)) { const other = [...given]; other[i] = v; only = !solve(other, 1, DIGITS) }
    if (only) { given[i] = 0; left-- }
  }
  return { seed, level, given, cells: given, notes: {}, done: 0 }
}

function Sheet9({ size, game, at, onPick }) {
  const c = size / 9, same = game.cells[at]
  const wrong = i => game.cells[i] && ALL.some(j => sees(i, j) && game.cells[j] === game.cells[i])
  return (
    <Draw w={size} h={size} label="Grid" cursor="pointer" onPress={e => onPick(Math.min(8, Math.floor(e.y / c)) * 9 + Math.min(8, Math.floor(e.x / c)))}>
      {!game.done && <><Rect x={0} y={Math.floor(at / 9) * c} w={size} h={c} fill="raised" /><Rect x={at % 9 * c} y={0} w={c} h={size} fill="raised" /><Rect x={at % 9 * c} y={Math.floor(at / 9) * c} w={c} h={c} fill="#d8c48c" /></>}
      {ALL.map(i => {
        const v = game.cells[i], x = (i % 9 + 0.5) * c, y = (Math.floor(i / 9) + 0.5) * c, given = game.given[i]
        if (v) return <Label key={i} x={x} y={y + 1} anchor="center" base="middle" font={given ? 'serif' : 'hand'} size={given ? c * 0.58 : c * 0.8} weight={given ? 600 : 700} color={wrong(i) ? 'accent' : given || same !== v || game.done ? 'text' : '#1f4a8a'}>{v}</Label>
        return (game.notes[i] ?? []).map(n => <Label key={i + '.' + n} x={x + ((n - 1) % 3 - 1) * c * 0.29} y={y + (Math.floor((n - 1) / 3) - 1) * c * 0.29} anchor="center" base="middle" size={Math.max(11, c * 0.23)} color="muted">{n}</Label>)
      })}
      {Array.from({ length: 10 }, (_, k) => <Fragment key={k}><Line x1={k * c} x2={k * c} y1={0} y2={size} stroke="line" strokeW={k % 9 === 0 ? 5 : k % 3 ? 0.6 : 2.2} /><Line y1={k * c} y2={k * c} x1={0} x2={size} stroke="line" strokeW={k % 9 === 0 ? 5 : k % 3 ? 0.6 : 2.2} /></Fragment>)}
    </Draw>
  )
}
const Rule = ({ double }) => <Col w="fill" gap={2}><Col w="fill" h={double ? 3 : 1} bg="line" />{double && <Col w="fill" h={1} bg="line" />}</Col>
const Key = ({ children, on, label, grow, h = 48, onPress }) => (
  <Row grow={grow} w={grow ? undefined : 'fill'} h={h} justify="center" bg={on ? 'text' : undefined} color={on ? 'bg' : 'text'} border="line" onPress={onPress} label={label} hover={{ bg: on ? 'text' : 'raised' }}>
    {typeof children === 'number' ? <Text size={24} weight={600}>{children}</Text> : <Text size={15} italic>{children}</Text>}
  </Row>
)
const FIRST = print(20261223, 'Gentle')

export default function NineByNine() {
  const [game, setGame] = useSaved('grid', FIRST)
  const [at, setAt] = useState(40)
  const [secs, setSecs] = useState(0)
  const [noting, setNoting] = useState(false)
  const times = useRecords('./times')
  useInterval(() => setSecs(s => s + 1), game.done ? null : 1000)
  const fresh = level => { setSecs(0); setGame(print(Math.floor(Math.random() * 1e9), level)) }
  const put = v => {
    if (game.done || game.given[at]) return
    if (noting && v) {
      const had = game.notes[at] ?? []
      setGame({ ...game, cells: game.cells.with(at, 0), notes: { ...game.notes, [at]: had.includes(v) ? had.filter(n => n !== v) : [...had, v] } })
      return
    }
    const cells = game.cells.with(at, game.cells[at] === v ? 0 : v), notes = { ...game.notes, [at]: [] }
    if (v) ALL.forEach(j => { if (sees(at, j) && notes[j]) notes[j] = notes[j].filter(n => n !== v) })
    const done = cells.every((c, i) => c && !ALL.some(j => sees(i, j) && cells[j] === c)) ? secs || 1 : 0
    if (done) times.add({ day: today(), level: game.level, secs: done })
    setGame({ ...game, cells, notes, done })
  }
  useKey('*', k => { if (/^[0-9]$/.test(k)) put(Number(k)); if (k === 'n') setNoting(!noting) })
  for (const [k, d] of [['left', -1], ['right', 1], ['up', -9], ['down', 9]]) useKey(k, () => setAt((at + d + 81) % 81))
  const small = screen.narrow, size = small ? screen.width - 28 : Math.min(540, screen.width - 560, screen.height - 210), d = new Date(today() + 'T12:00:00')
  const best = level => Math.min(...times.filter(t => t.level === level).map(t => t.secs))
  const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => <Key key={n} h={small ? 50 : 56} label={`Write ${n}`} onPress={() => put(n)}>{n}</Key>)
  const story = (
    <Col w="fill" gap={10}>
      <Text font="didone" size={small ? 26 : 32} weight={700} leading={1.05}>{game.done ? `Solved in ${clock(game.done)}` : 'Every row, column and box holds one to nine'}</Text>
      <Text leading={1.5} size={15}>{game.done ? (game.done <= best(game.level) ? 'Your quickest at this strength so far. Take another from the press below.' : `Your best at this strength is ${clock(best(game.level))}. Take another from the press below.`) : `${game.cells.filter(Boolean).length} of 81 squares are filled. Each grid has exactly one answer.`}</Text>
      <Rule />
      {['Gentle', 'Steady', 'Severe'].map(l => (
        <Row key={l} w="fill" minH={small ? 40 : 28} onPress={() => fresh(l)} label={`New ${l} grid`} hover={{ color: 'accent' }}>
          <Text grow size={17} italic={l === game.level}>{l}</Text><Text size={13} color="muted">{l === game.level ? 'on the page' : 'print a new one'}</Text>
        </Row>
      ))}
      <Row w="fill" minH={small ? 40 : 28} onPress={() => { setGame({ ...game, cells: game.given, notes: {}, done: 0 }); setSecs(0) }} label="Start this one again"><Text size={15} underline>Rub out and start again</Text></Row>
    </Col>
  )
  const pad9 = <Col w="fill" gap={8}><Grid cols={small ? 9 : 3} gap={small ? 4 : 6}>{keys}</Grid><Row w="fill" gap={6}><Key grow on={noting} label="Pencil notes" onPress={() => setNoting(!noting)}>Pencil</Key><Key grow label="Rub out" onPress={() => put(0)}>Rub out</Key></Row></Col>
  const results = (
    <Col w="fill" gap={6}>
      <Row w="fill"><Text font="didone" weight={700} size={18} grow>Solving times</Text><Text size={18} mono>{clock(game.done || secs)}</Text></Row><Rule />
      {times.slice(-5).reverse().map(t => <Row key={t.id} w="fill"><Text grow size={14}>{Number(t.day.slice(8))} {MONTHS[Number(t.day.slice(5, 7)) - 1]}, <Text italic color="muted">{t.level.toLowerCase()}</Text></Text><Text size={14}>{clock(t.secs)}</Text></Row>)}
    </Col>
  )
  return (
    <Col w="fill" minH={screen.height} pad={small ? [14, 14] : [40, 22]} gap={small ? 10 : 16}>
      <Rule double />
      <Row w="fill" align="end"><Text font="didone" weight={800} size={small ? 38 : 68} leading={0.95} grow>Nine by Nine</Text>{!small && <Text italic size={16}>{DAYS[d.getDay()]}, {d.getDate()} {MONTHS[d.getMonth()]} {d.getFullYear()}</Text>}</Row>
      <Rule double />
      {small ? <><Sheet9 size={size} game={game} at={at} onPick={setAt} />{pad9}{story}{results}</> : (
        <Row w="fill" gap={36} align="start" pad={[0, 8]}>
          <Col grow>{story}</Col><Sheet9 size={size} game={game} at={at} onPick={setAt} /><Col w={210} gap={24}>{pad9}{results}</Col>
        </Row>
      )}
    </Col>
  )
}
