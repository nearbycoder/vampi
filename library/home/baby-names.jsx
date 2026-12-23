export const page = { title: 'Baby names', icon: 'heart', about: 'Two people say yes or no, and see where they agree', style: {
  dark: false, colors: { bg: '#f6d9c4', surface: '#fff7ee', raised: '#ecd9c8', line: '#2a1a1833', text: '#2a1a18', muted: '#2a1a18b8', accent: '#2a1a18', onAccent: '#f9ecdf', bad: '#a8321f' },
  fonts: { body: 'sans', title: 'didone' }, radius: { control: 99, card: 0 }, sizes: { sm: 14, md: 15, lg: 18 } } }
const PAPER = ['#f6d9c4', '#cfe0d3', '#f2dd9a', '#d3dcec', '#f0c9c9', '#dcd6c4']
// name, what it means, g girls b boys a all
const LIST = `Ada,noble,g|Alma,soul,g|Anouk,grace,g|Arlo,fortified hill,b|August,great,b|Beatrix,she who brings joy,g|Bruno,brown,b|Casimir,bringer of peace,b|Clara,bright,g|Cleo,glory,a|Dara,oak or star,a|Edith,rich in battle,g|Elias,my god is the lord,b|Emil,eager,b|Esme,loved,g|Etta,rules the home,g|Felix,lucky,b|Florian,flowering,b|Freya,lady,g|Greta,pearl,g|Hugo,mind,b|Ida,hard-working,g|Ilan,tree,b|Imre,strength,b|Ines,pure,g|Iris,rainbow,g|Jonah,dove,b|Juno,young,g|Kaya,rock,a|Lena,light,g|Leo,lion,b|Linus,flax,b|Lotte,free,g|Luca,from Lucania,a|Mael,prince,b|Maren,of the sea,g|Milo,mild,b|Mira,wonder,g|Nico,victory of the people,a|Noor,light,a|Odile,wealth,g|Oskar,friend of deer,b|Otis,riches,b|Pia,devoted,g|Quentin,the fifth,b|Rafael,healed,b|Romy,dew of the sea,g|Rosa,rose,g|Ruben,behold a son,b|Sami,exalted,a|Selma,safe,g|Silas,of the forest,b|Tess,harvester,g|Theo,gift,b|Vera,faith,g|Viggo,war,b|Wanda,wanderer,g|Yael,mountain goat,a|Yuri,farmer,b|Zora,dawn,g`.split('|').map(l => { const [name, means, who] = l.split(','); return { name, means, who } })
export const samples = { './votes': [['Clara', 1, 1], ['Felix', 1, 1], ['Ada', 1, 0], ['Iris', 1, 1], ['Bruno', 0, 1], ['Alma', 1, null], ['August', null, 1], ['Juno', null, 1]].map(([name, a, b]) => ({ id: name, name, a, b })) }

