export const page = { title: 'Ten Thousand', icon: 'dice', about: 'Roll on, or keep what you have', style: {
  dark: false, colors: { bg: '#ffdf3d', surface: '#fff3a8', raised: '#f1cb16', line: '#1a1a1a', text: '#141414', muted: '#5c4e0a', accent: '#141414', onAccent: '#ffdf3d', bad: '#c4261d' },
  fonts: { body: 'geo', title: 'display' }, radius: { control: 40, card: 0 } } }

const GOAL = 10000, roll = () => 1 + Math.floor(Math.random() * 6), PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]]
// Points of a set of dice, or 0 when one of them counts for nothing.
function worth(d) {
  const c = [0, 0, 0, 0, 0, 0, 0]; d.forEach(v => { c[v] += 1 })
  if (!d.length) return 0
  if (d.length === 6 && c.slice(1).every(v => v === 1)) return 1500
  if (d.length === 6 && c.filter(v => v === 2).length === 3) return 1500
  let s = 0
  for (let v = 1; v <= 6; v++) { if (c[v] > 2) s += (v === 1 ? 1000 : v * 100) * 2 ** (c[v] - 3); else if (v === 1) s += c[v] * 100; else if (v === 5) s += c[v] * 50; else if (c[v]) return 0 }
  return s
}
const subsets = d => Array.from({ length: 2 ** d.length - 1 }, (_, m) => d.map((_, i) => i).filter(i => (m + 1) >> i & 1))
const best = d => subsets(d).map(l => [worth(l.map(i => d[i])), l]).filter(q => q[0]).sort((a, b) => b[0] - a[0] || a[1].length - b[1].length)[0]
const fresh = () => ({ score: [0, 0], who: 0, dice: [1, 5, 3, 3, 3, 6], pick: [], kept: 0, set: [], state: 'start', wait: 0, spin: 0, said: 'First to ten thousand', games: 0 })
const swap = (n, s) => { n.who = 1 - n.who; n.kept = 0; n.set = []; n.pick = []; n.state = 'start'; n.dice = [1, 1, 1, 1, 1, 1]; n.said = s; n.wait = n.who ? 16 : 0 }

function cast(n) { const left = 6 - n.set.length; n.dice = Array.from({ length: left || 6 }, roll); if (!left) n.set = []; n.pick = []; n.state = 'roll'; n.spin = 8 }
function landed(n) { if (best(n.dice)) { n.state = 'pick'; n.said = n.who ? 'The house is thinking' : 'Take what counts'; if (n.who) n.wait = 14 } else { n.state = 'bust'; n.wait = 26; n.said = n.who ? 'Nothing. The house loses the turn' : `Nothing. ${n.kept.toLocaleString('en')} points are gone` } }
function take(n) { const s = worth(n.pick.map(i => n.dice[i])); if (!s) return false; n.kept += s; n.set = [...n.set, ...n.pick.map(i => n.dice[i])]; n.dice = n.dice.filter((_, i) => !n.pick.includes(i)); n.pick = []; return true }
function bank(n) { const s = n.kept; n.score = n.score.with(n.who, n.score[n.who] + s); if (n.score[n.who] >= GOAL) { n.state = 'over'; n.said = n.who ? 'The house is there first' : 'Ten thousand. Yours'; return } swap(n, n.who ? `The house keeps ${s.toLocaleString('en')}` : `You keep ${s.toLocaleString('en')}`) }
function tick(n) {
  if (n.spin) { n.spin -= 1; n.dice = n.dice.map(roll); if (!n.spin) landed(n); return }
  if (n.wait > 0) { n.wait -= 1; if (n.wait) return; if (n.state === 'bust') return swap(n, n.said) }
  if (!n.who || n.state === 'over') return
  if (n.state === 'start' || n.state === 'go') return cast(n)
  if (n.state === 'pick') {
    if (!n.pick.length) { n.pick = best(n.dice)[1]; n.wait = 18; return }
    take(n); const left = 6 - n.set.length || 6, brave = n.score[0] > 8500 ? 700 : n.score[0] - n.score[1] > 2500 ? 500 : 350
    if (left < 6 && n.kept >= (left < 3 ? 250 : left === 3 ? brave : brave + 500) || n.score[1] + n.kept >= GOAL) bank(n); else { n.state = 'go'; n.wait = 10; n.said = `The house has ${n.kept.toLocaleString('en')} and rolls on` }
  }
}

