export const page = { title: 'Bluff', icon: 'eye-off', about: 'Three cups, and nobody has to be honest', style: {
  dark: true, colors: { bg: '#4a0f1c', surface: '#5e1826', raised: '#742335', line: '#8f3b4d', text: '#ffe9dc', muted: '#dba79f', accent: '#ffe9dc', onAccent: '#4a0f1c', good: '#a9d8b0' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 30, card: 14 } } }

const NAMES = ['You', 'Marta', 'Oskar'], WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'], FACE = ['', 'one', 'two', 'three', 'four', 'five', 'six']
const roll = k => Array.from({ length: k }, () => 1 + Math.floor(Math.random() * 6)).sort(), PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]]
const deal = (have, first) => ({ have, dice: have.map(roll), who: first, bid: null, by: null, log: [], show: null, wait: first ? 24 : 0, over: false })
const fresh = () => deal([5, 5, 5], 0), all = n => n.have.reduce((a, b) => a + b), next = (n, i) => { do i = (i + 1) % 3; while (!n.have[i]); return i }
const count = (dice, f) => dice.flat().filter(v => v === f || v === 1).length, words = ([k, f]) => `${WORD[k]} ${FACE[f]}${k > 1 ? (f === 6 ? 'es' : 's') : ''}`
const higher = (a, b) => !b || a[0] > b[0] || (a[0] === b[0] && a[1] > b[1])
// The chance that at least k of n hidden dice help a face; ones help every face.
function odds(k, n) { if (k <= 0) return 1; if (k > n) return 0; let s = 0; for (let i = k; i <= n; i++) { let c = 1; for (let j = 0; j < i; j++) c = c * (n - j) / (j + 1); s += c * (1 / 3) ** i * (2 / 3) ** (n - i) } return s }

function call(n, who) {
  const real = count(n.dice, n.bid[1]), held = real >= n.bid[0], loser = held ? who : n.by
  n.show = { who, real, held, loser }; n.wait = 0; n.log = [...n.log, `${NAMES[who]} ${who ? 'does' : 'do'} not believe it`]
}
function say(n, bid) { n.bid = bid; n.by = n.who; n.log = [...n.log, `${NAMES[n.who]}: ${words(bid)}`]; n.who = next(n, n.who); n.wait = n.who ? 20 + Math.floor(Math.random() * 22) : 0 }
function think(n) {
  const me = n.dice[n.who], hidden = all(n) - me.length, chance = b => odds(b[0] - count([me], b[1]), hidden), l = []
  if (n.bid && chance(n.bid) < 0.12 + Math.random() * 0.34) return call(n, n.who)
  for (let f = 2; f <= 6; f++) for (let k = Math.max(1, n.bid?.[0] ?? Math.floor(all(n) / 4)); k <= (n.bid?.[0] ?? all(n) / 3) + 2; k++) if (higher([k, f], n.bid)) l.push([chance([k, f]) + Math.random() * 0.28 + (n.bid ? 0 : k * 0.05), [k, f]])
  l.sort((a, b) => b[0] - a[0])
  if (n.bid && (!l[0] || l[0][0] < 0.42)) return call(n, n.who)
  say(n, l[0][1])
}
function round(n) { const have = n.have.with(n.show.loser, n.have[n.show.loser] - 1), left = have.filter(Boolean).length; if (!have[0] || left === 1) return { ...n, have, over: true }; const first = have[n.show.loser] ? n.show.loser : next({ have }, n.show.loser); return deal(have, first) }

function Dice({ l, size, face, hide }) { return <Row gap={size * 0.18} wrap justify="center">{l.map((v, i) => { const hit = face && (v === face || v === 1); return <Draw key={i} w={size} h={size} view={[60, 60]}><Rect x={1} y={1} w={58} h={58} r={13} fill={hide ? 'raised' : hit ? 'text' : face ? '#742335' : 'text'} />{!hide && <Path d={PIPS[v].map(p => `M${15 + p % 3 * 15} ${15 + Math.floor(p / 3) * 15}h.01`).join('')} stroke={face && !hit ? '#c98a8a' : v === 1 ? '#c8102e' : '#4a0f1c'} strokeW={10.5} />}</Draw> })}</Row> }

