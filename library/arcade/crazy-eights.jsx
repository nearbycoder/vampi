export const page = { title: 'Eights', icon: 'palette', about: 'Follow the suit or the number, eights change everything', style: {
  dark: true, colors: { bg: '#22315c', surface: '#ffffff', raised: '#ffffff30', line: '#ffffff66', text: '#ffffff', muted: '#ffffffd9', accent: '#ffffff', onAccent: '#1d2230' },
  fonts: { body: 'geo', title: 'black' }, radius: { control: 30, card: 12 } } }

const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], NAMES = ['You', 'Ines', 'Bo'], WORDS = ['Spades', 'Hearts', 'Diamonds', 'Clubs'], END = 100
// The whole room takes the colour of the suit in force.
const ROOM = ['#22315c', '#bb2c34', '#a85a00', '#1c6b4c'], INK = ['#22315c', '#bb2c34', '#a85a00', '#1c6b4c']
const SUITS = ['M12 1.5C12 1.5 3 9 3 14A4.6 4.6 0 0 0 11 17L9 22H15L13 17A4.6 4.6 0 0 0 21 14C21 9 12 1.5 12 1.5Z', 'M12 21C5 15 2 11.5 2 7.6C2 4.6 4.3 2.5 7 2.5C9 2.5 11 3.6 12 5.6C13 3.6 15 2.5 17 2.5C19.7 2.5 22 4.6 22 7.6C22 11.5 19 15 12 21Z', 'M12 1.5L20.5 12L12 22.5L3.5 12Z', 'M12 1.8a4.6 4.6 0 0 1 3.9 7.1a4.7 4.7 0 1 1 -2.9 7.9L15 22H9L11 16.8a4.7 4.7 0 1 1 -2.9 -7.9A4.6 4.6 0 0 1 12 1.8Z']
const rank = c => c % 13, suit = c => Math.floor(c / 13), eight = c => rank(c) === 7, cost = c => (eight(c) ? 20 : Math.min(10, rank(c) + 1)), order = l => [...l].sort((a, b) => eight(a) - eight(b) || a - b)
const mix = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]] } return l }
function deal(score = [0, 0, 0], who = 0) { let d = mix(Array.from({ length: 52 }, (_, i) => i)); while (eight(d.at(-1))) d = mix(d); const top = d.pop(), hands = [0, 1, 2].map(() => order(d.splice(0, 7))); return { hands, deck: d, heap: [top], suit: suit(top), who, score, wait: who ? 14 : 0, drew: false, pass: 0, pick: null, state: 'play', said: who ? `${NAMES[who]} begins` : 'You begin' } }
const ok = (g, c) => eight(c) || suit(c) === g.suit || (rank(c) === rank(g.heap.at(-1)) && !eight(g.heap.at(-1)))
function pass(n) { n.who = (n.who + 1) % 3; n.drew = false; n.wait = n.who ? 13 : 0 }
function lay(n, c, s) {
  const i = n.who; n.hands = n.hands.with(i, n.hands[i].filter(x => x !== c)); n.heap = [...n.heap, c]; n.suit = eight(c) ? s : suit(c); n.pass = 0
  n.said = eight(c) ? `${NAMES[i]} ${i ? 'calls' : 'call'} ${WORDS[s].toLowerCase()}` : n.hands[i].length === 1 ? `${NAMES[i]} ${i ? 'has' : 'have'} one card left` : `${NAMES[i]}: ${RANKS[rank(c)]} of ${WORDS[suit(c)].toLowerCase()}`
  if (n.hands[i].length) return pass(n)
  finish(n, i)
}
function finish(n, i) { n.score = n.score.map((s, k) => s + n.hands[k].reduce((a, c) => a + cost(c), 0)); n.state = Math.max(...n.score) >= END ? 'over' : 'round'; n.said = i < 0 ? 'Nobody can go on' : `${NAMES[i]} ${i ? 'is' : 'are'} out of cards`; n.first = Math.max(0, i) }
function pull(n) {
  if (!n.deck.length && n.heap.length > 1) { n.deck = mix(n.heap.slice(0, -1)); n.heap = n.heap.slice(-1) }
  if (!n.deck.length) { n.pass += 1; if (n.pass > 2) return finish(n, -1); return pass(n) }
  const c = n.deck.at(-1); n.deck = n.deck.slice(0, -1); n.hands = n.hands.with(n.who, n.who ? [...n.hands[n.who], c] : order([...n.hands[0], c])); n.drew = true; n.said = `${NAMES[n.who]} ${n.who ? 'takes' : 'take'} a card`
}
const most = h => [0, 1, 2, 3].sort((a, b) => h.filter(c => suit(c) === b && !eight(c)).length - h.filter(c => suit(c) === a && !eight(c)).length)[0]
function tick(n) {
  n.wait -= 1; if (n.wait > 0) return
  const h = n.hands[n.who], l = h.filter(c => ok(n, c)), plain = l.filter(c => !eight(c)).sort((a, b) => (suit(b) === most(h)) - (suit(a) === most(h)) || cost(b) - cost(a))
  if (plain.length) return lay(n, plain[0]); if (l.length) return lay(n, l[0], most(h.filter(c => c !== l[0])))
  if (n.drew) return pass(n); pull(n); n.wait = 10
}

