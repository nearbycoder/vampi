export const page = { title: 'Split the bill', icon: 'receipt', about: 'Drop each dish on whoever ate it', style: {
  dark: false, colors: { bg: '#f9e3e6', surface: '#ffffff', raised: '#f3d3d8', line: '#e2b3ba', text: '#2a1117', muted: '#7c545d', accent: '#2a1117', onAccent: '#ffffff', bad: '#a8321f' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 14, card: 16 } } }
export const samples = {
  './people': [{ id: 'a', name: 'Mira', ink: '#ff5a5f' }, { id: 'b', name: 'Jonas', ink: '#ffb400' }, { id: 'c', name: 'Ada', ink: '#3a86c8' }, { id: 'd', name: 'Luis', ink: '#2a9d6f' }],
  './items': [{ name: 'Lamb shoulder', price: 48, who: ['a', 'b', 'c'] }, { name: 'Grilled octopus', price: 19, who: ['a', 'd'] }, { name: 'Baba ganoush', price: 9, who: ['a', 'b', 'c', 'd'] }, { name: 'Mushroom rice', price: 17, who: ['d'] }, { name: 'Bottle of red', price: 34, who: ['a', 'b'] }, { name: 'Lemonade', price: 5, who: ['c'] }, { name: 'Ice cream', price: 8, who: [] }, { name: 'Bread', price: 6, who: [] }] }
const INKS = ['#ff5a5f', '#ffb400', '#3a86c8', '#2a9d6f', '#f28a4b', '#8f6bd8', '#d6568f', '#6b7a3a'], money = n => n.toFixed(2), dark = c => !['#ffb400', '#f28a4b'].includes(c)

export default function Split() {
  const people = useRecords('./people'), items = useRecords('./items'), small = screen.narrow
  const [at, setAt] = useState(null)
  const [tip, setTip] = useSaved('tip', 10)
  const [round, setRound] = useSaved('round', false)
  const [text, setText] = useState('')
  const [name, setName] = useState('')
  const share = i => i.price / Math.max(1, i.who.length), has = p => items.filter(i => i.who.includes(p.id)), owes = p => { const n = has(p).reduce((a, i) => a + share(i), 0) * (1 + tip / 100); return round ? Math.ceil(n) : n }
  const all = items.reduce((a, i) => a + i.price, 0), open = items.filter(i => !i.who.length), most = Math.max(1, ...people.map(p => has(p).reduce((a, i) => a + share(i), 0))), high = small ? 236 : Math.max(240, screen.height - 420)
  const give = p => { const i = items.get(at); if (i) items.put(at, { who: i.who.includes(p.id) ? i.who.filter(x => x !== p.id) : [...i.who, p.id] }) }
  const add = () => { const m = text.trim().match(/^(.*?)\s+([\d.,]+)$/); if (m) { setAt(items.add({ name: m[1], price: parseFloat(m[2].replace(',', '.')) || 0, who: [] })); setText('') } }
  const join = () => { if (name.trim() && !people.some(p => p.name === name.trim())) people.add({ name: name.trim(), ink: INKS[people.length % INKS.length] }); setName('') }
  const leave = p => { items.forEach(i => i.who.includes(p.id) && items.put(i.id, { who: i.who.filter(x => x !== p.id) })); people.remove(p.id) }
  const one = items.get(at), Flow = small ? Col : Row, gap = small ? 6 : 14
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" align="end" gap={gap} pad={small ? [10, 16, 0, 10] : [48, 36, 0, 48]} grow>
        {people.map(p => { const mine = has(p), on = one?.who.includes(p.id); return (
          <Col key={p.id} grow gap={0} onPress={() => give(p)} label={`${p.name} owes ${money(owes(p))}`} justify="end">
            <Row w="fill" gap={4}><Text grow size={small ? 15 : 19} weight={600} lines={1}>{p.name}</Text>{!small && <Icon name="close" size={14} color="muted" label={`${p.name} leaves`} onPress={() => leave(p)} />}</Row>
            <Text size={people.length > 5 || small ? 24 : 44} weight={600} leading={1.15} track={-1} lines={1}>{round ? owes(p) : money(owes(p))}</Text>
            <Space h={8} />
            <Col w="fill" minH={56} radius={[14, 14, 0, 0]} clip gap={2} bg={on ? 'text' : 'raised'} justify="end" border={one ? (on ? 'text' : p.ink) : undefined} borderW={3} motion="smooth">
              {mine.map(i => { const h = Math.max(30, share(i) / most * high); return <Col key={i.id} w="fill" h={h} pad={[small ? 6 : 12, 4]} bg={i.id === at ? 'text' : p.ink} motion="smooth" onPress={() => at && at !== i.id ? give(p) : setAt(at === i.id ? null : i.id)} label={`${i.name}, ${p.name}`}><Text size={small ? 11.5 : 14} weight={600} lines={1} color={i.id === at || dark(p.ink) ? '#ffffff' : '#2a1117'}>{i.name}</Text>{h > 48 && <Text size={small ? 11.5 : 13} color={i.id === at || dark(p.ink) ? '#ffffff' : '#2a1117'}>{money(share(i))}</Text>}</Col> })}
            </Col>
          </Col>) })}
        {!people.length && <Empty icon="users" title="Who was at the table?" />}
      </Row>
      <Col w="fill" bg="surface" pad={small ? [16, 18] : [48, 26]} gap={small ? 14 : 18}>
        <Row w="fill" gap={8} minH={44} wrap>
          {one ? <><Text size={small ? 17 : 20} weight={600} grow minW={200}>{one.name}, {money(one.price)}. Tap everyone who had some.</Text><Button onPress={() => items.put(at, { who: people.map(p => p.id) })}>All of us</Button><Button kind="danger" icon="trash" label={`Remove ${one.name}`} onPress={() => { items.remove(at); setAt(null) }} /><Button kind="primary" onPress={() => setAt(null)}>Done</Button></>
            : open.length ? <><Text size={small ? 17 : 20} weight={600} w={small ? 340 : undefined}>Nobody has claimed</Text>{open.map(i => <Row key={i.id} h={42} gap={10} pad={[14, 0]} radius="control" border="text" borderW={2} onPress={() => setAt(i.id)}><Text weight={600}>{i.name}</Text><Text color="muted">{money(i.price)}</Text></Row>)}</>
            : <Text size={small ? 17 : 20} weight={600}>{items.length ? 'Everything has an owner' : 'Type the bill in, line by line'}</Text>}
        </Row>
        <Flow w="fill" gap={small ? 12 : 16} align={small ? 'stretch' : 'center'}>
          <Input grow={!small} placeholder="Dish and price: Falafel 7.50" value={text} onChange={setText} onEnter={add} end={<Icon name="plus" size={18} label="Add the dish" onPress={add} />} />
          <Input w={small ? undefined : 170} placeholder="Another person" value={name} onChange={setName} onEnter={join} end={<Icon name="plus" size={18} label="Add the person" onPress={join} />} />
          <Row gap={12}><Text>Tip {tip}%</Text><Stepper value={tip} min={0} max={30} step={1} onChange={setTip} /><Switch checked={round} onChange={setRound}>Round up</Switch></Row>
          <Text size={18} weight={600}>{money(all * (1 + tip / 100))}</Text>
        </Flow>
      </Col>
    </Col>
  )
}
