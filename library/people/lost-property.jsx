export const page = { title: 'Lost property', icon: 'umbrella', about: 'What was left behind, the question that proves whose it is, and the day it goes', style: {
  dark: true, colors: { bg: '#0f3038', surface: '#16414b', raised: '#1d4f5b', line: '#2f6673', text: '#f4ead2', muted: '#a3bfbf', accent: '#f0b23c', onAccent: '#1c2a26', good: '#9fd19a', warn: '#f0b23c', bad: '#ff8f73' },
  fonts: { body: 'sans', title: 'slab' }, radius: { control: 4, card: 4 }, sizes: { md: 16, sm: 14 } } }
export const samples = { './things': [
  ['glove', 'One knitted glove, left hand', 'Reading room', 'What colour is the thumb?', 9], ['umbrella', 'Folding umbrella', 'Bus shelter', 'What is the handle made of?', 31], ['keys', 'Three keys on a ring', 'Hall, second row', 'What hangs with the keys?', 2], ['glasses', 'Reading glasses', 'Tea kitchen', 'What is written inside the arm?', 55],
  ['scarf', 'Long scarf', 'Coat hooks', 'Whose name is on the label?', 17], ['bottle', 'Steel bottle', 'Playground', 'Which stickers are on it?', 40], ['hat', 'Felt hat', 'Under the stage', 'What size is it?', 64], ['book', 'A book with a letter in it', 'Bench by the lime tree', 'Who is the letter to?', 5]].map(([kind, what, where, ask, ago], i) => ({ kind, what, where, ask, found: today(-ago), no: 212 + i, to: '' })) }
const KEEP = 60, days = d => Math.max(0, Math.round((Date.parse(today()) - Date.parse(d)) / 864e5))
const C = '#f4ead2', Y = '#f0b23c', D = '#0f3038'
const SHAPES = {
  glove: <><Path d="M30 88V60L16 46Q12 39 18 37Q22 36 34 48V20Q34 14 39 14T44 20V42V12Q44 7 49 7T54 12V42V15Q54 10 59 10T64 15V45V24Q64 19 69 19T73 25V62Q73 70 68 76V88Z" fill={C} /><Rect x={28} y={78} w={42} h={14} r={2} fill={Y} /></>,
  umbrella: <><Path d="M50 10V80Q50 90 41 90T32 81" stroke={Y} strokeW={5} cap="round" /><Path d="M8 52Q12 16 50 14Q88 16 92 52Q82 44 72 52Q61 44 50 52Q39 44 28 52Q18 44 8 52Z" fill={C} /></>,
  keys: <><Circle cx={50} cy={26} r={16} stroke={C} strokeW={5} /><Path d="M40 38L24 84L32 87L34 80L40 82L42 75L36 73L48 41Z" fill={Y} /><Path d="M52 41L62 88H70L69 80H75L74 73H68L61 39Z" fill={C} /></>,
  glasses: <><Circle cx={29} cy={54} r={17} stroke={C} strokeW={5} /><Circle cx={71} cy={54} r={17} stroke={C} strokeW={5} /><Path d="M46 52Q50 47 54 52M13 48L8 30M87 48L92 30" stroke={C} strokeW={5} cap="round" /><Path d="M21 52L31 43M63 52L73 43" stroke={Y} strokeW={3} cap="round" /></>,
  scarf: <><Path d="M22 26Q50 8 78 26Q82 36 72 40Q50 50 28 40Q18 36 22 26Z" fill={C} /><Path d="M50 38L70 36L78 84H56Z" fill={C} /><Path d="M57.500 52H72.600L73.700 59H58.200ZM59 68H75.200L76.300 75H59.800Z" fill={Y} /><Path d="M58 84V92M64 84V92M70 84V92M76 84V92" stroke={C} strokeW={2.5} /></>,
  bottle: <><Rect x={40} y={8} w={20} h={13} r={3} fill={Y} /><Path d="M40 24H60V29Q68 33 68 42V84Q68 92 60 92H40Q32 92 32 84V42Q32 33 40 29Z" fill={C} /><Circle cx={46} cy={58} r={6} fill={D} /><Rect x={50} y={68} w={12} h={9} fill={Y} /></>,
  hat: <><Path d="M26 60Q24 24 40 24Q50 30 60 24Q76 24 74 60Z" fill={C} /><Path d="M26 52H74V62H26Z" fill={Y} /><Path d="M6 62Q50 74 94 62Q88 80 50 80T6 62Z" fill={C} /></>,
  book: <><Rect x={22} y={14} w={56} h={74} r={3} fill={C} /><Rect x={22} y={14} w={9} h={74} fill={Y} /><Path d="M58 6H72V34L65 28L58 34Z" fill={Y} /><Path d="M40 46H68M40 54H60" stroke={D} strokeW={3} /></>,
  other: <><Path d="M16 40L50 26L84 40V78L50 92L16 78Z" fill={C} /><Path d="M16 40L50 54L84 40M50 54V92" stroke={D} strokeW={3} /><Path d="M33 33L67 47V58" stroke={Y} strokeW={6} /></> }

