export const page = { title: 'Goes with', icon: 'planet', about: 'Hold two things, see what joins them', style: {
  dark: true, colors: { bg: '#0b1410', surface: '#14211b', raised: '#1e3027', line: '#2c4238', text: '#eef7ee', muted: '#8ea99a', accent: '#d7ff5e', onAccent: '#0b1410' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 999, card: 18 } } }

const KIND = { Fruit: '#ff8fa3', Root: '#ffb35c', Green: '#9be36b', Herb: '#4fd6a0', Dairy: '#fff0b8', Spice: '#ff7a4a', Sea: '#6fc7ff', Meat: '#e0687a', Nut: '#d3a67a', Sweet: '#c9a0ff' }
const THINGS = 'Apple:Fruit Lemon:Fruit Strawberry:Fruit Tomato:Fruit Orange:Fruit Pear:Fruit Beetroot:Root Carrot:Root Potato:Root Garlic:Root Fennel:Green Pea:Green Cabbage:Green Mushroom:Green Asparagus:Green Basil:Herb Mint:Herb Dill:Herb Thyme:Herb Sage:Herb Butter:Dairy Goat_cheese:Dairy Blue_cheese:Dairy Yoghurt:Dairy Cumin:Spice Ginger:Spice Black_pepper:Spice Cardamom:Spice Chilli:Spice Salmon:Sea Anchovy:Sea Prawn:Sea Lamb:Meat Pork:Meat Chicken:Meat Walnut:Nut Almond:Nut Hazelnut:Nut Chocolate:Sweet Honey:Sweet'.split(' ').map(t => { const [n, k] = t.replace('_', ' ').split(':'); return { n, k } })
const PAIRS = `Apple: Pork, Blue cheese, Walnut, Cabbage, Cardamom, Honey, Sage, Fennel, Butter
Lemon: Salmon, Chicken, Fennel, Thyme, Asparagus, Prawn, Mint, Almond, Garlic, Potato, Goat cheese, Dill
Strawberry: Basil, Black pepper, Chocolate, Mint, Almond, Yoghurt, Cardamom
Tomato: Basil, Garlic, Anchovy, Prawn, Chilli, Lamb, Goat cheese, Black pepper, Thyme
Orange: Fennel, Chocolate, Beetroot, Carrot, Cardamom, Almond, Prawn, Honey
Pear: Blue cheese, Walnut, Ginger, Chocolate, Honey, Pork, Hazelnut, Cardamom
Beetroot: Goat cheese, Dill, Walnut, Anchovy, Yoghurt, Cumin, Chocolate, Thyme
Carrot: Cumin, Ginger, Yoghurt, Honey, Butter, Hazelnut, Dill, Thyme
Potato: Butter, Garlic, Anchovy, Dill, Sage, Cumin, Lamb, Mint, Yoghurt
Garlic: Lamb, Chicken, Prawn, Mushroom, Thyme, Chilli, Anchovy, Yoghurt, Ginger
Fennel: Pork, Salmon, Anchovy, Prawn, Almond, Butter
Pea: Mint, Butter, Lamb, Prawn, Pork, Dill, Goat cheese
Cabbage: Pork, Anchovy, Butter, Cumin, Chilli, Ginger
Mushroom: Thyme, Butter, Chicken, Sage, Walnut, Blue cheese, Black pepper, Hazelnut
Asparagus: Butter, Anchovy, Almond, Hazelnut, Goat cheese, Salmon
Basil: Garlic, Goat cheese, Chicken, Almond, Mint
Mint: Lamb, Yoghurt, Chocolate, Chilli, Cumin
Dill: Salmon, Yoghurt, Butter
Thyme: Lamb, Chicken, Goat cheese, Honey, Butter
Sage: Butter, Pork, Chicken, Walnut, Hazelnut
Butter: Salmon, Anchovy, Honey, Almond, Prawn, Chocolate
Goat cheese: Honey, Walnut, Black pepper, Hazelnut
Blue cheese: Honey, Walnut, Black pepper
Yoghurt: Honey, Cumin, Lamb, Cardamom, Almond
Cumin: Lamb, Chicken, Chilli, Pork
Ginger: Honey, Chocolate, Pork, Prawn, Chicken, Chilli, Salmon, Cardamom
Black pepper: Chocolate, Salmon, Lamb
Cardamom: Chocolate, Almond, Honey, Chicken
Chilli: Chocolate, Prawn, Pork
Anchovy: Lamb
Almond: Chocolate, Honey, Chicken
Hazelnut: Chocolate, Honey
Walnut: Honey, Chocolate`
const LINKS = PAIRS.split('\n').flatMap(l => { const [a, rest] = l.split(': '); return rest.split(', ').map(b => [a, b]) }), of = n => LINKS.flatMap(([a, b]) => a === n ? [b] : b === n ? [a] : [])

