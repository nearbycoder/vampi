export const page = { title: 'Road bingo', icon: 'grid', about: 'A card for every seat in the back', style: {
  dark: false, colors: { bg: '#f7efdc', surface: '#fffaf0', raised: '#e7dcc0', line: '#1d4b4f', text: '#173a3d', muted: '#5c7271', accent: '#dd4b39', onAccent: '#fff8ec', good: '#1f6d52', bad: '#b0301f' },
  fonts: { body: 'slab', title: 'display' }, sizes: { sm: 15, md: 17, lg: 20 },
    radius: { control: 24, card: 12 }, line: 2 } }
const THINGS = 'Red lorry:truck|Tractor:hammer|Church tower:building|Bridge over water:wave|Horse:paw|Motorbike:bike|Train beside you:train|Plane overhead:plane|Boat on a trailer:ship|Tent on a roof:tent|Windmill:wind|Tunnel:moon|Someone asleep:bed|Flag:flag|Castle:crown|Hay bales:sun|Bike on a car:bike|Police car:shield|Ice cream sign:cup|Dog in a car:paw|Lake:drop|Snow on a hill:snow|Foreign plate:globe|Digger:wrench|City bus:bus|Yellow car:car|Roundabout with art:compass|Coffee sign:coffee|Rainbow:umbrella|Lighthouse:lamp|Scarecrow:user|Camel or cow:leaf|Fire engine:flame|Fruit stand:apple|Graffiti:brush|Waving stranger:smile'.split('|').map(s => s.split(':'))
export const samples = { './cards': [{ name: 'Ada', seed: 3, hit: [2, 6, 7, 12, 17, 18, 20, 22] },
  { name: 'Jonah', seed: 11, hit: [0, 5, 10, 12, 13, 21] }], './own': [] }
const rnd = (s, i) => Math.abs(Math.sin(s * 91.17 + i * 47.77) * 43758.5453) % 1,
  LINES = [...[0, 1, 2, 3, 4].flatMap(i => [[0, 1, 2, 3, 4].map(k => i * 5 + k),
    [0, 1, 2, 3, 4].map(k => i + k * 5)]),
      [0, 6, 12, 18, 24], [4, 8, 12, 16, 20]]

