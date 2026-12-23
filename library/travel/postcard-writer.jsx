export const page = { title: 'Postcard writer', icon: 'mail', about: 'Write cards, turn them, keep who had one', style: {
  dark: false, colors: { bg: '#8fb3a5', surface: '#fbf5e6', raised: '#7ea394', line: '#5f8677', text: '#1f2b27', muted: '#33524a', accent: '#c4412b', onAccent: '#fff6e8', bad: '#9c2414' },
  fonts: { body: 'type', title: 'hand' }, sizes: { sm: 14, md: 15 }, radius: { control: 3, card: 4 } } }
export const samples = { './cards': [
  { place: 'KESTREL BAY', to: 'Grandma Ilse', street: '4 Orchard Lane', town: 'Rosenau', words: 'The sea is cold and nobody minds. We swim before breakfast and then eat two of them. The lighthouse keeper let Ada press the button.', art: 0, sent: '' },
  { place: 'SIDI KARAM', to: 'Mirel and Jon', street: 'Kelter Street 18', town: 'Avel', words: 'Slept under more stars than I knew there were. Sand in everything, also in this envelope. Back on the ninth.', art: 1, sent: today(-3) }, { place: 'MONTE VELL', to: 'The office', street: 'Harbour House', town: 'Avel', words: '', art: 2, sent: '' }] }
const ART = [['#f2c14e', '#f78154', '#1f6f78', '#fdf0d5'], ['#e76f51', '#f4a261', '#7a2e39', '#ffe8c2'], ['#cfe8ef', '#5d8aa8', '#1d3557', '#ffffff'], ['#f6bd60', '#84a98c', '#344e41', '#fefae0'], ['#ffb4a2', '#b5838d', '#6d6875', '#fff1e6']]
// What is written on each front.
const INKS = ['#155059', '#4a131c', '#1d3557', '#2b4035', '#4b4654']

function Front({ c, w, h }) {
  const [a, b, d, e] = ART[c.art % 5], s = w / 100, y = h / s, n = Math.max(4, c.place.length)
  return (
    <Draw w={w} h={h} label={`Front: ${c.place}`}>
      <Rect x={0} y={0} w={w} h={h} fill={a} />
      {c.art % 5 === 0 && <><Circle cx={74 * s} cy={y * .36 * s} r={13 * s} fill={e} />{[0, 1, 2, 3, 4].map(i => <Path key={i} d={`M0 ${(y * .56 + i * 6) * s}` + Array.from({ length: 5 }, () => `q${5 * s} ${-4 * s} ${10 * s} 0t${10 * s} 0`).join('') + `V${h}H0Z`} fill={i % 2 ? d : b} />)}</>}
      {c.art % 5 === 1 && <><Circle cx={26 * s} cy={y * .32 * s} r={9 * s} fill={e} />
        <Path d={`M0 ${y * .62 * s}Q${30 * s} ${y * .4 * s} ${58 * s} ${y * .66 * s}T${w} ${y * .5 * s}V${h}H0Z`} fill={b} />
        <Path d={`M0 ${y * .84 * s}Q${36 * s} ${y * .58 * s} ${64 * s} ${y * .8 * s}T${w} ${y * .74 * s}V${h}H0Z`} fill={d} /></>}
      {c.art % 5 === 2 && <><Path d={`M0 ${h}L${30 * s} ${y * .3 * s}L${48 * s} ${y * .62 * s}L${66 * s} ${y * .2 * s}L${w} ${y * .8 * s}V${h}Z`} fill={b} />
        <Path d={`M${66 * s} ${y * .2 * s}L${57 * s} ${y * .41 * s}L${63 * s} ${y * .37 * s}L${68 * s} ${y * .44 * s}L${75.5 * s} ${y * .37 * s}ZM${30 * s} ${y * .3 * s}L${24 * s} ${y * .44 * s}L${30 * s} ${y * .41 * s}L${36.5 * s} ${y * .42 * s}Z`} fill={e} />
          <Rect x={0} y={y * .84 * s} w={w} h={h} fill={d} /></>}
      {c.art % 5 === 3 && [0, 1, 2, 3, 4, 5, 6].map(i => <Rect key={i} x={(4 + i * 14) * s} y={(y * .3 + (i * 17 % 23)) * s} w={9 * s} h={h} fill={i % 2 ? b : d} />)}
      {c.art % 5 === 4 && [0, 1, 2, 3].map(i => <Circle key={i} cx={(20 + i * 22) * s} cy={h} r={(30 - i * 4) * s} fill={[b, d, b, d][i]} opacity={0.9} />)}
      <Label x={w / 2} y={h * .2} anchor="center" base="middle" font="display" size={Math.min(20 * s, 150 / n * s)} color={INKS[c.art % 5]}>{c.place || 'WHERE?'}</Label>
        <Rect x={2.4 * s} y={2.4 * s} w={w - 4.8 * s} h={h - 4.8 * s} stroke={e} strokeW={0.8 * s} />
    </Draw>
  )
}