export default function Pairs() {
  const [held, setHeld] = useSaved('held', ['Beetroot'])
  const [kept, setKept] = useSaved('kept', [['Pear', 'Blue cheese', 'Walnut'], ['Fennel', 'Orange', 'Prawn']])
  const small = screen.narrow, S = small ? screen.width - 8 : Math.min(740, screen.height - 40), c = S / 2, rim = c - (small ? 58 : 92)
  const place = i => { const a = i / THINGS.length * Math.PI * 2 - Math.PI / 2; return [c + Math.cos(a) * rim, c + Math.sin(a) * rim, a * 180 / Math.PI] }
  const at = n => place(THINGS.findIndex(t => t.n === n)), fits = held.length ? held.map(of).reduce((a, b) => a.filter(x => b.includes(x))).filter(x => !held.includes(x)) : [], ink = n => KIND[THINGS.find(t => t.n === n).k]
  const press = n => setHeld(held.includes(n) ? held.filter(x => x !== n) : [...held, n].slice(-4)), tap = e => { const a = (Math.atan2(e.y - e.h / 2, e.x - e.w / 2) * 180 / Math.PI + 450) % 360; if (Math.hypot(e.x - e.w / 2, e.y - e.h / 2) > rim * 0.72) press(THINGS[Math.round(a / 360 * THINGS.length) % THINGS.length].n) }
  const best = [...fits].sort((a, b) => of(b).length - of(a).length), same = kept.some(k => k.join() === held.join()), Flow = small ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={small ? 10 : 50} pad={small ? [4, 12, 28, 4] : [40, 20]}>
      <Draw w={S} h={S} onPress={tap} cursor="pointer" label="Tap a name to hold it">
        {LINKS.filter(([a, b]) => !(held.includes(a) || held.includes(b))).map(([a, b]) => { const [x, y] = at(a), [u, v] = at(b); return <Path key={a + b} d={`M${x.toFixed(0)} ${y.toFixed(0)}Q${c} ${c} ${u.toFixed(0)} ${v.toFixed(0)}`} stroke="line" strokeW={0.7} opacity={0.7} /> })}
        {held.flatMap(h => of(h).map(o => { const [x, y] = at(h), [u, v] = at(o), all = fits.includes(o); return <Path key={h + '>' + o} d={`M${x.toFixed(0)} ${y.toFixed(0)}Q${c} ${c} ${u.toFixed(0)} ${v.toFixed(0)}`} stroke={ink(h)} strokeW={all ? 2.6 : 1} opacity={all ? 1 : 0.4} /> }))}
        {THINGS.map((t, i) => { const [x, y, a] = place(i), on = held.includes(t.n), fit = fits.includes(t.n), rad = a * Math.PI / 180, gap = (small ? 8 : 13) + (Math.abs(Math.cos(rad)) < 0.2 && i % 2 ? 13 : 0), right = Math.cos(rad) >= -0.001
          return <Fragment key={t.n}><Circle cx={x} cy={y} r={on ? (small ? 7 : 10) : fit ? (small ? 5 : 7) : 3} fill={KIND[t.k]} opacity={on || fit || !held.length ? 1 : 0.4} motion="spring" />
            {(!small || on || fit || !held.length && i % 2 === 0) && <Label x={x + Math.cos(rad) * (gap + (on ? 4 : 0))} y={y + Math.sin(rad) * (gap + 5)} anchor={Math.abs(Math.cos(rad)) < 0.13 ? 'center' : right ? 'start' : 'end'} base="middle" size={small ? 11 : on ? 17 : fit ? 14.5 : 12.5} weight={on || fit ? 600 : 400} color={on ? 'accent' : fit ? 'text' : 'muted'}>{t.n}</Label>}</Fragment> })}
        {!held.length && <Label x={c} y={c} anchor="center" size={18} color="muted">Tap a name on the ring</Label>}
      </Draw>
      <Col w={small ? 'fill' : 330} gap={small ? 14 : 22} pad={small ? [12, 0] : 0}>
        <Text size={small ? 28 : 38} weight={600} leading={1.1} track={-1}>{held.length ? held.join(' + ') : 'Start anywhere'}</Text>
        <Text color="muted" leading={1.5}>{!held.length ? 'Forty things, and what they are good with.' : fits.length ? `${fits.length} ${fits.length === 1 ? 'thing goes' : 'things go'} with ${held.length > 1 ? 'all of it' : 'it'}. Tap one to add it.` : 'Nothing here ties these together. Let one go.'}</Text>
        <Row w="fill" gap={8} wrap>{best.map(n => <Row key={n} h={40} gap={8} pad={[14, 0]} radius="pill" bg="surface" border="line" onPress={() => press(n)} hover={{ bg: 'raised' }}><Col w={8} h={8} radius={4} bg={ink(n)}><Text> </Text></Col><Text weight={500}>{n}</Text></Row>)}</Row>
        {held.length > 0 && <Row gap={8}><Button kind="primary" size="lg" off={held.length < 2 || same} onPress={() => setKept([held, ...kept].slice(0, 12))}>{same ? 'Kept' : 'Keep this'}</Button><Button kind="quiet" size="lg" onPress={() => setHeld([])}>Let go</Button></Row>}
        {kept.length > 0 && <Col gap={0} border="line" borders="t" pad={[12, 0, 0, 0]}>{kept.slice(0, 6).map((k, i) => <Row key={k.join()} w="fill" h={40} gap={8} onPress={() => setHeld(k)} label={k.join(', ')}><Row gap={4} w={44}>{k.map(n => <Col key={n} w={8} h={8} radius={4} bg={ink(n)}><Text> </Text></Col>)}</Row><Text grow lines={1}>{k.join(', ')}</Text><Icon name="trash" size={14} color="muted" label="Forget it" onPress={() => setKept(kept.filter((_, n) => n !== i))} /></Row>)}</Col>}
      </Col>
    </Flow>
  )
}
