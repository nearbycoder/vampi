export const page = { title: 'Airmail', icon: 'mail', about: 'Letters written, posted and answered', style: {
  dark: false, colors: { bg: '#b9d3e2', surface: '#eef6fa', raised: '#a5c4d6', line: '#7ba3ba', text: '#1b2b4b', muted: '#3e5a76', accent: '#c4262e', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 4, card: 2 } } }
export const samples = { './letters': [
  { to: 'Aunt Ilse', place: 'Bergen', body: 'Dear Ilse,\n\nThe parcel came on Tuesday with the string still on it. I have eaten the first jar and am hiding the second from the children.\n\nIt has rained since you left. Papa says you took the weather with you and would like it back.', begun: today(-1), posted: '', answered: '' },
  { to: 'Tomas', place: 'Valparaíso', body: 'Tomas,\n\nYou asked what I miss. The noise of your street, and being wrong about everything over breakfast.', begun: today(-41), posted: today(-40), answered: '' },
  { to: 'Mrs Okafor', place: 'Leeds', body: 'Dear Mrs Okafor,\n\nThank you for the piano. It got through the door with a thumb’s width to spare.', begun: today(-30), posted: today(-29), answered: today(-12) } ] }
const days = (a, b = today()) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5)
const many = n => `${n} ${n === 1 ? 'day' : 'days'}`
const MONTHS = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' '), dayOf = d => `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]}`
const statusOf = l => l.answered ? `Answered after ${many(days(l.posted, l.answered))}` : l.posted ? days(l.posted) ? `Waiting ${many(days(l.posted))}` : 'Posted today' : 'On the desk'

const Edge = () => <Draw w="fill" h={12}>{({ w }) => <>{Array.from({ length: Math.ceil(w / 22) + 1 }, (_, i) => <Poly key={i} points={[[i * 22 + 6, 0], [i * 22 + 18, 0], [i * 22 + 12, 12], [i * 22, 12]]} fill={i % 2 ? '#1f4e8c' : 'accent'} stroke="none" closed />)}</>}</Draw>
function Stamp({ letter, onPress }) {
  return (
    <Draw w={132} h={92} onPress={onPress} label={letter.posted ? `Posted ${letter.posted}` : 'Post it'}>
      <Rect x={62} y={4} w={66} h={82} fill="#ffffff" stroke="line" strokeW={1} />
      <Rect x={67} y={9} w={56} h={72} fill={letter.posted ? '#1f4e8c' : '#c4262e'} />
      <Circle cx={108} cy={26} r={8} fill="#f4d58a" /><Path d="M67 81V62L82 44L93 58L103 48L123 68V81Z" fill="#eef6fa" />
      {!!letter.posted && <><Circle cx={42} cy={46} r={32} stroke="text" strokeW={2} opacity={0.75} /><Circle cx={42} cy={46} r={23} stroke="text" strokeW={1.2} opacity={0.75} />{[34, 42, 50, 58].map(y => <Path key={y} d={`M74 ${y}q8 -5 16 0t16 0t16 0`} stroke="text" strokeW={1.6} opacity={0.7} />)}<Label x={42} y={50} anchor="center" size={12} weight={700}>{dayOf(letter.posted)}</Label></>}
    </Draw>
  )
}
export default function Airmail() {
  const letters = useRecords('./letters').by('-begun')
  const [open, setOpen] = useState(null)
  const letter = letters.get(open) ?? letters[0], set = f => letters.put(letter.id, f), Side = screen.narrow ? Col : Row
  const long = letter ? letter.body.split('\n').reduce((n, l) => n + Math.max(1, Math.ceil(l.length / (screen.narrow ? 31 : 58))), 1) : 0
  return (
    <Side w="fill" minH={screen.height} align="start" pad={screen.narrow ? [14, 16] : [44, 40]} gap={screen.narrow ? 20 : 44}>
      <Col w={screen.narrow ? 'fill' : 290} gap={screen.narrow ? 8 : 12}>
        <Row w="fill" pad={[0, 0, 4, 0]}><Text grow size={screen.narrow ? 22 : 27} weight={700} leading={1.1}>{letters.filter(l => l.posted && !l.answered).length} in the post</Text><Button kind="primary" icon="plus" onPress={() => setOpen(letters.add({ to: '', place: '', body: '', begun: today(), posted: '', answered: '' }))}>Letter</Button></Row>
        {letters.map(l => (
          <Col key={l.id} w="fill" bg="surface" gap={0} clip shadow={l.id === letter?.id ? { y: 6, blur: 14, color: '#1b2b4b55' } : { y: 1, blur: 3, color: '#1b2b4b33' }} onPress={() => setOpen(l.id)} label={`Letter to ${l.to}`} motion="smooth">
            {l.id === letter?.id && <Edge />}
            <Row w="fill" pad={[14, 11]} gap={10}><Col grow gap={1}><Text weight={600} size={16}>{l.to || 'Someone'}</Text><Text size={13} color="muted">{statusOf(l)}</Text></Col><Col w={22} h={27} bg={l.posted ? '#1f4e8c' : undefined} border={l.posted ? '#ffffff' : 'line'} borderW={2} /></Row>
          </Col>))}
      </Col>
      {letter ? (
        <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} bg="surface" gap={0} shadow={{ y: 14, blur: 34, color: '#1b2b4b44' }} key={letter.id} enter="fade">
          <Edge />
          <Col w="fill" pad={screen.narrow ? [20, 16] : [48, 28]} gap={14}>
            <Row w="fill" align="start" gap={8}>
              <Col grow gap={0}><Entry size={screen.narrow ? 24 : 32} weight={700} value={letter.to} onChange={to => set({ to })} label="To" placeholder="To whom" /><Entry size={16} color="muted" value={letter.place} onChange={place => set({ place })} label="Where" placeholder="Where they are" /></Col>
              <Stamp letter={letter} onPress={() => set(letter.posted ? { posted: '', answered: '' } : { posted: today() })} />
            </Row>
            <Entry font="hand" size={screen.narrow ? 24 : 29} lines={Math.max(screen.narrow ? 11 : 14, long)} value={letter.body} onChange={body => set({ body })} off={!!letter.posted} label="Letter" placeholder="Dear" />
            <Row w="fill" gap={8} wrap border="line" borders="t" pad={[14, 0, 0, 0]}>
              <Text grow minW={150} size={14} color="muted">{letter.body.split(/\s+/).filter(Boolean).length} word{letter.body.split(/\s+/).filter(Boolean).length === 1 ? '' : 's'}, begun {dayOf(letter.begun)}</Text>
              {!letter.posted && <Button kind="primary" icon="send" off={!letter.to || !letter.body} onPress={() => set({ posted: today() })}>Post it</Button>}
              {letter.posted && !letter.answered && <Button kind="primary" icon="inbox" onPress={() => set({ answered: today() })}>A reply came</Button>}
              {letter.answered && <Button kind="outline" onPress={() => setOpen(letters.add({ to: letter.to, place: letter.place, body: '', begun: today(), posted: '', answered: '' }))}>Write back</Button>}
              <Button kind="quiet" icon="trash" label="Remove letter" onPress={() => { letters.remove(letter.id); setOpen(null) }} />
            </Row>
          </Col>
          <Edge />
        </Col>
      ) : <Text size={20}>Nobody is waiting. Write to someone who isn’t expecting it.</Text>}
    </Side>
  )
}