export default function Bingo() {
  const cards = useRecords('./cards'),
    own = useRecords('./own'), small = screen.narrow
  const [who, setWho] = useSaved('who', 's1')
  const [name, setName] = useState('')
  const [thing, setThing] = useState('')
  const c = cards.get(who) ?? cards[0],
    pool = [...own.map(o => [o.name, 'star']), ...THINGS]
  // A card is its number: the same number always deals the same twenty-four things. Your own come first.
  const deal = s => { const l = pool.map((t, i) => ({ t, at: rnd(s, i) - (i < own.length ? 1 : 0) })).sort((a, b) => a.at - b.at).slice(0, 24).map((t, i) => ({ t: t.t, at: rnd(s + 5, i) })).sort((a, b) => a.at - b.at).map(x => x.t); l.splice(12, 0, ['Free', 'heart']); return l }
  const face = c ? deal(c.seed) : [], hits = x => new Set([12, ...x.hit]),
    mine = c ? hits(c) : new Set(),
      won = x => LINES.filter(l => l.every(i => hits(x).has(i))),
    lines = c ? won(c) : [], inLine = new Set(lines.flat()),
      short = LINES.map(l => l.filter(i => !mine.has(i))).filter(l => l.length === 1)[0]
  const S = small ? (screen.width - 24) / 5 : Math.min(142, (screen.height - 90) / 5, (screen.width - 420) / 5)
  const tap = i => { if (i === 12 || !c) return; const was = lines.length, hit = mine.has(i) ? c.hit.filter(x => x !== i) : [...c.hit, i]; cards.put(c.id, { hit }); if (won({ hit }).length > was) app.notify(`${c.name} has a line`) }
  const seat = () => { if (name.trim()) setWho(cards.add({ name: name.trim(),
    seed: 1 + Math.floor(now() / 1000) % 9973 + cards.length, hit: [] })); setName('') }
  return (
    <Row w="fill" minH={screen.height} wrap={small} justify="center" align={small ? 'start' : 'center'} gap={small ? 18 : 56} pad={small ? 12 : 30}>
      <Col w={small ? 'fill' : 280} gap={small ? 12 : 26} pad={small ? 4 : 0}>
        <Text font="title" size={small ? 52 : 92} leading={1.02} upper color={lines.length ? 'accent' : 'text'}>{!c ? 'Bingo' : lines.length > 1 ? `${lines.length} lines` : lines.length ? 'Bingo!' : c.name}</Text>
        <Text size={small ? 17 : 21} leading={1.35}>{!c ? 'Give someone a card.' : lines.length ? `${c.name} got there with ${mine.size - 1} things seen.` : short ? `One away: ${face[short[0]][0].toLowerCase()}.` : `${c.name} has seen ${mine.size - 1} of 24.`}</Text>
        {!small && <Side {...{ cards, c, setWho, won, name, setName, seat, thing, setThing, own, small }} />}
      </Col>
      {c && <Col w={S * 5} border="line" borderW={small ? 2 : 4} radius={small ? 10 : 18} clip bg="surface">
        {[0, 1, 2, 3, 4].map(r => <Row key={r} gap={0} border="line" borders={r ? 't' : ''} borderW={r ? 2 : 0}>{[0, 1, 2, 3, 4].map(k => { const i = r * 5 + k, [t, icon] = face[i], on = mine.has(i), gold = inLine.has(i), w = S - (small ? .8 : 1.6)
          return <Stack key={k} w={w} h={small ? S * 1.24 : S - 2} border="line" borders={k ? 'l' : ''} borderW={k ? 2 : 0} align="center" justify="center" bg={gold ? '#f4c64e' : (r + k) % 2 ? 'surface' : 'raised/45'} onPress={() => tap(i)} label={`${t}${on ? ', seen' : ''}`} motion="smooth">
            <Col align="center" justify="center" gap={small ? 4 : 9} pad={[small ? 3 : 8, 0]}><Icon name={icon} size={small ? 22 : 36} stroke={small ? 1.6 : 1.3} color={on ? 'accent' : 'text'} />
              <Text size={small ? 11.5 : 15} weight={600} leading={1.12} align="center" lines={3}>{t}</Text></Col>
            {on && <Draw x={0} y={0} w={w} h={small ? S * 1.24 : S - 2}><Circle cx={w / 2} cy={(small ? S * 1.24 : S) / 2} r={S * .43} stroke="accent" strokeW={small ? 4 : 7} opacity={0.75} /></Draw>}</Stack> })}</Row>)}
      </Col>}
      {small && <Col w="fill" pad={4}><Side {...{ cards, c, setWho, won, name, setName, seat, thing, setThing, own, small }} /></Col>}
    </Row>
  )
}
function Side({ cards, c, setWho, won, name, setName, seat, thing, setThing, own, small }) {
  const high = small ? 44 : 38
  return <Col gap={12}>
    <Row wrap gap={8}>{cards.map(x => <Row key={x.id} h={high} pad={[14, 0]} gap={7} radius={22} border="line" borderW={2} bg={x === c ? 'line' : undefined} onPress={() => setWho(x.id)} label={`Card of ${x.name}`}><Text weight={700} color={x === c ? 'bg' : 'text'}>{x.name}</Text>
      {won(x).length > 0 && <Icon name="trophy" size={15} color={x === c ? 'bg' : 'accent'} />}</Row>)}</Row>
    <Input placeholder="A card for…" value={name} onChange={setName} onEnter={seat} />
    <Input placeholder="Add your own thing to spot" value={thing} onChange={setThing} onEnter={() => { if (thing.trim()) own.add({ name: thing.trim() }); setThing('') }} />
    {own.length > 0 && <Row wrap gap={10}>{own.map(o => <Text key={o.id} color="muted" strike={false} onPress={() => own.remove(o.id)} label={`Remove ${o.name}`} tip="Press to remove">{o.name} ×</Text>)}</Row>}
    {c && <Row gap={8} wrap><Button icon="shuffle" kind="primary" onPress={() => cards.put(c.id, { seed: c.seed + 17, hit: [] })}>New card</Button>
      <Button kind="quiet" icon="trash" label={`Remove the card of ${c.name}`} onPress={() => cards.remove(c.id)} /></Row>}
  </Col>
}