export default function Bluff() {
  const [g, setG] = useState(fresh), [won, setWon] = useSaved('games', { won: 0, lost: 0 }), [want, setWant] = useState([3, 4]), small = screen.narrow
  const act = f => setG(o => { const n = { ...o }; f(n); return n }), mine = !g.who && !g.show && !g.over
  useInterval(() => act(n => { n.wait -= 1; if (n.wait <= 0) think(n) }), g.who && !g.show && !g.over ? 50 : null)
  useEffect(() => { if (g.over) setWon(g.have[0] ? { ...won, won: won.won + 1 } : { ...won, lost: won.lost + 1 }) }, [g.over])
  const least = f => (!g.bid ? 1 : f > g.bid[1] ? g.bid[0] : g.bid[0] + 1), k = Math.min(all(g), Math.max(least(want[1]), want[0])), bid = [k, want[1]], can = mine && higher(bid, g.bid)
  const go = () => (g.over ? setG(fresh()) : g.show ? setG(round(g)) : can && act(n => say(n, bid))), doubt = () => mine && g.bid && act(n => call(n, 0))
  useKey('up', () => setWant([k + 1, want[1]])); useKey('down', () => setWant([k - 1, want[1]])); useKey('left', () => setWant([k, Math.max(2, want[1] - 1)])); useKey('right', () => setWant([k, Math.min(6, want[1] + 1)])); useKey(['enter', 'space'], go); useKey('d', doubt)
  const s = g.show, head = g.over ? (g.have[0] ? 'You are the last one' : 'You are out') : s ? `There are ${WORD[s.real]}` : g.bid ? words(g.bid) : 'Make the first bid'
  const under = g.over ? `You have won ${won.won} and lost ${won.lost}` : s ? `${NAMES[s.loser]} ${s.loser ? 'loses' : 'lose'} a die. The bid was ${words(g.bid)}` : g.bid ? `said ${g.by ? NAMES[g.by] : 'you'}. ${g.who ? `${NAMES[g.who]} is thinking` : 'Raise it, or doubt it'}` : `${all(g)} dice on the table, ones count as anything`
  const Cup = ({ i }) => <Col gap={small ? 8 : 14} align="center" grow minW={small ? 150 : 200} pad={small ? [8, 14] : [20, 24]} radius={14} bg={g.who === i && !s && !g.over ? 'raised' : 'surface'}><Text size={small ? 16 : 20} weight={500}>{NAMES[i]}</Text>{g.have[i] ? <Dice l={g.dice[i]} size={small ? 25 : 44} hide={!s} face={s ? g.bid[1] : 0} /> : <Text size={15} color="muted">Out</Text>}<Text size={14} color="muted">{(g.log.filter(l => l.startsWith(NAMES[i])).at(-1) ?? `${NAMES[i]}: waiting`).replace(`${NAMES[i]}: `, '').replace(`${NAMES[i]} `, '')}</Text></Col>
  const Step = ({ name, on, icon }) => <Row w={44} h={44} radius={22} justify="center" bg="raised" onPress={on} label={name}><Icon name={icon} size={18} /></Row>
  const chooser = <Row gap={small ? 12 : 22} justify="center" opacity={mine ? 1 : 0.4}><Row gap={8}><Step name="Fewer" icon="minus" on={() => setWant([k - 1, want[1]])} /><Text size={34} weight={500} minW={42} align="center">{k}</Text><Step name="More" icon="plus" on={() => setWant([k + 1, want[1]])} /></Row><Row gap={small ? 4 : 8}>{[2, 3, 4, 5, 6].map(f => <Row key={f} pad={3} radius={12} border={want[1] === f ? 'text' : 'bg'} borderW={2} onPress={() => setWant([want[0], f])} label={`Face ${f}`}><Dice l={[f]} size={small ? 25 : 38} /></Row>)}</Row></Row>
  const Big = ({ children, on, plain, onPress }) => <Row h={54} grow={small} pad={[small ? 12 : 30, 0]} radius={30} justify="center" bg={plain ? undefined : on ? 'accent' : 'raised'} border={on ? 'accent' : 'raised'} borderW={2} onPress={onPress}><Text size={17} weight={600} color={on ? (plain ? 'text' : 'onAccent') : 'muted'}>{children}</Text></Row>
  const buttons = <Row w="fill" gap={12} justify="center">{g.over || s ? <Big on onPress={go}>{g.over ? 'New table' : 'Next round'}</Big> : <><Big on={can} onPress={go}>{`Say ${words(bid)}`}</Big><Big plain on={mine && !!g.bid} onPress={doubt}>Doubt it</Big></>}</Row>
  return (
    <Col w="fill" minH={screen.height} pad={small ? [14, 18] : [56, 40]} gap={small ? 14 : 20} justify="between" align="center">
      <Row w="fill" gap={small ? 10 : 24}><Cup i={1} /><Cup i={2} /></Row>
      <Col gap={small ? 4 : 8} align="center" w="fill"><Text size={small ? 42 : 96} weight={300} track={small ? -1 : -4} leading={1.05} align="center" color={s ? (s.loser ? 'good' : '#ffb3a0') : 'text'}>{head[0].toUpperCase() + head.slice(1)}</Text><Text size={small ? 15 : 18} color="muted" align="center">{under}</Text></Col>
      <Col gap={10} align="center" w="fill"><Dice l={g.dice[0]} size={small ? 56 : 76} face={s ? g.bid[1] : 0} /><Text size={14} color="muted">{g.have[0] ? 'Under your cup' : 'Your cup is empty'}</Text></Col>
      <Col w="fill" gap={16}>{chooser}{buttons}{!small && <Text size={14} color="muted" align="center" w="fill">Arrows choose, enter says it, D doubts</Text>}</Col>
    </Col>
  )
}
