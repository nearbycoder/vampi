export const page = { title: 'Pennant dice', icon: 'dice', about: 'Five dice, thirteen flags, one score sheet', style: {
  dark: false, colors: { bg: '#f3efe4', surface: '#fffdf6', raised: '#e6e0d0', line: '#c9c2ae', text: '#12233f', muted: '#66707d', accent: '#d3262e', onAccent: '#ffffff', gold: '#f2c230', blue: '#1b4b9b' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 3, card: 3 } } }

const sum = l => l.reduce((a, b) => a + b, 0), many = d => [1, 2, 3, 4, 5, 6].map(v => d.filter(x => x === v).length), most = d => Math.max(...many(d))
const run = (d, k) => { let best = 0, n = 0; for (const c of many(d)) { n = c ? n + 1 : 0; best = Math.max(best, n) } return best >= k }
// name, the rule in words, the points, and the flag: a kind and two colours
const LINES = [
  ...['Ones', 'Twos', 'Threes', 'Fours', 'Fives', 'Sixes'].map((n, i) => [n, `Add the ${n.toLowerCase()}`, d => sum(d.filter(x => x === i + 1))]),
  ['Three alike', 'Add all dice', d => (most(d) > 2 ? sum(d) : 0)], ['Four alike', 'Add all dice', d => (most(d) > 3 ? sum(d) : 0)],
  ['Full house', '25', d => (many(d).includes(3) && many(d).includes(2) ? 25 : 0)], ['Short run', 'Four in a row, 30', d => (run(d, 4) ? 30 : 0)],
  ['Long run', 'Five in a row, 40', d => (run(d, 5) ? 40 : 0)], ['Yacht', 'Five alike, 50', d => (most(d) === 5 ? 50 : 0)], ['Open water', 'Add all dice', d => sum(d)],
]
const FLAGS = [['ball', 'surface', 'accent'], ['cross', 'blue', 'surface'], ['half', 'accent', 'blue'], ['quarter', 'accent', 'surface'], ['stripe', 'gold', 'blue'], ['ball', 'blue', 'gold'], ['cross', 'surface', 'blue'], ['half', 'gold', 'accent'], ['quarter', 'blue', 'gold'], ['stripe', 'surface', 'accent'], ['diag', 'accent', 'gold'], ['box', 'blue', 'accent'], ['diag', 'surface', 'blue']]
const PIPS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]]
const roll = () => 1 + Math.floor(Math.random() * 6)
const fresh = () => ({ dice: [6, 2, 5, 4, 1], held: [], rolls: 0, sheet: Array(13).fill(null), spin: 0 })

function Flag({ i, w = 30 }) {
  const [k, a, b] = FLAGS[i]
  return <Draw w={w} h={w * 0.7} view={[30, 21]}><Rect x={0.5} y={0.5} w={29} h={20} fill={a} />{k === 'ball' ? <Circle cx={15} cy={10.5} r={5.6} fill={b} /> : k === 'cross' ? <Path d="M15 0.5V20.5M0.5 10.5H29.5" stroke={b} strokeW={5} cap="butt" /> : k === 'half' ? <Rect x={15} y={0.5} w={14.5} h={20} fill={b} /> : k === 'quarter' ? <Path d="M0.5 0.5H15V10.5H0.5ZM15 10.5H29.5V20.5H15Z" fill={b} /> : k === 'stripe' ? <Rect x={0.5} y={7} w={29} h={7} fill={b} /> : k === 'diag' ? <Path d="M29.5 0.5V20.5H0.5Z" fill={b} /> : <><Rect x={5.5} y={4.5} w={19} h={12} fill="surface" /><Rect x={10.5} y={7.5} w={9} h={6} fill={b} /></>}<Rect x={0.5} y={0.5} w={29} h={20} stroke="text" strokeW={1} /></Draw>
}
function Die({ v, held, size, onPress, i, off }) {
  return <Col gap={8} align="center" w="hug"><Draw w={size} h={size} view={[100, 100]} onPress={onPress} label={`Die ${i + 1}, ${v}${held ? ', kept' : ''}`} cursor="pointer" opacity={off ? 0.35 : 1}><Rect x={6} y={9} w={90} h={88} r={17} fill="#12233f26" /><Rect x={4} y={4} w={90} h={89} r={17} fill={held ? 'text' : 'surface'} stroke="text" strokeW={3} /><Path d={PIPS[v].map(([a, b]) => `M${49 + a * 24} ${48.5 + b * 24}h.01`).join('')} stroke={held ? 'gold' : v === 1 ? 'accent' : 'text'} strokeW={18} /></Draw><Text size={13} color={held ? 'text' : 'muted'}>{held ? 'Kept' : ' '}</Text></Col>
}