export default function Postcards() {
  const cards = useRecords('./cards'), small = screen.narrow
  const [at, setAt] = useState(null)
  const [back, setBack] = useState(true)
  const c = cards.get(at) ?? cards[0], W = small ? screen.width - 24 : Math.min(860, screen.width - 160, (screen.height - 230) * 1.5), H = small ? (back ? 540 : W / 1.45) : W / 1.5, set = k => v => cards.put(c.id, { [k]: v })
  const make = () => { setAt(cards.add({ place: '', to: '', street: '', town: '', words: '', art: cards.length % 5, sent: '' })); setBack(true) }, Half = small ? Col : Row
  const line = (k, hint, sm) => <Entry w="fill" h={small ? 40 : 46} size={sm ?? (small ? 25 : 30)} font="title" color="#1d3a6b" border="#c9bfa4" borderW={0} placeholder={hint} label={hint} value={c[k]} onChange={set(k)} />
  return (
    <Col w="fill" minH={screen.height} align="center" justify={small ? 'start' : 'center'} gap={small ? 18 : 28} pad={small ? 12 : 30}>
      {c ? back ? (
        <Half key={c.id} w={W} h={H} bg="surface" radius={3} pad={small ? 20 : 34} gap={small ? 14 : 30} align="stretch" shadow={{ y: 10, blur: 26, color: '#1f2b2755' }} enter="fade">
          <Col grow gap={8}><Entry w="fill" grow lines={small ? 7 : 9} size={small ? 25 : 31} font="title" color="#1d3a6b" placeholder="Write as you would say it" label="Message" value={c.words} onChange={set('words')} />
            <Text color={c.words.length > 260 ? 'bad' : 'muted'} size={12}>{260 - c.words.length} letters fit on a card</Text></Col>
          {!small && <Col w={2} h="fill" bg="#d8ceb4" />}
          <Col grow={!small} gap={small ? 2 : 4}>
            {!small && <Row w="fill" justify="end"><Stack w={92} h={112}><Front c={{ ...c, place: '·' }} w={92} h={112} />
              {!!c.sent && <Draw x={-60} y={8} w={150} h={90} clip={false}>{[0, 1, 2, 3].map(i => <Path key={i} d={`M0 ${50 + i * 9}q16 -9 32 0t32 0t32 0`} stroke="#1f2b27" strokeW={2.2} opacity={0.75} />)}<Circle cx={98} cy={40} r={32} stroke="#1f2b27" strokeW={2.2} opacity={0.75} />
              <Label x={98} y={45} anchor="center" size={14} weight={700}>{c.sent.slice(5)}</Label></Draw>}</Stack></Row>}
            {!small && <Space />}
            {[['to', 'To whom'], ['street', 'Street and number'], ['town', 'Town'], ['place', 'PLACE ON THE FRONT']].map(([k, hint]) => <Col key={k} w="fill" gap={0}>{line(k, hint, k === 'place' ? 18 : undefined)}<Col w="fill" h={1} bg="#a99d7f" /></Col>)}
          </Col>
        </Half>
      ) : <Col key={c.id + 'f'} w={W} h={H} radius={3} clip shadow={{ y: 10, blur: 26, color: '#1f2b2755' }} onPress={() => setBack(true)} label="Turn the card" enter="fade"><Front c={c} w={W} h={H} /></Col>
        : <Empty icon="mail" title="No cards on the table" action={<Button kind="primary" onPress={make}>Take a card</Button>} />}
      {c && <Row wrap justify="center" gap={8}><Button kind="primary" size="lg" icon="repeat" onPress={() => setBack(!back)}>Turn over</Button>
        <Button size="lg" kind="outline" icon="palette" label="Another picture" onPress={() => { set('art')((c.art + 1) % 5); setBack(false) }}>Picture</Button>
        <Button size="lg" kind="outline" icon={c.sent ? 'undo' : 'send'} off={!c.to} onPress={() => cards.put(c.id, { sent: c.sent ? '' : today() })}>{c.sent ? `Posted ${c.sent.slice(5)}` : 'Posted it'}</Button>
          <Button size="lg" kind="outline" icon="trash" label="Delete this card" onPress={() => { cards.remove(c.id); setAt(null) }} /></Row>}
      <Scroll dir="x" w={small ? 'fill' : W} gap={12} h={small ? 100 : 108}>{cards.map(q => <Col key={q.id} w={104} gap={4} onPress={() => { setAt(q.id); setBack(false) }} label={`Card to ${q.to || 'nobody yet'}`} opacity={q === c ? 1 : 0.7}><Col w={104} h={70} clip border={q === c ? 'text' : 'surface'} borderW={3}><Front c={q} w={100} h={66} /></Col>
        <Text size={12} lines={1} weight={q.sent ? 400 : 700}>{q.to || 'New card'}</Text></Col>)}
          <Stack w={104} h={70} border="line" borderW={2} align="center" justify="center" onPress={make} label="A new card"><Icon name="plus" /></Stack></Scroll>
    </Col>
  )
}
