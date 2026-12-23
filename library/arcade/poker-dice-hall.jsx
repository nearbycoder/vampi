export const page = { title: 'Kings Up', icon: 'crown', about: 'Poker dice, three throws, first to five hands', style: {
  dark: false, colors: { bg: '#f2b8a2', surface: '#fbe6dc', raised: '#e59f86', line: '#c9775d', text: '#0f3b33', muted: '#3d5f55', accent: '#0f3b33', onAccent: '#fbe6dc', bad: '#a3231b' },
  fonts: { body: 'geo', title: 'didone' }, radius: { control: 2, card: 2 } } }

const FACES = ['9', '10', 'J', 'Q', 'K', 'A'], PLURAL = ['nines', 'tens', 'jacks', 'queens', 'kings', 'aces'], INK = ['#0f3b33', '#b3371f', '#1f5fa8', '#b3371f', '#0f3b33', '#b3371f'], NEED = 5
const roll = () => Math.floor(Math.random() * 6)
function hand(d) {
  const g = FACES.map((_, v) => [d.filter(x => x === v).length, v]).filter(x => x[0]).sort((a, b) => b[0] - a[0] || b[1] - a[1]), [a, b] = g, run = g.length === 5 && Math.max(...d) - Math.min(...d) === 4
  const kind = a[0] === 5 ? 7 : a[0] === 4 ? 6 : a[0] === 3 && b[0] === 2 ? 5 : run ? 4 : a[0] === 3 ? 3 : a[0] === 2 && b[0] === 2 ? 2 : a[0] === 2 ? 1 : 0
  const P = PLURAL, name = [`${FACES[a[1]]} high`, `Pair of ${P[a[1]]}`, `${P[a[1]]} and ${P[b?.[1] ?? 0]}`, `Three ${P[a[1]]}`, d.includes(5) ? 'High straight' : 'Low straight', `${P[a[1]]} full of ${P[b?.[1] ?? 0]}`, `Four ${P[a[1]]}`, `Five ${P[a[1]]}`][kind]
  return { kind, rank: g.reduce((s, q) => s * 6 + q[1], kind) * 6 ** (5 - g.length), order: [kind, ...g.map(q => q[1])], name: name[0].toUpperCase() + name.slice(1), keep: d.map((v, i) => [v, i]).filter(([v]) => kind >= 4 && kind !== 6 || a[0] > 1 && (v === a[1] || (b?.[0] === 2 && v === b[1])) || (a[0] === 1 && v === Math.max(...d))).map(q => q[1]) }
}
const beats = (a, b) => { const x = hand(a).order, y = hand(b).order; for (let i = 0; i < 6; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0) ? 1 : -1; return 0 }
const open = (score, lead) => ({ score, lead, who: lead, dice: [[5, 4, 3, 2, 1], [5, 4, 3, 2, 1]], used: [0, 0], cap: 3, held: [], spin: 0, wait: lead ? 14 : 0, end: null, over: false })
const fresh = () => open([0, 0], 0)

function stand(n) {
  if (n.who === n.lead) { n.cap = n.used[n.who]; n.who = 1 - n.who; n.held = []; n.wait = n.who ? 16 : 0; return }
  const r = beats(n.dice[0], n.dice[1]); n.end = r > 0 ? 'You take the hand' : r < 0 ? 'The hall takes it' : 'Nobody wins this one'
  n.score = [n.score[0] + (r > 0 ? 1 : 0), n.score[1] + (r < 0 ? 1 : 0)]; n.over = Math.max(...n.score) >= NEED; n.held = []
}
const cast = n => { n.used = n.used.with(n.who, n.used[n.who] + 1); n.spin = 8 }
function tick(n) {
  if (n.spin) { n.spin -= 1; n.dice = n.dice.with(n.who, n.dice[n.who].map((v, i) => (n.held.includes(i) ? v : roll()))); if (!n.spin) { if (n.who) n.wait = 16; else if (n.used[0] >= n.cap) { n.held = []; n.wait = 12 } } return }
  if (n.wait > 0) { n.wait -= 1; if (n.wait) return }
  if (n.end) return
  if (!n.who) { if (n.used[0] >= n.cap) stand(n); return }
  if (!n.used[1]) return cast(n)
  const h = hand(n.dice[1]), done = n.lead ? h.kind >= 4 || (h.kind === 3 && n.used[1] === 2 && Math.random() < 0.2) : beats(n.dice[1], n.dice[0]) > 0
  if (n.used[1] >= n.cap || done) return stand(n)
  n.held = h.keep.length === 5 ? [] : h.keep; n.wait = 0; cast(n)
}

function Die({ v, size, held, off, onPress, i }) {
  return <Draw w={size} h={size} view={[100, 100]} opacity={off ? 0.3 : 1} onPress={onPress} label={onPress ? `Die ${i + 1}, ${FACES[v]}${held ? ', kept' : ''}` : undefined}><Rect x={3} y={3} w={94} h={94} r={8} fill={held ? 'text' : 'surface'} /><Rect x={10} y={10} w={80} h={80} r={3} stroke={held ? '#fbe6dc66' : '#0f3b3340'} strokeW={1.5} /><Label x={50} y={71} anchor="center" size={v === 1 ? 52 : 60} font="didone" weight={700} color={held ? '#fbe6dc' : INK[v]}>{FACES[v]}</Label></Draw>
}

