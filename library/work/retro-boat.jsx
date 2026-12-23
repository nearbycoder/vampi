export const page = { title: 'Retro Boat', icon: 'ship', about: 'What pushed us, what held us, what lies ahead', style: {
  dark: false, colors: { bg: '#d5e8ea', surface: '#fbfdfb', raised: '#c2dadd', line: '#8db4ba', text: '#0f3340', muted: '#4a7079', accent: '#e4572e', onAccent: '#ffffff' },
  fonts: { body: 'rounded', title: 'rounded' }, weights: { title: 800 }, radius: { control: 18, card: 14 } } }
export const samples = { './acts': [], './notes': [
  ['wind', 'Pairing on the hard parts', 4], ['wind', 'Short meetings', 2], ['wind', 'New test data', 1], ['anchor', 'Waiting four days for a review', 5], ['anchor', 'Two people know the payment code', 3], ['rock', 'Supplier changes its interface in March', 3], ['rock', 'Mina is away for six weeks', 1], ['land', 'Release without staying late', 4],
].map(([place, text, votes]) => ({ place, text, votes })) }
const PLACES = { wind: ['Wind', 'pushed us on', '#ffffff'], land: ['Land', 'where we want to be', '#f7d774'], anchor: ['Anchor', 'held us back', '#f2a48c'], rock: ['Rocks', 'could sink us', '#b9c8cf'] }

