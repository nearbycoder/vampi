export const page = { title: 'Hearts', icon: 'heart', about: 'Take no hearts, and mind the queen', style: {
  dark: false, colors: { bg: '#f6ece6', surface: '#fffaf6', raised: '#ecdcd3', line: '#d5bdb1', text: '#3a1220', muted: '#85606a', accent: '#8f1d3a', onAccent: '#fff5ef', red: '#c21f45', ink: '#231a2e' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 24, card: 7 } } }

// Cards: suit times 13 plus rank, two to ace. Suits: clubs, diamonds, spades, hearts. Seats go round: you, left, across, right.
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'], NAMES = ['You', 'Wim', 'Noor', 'Ada'], QUEEN = 36, END = 50, rank = c => c % 13, suit = c => Math.floor(c / 13), cost = c => (c === QUEEN ? 13 : suit(c) === 3 ? 1 : 0)
const SUITS = ['M12 1.8a4.6 4.6 0 0 1 3.9 7.1a4.7 4.7 0 1 1 -2.9 7.9L15 22H9L11 16.8a4.7 4.7 0 1 1 -2.9 -7.9A4.6 4.6 0 0 1 12 1.8Z', 'M12 1.5L20.5 12L12 22.5L3.5 12Z', 'M12 1.5C12 1.5 3 9 3 14A4.6 4.6 0 0 0 11 17L9 22H15L13 17A4.6 4.6 0 0 0 21 14C21 9 12 1.5 12 1.5Z', 'M12 21C5 15 2 11.5 2 7.6C2 4.6 4.3 2.5 7 2.5C9 2.5 11 3.6 12 5.6C13 3.6 15 2.5 17 2.5C19.7 2.5 22 4.6 22 7.6C22 11.5 19 15 12 21Z']
const sort = l => [...l].sort((a, b) => a - b), PASS = ['left', 'right', 'across', 'nobody'], TO = [1, 3, 2]
function deal(score = [0, 0, 0, 0], round = 0) {
  const d = Array.from({ length: 52 }, (_, i) => i); for (let i = 51; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]] }
  const n = { score, round, hands: [0, 1, 2, 3].map(i => sort(d.slice(i * 13, i * 13 + 13))), took: [0, 0, 0, 0], trick: [], lead: 0, who: 0, broken: false, pick: [], state: 'pass', wait: 0, gone: [], said: `Pass three cards ${round % 4 === 2 ? 'across' : `to the ${PASS[round % 4]}`}` }
  if (round % 4 === 3) begin(n); return n
}
function begin(n) { n.state = 'play'; n.lead = n.who = n.hands.findIndex(h => h.includes(0)); n.said = `${NAMES[n.who]} ${n.who ? 'has' : 'have'} the two of clubs`; n.wait = n.who ? 14 : 0 }
// What a hand may play now: follow suit; hearts may lead only once they are broken; no points in the first trick.
function may(n, i) {
  const h = n.hands[i], first = h.length === 13; if (!n.trick.length) { if (first) return [0]; const l = h.filter(c => n.broken || suit(c) !== 3); return l.length ? l : h }
  const s = suit(n.trick[0].c), f = h.filter(c => suit(c) === s); if (f.length) return f; const l = first ? h.filter(c => !cost(c)) : h; return l.length ? l : h
}
function lay(n, c) {
  const i = n.who; n.hands = n.hands.with(i, n.hands[i].filter(x => x !== c)); n.trick = [...n.trick, { c, by: i }]; if (suit(c) === 3) n.broken = true
  if (n.trick.length < 4) { n.who = (i + 1) % 4; n.wait = n.who ? 10 : 0; n.said = n.who ? `${NAMES[n.who]} to play` : 'Your card' } else { const s = suit(n.trick[0].c), w = n.trick.filter(t => suit(t.c) === s).sort((a, b) => b.c - a.c)[0].by, p = n.trick.reduce((a, t) => a + cost(t.c), 0); n.state = 'sweep'; n.lead = w; n.wait = 22; n.said = `${NAMES[w]} ${w ? 'takes' : 'take'} it${p ? `, ${p} ${p === 1 ? 'point' : 'points'}` : ''}` }
}
function sweep(n) {
  n.took = n.took.with(n.lead, n.took[n.lead] + n.trick.reduce((a, t) => a + cost(t.c), 0)); n.gone = [...n.gone, ...n.trick.map(t => t.c)]; n.trick = []; n.who = n.lead; n.state = 'play'; n.wait = n.who ? 10 : 0; n.said = n.who ? `${NAMES[n.who]} leads` : 'You lead'
  if (n.hands[0].length) return
  const moon = n.took.indexOf(26), add = moon < 0 ? n.took : n.took.map((_, i) => (i === moon ? 0 : 26)); n.score = n.score.map((s, i) => s + add[i]); n.state = Math.max(...n.score) >= END ? 'over' : 'round'; n.said = moon < 0 ? `You took ${n.took[0]} ${n.took[0] === 1 ? 'point' : 'points'}` : `${NAMES[moon]} took every point, and the others pay`
}
function choose(n) {
  const l = may(n, n.who), hi = [...l].sort((a, b) => rank(b) - rank(a)); if (!n.trick.length) { const safe = l.filter(c => suit(c) !== 2 || rank(c) < 10 || n.gone.includes(QUEEN)); return [...(safe.length ? safe : l)].sort((a, b) => rank(a) - rank(b))[0] }
  const s = suit(n.trick[0].c), top = Math.max(...n.trick.filter(t => suit(t.c) === s).map(t => t.c)), pts = n.trick.reduce((a, t) => a + cost(t.c), 0)
  if (suit(l[0]) !== s) return l.includes(QUEEN) ? QUEEN : l.find(c => suit(c) === 2 && rank(c) > 10 && !n.gone.includes(QUEEN)) ?? hi.find(c => suit(c) === 3) ?? hi[0]
  const under = hi.filter(c => c < top); if (l.includes(QUEEN) && top > QUEEN) return QUEEN; if (under.length && (pts || n.trick.length < 3 || s === 2)) return under.find(c => c !== QUEEN) ?? under[0]
  return n.trick.length === 3 && !pts ? hi.find(c => c !== QUEEN) ?? hi[0] : [...l].reverse().filter(c => c !== QUEEN).at(-1) ?? l[0]
}
const worst = h => [...h].sort((a, b) => (b === QUEEN ? 60 : suit(b) === 2 && rank(b) > 10 ? 50 : rank(b) + (suit(b) === 3 ? 6 : 0)) - (a === QUEEN ? 60 : suit(a) === 2 && rank(a) > 10 ? 50 : rank(a) + (suit(a) === 3 ? 6 : 0))).slice(0, 3)
function give(n) { const out = n.hands.map((h, i) => (i ? worst(h) : n.pick)), d = TO[n.round % 4]; n.hands = n.hands.map((h, i) => sort([...h.filter(c => !out[i].includes(c)), ...out[(i - d + 4) % 4]])); n.pick = []; begin(n) }
function tick(n) { n.wait -= 1; if (n.wait > 0) return; if (n.state === 'sweep') sweep(n); else if (n.who) lay(n, choose(n)) }

