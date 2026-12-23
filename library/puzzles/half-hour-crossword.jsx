export const page = { title: 'Half-hour crossword', icon: 'pen', about: 'Five small crosswords with plain clues', style: {
  dark: false, colors: { bg: '#f9dcc9', surface: '#fff4ec', raised: '#f3cbb3', line: '#26201d', text: '#26201d', muted: '#7a5c4d', accent: '#0f5c63', onAccent: '#fff4ec' },
  fonts: { body: 'serif', title: 'slab' }, radius: { control: 0, card: 0 } } }
export const samples = { './solved': [{ grid: 4, secs: 812, day: '2026-12-20' }] }

// Rows of the answer, then the clues in the order of their numbers.
const GRIDS = [
  { rows: ['cargo#bud', 'a#####i##', 'bus#e#old', 'i#u#l#l#e', 'n#radio#p', 'e#n#e#g#o', 'tea#r#yes', '##m#####i', 'due#waist'],
    across: ['What a freighter carries', 'Flower not yet open', 'It keeps to its stops', 'Far from young', 'Set for the news and the weather', 'It is poured at four', 'Word of agreement', 'Expected; not yet paid', 'Where a belt goes'],
    down: ['Glazed cupboard, or a circle of ministers', 'Study of living things', 'Family name', 'More senior', 'Money paid in at a bank'] },
  { rows: ['fever#sew', '##o###e#e', 'h#weekend', 'a###a###d', 'l#eight#i', 'i###l###n', 'battery#g', 'u#a###a##', 'top#token'],
    across: ['High temperature', 'Join with thread', 'Saturday and Sunday', 'Legs of a spider', 'It gives a torch its power', 'Spinning toy', 'Small sign, or a counter'],
    down: ['Solemn promise', 'Use the eyes', 'Day of rings and vows', 'Bird on the seal of many states', 'Large flat fish', 'Shaggy ox of Tibet', 'Water comes from it'] },
  { rows: ['elite#sad', 'l#n#####r', 'm#shine#a', '##t#s#l#m', 'boa#s#era', 'r#n#u#m##', 'a#theme#a', 'v#####n#s', 'eve#watch'],
    across: ['The chosen few', 'Not happy', 'Give off light', 'Snake that squeezes', 'Long stretch of history', 'What an essay is about', 'The day before', 'Small clock worn on the wrist'],
    down: ['Tall tree with rough leaves', 'Coffee made in a moment', 'Play for the stage', 'One number of a magazine', 'Gold, or tin, or carbon', 'Without fear', 'What a fire leaves'] },
  { rows: ['o#journal', 'w#####o#e', 'enchant#m', '##r#u#h#o', 'day#d#inn', 'r#s#i#n##', 'i#thought', 'v#a#####w', 'eclipse#o'],
    across: ['Diary, or a learned paper', 'Put under a spell', 'Monday, for one', 'House for travellers', 'An idea', 'When the moon hides the sun'],
    down: ['Be in debt', 'Not a thing', 'Sour yellow fruit', 'It grows in regular facets', 'To do with sound', 'Take the wheel', 'A pair'] },
  { rows: ['input#hop', 'n#####a##', 'sum#error', 'p#a#a#v#e', 'ear#r#elf', 'c#i#t#s#r', 'tenth#tie', '##e#####s', 'fur#marsh'],
    across: ['What is fed to a computer', 'Jump on one foot', 'Result of adding', 'A mistake', 'You hear with it', 'Small woodland spirit', 'One part in ten', 'Worn with a collar', 'Coat of a cat', 'Wet, reedy ground'],
    down: ['Look over closely', 'Gathering of the crops', 'Sailor', 'The third planet', 'Make cool or lively again'] },
]
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
// Finds the words of a grid and numbers them as a paper does.
const BOOKS = GRIDS.map(({ rows, across, down }) => {
  const key = rows.join('').toUpperCase(), white = i => i >= 0 && i < 81 && key[i] !== '#', nums = {}, words = [], left = [...across], over = [...down]
  let n = 0
  for (let i = 0; i < 81; i++) {
    if (!white(i)) continue
    const a = (i % 9 === 0 || !white(i - 1)) && i % 9 < 7 && white(i + 1), d = !white(i - 9) && white(i + 9)
    if (a || d) nums[i] = ++n
    if (a) { const cells = []; for (let j = i; white(j) && Math.floor(j / 9) === Math.floor(i / 9); j++) cells.push(j); words.push({ n, dir: 0, cells, clue: left.shift() }) }
    if (d) { const cells = []; for (let j = i; white(j); j += 9) cells.push(j); words.push({ n, dir: 1, cells, clue: over.shift() }) }
  }
  return { key, nums, words, open: Array.from({ length: 81 }, (_, i) => i).filter(white) }
})