export default function BabyNames() {
  const votes = useRecords('./votes'), own = useRecords('./own')
  const [us, setUs] = useSaved('us', { a: 'Hanna', b: 'Joel', last: 'Lindqvist' })
  const [me, setMe] = useState('a')
  const [who, setWho] = useSaved('who', 'any')
  const [see, setSee] = useState(false)
  const [text, setText] = useState('')
  const [back, setBack] = useState([])
  const other = me === 'a' ? 'b' : 'a', of = n => votes.get(n), all = [...own.map(o => ({ name: o.name, means: `suggested by ${o.by}`, who: 'a' })), ...LIST].filter(n => who === 'any' || n.who === who || n.who === 'a')
  // Names the other one likes come first, then the rest in an order that is not the alphabet.
  const left = all.filter(n => of(n.name)?.[me] == null).sort((x, y) => (of(y.name)?.[other] === 1) - (of(x.name)?.[other] === 1) || (x.name.charCodeAt(1) * 7 + x.name.length * 13) % 31 - (y.name.charCodeAt(1) * 7 + y.name.length * 13) % 31)
  const both = votes.filter(v => v.a === 1 && v.b === 1), n = left[0], bg = PAPER[all.length ? (n?.name.length ?? 0) * 5 % 6 : 0]
  const vote = v => { if (!n) return; votes.put(n.name, { name: n.name, [me]: v }); setBack([...back.slice(-9), n.name]) }
  const undo = () => { if (back.length) votes.put(back.at(-1), { [me]: null }); setBack(back.slice(0, -1)) }
  const add = () => { const name = text.trim(); if (name && !LIST.some(l => l.name === name) && !own.some(o => o.name === name)) own.add({ name, by: us[me] }); setText('') }
  useKey('right', () => vote(1)); useKey('left', () => vote(0))
  const big = n ? Math.min(screen.narrow ? 104 : 300, (screen.width - (screen.narrow ? 32 : 120)) / Math.max(3.4, n.name.length) * 1.85) : 60
  return (
    <Styled with={{ colors: { bg } }}>
      <Col w="fill" minH={screen.height} bg="bg" motion="smooth" pad={screen.narrow ? [16, 20] : [56, 40]} justify="between" gap={20}>
        <Row w="fill" gap={screen.narrow ? 16 : 26}>
          {['a', 'b'].map(k => <Text key={k} size="lg" weight={600} opacity={me === k ? 1 : 0.45} underline={me === k} onPress={() => { setMe(k); setBack([]) }}>{us[k]}</Text>)}<Space />
          <Text size="lg" weight={600} onPress={() => setSee(true)}>{both.length} in common</Text>
        </Row>
        {n ? (
          <Col w="fill" align="center" gap={screen.narrow ? 12 : 4} key={n.name} enter="fade">
            <Text font="didone" size={big} leading={1.15} track={-big / 40} align="center">{n.name}</Text>
            <Text font="didone" italic size={screen.narrow ? 24 : 34} align="center">{n.name} {us.last}</Text>
            <Text color="muted" size="lg" align="center">{n.means}</Text>
          </Col>
        ) : <Col w="fill" align="center" gap={8}><Text font="didone" size={54} align="center" leading={1.1}>That was all of them</Text><Text color="muted" align="center">Suggest one below, or look at what you have in common.</Text></Col>}
        <Col w="fill" gap={22} align="center">
          <Row gap={12} justify="center"><Button size="lg" h={58} pad={[screen.narrow ? 30 : 46, 0]} kind="outline" border="text" onPress={() => vote(0)}>No</Button><Button size="lg" h={58} minW={58} kind="quiet" icon="undo" label="Take the last one back" off={!back.length} onPress={undo} /><Button size="lg" h={58} pad={[screen.narrow ? 30 : 46, 0]} kind="primary" onPress={() => vote(1)}>Yes</Button></Row>
          <Row w="fill" gap={12} wrap justify="center" align="center">
            <Choice value={who} options={[{ value: 'any', label: 'All' }, { value: 'g', label: 'Girls' }, { value: 'b', label: 'Boys' }]} onChange={setWho} /><Input w={screen.narrow ? 170 : 220} placeholder="Suggest a name" value={text} onChange={setText} onEnter={add} />
            {!screen.narrow && <Text color="muted">{left.length} left for {us[me]}</Text>}
          </Row>
        </Col>
        {see && (
          <Sheet title="In common" onClose={() => setSee(false)} w={440}>
            <Styled with={{ colors: { surface: '#fffaf3', raised: '#f1e6d8', muted: '#7a625c' } }}>
              {!both.length && <Text color="muted">Nothing yet. Keep going.</Text>}
              {both.map(v => <Row key={v.id} w="fill" gap={10} border="line" borders="b" pad={[0, 8]} align="end"><Text grow font="didone" size={40} leading={1.1}>{v.name}</Text><Text color="#7a625c">{v.name[0]}. {us.last}</Text><Button size="sm" kind="quiet" icon="close" label={`Drop ${v.name}`} onPress={() => votes.put(v.id, { [me]: 0 })} /></Row>)}
              <Text size="sm" color="#7a625c">{us[other]} also likes {votes.filter(v => v[other] === 1 && v[me] === 0).map(v => v.name).join(', ') || 'nothing you turned down'}.</Text>
              <Row w="fill" gap={8}><Field grow label="One" value={us.a} onChange={a => setUs({ ...us, a })} /><Field grow label="Other" value={us.b} onChange={b => setUs({ ...us, b })} /></Row><Field label="Family name" value={us.last} onChange={last => setUs({ ...us, last })} />
            </Styled>
          </Sheet>
        )}
      </Col>
    </Styled>
  )
}
