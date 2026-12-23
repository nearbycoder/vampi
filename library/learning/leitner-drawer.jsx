export const page = { title: 'Card drawer', icon: 'layers', about: 'Word cards that come back just before you forget them', style: {
  dark: true, colors: { bg: '#1d332d', surface: '#263f38', raised: '#2f4b43', line: '#46635a', text: '#f4ecd8', muted: '#a9bcb0', accent: '#d9a441', onAccent: '#241a06', good: '#9fd0a8', bad: '#f0927c' },
  fonts: { body: 'grotesk', title: 'type' }, radius: { control: 3, card: 4 } } }

const EVERY = [1, 2, 4, 9, 21]
const C = (front, back, box, due) => ({ front, back, box, due: today(due) })
export const samples = { './cards': [
  C('o guarda-chuva', 'umbrella', 1, 0), C('devagar', 'slowly', 2, 0), C('emprestar', 'to lend', 1, 0), C('a chave', 'key', 3, 0), C('o troco', 'change, money given back', 1, 0),
  C('amanhã', 'tomorrow', 5, 6), C('a janela', 'window', 4, 3), C('cedo', 'early', 4, 5), C('o andar', 'floor, storey', 2, 1), C('a colher', 'spoon', 3, 2), C('apanhar', 'to catch, to pick up', 1, 0),
  C('a saudade', 'longing for someone or something absent', 3, 0), C('o pão', 'bread', 5, 14), C('esquecer', 'to forget', 2, 1), C('barato', 'cheap', 4, 1), C('a rua', 'street', 5, 11)] }

const PAPER = '#fbf5e6', INK = '#2a2620'

// The drawer from above: the cards stand on edge between five tabbed dividers.
function Drawer({ cards, box, onBox }) {
  return (
    <Draw w="fill" h={screen.narrow ? 170 : 214} label="The drawer">
      {({ w, h }) => {
        const each = (w - 28) / 5
        return (
          <>
            <Rect x={0} y={26} w={w} h={h - 26} r={5} fill="#8a5a2e" />
            <Rect x={9} y={35} w={w - 18} h={h - 44} r={2} fill="#4c2f15" />
            {EVERY.map((d, i) => {
              const x = 14 + i * each, all = cards.filter(c => c.box === i + 1), due = all.filter(c => c.due <= today()).length, on = box === i + 1
              const gap = Math.min(screen.narrow ? 7 : 16, (each - 26) / Math.max(1, all.length))
              return (
                <Fragment key={d}>
                  <Rect x={x} y={18} w={each - 8} h={24} r={4} fill={on ? '#d9a441' : '#e4cfa3'} onPress={() => onBox(on ? null : i + 1)} />
                  <Rect x={x} y={34} w={7} h={h - 48} fill={on ? '#d9a441' : '#e4cfa3'} />
                  <Label x={x + (each - 8) / 2} y={30} anchor="center" base="middle" size={screen.narrow ? 11 : 13} weight={600} color={INK}>{screen.narrow ? d + ' d' : d === 1 ? 'Every day' : `Every ${d} days`}</Label>
                  {all.map((c, j) => <Rect key={c.id} x={x + 11 + j * gap} y={48 + (j % 3) * 2} w={Math.max(2, Math.min(9, gap - 2))} h={h - 66 - (j % 3) * 2} fill={c.due <= today() ? '#fbf5e6' : '#b9a27c'} motion="smooth" />)}
                  {due > 0 && <><Circle cx={x + each - 20} cy={h - 26} r={11} fill="#c8452e" /><Label x={x + each - 20} y={h - 26} anchor="center" base="middle" size={12} weight={700} color="#ffffff">{due}</Label></>}
                </Fragment>
              )
            })}
          </>
        )
      }}
    </Draw>
  )
}