export default function HalfHourCrossword() {
  const [at, setAt] = useSaved('grid', 0)
  const [ink, setInk] = useSaved('ink', {})
  const [cell, setCell] = useState(0)
  const [dir, setDir] = useState(0)
  const [secs, setSecs] = useState({})
  const [shown, setShown] = useState(false)
  const solved = useRecords('./solved')
  const { key, nums, words, open } = BOOKS[at], mine = ink[at] ?? {}, done = open.every(i => mine[i] === key[i]), full = open.every(i => mine[i]), time = secs[at] ?? 0
  useInterval(() => setSecs({ ...secs, [at]: time + 1 }), done ? null : 1000)
  const here = open.includes(cell) ? cell : open[0], word = words.find(w => w.dir === dir && w.cells.includes(here)) ?? words.find(w => w.cells.includes(here))
  const go = w => { setCell(w.cells.find(i => !mine[i]) ?? w.cells[0]); setDir(w.dir) }
  const turn = (n, w) => { setAt(n); setCell(0); setDir(0); setShown(false) }
  const write = l => {
    if (done) return
    const next = { ...mine, [here]: l }, k = word.cells.indexOf(here)
    setInk({ ...ink, [at]: next }); setShown(false); setDir(word.dir)
    if (k < word.cells.length - 1) setCell(word.cells[k + 1])
    if (open.every(i => next[i] === key[i])) solved.add({ grid: at, secs: Math.max(1, time), day: today() })
  }
  const rub = () => { if (done) return; const k = word.cells.indexOf(here), i = mine[here] || !k ? here : word.cells[k - 1]; setInk({ ...ink, [at]: { ...mine, [i]: '' } }); setCell(i); setDir(word.dir) }
  const step = (d, by) => { let i = here; do { i += by } while (i >= 0 && i < 81 && !open.includes(i) && (d || i % 9 !== (by > 0 ? 0 : 8))); if (open.includes(i) && (d || Math.floor(i / 9) === Math.floor(here / 9))) { setCell(i); setDir(d) } }
  useKey('*', k => { if (/^[a-z]$/i.test(k)) write(k.toUpperCase()); if (k === 'backspace' || k === 'delete') rub() })
  useKey('left', () => step(0, -1)); useKey('right', () => step(0, 1)); useKey('up', () => step(1, -9)); useKey('down', () => step(1, 9))
  useKey('enter', () => go(words[(words.indexOf(word) + 1) % words.length]))
  const small = screen.narrow, size = small ? screen.width - 24 : Math.min(screen.height - 190, screen.width * 0.46), c = size / 9
  const grid = (
    <Draw w={size} h={size} label="Crossword" cursor="pointer" onPress={e => { const i = Math.min(8, Math.floor(e.y / c)) * 9 + Math.min(8, Math.floor(e.x / c)); if (!open.includes(i)) return; if (i === here) setDir(1 - word.dir); else { setCell(i); if (!words.some(w => w.dir === dir && w.cells.includes(i))) setDir(1 - dir) } }}>
      <Rect x={0} y={0} w={size} h={size} fill="text" />
      {open.map(i => {
        const x = i % 9 * c, y = Math.floor(i / 9) * c, bad = shown && mine[i] && mine[i] !== key[i]
        return <Fragment key={i}><Rect x={x + 1} y={y + 1} w={c - 2} h={c - 2} fill={done ? '#cfe3dc' : i === here ? '#f2b544' : word.cells.includes(i) ? '#fbe3b0' : 'surface'} />
          {nums[i] && <Label x={x + 4} y={y + 4} base="top" size={small ? 11 : 12} color="muted">{nums[i]}</Label>}
          {!!mine[i] && <Label x={x + c / 2} y={y + c * 0.56} anchor="center" base="middle" size={c * 0.56} font="slab" weight={600} color={bad ? '#c02b1d' : 'text'}>{mine[i]}</Label>}</Fragment>
      })}
    </Draw>
  )
  const list = d => (
    <Col w="fill" gap={small ? 4 : 5}>
      <Text font="slab" weight={700} size={19}>{d ? 'Down' : 'Across'}</Text><Col w="fill" h={2} bg="line" />
      {words.filter(w => w.dir === d).map(w => { const filled = w.cells.every(i => mine[i]); return <Row key={w.n} w="fill" align="start" gap={8} pad={[4, small ? 9 : 5]} bg={w === word && !done ? '#fbe3b0' : undefined} onPress={() => go(w)} label={`${w.n} ${d ? 'down' : 'across'}`}><Text w={24} weight={700} size={small ? 15 : 17}>{w.n}</Text><Text grow size={small ? 15 : 17} leading={1.35} color={filled ? 'muted' : 'text'}>{w.clue} <Text color="muted">({w.cells.length})</Text></Text></Row> })}
    </Col>
  )
  const keys = <Col w="fill" gap={5} align="center">{['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((r, k) => <Row key={r} gap={4}>{[...r].map(l => <Col key={l} w={32} h={44} align="center" justify="center" bg="surface" border="line" onPress={() => write(l)} label={`Letter ${l}`}><Text size={17} weight={600}>{l}</Text></Col>)}{k === 2 && <Col w={52} h={44} align="center" justify="center" bg="raised" border="line" onPress={rub} label="Rub out"><Icon name="arrow-left" size={18} /></Col>}</Row>)}</Col>
  const strip = <Row w={size} minH={54} gap={12} pad={[12, 6]} bg="text" color="bg"><Text font="slab" size={20} weight={700}>{done ? '' : `${word.n}${word.dir ? 'd' : 'a'}`}</Text><Text grow size={17} leading={1.3}>{done ? `Solved in ${clock(solved.filter(s => s.grid === at).at(-1)?.secs ?? time)}` : shown && full ? 'Red letters are wrong.' : word.clue}</Text></Row>
  const tabs = <Row gap={0} border="line">{GRIDS.map((_, n) => { const ok = solved.some(s => s.grid === n); return <Col key={n} w={44} h={44} align="center" justify="center" bg={n === at ? 'text' : ok ? 'raised' : undefined} color={n === at ? 'bg' : 'text'} onPress={() => turn(n)} label={`Crossword ${n + 1}`}><Text font="slab" size={18} weight={600}>{n + 1}</Text>{ok && <Col w={14} h={2} bg={n === at ? 'bg' : 'text'} />}</Col> })}</Row>
  const tools = <Row gap={16}><Row h={44} onPress={() => setShown(!shown)} label="Check letters"><Text size={16} underline>{shown ? 'Hide mistakes' : 'Check letters'}</Text></Row><Row h={44} onPress={() => { setInk({ ...ink, [at]: {} }); setSecs({ ...secs, [at]: 0 }); setShown(false) }} label="Start again"><Text size={16} underline>Start again</Text></Row></Row>
  return small ? (
    <Col w="fill" minH={screen.height} align="center" gap={10} pad={[12, 12]}>
      <Row w="fill"><Text grow font="slab" size={24} weight={700} leading={1.1}>Crossword</Text><Text size={16}>{clock(time)}</Text></Row>
      {grid}{strip}{keys}<Row w="fill" justify="between">{tabs}</Row>{tools}{list(0)}{list(1)}
    </Col>
  ) : (
    <Col w="fill" minH={screen.height} pad={[44, 26]} gap={20}>
      <Row w="fill" align="center" gap={24}><Text font="slab" size={42} weight={700} track={-1} leading={1}>Half-hour crossword</Text><Space /><Text size={19}>{clock(time)}</Text>{tabs}</Row>
      <Row w="fill" gap={44} align="start"><Col w={size} gap={0}>{grid}{strip}</Col><Col grow gap={14}><Row w="fill" gap={28} align="start"><Col grow>{list(0)}</Col><Col grow>{list(1)}</Col></Row>{tools}</Col></Row>
    </Col>
  )
}