export default function KingsUp() {
  const [g, setG] = useState(fresh), [rec, setRec] = useSaved('record', { won: 0, lost: 0, best: null }), small = screen.narrow
  const act = f => setG(o => { const n = { ...o }; f(n); return n }), mine = !g.who && !g.spin && !g.wait && !g.end
  useInterval(() => act(tick), !g.end && (g.spin || g.wait || g.who) ? 60 : null)
  useEffect(() => { if (!g.end) return; const h = hand(g.dice[0]), up = !rec.best || beats(g.dice[0], rec.best) > 0; if (up || g.over) setRec({ won: rec.won + (g.over && g.score[0] >= NEED ? 1 : 0), lost: rec.lost + (g.over && g.score[1] >= NEED ? 1 : 0), best: up ? g.dice[0] : rec.best }) }, [g.end])
  const go = () => (g.over ? setG(fresh()) : g.end ? setG(open(g.score, 1 - g.lead)) : mine && g.used[0] < g.cap && g.held.length < 5 && act(cast)), stay = () => mine && g.used[0] > 0 && act(stand)
  const keep = i => mine && g.used[0] > 0 && act(n => { n.held = n.held.includes(i) ? n.held.filter(x => x !== i) : [...n.held, i] })
  ;['1', '2', '3', '4', '5'].forEach((k, i) => useKey(k, () => keep(i))); useKey(['space', 'enter'], go); useKey('s', stay)
  const size = small ? 66 : 128, Side = ({ i }) => <Col w="fill" gap={small ? 10 : 14}><Row w="fill" justify="between" align="end"><Text size={small ? 24 : 38} font="didone" leading={1.1}>{g.used[i] && !(g.spin && g.who === i) ? hand(g.dice[i]).name : i ? 'The hall' : 'Your hand'}</Text><Row gap={5}>{Array.from({ length: NEED }, (_, k) => <Col key={k} w={small ? 12 : 18} h={small ? 12 : 18} radius={9} border="text" borderW={2} bg={k < g.score[i] ? 'text' : undefined} />)}</Row></Row><Row w="fill" gap={small ? 7 : 16}>{g.dice[i].map((v, k) => <Die key={k} i={k} v={v} size={size} off={!g.used[i]} held={g.who === i && !g.end && g.held.includes(k)} onPress={i ? undefined : () => keep(k)} />)}</Row></Col>
  const left = g.cap - g.used[0], say = g.over ? (g.score[0] >= NEED ? 'The evening is yours' : 'The hall wins the evening') : g.end ?? (g.who ? (g.lead ? 'The hall throws first' : `The hall has ${g.cap} ${g.cap === 1 ? 'throw' : 'throws'} to answer`) : !g.used[0] ? (g.lead ? `Beat it in ${g.cap} ${g.cap === 1 ? 'throw' : 'throws'}` : 'Up to three throws') : left ? `Keep dice, then throw again. ${left} left` : 'That is your hand')
  const live = g.end || (mine && left > 0 && g.held.length < 5)
  const Act = ({ children, on, plain, onPress }) => <Row grow={small} h={54} pad={[small ? 14 : 34, 0]} justify="center" radius={2} bg={plain ? undefined : on ? 'text' : 'raised'} border={on ? 'text' : 'raised'} borderW={2} onPress={onPress}><Text size={17} weight={600} color={on && !plain ? 'onAccent' : on ? 'text' : 'muted'}>{children}</Text></Row>
  const acts = <Row w={small ? 'fill' : 'hug'} gap={12}><Act on={live} onPress={go}>{g.over ? 'Another evening' : g.end ? 'Next hand' : g.used[0] ? 'Throw again' : 'Throw'}</Act>{!g.end && <Act plain on={mine && g.used[0] > 0} onPress={stay}>Stand</Act>}</Row>
  const table = <Col gap={small ? 2 : 7}>{['Five alike', 'Four alike', 'Full house', 'Straight', 'Three alike', 'Two pairs', 'Pair'].map((t, i) => { const on = g.used[0] && !g.spin && hand(g.dice[0]).kind === 7 - i; return <Text key={t} size={small ? 14 : 18} weight={on ? 700 : 400} color={on ? 'text' : 'muted'}>{t}</Text> })}</Col>
  const record = <Col gap={2}><Text size={14} color="muted">{`Evenings ${rec.won} to ${rec.lost}`}</Text>{rec.best && <Text size={small ? 15 : 17}>{`Best hand: ${hand(rec.best).name}`}</Text>}</Col>
  if (small) return <Col w="fill" minH={screen.height} pad={[16, 22]} justify="between"><Side i={1} /><Text size={19} weight={500} align="center" w="fill">{say}</Text><Side i={0} />{acts}<Row w="fill" justify="between" align="end">{table}{record}</Row></Col>
  return <Row w="fill" minH={screen.height} pad={[60, 48]} gap={70} align="stretch"><Col w={704} justify="between"><Side i={1} /><Row w="fill" gap={24} borders="tb" border="text" borderW={2} pad={[0, 20]}><Text size={26} weight={500}>{say}</Text></Row><Side i={0} /></Col><Col grow justify="between"><Text size={64} font="didone" leading={0.95}>Kings Up</Text>{table}{record}<Col gap={14}>{acts}<Text size={14} color="muted" leading={1.5}>1 to 5 keep, space throws, S stands. Whoever throws first sets how many throws there are.</Text></Col></Col></Row>
}
