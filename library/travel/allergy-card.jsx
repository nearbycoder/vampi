export const page = { title: 'Allergy card', icon: 'utensils', about: 'What you cannot eat, in the waiter’s language', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f1efed', line: '#d4d0cc', text: '#111111', muted: '#6a6561', accent: '#d8232a', onAccent: '#ffffff', bad: '#b3171d' },
  fonts: { body: 'sans', title: 'condensed' }, radius: { control: 6, card: 6 } } }
export const samples = { './cards': [{ name: 'Mira', cannot: ['nuts', 'peanut'], grave: true, note: '' }, { name: 'Jonas', cannot: ['gluten', 'milk'], grave: false, note: '' }] }
// Each language: cannot eat, the opening for a grave allergy, the question, thanks, and the foods in the order of FOODS.
const FOODS = ['gluten', 'milk', 'egg', 'nuts', 'peanut', 'fish', 'shellfish', 'soy', 'sesame', 'meat', 'pork', 'alcohol'],
  ENGLISH = ['Wheat, gluten', 'Milk', 'Egg', 'Nuts', 'Peanut', 'Fish', 'Shellfish', 'Soy', 'Sesame', 'Meat', 'Pork', 'Alcohol']
const TONGUE = {
  Italian: ['Non posso mangiare', 'Ho una grave allergia a', 'C’è in questo piatto?', 'Grazie', 'grano e glutine|latte|uova|frutta a guscio|arachidi|pesce|crostacei, molluschi|soia|sesamo|carne|maiale|alcol'],
  Spanish: ['No puedo comer', 'Tengo una alergia grave a', '¿Lo lleva este plato?', 'Gracias', 'trigo y gluten|leche|huevo|frutos secos|cacahuete|pescado|marisco|soja|sésamo|carne|cerdo|alcohol'],
  French: ['Je ne peux pas manger', 'Allergie grave :', 'Y en a-t-il dans ce plat ?', 'Merci', 'blé et gluten|lait|œufs|fruits à coque|arachides|poisson|crustacés, mollusques|soja|sésame|viande|porc|alcool'],
  German: ['Ich darf nicht essen:', 'Schwere Allergie gegen', 'Ist das in diesem Gericht?', 'Danke', 'Weizen, Gluten|Milch|Ei|Nüsse|Erdnüsse|Fisch|Schalentiere|Soja|Sesam|Fleisch|Schwein|Alkohol'],
  Portuguese: ['Não posso comer', 'Tenho uma alergia grave a', 'Este prato tem?', 'Agradeço muito', 'trigo e glúten|leite|ovos|frutos secos|amendoim|peixe|marisco|soja|sésamo|carne|porco|álcool'],
  Dutch: ['Ik mag niet eten:', 'Ernstige allergie voor', 'Zit dit in dit gerecht?', 'Dank u', 'tarwe, gluten|melk|ei|noten|pinda|vis|schaal- en schelpdieren|soja|sesam|vlees|varken|alcohol'],
}

export default function Allergy() {
  const cards = useRecords('./cards'), small = screen.narrow
  const [who, setWho] = useSaved('who', 's1')
  const [tongue, setTongue] = useSaved('tongue', 'Italian')
  const [show, setShow] = useState(false)
  const [name, setName] = useState('')
  const card = cards.get(who) ?? cards[0], [plain, grave, ask, thanks, list] = TONGUE[tongue],
    words = list.split('|'), said = card ? FOODS.map((f, i) => card.cannot.includes(f) && words[i]).filter(Boolean) : []
  useKey('escape', () => setShow(false))
  const W = show || small ? screen.width : screen.width - 400,
    longest = Math.max(4, ...said.map(s => s.length)),
    size = Math.min((W - (small ? 40 : 112)) / longest / .47, (screen.height - 330) / Math.max(1, said.length) / 1, small ? 104 : 190)
  const add = () => { if (name.trim()) setWho(cards.add({ name: name.trim(), cannot: [], grave: false, note: '' })); setName('') }
  const flip = f => cards.put(card.id, { cannot: card.cannot.includes(f) ? card.cannot.filter(x => x !== f) : [...card.cannot, f] })
  const face = card && (
    <Col w={W} minH={show || !small ? screen.height : 470} bg={card.grave ? 'accent' : '#ffd84a'} pad={small ? [20, 24] : [56, 44]} gap={small ? 16 : 24} onPress={() => setShow(!show)} label={show ? 'Close the card' : 'Show it full screen'} motion="smooth">
      <Text size={small ? 24 : 34} weight={600} leading={1.15} color={card.grave ? '#ffffff' : 'text'}>{card.grave ? grave : plain}</Text>
      <Col grow justify="center" gap={0}>
        {said.map(s => <Text key={s} font="title" weight={600} size={size} leading={0.98} color={card.grave ? '#ffffff' : 'text'}>{s}</Text>)}
        {!said.length && <Text size={22} color={card.grave ? '#ffffff' : 'text'}>Choose what {card.name} cannot eat.</Text>}
      </Col>
      <Text size={small ? 24 : 34} weight={600} leading={1.15} color={card.grave ? '#ffffff' : 'text'}>{ask}</Text>
      <Row w="fill"><Text grow size={17} color={card.grave ? '#ffffff' : 'text'}>{card.note || thanks}</Text>
        <Icon name={show ? 'minimize' : 'maximize'} size={22} color={card.grave ? '#ffffff' : 'text'} /></Row>
    </Col>
  )
  if (show && card) return face
  return (
    <Row w="fill" wrap={small} align="start">
      {face}
      <Col w={small ? screen.width : 400} pad={small ? 20 : 36} gap={28}>
        <Row wrap gap={6}>{Object.keys(TONGUE).map(t => <Button key={t} kind={t === tongue ? 'primary' : 'plain'} onPress={() => setTongue(t)}>{t}</Button>)}</Row>
        <Col gap={12}>
          <Row wrap gap={18}>{cards.map(c => <Text key={c.id} size={20} weight={600} color={c === card ? 'text' : 'muted'} underline={c === card} onPress={() => setWho(c.id)}>{c.name}</Text>)}</Row>
          {card && <Grid cols={2} gap={6}>{FOODS.map((f, i) => { const on = card.cannot.includes(f); return <Row key={f} h={small ? 48 : 44} pad={[12, 0]} gap={8} radius={6} bg={on ? 'text' : 'raised'} onPress={() => flip(f)} label={ENGLISH[i]} motion="smooth"><Text grow weight={600} color={on ? 'bg' : 'text'}>{ENGLISH[i]}</Text>
            {on && <Icon name="close" size={16} color="bg" />}</Row> })}</Grid>}
        </Col>
        {card && <><Switch checked={card.grave} onChange={grave => cards.put(card.id, { grave })}>Grave: traces are enough</Switch>
          <Input label="Note for the kitchen" placeholder="A note for the kitchen, in their words" value={card.note} onChange={note => cards.put(card.id, { note })} /></>}
        <Row w="fill" gap={8}><Input grow placeholder="Card for someone else" value={name} onChange={setName} onEnter={add} />
          {card && <Button h={small ? 44 : 36} kind="quiet" icon="trash" label={`Delete the card of ${card.name}`} onPress={() => cards.remove(card.id)} />}</Row>
      </Col>
    </Row>
  )
}
