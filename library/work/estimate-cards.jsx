export const page = { title: 'Estimate Cards', icon: 'dice', about: 'Everyone lays a card face down, then they are turned', style: {
  dark: true, colors: { bg: '#14523f', surface: '#0f4333', raised: '#1c6650', line: '#3a8068', text: '#f6f2e4', muted: '#a9cdbd', accent: '#f0c75e', onAccent: '#1b2a20', bad: '#ff9a84' },
  fonts: { body: 'slab', title: 'slab' }, sizes: { sm: 15, md: 16 }, radius: { control: 6, card: 10 } } }
export const samples = {
  './players': [{ name: 'Oskar' }, { name: 'Leila' }, { name: 'Theo' }, { name: 'Mina' }],
  './stories': [{ name: 'Gift message on the basket page', points: null, order: 1 }, { name: 'Refund part of an order', points: null, order: 2 }, { name: 'Weekend delivery', points: null, order: 3 }, { name: 'Receipts by email', points: 3, order: 0 }],
}
const DECK = [1, 2, 3, 5, 8, 13, 21, '?'], CREAM = '#fbf6e6', INK = '#1d2b24', RED = '#b3282d'

function Face({ value, w, up = true, low, high, onPress, label }) {
  const h = Math.round(w * 1.42), ink = low ? '#1f5fa8' : high ? RED : INK
  return up ? (
    <Stack w={w} h={h} radius={w * 0.09} bg={CREAM} shadow={{ y: 3, blur: 8, color: '#00000055' }} onPress={onPress} label={label} align="center" justify="center" motion="spring">
      <Text font="didone" size={w * 0.52} weight={700} color={ink} leading={1}>{value}</Text>
      {w > 60 && <><Text x={w * 0.1} y={w * 0.06} font="didone" size={w * 0.17} weight={700} color={ink}>{value}</Text></>}
    </Stack>
  ) : (
    <Stack w={w} h={h} radius={w * 0.09} bg={RED} border={CREAM} borderW={w * 0.05} shadow={{ y: 3, blur: 8, color: '#00000055' }} onPress={onPress} label={label} align="center" justify="center">
      <Draw w={w * 0.6} h={h * 0.7} view={[60, 100]}>{[0, 1, 2, 3, 4].map(i => <Path key={i} d={`M30 ${2 + i * 19}l14 10l-14 10l-14-10Z`} stroke={CREAM} strokeW={2} />)}</Draw>
    </Stack>
  )
}