export default function Lost() {
  const things = useRecords('./things', { sort: 'found' }), small = screen.narrow
  const [on, setOn] = useState('s1')
  const [who, setWho] = useState('')
  const [draft, setDraft] = useState(null)
  const here = things.filter(t => !t.to), t = things.get(on) ?? here[0], due = here.filter(x => days(x.found) >= KEEP), last = things.filter(x => x.to).length
  const left = x => KEEP - days(x.found), say = x => (x.to ? `Went to ${x.to}` : left(x) > 0 ? `${left(x)} ${left(x) === 1 ? 'day' : 'days'} left` : 'Time is up')
  const back = to => { if (!to.trim()) { app.notify('Write down who took it'); return } things.put(t.id, { to: to.trim() }); setWho('') }
  const save = () => { if (!draft.what.trim()) { app.notify('What was found?'); return } setOn(things.add({ ...draft, found: today(), no: Math.max(211, ...things.map(x => x.no)) + 1, to: '' })); setDraft(null) }
  const Frame = small ? Col : Row, side = small ? screen.width - 32 : 420, w = small ? Math.floor((screen.width - 32 - 30) / 4) : Math.min(148, Math.floor((screen.width - side - 210) / 4))
  const tile = x => (
    <Col key={x.id} w={w} gap={5} onPress={() => { setOn(x.id); setWho('') }} label={`${x.what}, ${say(x)}`}>
      <Stack w={w} h={w} radius={4} bg={x === t ? 'raised' : 'surface'} border={x === t ? 'accent' : 'surface'} borderW={2} align="center" justify="center"><Draw w={w * .7} h={w * .7} view={[100, 100]} opacity={x.to ? .3 : 1}>{SHAPES[x.kind] ?? SHAPES.other}</Draw></Stack>
      <Stack w={w} h={4} radius={2} bg="surface"><Col x={0} y={0} w={Math.max(2, w * (x.to ? 0 : Math.max(0, left(x)) / KEEP))} h={4} radius={2} bg={left(x) < 14 ? 'accent' : 'muted'} opacity={x.to ? 0 : 1} /></Stack>
      <Text size={small ? 12 : 13} color={!x.to && left(x) < 14 ? 'accent' : 'muted'} lines={1}>{x.to ? 'Returned' : left(x) > 0 ? `${left(x)} days` : 'To charity'}</Text>
    </Col>)
  return (
    <Frame w="fill" minH={screen.height} align={small ? 'start' : 'center'} justify={small ? 'start' : 'center'} gap={small ? 30 : 72} pad={small ? 16 : 40}>
      {t && <Col w={side} gap={small ? 14 : 20}>
        <Row w="fill" align="start" gap={16}><Draw w={small ? 128 : 230} h={small ? 128 : 230} view={[100, 100]}>{SHAPES[t.kind] ?? SHAPES.other}</Draw><Space /><Col w="hug" align="end" gap={0}><Text color="muted" size="sm">Number</Text><Text font="title" size={small ? 38 : 52} weight={700} leading={1.1}>{t.no}</Text></Col></Row>
        <Col w="fill" gap={4}><Text font="title" size={small ? 25 : 32} weight={600} leading={1.15}>{t.what}</Text><Text color="muted">{t.where}, found {days(t.found) ? `${days(t.found)} days ago` : 'today'}. {say(t)}.</Text></Col>
        {!t.to ? <>
          {t.ask && <Col w="fill" gap={2} pad={[16, 12]} border="accent" borders="l" borderW={3}><Text size="sm" color="muted">Ask before you hand it over</Text><Text size={19} weight={600}>{t.ask}</Text></Col>}
          <Row w="fill" gap={8}><Input grow placeholder="Who took it" value={who} onChange={setWho} onEnter={() => back(who)} /><Button kind="primary" h={small ? 44 : 36} onPress={() => back(who)}>It is theirs</Button></Row>
          {left(t) <= 0 && <Button kind="outline" h={44} icon="gift" onPress={() => back('the charity shop')}>Send it to the charity shop</Button>}</>
          : <Row gap={8}><Button kind="outline" h={44} onPress={() => things.put(t.id, { to: '' })}>It came back</Button><Button kind="danger" h={44} icon="trash" onPress={() => { things.remove(t.id); setOn(null) }}>Strike it off</Button></Row>}
      </Col>}
      <Col w={small ? 'fill' : 'hug'} gap={small ? 14 : 22}>
        <Row w={small ? 'fill' : w * 4 + 48} gap={10}><Col grow gap={0}><Text font="title" size={22} weight={600}>{here.length ? `${here.length} thing${here.length === 1 ? ' waits' : 's wait'}` : 'Nothing is waiting'}</Text><Text size="sm" color="muted">{last} returned{due.length ? `, ${due.length} past ${KEEP} days` : ''}</Text></Col><Button h={small ? 44 : 36} icon="plus" onPress={() => setDraft({ kind: 'other', what: '', where: '', ask: '' })}>Found</Button></Row>
        <Grid cols={Array.from({ length: 4 }, () => w)} gap={small ? [10, 14] : [16, 20]}>{[...here, ...things.filter(x => x.to)].map(tile)}</Grid>
      </Col>
      {draft && <Dialog title="Something was found" w={480} onClose={() => setDraft(null)} actions={<Button kind="primary" onPress={save}>Give it a number</Button>}>
        <Col w="fill" gap={12}><Row gap={6} wrap>{Object.keys(SHAPES).map(k => <Stack key={k} w={44} h={44} radius={4} bg={draft.kind === k ? 'raised' : 'bg'} border={draft.kind === k ? 'accent' : 'line'} align="center" justify="center" onPress={() => setDraft({ ...draft, kind: k })} label={k}><Draw w={30} h={30} view={[100, 100]}>{SHAPES[k]}</Draw></Stack>)}</Row>
          {[['what', 'What is it, in plain words'], ['where', 'Where it lay'], ['ask', 'A question only the owner can answer']].map(([k, l]) => <Input key={k} w="fill" placeholder={l} value={draft[k]} onChange={v => setDraft({ ...draft, [k]: v })} />)}</Col></Dialog>}
    </Frame>)
}