function Card({ c, w, dim, up, onPress }) {
  const ink = suit(c) % 2 ? 'red' : 'ink', h = w * 1.44, big = w > 60
  return <Stack w={w} h={h} radius={7} bg="surface" border={up ? 'accent' : 'line'} opacity={dim ? 0.45 : 1} onPress={onPress} shadow={{ y: 2, blur: 5, color: '#3a122022' }} label={`${RANKS[rank(c)]} of ${['clubs', 'diamonds', 'spades', 'hearts'][suit(c)]}`}><Text x={big ? 8 : 5} y={big ? 3 : 1} size={big ? 30 : 23} leading={1.15} track={rank(c) === 8 ? -2 : 0} color={ink}>{RANKS[rank(c)]}</Text><Draw x={big ? 9 : 6} y={big ? 40 : 29} w={big ? 18 : 14} h={big ? 18 : 14} view={[24, 24]}><Path d={SUITS[suit(c)]} fill={ink} /></Draw>{big && <Draw x={w * 0.42} y={h * 0.52} w={w * 0.46} h={w * 0.46} view={[24, 24]}><Path d={SUITS[suit(c)]} fill={ink} opacity={0.9} /></Draw>}</Stack>
}

export default function Hearts() {
  const [g, setG] = useState(deal), [rec, setRec] = useSaved('games', { won: 0, played: 0 }), small = screen.narrow, act = f => setG(o => { const n = { ...o }; f(n); return n })
  const mine = g.state === 'play' && !g.who, legal = mine ? may(g, 0) : [], over = g.state === 'over', least = Math.min(...g.score)
  useInterval(() => act(tick), g.state === 'sweep' || (g.state === 'play' && g.who) ? 50 : null); useEffect(() => { if (over) setRec({ won: rec.won + (g.score[0] === least ? 1 : 0), played: rec.played + 1 }) }, [over])
  const press = c => { if (g.state === 'pass') return act(n => { n.pick = n.pick.includes(c) ? n.pick.filter(x => x !== c) : n.pick.length < 3 ? [...n.pick, c] : n.pick }); if (legal.includes(c)) act(n => lay(n, c)) }
  const [at, setAt] = useState(0), hand = g.hands[0], cur = hand[Math.min(at, hand.length - 1)], go = () => { if (g.state === 'round') setG(deal(g.score, g.round + 1)); else if (over) setG(deal()); else if (g.state === 'pass' && g.pick.length === 3) act(give) }
  useKey('left', () => setAt(Math.max(0, Math.min(at, hand.length - 1) - 1))); useKey('right', () => setAt(Math.min(hand.length - 1, at + 1))); useKey(['up', 'space'], () => cur !== undefined && press(cur)); useKey('enter', () => (['play', 'sweep'].includes(g.state) ? cur !== undefined && press(cur) : go()))
  const w = small ? 47 : 92, rows = small && hand.length > 7 ? 2 : 1, each = Math.ceil(hand.length / rows), step = small ? 52 : Math.min(98, 1000 / 13)
  const cards = <Col gap={small ? 8 : 0} align="center">{Array.from({ length: rows }, (_, r) => { const l = hand.slice(r * each, r * each + each); return <Stack key={r} w={w + step * Math.max(0, l.length - 1)} h={w * 1.44 + 20}>{l.map((c, i) => { const k = r * each + i, up = g.pick.includes(c); return <Col key={'c' + c} x={i * step} y={up ? 0 : !small && k === at && (mine || g.state === 'pass') ? 12 : 20} w={w} h={w * 1.44} motion="spring"><Card c={c} w={w} up={up || (!small && k === at && legal.includes(c))} dim={mine && !legal.includes(c)} onPress={() => press(c)} /></Col> })}</Stack> })}</Col>
  // The four cards of a trick lie around the middle, each on the side of who played it.
  const T = small ? 330 : 420, H = small ? 270 : 300, cw = small ? 58 : 84, spot = [[T / 2 - cw / 2, H - cw * 1.44], [small ? 44 : 60, H / 2 - cw * 0.72], [T / 2 - cw / 2, 0], [T - cw - (small ? 44 : 60), H / 2 - cw * 0.72]]
  const Seat = ({ i }) => <Col gap={0} align="center" minW={small ? 78 : 130}><Text size={small ? 19 : 26} italic={g.who === i && g.state === 'play'} color={g.who === i && g.state === 'play' ? 'accent' : 'text'}>{NAMES[i]}</Text><Text size={small ? 15 : 17} color="muted">{g.took[i] ? `${g.score[i]} + ${g.took[i]}` : g.score[i]}</Text></Col>
  const middle = ['round', 'over'].includes(g.state) ? <Col w={T} h={H} align="center" justify="center" gap={10}>{[0, 1, 2, 3].sort((a, b) => g.score[a] - g.score[b]).map(i => <Row key={i} w={small ? 260 : 320} justify="between" borders="b" border="line" pad={[0, 4]}><Text size={small ? 20 : 24} weight={i ? 400 : 700}>{NAMES[i]}</Text><Text size={small ? 20 : 24} weight={i ? 400 : 700}>{g.score[i]}</Text></Row>)}</Col>
    : <Stack w={T} h={H}><Draw x={0} y={0} w={T} h={H}><Path d={`M${T / 2} ${H / 2 + 34}C${T / 2 - 44} ${H / 2 + 2} ${T / 2 - 46} ${H / 2 - 30} ${T / 2 - 22} ${H / 2 - 32}C${T / 2 - 10} ${H / 2 - 33} ${T / 2 - 3} ${H / 2 - 25} ${T / 2} ${H / 2 - 17}C${T / 2 + 3} ${H / 2 - 25} ${T / 2 + 10} ${H / 2 - 33} ${T / 2 + 22} ${H / 2 - 32}C${T / 2 + 46} ${H / 2 - 30} ${T / 2 + 44} ${H / 2 + 2} ${T / 2} ${H / 2 + 34}Z`} fill={g.broken ? 'accent' : 'raised'} opacity={g.broken ? 0.85 : 1} /></Draw>{g.trick.map(t => <Col key={'t' + t.c} x={spot[t.by][0]} y={spot[t.by][1]} w={cw} h={cw * 1.44} enter="fade"><Card c={t.c} w={cw} /></Col>)}</Stack>
  const say = over ? (g.score[0] === least ? 'You win the evening' : `${NAMES[g.score.indexOf(least)]} wins the evening`) : g.said, button = g.state === 'pass' ? <Button kind={g.pick.length === 3 ? 'primary' : 'plain'} size="lg" off={g.pick.length < 3} onPress={go}>{g.pick.length === 3 ? 'Pass them' : `${3 - g.pick.length} more to pass`}</Button> : ['round', 'over'].includes(g.state) ? <Button kind="primary" size="lg" onPress={go}>{over ? 'New evening' : 'Next deal'}</Button> : null
  const foot = <Text size={15} color="muted" align="center">{over ? `Won ${rec.won} of ${rec.played} evenings` : `First to ${END} ends it, fewest points wins${small ? '' : '. Arrows and space play a card'}`}</Text>
  return (
    <Col w="fill" minH={screen.height} pad={small ? [12, 16] : [40, 26]} align="center" justify="between">
      {small ? <Row w="fill" justify="between"><Seat i={1} /><Seat i={2} /><Seat i={3} /></Row> : <Seat i={2} />}
      <Row w="fill" gap={small ? 0 : 60} align="center" justify="center">{!small && <Seat i={1} />}{middle}{!small && <Seat i={3} />}</Row>
      <Row h={small ? 46 : 44} gap={24} justify="center"><Text size={small ? 20 : 26} italic align="center">{say}</Text>{!small && button}</Row>
      {small && button}
      {hand.length > 0 && cards}
      <Row gap={small ? 14 : 34} justify="center" align="center"><Seat i={0} />{!small && foot}</Row>
    </Col>
  )
}