export default function RetroBoat() {
  const notes = useRecords('./notes'), acts = useRecords('./acts'), small = screen.narrow
  const [writing, setWriting] = useState(null), [text, setText] = useState(''), [act, setAct] = useState('')
  const W = screen.width, H = small ? 250 : screen.height, sea = small ? 170 : H * 0.56, bx = small ? W * 0.42 : W * 0.44, k = small ? 0.5 : 1
  const add = () => { if (text.trim() && !notes.some(n => n.text === text.trim())) notes.add({ place: writing, text: text.trim(), votes: 0 }); setText(''); setWriting(null) }
  const top = [...notes].filter(n => n.place === 'anchor' || n.place === 'rock').sort((a, b) => b.votes - a.votes)[0]
  const plan = () => { if (act.trim() && !acts.some(a => a.text === act.trim())) acts.add({ text: act.trim(), done: false }); setAct('') }
  const wave = (y, a, p) => `M0 ${y}` + Array.from({ length: Math.ceil(W / 60) + 1 }, (_, i) => `Q${i * 60 + 30} ${y + (i % 2 ? a : -a) + p} ${i * 60 + 60} ${y}`).join('') + `V${H}H0Z`
  const Scene = (
    <Draw x={0} y={0} w={W} h={H}>
      <Circle cx={W * 0.62} cy={small ? 46 : 110} r={small ? 20 : 44} fill="#f7d774" />
      {[0, 1, 2].map(i => <Path key={i} d={`M${bx - (330 - i * 40) * k} ${sea - (190 - i * 48) * k}h${(120 + i * 26) * k}q${22 * k} ${-2 * k} ${22 * k} ${-18 * k}`} stroke="#ffffff" strokeW={small ? 3 : 6} />)}
      <Path d={`M${W - 270 * k} ${sea + 14}Q${W - 190 * k} ${sea - 90 * k} ${W - 96 * k} ${sea - 70 * k}T${W + 60} ${sea - 20 * k}V${sea + 20}Z`} fill="#7fa86a" />
      <Path d={`M${bx - 6 * k} ${sea - 26 * k}V${sea - 250 * k}M${bx - 6 * k} ${sea - 246 * k}Q${bx + 120 * k} ${sea - 150 * k} ${bx + 104 * k} ${sea - 50 * k}H${bx - 6 * k}Z`} fill="#ffffff" stroke="text" strokeW={small ? 2 : 3.5} />
      <Path d={`M${bx - 16 * k} ${sea - 214 * k}Q${bx - 88 * k} ${sea - 120 * k} ${bx - 84 * k} ${sea - 54 * k}H${bx - 16 * k}Z`} fill="accent" stroke="text" strokeW={small ? 2 : 3.5} />
      <Path d={`M${bx - 122 * k} ${sea - 32 * k}H${bx + 140 * k}L${bx + 96 * k} ${sea + 34 * k}H${bx - 84 * k}Z`} fill="text" />
      <Path d={wave(sea + 12, small ? 5 : 10, 0)} fill="#2f7c8c" />
      <Path d={wave(sea + (small ? 30 : 56), small ? 5 : 9, 0)} fill="#1f6273" />
      <Path d={`M${bx - 90 * k} ${sea + 20 * k}q${-14 * k} ${60 * k} ${-6 * k} ${110 * k}m${-34 * k} ${-18 * k}q${10 * k} ${34 * k} ${34 * k} ${34 * k}t${34 * k} ${-34 * k}m${-34 * k} ${-26 * k}v${58 * k}`} stroke="#d5e8ea" strokeW={small ? 2.5 : 5} />
      <Path d={`M${W - 330 * k} ${H}l${46 * k} ${-116 * k}l${40 * k} ${40 * k}l${46 * k} ${-78 * k}l${70 * k} ${154 * k}Z`} fill="#0f3340" />
    </Draw>
  )
  const Place = p => {
    const [name, about, tone] = PLACES[p], list = notes.where({ place: p }).by('-votes'), under = !small && (p === 'anchor' || p === 'rock')
    return (
      <Col w={small ? 'fill' : 290} gap={8}>
        <Row w="fill" gap={8} minH={34} onPress={() => { setWriting(p); setText('') }} label={`Add to ${name}`}><Text size={20} weight={800} color={under ? '#fff' : 'text'}>{name}</Text><Text size={14} color={under ? '#cfe6ea' : 'muted'} grow>{about}</Text><Icon name="plus" size={18} color={under ? '#fff' : 'text'} /></Row>
        {writing === p && <Row w="fill" bg="surface" radius={12} pad={[12, 9]} gap={8}><Entry grow focus size={15} placeholder="Write and press Enter" value={text} onChange={setText} onEnter={add} /><Icon name="check" label="Add" onPress={add} /></Row>}
        {list.slice(0, small ? 20 : 4).map(n => (
          <Row key={n.id} w="fill" bg={tone} radius={12} minH={40} pad={[12, 7]} gap={10} enter="pop" shadow={{ y: 2, blur: 6, color: '#0f334022' }}>
            <Text grow size={15} weight={600} leading={1.25} color="#0f3340">{n.text}</Text>
            <Row gap={3} minH={28} onPress={() => notes.put(n.id, { votes: n.votes + 1 })} label={`Vote for ${n.text}`}><Text size={16} weight={800} color="#0f3340">{n.votes}</Text><Icon name="arrow-up" size={15} color="#0f3340" /></Row>
            <Icon name="close" size={14} color="#0f3340" opacity={0.55} label="Remove" onPress={() => notes.remove(n.id)} />
          </Row>
        ))}
        {list.length > 4 && !small && <Text size={14} color={under ? '#fff' : 'muted'}>and {list.length - 4} more</Text>}
      </Col>
    )
  }
  const Deeds = (
    <Col w={small ? 'fill' : 330} bg="surface" radius={14} pad={16} gap={8}>
      <Text size={17} weight={800}>Next time</Text>{top && !acts.length && <Text size={14} color="muted">Most votes against us: {top.text.toLowerCase()}. What will we do?</Text>}
      {acts.map(a => <Row key={a.id} w="fill" gap={8}><Check checked={a.done} onChange={done => acts.put(a.id, { done })}><Text size={15} strike={a.done}>{a.text}</Text></Check><Space /><Icon name="close" size={14} color="muted" label="Remove" onPress={() => acts.remove(a.id)} /></Row>)}
      <Entry w="fill" size={15} placeholder="One thing we will change" value={act} onChange={setAct} onEnter={plan} />
    </Col>
  )
  if (small) return <Col w="fill" gap={0}><Stack w="fill" h={H}>{Scene}</Stack><Col w="fill" pad={[16, 20]} gap={24}>{Place('wind')}{Place('anchor')}{Place('rock')}{Place('land')}{Deeds}</Col></Col>
  return (
    <Stack w="fill" h={H} clip>{Scene}
      <Col x={40} y={34}>{Place('wind')}</Col><Col x={W - 330} y={34}>{Place('land')}</Col><Col x={40} y={sea + 66}>{Place('anchor')}</Col><Col x={W - 330} y={sea + 66}>{Place('rock')}</Col><Col x={W / 2 - 92} y={sea + 150}>{Deeds}</Col>
    </Stack>
  )
}