export default function TenThousand() {
  const [g, setG] = useState(fresh), [won, setWon] = useSaved('won', { you: 0, house: 0 }), small = screen.narrow
  const act = f => setG(o => { const n = { ...o }; f(n); return n }), mine = g.who === 0 && !g.spin && !g.wait, val = worth(g.pick.map(i => g.dice[i])), may = mine && (g.state === 'start' || val > 0)
  useInterval(() => act(tick), g.state !== 'over' && (g.spin || g.wait || g.who) ? 60 : null)
  useEffect(() => { if (g.state === 'over') setWon(g.score[0] >= GOAL ? { ...won, you: won.you + 1 } : { ...won, house: won.house + 1 }) }, [g.state === 'over'])
  const go = () => (g.state === 'over' ? setG(fresh()) : may && act(n => { if (n.state === 'pick') take(n); cast(n) })), keep = () => mine && g.state === 'pick' && val > 0 && act(n => { take(n); bank(n) })
  const pick = i => mine && g.state === 'pick' && act(n => { n.pick = n.pick.includes(i) ? n.pick.filter(x => x !== i) : [...n.pick, i] })
  ;['1', '2', '3', '4', '5', '6'].forEach((k, i) => useKey(k, () => i < g.dice.length && pick(i))); useKey(['space', 'enter'], go); useKey('k', keep)
  const useful = i => { const v = g.dice[i], c = g.dice.filter(x => x === v).length; return v === 1 || v === 5 || c > 2 || g.dice.length === 6 && worth(g.dice) === 1500 }
  const size = small ? 104 : 148, Die = ({ v, i, s, dim, on, onPress }) => <Draw w={s} h={s} view={[60, 60]} onPress={onPress} label={onPress ? `Die ${i + 1}, ${v}` : undefined} opacity={dim ? 0.38 : 1}><Rect x={2} y={2} w={56} h={56} fill={on ? 'text' : 'surface'} stroke="text" strokeW={3} /><Path d={PIPS[v].map(p => `M${14 + p % 3 * 16} ${14 + Math.floor(p / 3) * 16}h.01`).join('')} stroke={on ? 'bg' : 'text'} strokeW={11} cap={'round'} /></Draw>
  const Race = ({ i }) => <Col w="fill" gap={4}><Row w="fill" justify="between" align="end"><Text size={small ? 16 : 20} weight={600}>{i ? 'House' : 'You'}</Text><Text size={small ? 30 : 50} font="display" leading={1}>{g.score[i].toLocaleString('en')}</Text></Row><Row w="fill" h={small ? 14 : 20} border="text" borderW={3}><Col w={`${Math.min(100, g.score[i] / 100)}%`} h="fill" bg="text" motion="smooth" />{g.who === i && g.kept > 0 && <Col w={`${Math.min(100 - Math.min(100, g.score[i] / 100), g.kept / 100)}%`} h="fill" bg={g.state === 'bust' ? 'bad' : '#ffffff'} />}</Row></Col>
  const turn = g.kept + val, board = <Col gap={small ? 10 : 18} align="center">{[0, 1].map(r => <Row key={r} gap={small ? 10 : 18}>{g.dice.slice(r * 3, r * 3 + 3).map((v, k) => { const i = r * 3 + k; return <Die key={i} v={v} i={i} s={size} on={g.pick.includes(i)} dim={g.state === 'start' || g.state === 'bust' || g.state === 'over' || (g.state === 'pick' && !useful(i))} onPress={mine && g.state === 'pick' ? () => pick(i) : undefined} /> })}</Row>)}</Col>
  const aside = <Row gap={6} minH={small ? 34 : 44}>{g.set.map((v, i) => <Die key={i} v={v} s={small ? 34 : 44} on />)}</Row>
  const Press = ({ children, on, plain, onPress }) => <Row grow h={small ? 56 : 64} pad={[small ? 16 : 30, 0]} radius={40} justify="center" bg={plain ? undefined : on ? 'text' : 'raised'} border={on ? 'text' : 'raised'} borderW={3} onPress={onPress}><Text size={small ? 17 : 20} weight={600} color={on ? (plain ? 'text' : 'bg') : 'muted'}>{children}</Text></Row>
  const buttons = <Row w="fill" gap={12}><Press on={may || g.state === 'over'} onPress={go}>{g.state === 'over' ? 'Play again' : g.state === 'start' ? 'Roll six' : `Roll ${6 - g.set.length - g.pick.length || 6} more`}</Press>{g.state !== 'over' && <Press plain on={mine && g.state === 'pick' && val > 0} onPress={keep}>{val > 0 && mine ? `Keep ${turn.toLocaleString('en')}` : 'Keep'}</Press>}</Row>
  const head = <Col gap={0}><Text size={small ? 58 : 128} font="display" leading={1.14} color={g.state === 'bust' ? 'bad' : 'text'}>{turn.toLocaleString('en')}</Text><Text size={small ? 16 : 20}>{g.said}</Text></Col>
  const rules = <Text size={14} color="muted" leading={1.5}>{small ? '1 is 100, 5 is 50, three alike a hundred each pip' : 'A one is 100, a five 50. Three alike count a hundred times their number, three ones 1,000; each more doubles it. A full run or three pairs are 1,500. Use all six and you roll all six again.'}</Text>
  if (small) return <Col w="fill" minH={screen.height} pad={18} justify="between" gap={12}><Race i={0} /><Race i={1} />{head}{board}<Row w="fill" justify="between">{aside}</Row>{buttons}{rules}</Col>
  return <Row w="fill" minH={screen.height} pad={[56, 48]} gap={64} align="stretch"><Col grow justify="between">{head}{board}{aside}</Col><Col w={400} justify="between"><Col gap={34}><Race i={0} /><Race i={1} /></Col>{rules}<Col gap={14}>{buttons}<Text size={14} color="muted">{`1 to 6 pick, space rolls, K keeps. Games ${won.you} to ${won.house}`}</Text></Col></Col></Row>
}