export default function CardDrawer() {
  const cards = useRecords('./cards')
  const [open, setOpen] = useState(false)
  const [adding, setAdding] = useState(false)
  const [box, setBox] = useState(null)
  const [front, setFront] = useState('')
  const [back, setBack] = useState('')
  const [done, setDone] = useSaved('done', {})
  const due = cards.by('box').filter(c => c.due <= today()), card = due[0], count = done[today()] ?? 0
  const next = cards.by('due')[0], wait = next ? Math.round((new Date(next.due) - new Date(today())) / 864e5) : 0
  const answer = right => {
    if (!card || !open) return
    const to = right ? Math.min(5, card.box + 1) : 1
    cards.put(card.id, { box: to, due: today(EVERY[to - 1]) })
    setDone({ ...done, [today()]: count + 1 }); setOpen(false)
  }
  const add = () => { if (front.trim() && back.trim()) { cards.add({ front: front.trim(), back: back.trim(), box: 1, due: today() }); setFront(''); setBack(''); setAdding(false) } }
  useKey('space', () => setOpen(true)); useKey('left', () => answer(false)); useKey('right', () => answer(true))
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" gap={24} pad={screen.narrow ? [16, 20] : [48, 34]}>
      <Row w="fill" gap={12}>
        <Text grow size="sm" color="muted">{due.length} to do today, {count} done</Text>
        <Button icon="plus" onPress={() => setAdding(true)}>New card</Button>
      </Row>
      <Col w={Math.min(600, screen.width - 32)} gap={16} align="center">
        <Stack w="fill" h={screen.narrow ? 250 : 320} radius={4} bg={PAPER} shadow={{ y: 14, blur: 34, color: '#00000066' }} clip onPress={card ? () => setOpen(!open) : undefined} label="Turn the card">
          <Draw w="fill" h={screen.narrow ? 250 : 320} x={0} y={0}>{({ w, h }) => <>
            {Array.from({ length: 9 }, (_, i) => <Line key={i} x1={0} x2={w} y1={86 + i * 30} y2={86 + i * 30} stroke="#c3d4dd" strokeW={1} />)}
            <Line x1={0} x2={w} y1={56} y2={56} stroke="#d2604a" strokeW={1.5} />
            {card && <Label x={22} y={36} size={13} color="#857a66">{`Compartment ${card.box}`}</Label>}
            {card && <Label x={w - 22} y={36} anchor="end" size={13} color="#857a66">{open ? 'Back' : 'Front'}</Label>}
          </>}</Draw>
          <Col w="fill" h="fill" align="center" justify="center" gap={14} pad={[60, 24, 24, 24]}>
            {card ? <>
              <Text font="type" size={screen.narrow ? 32 : 46} weight={700} color={INK} align="center" leading={1.1}>{card.front}</Text>
              <Text font="type" size={screen.narrow ? 18 : 22} color={open ? '#b03a24' : '#857a66'} align="center">{open ? card.back : 'Say it aloud, then turn'}</Text>
            </> : <>
              <Text font="type" size={30} weight={700} color={INK} align="center">{cards.length ? 'Nothing is due' : 'The drawer is empty'}</Text>
              <Text font="type" size={16} color="#857a66" align="center">{next ? `The next card comes back ${wait === 1 ? 'tomorrow' : `in ${wait} days`}` : 'Write your first card'}</Text>
            </>}
          </Col>
        </Stack>
        <Row w="hug" gap={10} h={46}>
          {card && (open ? <>
            <Button size="lg" icon="arrow-left" onPress={() => answer(false)}>Forgot it</Button>
            <Button size="lg" kind="primary" iconEnd="arrow-right" onPress={() => answer(true)}>Knew it</Button>
          </> : <Button size="lg" onPress={() => setOpen(true)}>Turn the card</Button>)}
        </Row>
      </Col>
      <Col w="fill" gap={12}>
        {box && <Row w="fill" gap={8} wrap enter="rise">
          {cards.where({ box }).map(c => <Row key={c.id} w="hug" h={34} gap={6} pad={[0, 4, 0, 12]} bg="surface" radius={3}><Text size="sm">{c.front}</Text><Button size="sm" kind="quiet" icon="close" label={`Remove ${c.front}`} onPress={() => cards.remove(c.id)} /></Row>)}
          {!cards.where({ box }).length && <Text color="muted" size="sm">No cards in this compartment</Text>}
        </Row>}
        <Drawer cards={cards} box={box} onBox={setBox} />
      </Col>
      <Dialog open={adding} title="New card" onClose={() => setAdding(false)} actions={<Button kind="primary" off={!front.trim() || !back.trim()} onPress={add}>Put it in the drawer</Button>}>
        <Field label="Front" value={front} onChange={setFront} placeholder="a ponte" focus />
        <Field label="Back" value={back} onChange={setBack} placeholder="bridge" onEnter={add} />
      </Dialog>
    </Col>
  )
}