export default function PennantDice() {
  const [g, setG] = useState(fresh), games = useRecords('./games', { sort: '-score', limit: 5 }), small = screen.narrow
  const act = f => setG(o => { const n = { ...o }; f(n); return n }), upper = sum(g.sheet.slice(0, 6)), bonus = upper >= 63 ? 35 : 0, total = sum(g.sheet) + bonus, over = g.sheet.every(v => v !== null)
  const throwDice = () => { if (over) return setG(fresh()); if (g.rolls < 3 && !g.spin && g.held.length < 5) act(n => { n.rolls += 1; n.spin = 7 }) }
  useInterval(() => act(n => { n.spin -= 1; n.dice = n.dice.map((v, i) => (n.held.includes(i) ? v : roll())) }), g.spin ? 55 : null)
  const keep = i => { if (g.rolls && g.rolls < 3 && !g.spin && !over) act(n => { n.held = n.held.includes(i) ? n.held.filter(x => x !== i) : [...n.held, i] }) }
  const mark = i => { if (!g.rolls || g.spin || g.sheet[i] !== null) return; const sheet = g.sheet.with(i, LINES[i][2](g.dice)); setG({ ...g, sheet, rolls: 0, held: [] }); if (sheet.every(v => v !== null)) games.add({ score: sum(sheet) + (sum(sheet.slice(0, 6)) >= 63 ? 35 : 0), day: today() }) }
  ;['1', '2', '3', '4', '5'].forEach((k, i) => useKey(k, () => keep(i))); useKey(['space', 'enter'], throwDice)
  const open = g.rolls > 0 && !g.spin, best = open ? Math.max(...LINES.map((l, i) => (g.sheet[i] === null ? l[2](g.dice) : -1))) : -1
  const Line = ({ i }) => { const v = g.sheet[i], may = open && v === null, pts = may ? LINES[i][2](g.dice) : 0, h = small ? 38 : 43; return <Row w="fill" h={h} gap={small ? 9 : 14} pad={[small ? 8 : 14, 0]} borders="b" border="line" bg={may && pts === best && best > 0 ? 'gold/30' : undefined} onPress={may ? () => mark(i) : undefined} hover={{ bg: 'gold/30' }} label={`${LINES[i][0]}${may ? `, ${pts}` : ''}`}>{!small && <Flag i={i} />}<Text size={small ? 15 : 17} weight={600} minW={small ? 40 : 110} lines={1}>{LINES[i][0]}</Text>{small ? <Row grow /> : <Text size={14} color="muted" grow lines={1}>{LINES[i][1]}</Text>}<Text size={small ? 18 : 21} weight={v === null ? 400 : 700} color={v === null ? (pts ? 'accent' : 'muted') : 'text'}>{v ?? (may ? pts : '')}</Text></Row> }
  const Foot = ({ name, v }) => <Row w="fill" h={small ? 34 : 40} pad={[small ? 8 : 14, 0]} justify="between"><Text size={small ? 13 : 15} color="muted">{name}</Text><Text size={small ? 16 : 18} weight={600}>{v}</Text></Row>
  const say = over ? (games[0]?.score === total ? 'Your best race' : 'All flags are down') : g.spin ? 'Rolling' : !g.rolls ? (total ? 'Next throw' : 'Three throws, then choose a line') : g.rolls < 3 ? `${3 - g.rolls} ${g.rolls === 2 ? 'throw' : 'throws'} left. Keep what you like` : 'Choose a line on the sheet'
  const dice = size => <Row gap={small ? 8 : 14} justify="center">{g.dice.map((v, i) => <Die key={i} i={i} v={v} size={size} held={g.held.includes(i)} off={!g.rolls && !over} onPress={() => keep(i)} />)}</Row>
  const button = <Row w={small ? 'fill' : 'hug'} h={54} pad={[32, 0]} justify="center" radius={3} bg={over || (g.rolls < 3 && g.held.length < 5) ? 'accent' : 'raised'} onPress={throwDice}><Text size={18} weight={700} color={over || (g.rolls < 3 && g.held.length < 5) ? 'onAccent' : 'muted'}>{over ? 'Race again' : g.rolls ? 'Throw the rest' : 'Throw'}</Text></Row>
  const left = [0, 1, 2, 3, 4, 5], right = [6, 7, 8, 9, 10, 11, 12]
  if (small) return <Col w="fill" minH={screen.height} pad={[12, 14]} gap={10} justify="between"><Row w="fill" justify="between" align="end"><Text size={50} weight={800} leading={0.95}>{total}</Text><Text size={14} color="muted">{games[0] ? `Best ${games[0].score}` : 'Pennant dice'}</Text></Row><Row w="fill" gap={10} align="start"><Col grow minW={174} bg="surface" border="text" borderW={2}>{left.map(i => <Line key={i} i={i} />)}<Foot name={bonus ? 'Bonus' : `Bonus at 63`} v={bonus || upper} /></Col><Col grow minW={174} bg="surface" border="text" borderW={2}>{right.map(i => <Line key={i} i={i} />)}</Col></Row><Text size={16} align="center">{say}</Text>{dice(62)}{button}</Col>
  return (
    <Row w="fill" h={screen.height} align="stretch">
      <Col grow pad={[44, 40]} justify="between">
        <Col gap={0}><Row gap={0}>{[1, 5, 11, 2, 8, 0, 9].map((i, k) => <Flag key={k} i={i} w={44} />)}</Row><Text size={150} weight={800} leading={1.05} track={-5}>{total}</Text><Text size={20} color="muted">{say}</Text></Col>
        <Col gap={20}>{dice(92)}<Row gap={20}>{button}<Text size={15} color="muted">Keys 1 to 5 keep a die, space throws</Text></Row></Col>
        <Row gap={26} minH={44}>{games.map((q, i) => <Col key={q.id} gap={0}><Text size={20} weight={600}>{q.score}</Text><Text size={13} color="muted">{i ? q.day.slice(5) : 'Best'}</Text></Col>)}</Row>
      </Col>
      <Col w={510} pad={[0, 28, 34, 28]} h="fill" justify="center"><Col w="fill" bg="surface" border="text" borderW={2}>{left.map(i => <Line key={i} i={i} />)}<Row w="fill" bg="raised"><Foot name={bonus ? 'Bonus of 35 won' : `Bonus of 35 when these reach 63`} v={bonus || upper} /></Row>{right.map(i => <Line key={i} i={i} />)}</Col></Col>
    </Row>
  )
}