function Card({ c, w, dim, onPress, lift }) {
  const h = w * 1.42, big = w > 90, ink = INK[suit(c)]
  return <Stack w={w} h={h} radius={w * 0.12} bg="surface" opacity={dim ? 0.42 : 1} onPress={onPress} motion="smooth" shadow={lift ? { y: 6, blur: 14, color: '#00000040' } : undefined} label={`${RANKS[rank(c)]} of ${WORDS[suit(c)]}`}><Text x={w * 0.1} y={w * 0.06} size={w * 0.42} font="black" leading={1.1} track={rank(c) === 9 ? -w * 0.03 : 0} color={ink}>{RANKS[rank(c)]}</Text>{eight(c) ? <Draw x={w * 0.2} y={h * 0.44} w={w * 0.6} h={w * 0.6} view={[50, 50]}>{SUITS.map((d, i) => <Rect key={i} x={i % 2 * 26} y={i > 1 ? 26 : 0} w={24} h={24} r={4} fill={INK[i]} />)}</Draw> : <Draw x={w * (big ? 0.34 : 0.4)} y={h * 0.5} w={w * 0.52} h={w * 0.52} view={[24, 24]}><Path d={SUITS[suit(c)]} fill={ink} /></Draw>}</Stack>
}

export default function Eights() {
  const [g, setG] = useState(deal), [rec, setRec] = useSaved('games', { won: 0, lost: 0 }), small = screen.narrow, act = f => setG(o => { const n = { ...o }; f(n); return n }), over = g.state === 'over'
  const mine = g.state === 'play' && !g.who && g.pick === null, can = mine && g.hands[0].some(c => ok(g, c)), winner = g.score.indexOf(Math.min(...g.score))
  useInterval(() => act(tick), g.state === 'play' && g.who ? 60 : null)
  useEffect(() => { if (over) setRec(winner ? { ...rec, lost: rec.lost + 1 } : { ...rec, won: rec.won + 1 }) }, [over])
  const play = c => mine && ok(g, c) && (eight(c) && g.hands[0].length > 1 ? act(n => { n.pick = c }) : act(n => lay(n, c, suit(c)))), call = s => g.pick !== null && act(n => { const c = n.pick; n.pick = null; lay(n, c, s) })
  const deck = () => { if (g.state === 'round') return setG(deal(g.score, g.first)); if (over) return setG(deal()); if (mine) act(n => (n.drew ? pass(n) : pull(n))) }
  useKey(['space', 'enter'], deck); ['s', 'h', 'd', 'c'].forEach((k, i) => useKey(k, () => call(i))); '1234567890'.split('').forEach((k, i) => useKey(k, () => { const l = g.hands[0].filter(c => ok(g, c)); if (l[i] !== undefined) play(l[i]) })); useKey('escape', () => act(n => { n.pick = null }))
  const hand = g.hands[0], w = small ? 58 : 104, rows = small ? Math.min(3, Math.ceil(hand.length / 7)) : 1, each = Math.ceil(hand.length / rows), room = screen.width - (small ? 28 : 120), step = Math.min(w + (small ? 6 : 12), (room - w) / Math.max(1, each - 1))
  const mineBox = <Col w="fill" gap={6} align="center">{Array.from({ length: rows }, (_, r) => { const l = hand.slice(r * each, r * each + each); return <Stack key={r} w={w + step * Math.max(0, l.length - 1)} h={w * 1.42 + (small ? 6 : 20)}>{l.map((c, i) => { const y = mine && ok(g, c) ? 0 : small ? 6 : 20; return <Col key={'c' + c} x={i * step} y={y} w={w} h={w * 1.42} motion="spring"><Card c={c} w={w} dim={mine && !ok(g, c)} onPress={() => play(c)} lift /></Col> })}</Stack> })}</Col>
  const Seat = ({ i }) => <Col gap={small ? 6 : 10} align={i === 2 ? 'end' : 'start'}><Row gap={10}><Text size={small ? 18 : 26} weight={g.who === i && g.state === 'play' ? 700 : 400}>{NAMES[i]}</Text><Text size={small ? 18 : 26} color="muted">{g.score[i]}</Text></Row><Row gap={small ? 2 : 4} wrap maxW={small ? 160 : 330} justify={i === 2 ? 'end' : 'start'}>{g.state === 'play' ? g.hands[i].map((_, k) => <Col key={k} w={small ? 11 : 20} h={small ? 17 : 30} radius={3} bg="#ffffff" opacity={g.who === i ? 1 : 0.55} />) : g.hands[i].slice(0, small ? 5 : 8).map(c => <Card key={c} c={c} w={small ? 30 : 40} />)}</Row></Col>
  const top = g.heap.at(-1), W = small ? 132 : 210, heap = <Stack w={W * 1.2} h={W * 1.5} align="center" justify="center">{g.heap.length > 1 && <Col x={W * 0.2} y={W * 0.06} w={W} h={W * 1.42} radius={W * 0.12} bg="#ffffff" opacity={0.35} />}<Card key={'t' + top} c={top} w={W} lift /></Stack>
  const pile = <Col w={small ? 92 : 140} h={small ? 131 : 199} radius={14} border="#ffffff" borderW={3} align="center" justify="center" gap={2} opacity={mine || g.state !== 'play' ? 1 : 0.5} onPress={deck} label="Take a card"><Text size={small ? 30 : 48} font="black" leading={1}>{g.state === 'play' ? (g.drew && mine ? 'Pass' : g.deck.length) : 'Go'}</Text><Text size={14}>{g.state === 'play' ? (g.drew && mine ? 'keep it' : 'take one') : over ? 'new game' : 'next deal'}</Text></Col>
  const calling = <Row w="fill" justify="center" gap={small ? 8 : 14}>{WORDS.map((n, s) => <Col key={n} w={small ? 76 : 116} h={small ? 92 : 130} radius={14} bg="#ffffff" align="center" justify="center" gap={8} onPress={() => call(s)} label={n}><Draw w={small ? 34 : 50} h={small ? 34 : 50} view={[24, 24]}><Path d={SUITS[s]} fill={INK[s]} /></Draw><Text size={14} weight={600} color={INK[s]}>{n}</Text></Col>)}</Row>
  const say = over ? (winner ? `${NAMES[winner]} has the fewest points` : 'You have the fewest points') : g.pick !== null ? 'Which suit now?' : mine ? (can ? 'Your turn' : g.drew ? 'Nothing fits, pass' : 'Nothing fits, take one') : g.said
  return (
    <Col w="fill" minH={screen.height} pad={small ? [14, 18] : [60, 36]} justify="between" align="center" bg={ROOM[g.suit]} motion="smooth">
      <Row w="fill" justify="between" align="start"><Seat i={1} /><Seat i={2} /></Row>
      {g.pick !== null ? calling : <Row w="fill" gap={small ? 18 : 44} align="center" justify="center">{pile}{heap}{!small && <Col w={140} align="center" gap={6}><Draw w={96} h={96} view={[24, 24]}><Path d={SUITS[g.suit]} fill="#ffffff" /></Draw><Text size={18} weight={600}>{WORDS[g.suit]}</Text></Col>}</Row>}
      <Col align="center" gap={2}><Text size={small ? 25 : 40} font="black" align="center" leading={1.15}>{say}</Text><Text size={15} color="muted" align="center">{over ? `Games won ${rec.won}, lost ${rec.lost}` : mine && !small ? 'Press a card, or 1 to 0 for those that fit. Space takes one' : g.pick !== null ? 'S, H, D or C' : g.said === say ? `${WORDS[g.suit]} in force` : g.said}</Text></Col>
      <Col w="fill" gap={small ? 8 : 12} align="center">{mineBox}<Text size={small ? 16 : 18}>{`You ${g.score[0]}, to ${END}`}</Text></Col>
    </Col>
  )
}