export default function EstimateCards() {
  const players = useRecords('./players'), stories = useRecords('./stories').by('order'), small = screen.narrow
  const [laid, setLaid] = useState({}), [turn, setTurn] = useState(null), [up, setUp] = useState(false), [name, setName] = useState(''), [who, setWho] = useState('')
  const story = stories.find(s => s.points === null), whose = players.get(turn) ?? players.find(p => laid[p.id] === undefined) ?? players[0], all = players.length > 0 && players.every(p => laid[p.id] !== undefined)
  const nums = Object.values(laid).filter(v => v !== '?').sort((a, b) => a - b), low = nums[0], high = nums.at(-1), apart = nums.length > 1 && DECK.indexOf(high) - DECK.indexOf(low) > 1
  const mean = nums.reduce((a, b) => a + b, 0) / Math.max(1, nums.length), advise = DECK.find(d => d !== '?' && d >= mean - 0.01) ?? 21, name0 = v => players.filter(p => laid[p.id] === v).map(p => p.name).join(' and ')
  const lay = v => { if (!whose || up) return; const next = { ...laid, [whose.id]: v }; setLaid(next); setTurn(players.find(p => next[p.id] === undefined)?.id ?? null) }
  const clear = () => { setLaid({}); setUp(false); setTurn(null) }
  const settle = v => { stories.put(story.id, { points: v }); clear() }
  const add = () => { if (name.trim() && !stories.some(s => s.name === name.trim())) stories.add({ name: name.trim(), points: null, order: (stories.at(-1)?.order ?? 0) + 1 }); setName('') }
  const seat = () => { if (who.trim() && !players.some(p => p.name === who.trim())) players.add({ name: who.trim() }); setWho('') }
  const cw = small ? Math.min(78, (screen.width - 40 - 10 * 3) / 4) : 118, hw = small ? 76 : 88, done = stories.filter(s => s.points !== null)
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" pad={small ? [20, 20] : [40, 30]} gap={small ? 22 : 24}>
      <Col w="fill" maxW={900} align="center" gap={6}>
        <Text size={small ? 25 : 38} weight={600} align="center" leading={1.12}>{story ? story.name : 'Every story has its number'}</Text>
        <Text color="muted" size={16} align="center">{!story ? `${done.reduce((n, s) => n + (+s.points || 0), 0)} points in all` : up ? (apart ? `${name0(low)} says ${low}, ${name0(high)} says ${high}. Let them explain.` : 'You are close enough.') : all ? 'Everyone has laid a card' : `${whose?.name ?? 'Nobody'} chooses`}</Text>
      </Col>
      {story && <Row w="fill" justify="center" gap={small ? 10 : 26} wrap>
        {players.map(p => {
          const v = laid[p.id]
          return (
            <Col key={p.id} w={cw} align="center" gap={8}>
              {v === undefined ? <Col w={cw} h={Math.round(cw * 1.42)} radius={cw * 0.09} border={whose?.id === p.id ? 'accent' : 'line'} borderW={2} onPress={() => setTurn(p.id)} label={`${p.name} chooses`} />
                : <Face w={cw} value={v} up={up} low={up && apart && v === low} high={up && apart && v === high} onPress={() => { if (!up) { const l = { ...laid }; delete l[p.id]; setLaid(l); setTurn(p.id) } }} label={`Card of ${p.name}`} />}
              <Text weight={whose?.id === p.id && !up && !all ? 700 : 500} color={whose?.id === p.id && !up && !all ? 'accent' : 'text'} lines={1}>{p.name}</Text>
            </Col>
          )
        })}
      </Row>}
      {story && (up ? <Row gap={10} wrap justify="center"><Button kind="primary" size="lg" onPress={() => settle(advise)}>Write down {advise}</Button><Button size="lg" onPress={clear}>Lay again</Button></Row>
        : all ? <Button kind="primary" size="lg" onPress={() => setUp(true)}>Turn the cards</Button>
          : <Row w="fill" justify="center" gap={small ? 9 : 12} wrap>{DECK.map(v => <Face key={v} w={hw} value={v} onPress={() => lay(v)} label={`Lay ${v}`} />)}</Row>)}
      <Grid w="fill" maxW={980} cols={small ? 1 : ['fill', 280]} gap={small ? 18 : 40}>
        <Col gap={0}>
          {stories.map(s => <Row key={s.id} w="fill" minH={36} gap={12} border="line" borders="b"><Text w={26} weight={700} size={18} color="accent">{s.points ?? ''}</Text><Text grow lines={1} color={s.id === story?.id ? 'text' : 'muted'}>{s.name}</Text>{s.points !== null ? <Icon name="undo" size={16} color="muted" label={`Estimate ${s.name} again`} onPress={() => stories.put(s.id, { points: null })} /> : <Icon name="close" size={16} color="muted" label="Remove" onPress={() => stories.remove(s.id)} />}</Row>)}
          <Row w="fill" h={42} pad={[0, 0, 0, 38]}><Entry grow placeholder="Another story" value={name} onChange={setName} onEnter={add} /></Row>
        </Col>
        <Col gap={8}><Input placeholder="Someone sits down" value={who} onChange={setWho} onEnter={seat} />{whose && <Button kind="quiet" size="sm" onPress={() => players.remove(whose.id)}>{whose.name} leaves the table</Button>}</Col>
      </Grid>
    </Col>
  )
}
