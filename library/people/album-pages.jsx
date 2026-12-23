export const page = { title: 'Album pages', icon: 'image', about: 'Memories without photographs, mounted on black paper', style: {
  dark: true, colors: { bg: '#4b382f', surface: '#211d1b', raised: '#2f2926', line: '#5a4d46', text: '#f3ece1', muted: '#c0b2a4', accent: '#e8c48a', onAccent: '#211d1b', bad: '#ffa08c' },
  fonts: { body: 'serif', title: 'hand' }, radius: { control: 4, card: 4 }, sizes: { md: 16, sm: 15 } } }
export const samples = { './memories': [['The long crossing', 'August 1987', 'Nobody had told us the ferry took nine hours. Papa bought one orange and made it last to the harbour.', 'Sea', 0], ['Number eleven', '1991', 'The house with the stairs that sang. Third from the top was a B flat, said Aunt Ludmila.', 'House', 2], ['Snow in April', '4 April 1994', 'School was closed and Ravi built a horse. It stood until the Tuesday.', 'Hills', 1], ['Table for fourteen', 'New Year 1999', 'Two doors laid on trestles. Everyone brought a chair and three people brought the same soup.', 'Table', 3], ['Night bus to Lwów', 'June 2003', 'I learned eleven words of Polish and used all of them.', 'Road', 4], ['First key', 'October 2008', 'One room, one window, one chestnut tree. I rang everybody I knew.', 'Window', 5]].map(([title, when, words, scene, tint], i) => ({ title, when, words, scene, tint, at: i })) }
const INKS = [['#dfc9a3', '#4f7c86', '#23404a', '#c9603b'], ['#d9dcdf', '#8d9fae', '#4b5a6b', '#b7583f'], ['#e7d3b0', '#b3663f', '#5f3426', '#3f5c52'], ['#efd9b2', '#a63f2d', '#5a2a24', '#c99b3e'], ['#3b4263', '#232842', '#12152a', '#f1c36b'], ['#cfd6bb', '#7a8c55', '#3f4d30', '#d98f3b']], SCENES = ['Sea', 'House', 'Hills', 'Table', 'Road', 'Window']

function Print({ m, w }) {
  const [a, b, c, d] = INKS[m.tint % 6], s = m.scene
  return (
    <Draw w={w} h={w * .72} view={[200, 144]} bg="#f3ece1">
      <Rect x={8} y={8} w={184} h={128} fill={a} />
      {s === 'Sea' && <><Circle cx={146} cy={46} r={17} fill={d} /><Rect x={8} y={78} w={184} h={58} fill={b} /><Path d="M40 84H112L102 100H50ZM66 84V66H94V84ZM74 66V52H84V66Z" fill={c} /><Path d="M20 112h40M88 120h64M132 104h34M30 126h30" stroke={a} strokeW={2} /></>}
      {s === 'House' && <><Rect x={8} y={108} w={184} h={28} fill={b} /><Path d="M58 56L104 26L150 56V116H58Z" fill={c} /><Path d="M50 60L104 22L158 60" stroke={d} strokeW={7} />{[74, 118].map(x => <Rect key={x} x={x} y={64} w={16} h={18} fill={a} />)}<Rect x={96} y={88} w={18} h={28} fill={d} /></>}
      {s === 'Hills' && <><Circle cx={60} cy={44} r={13} fill={d} /><Path d="M8 100Q50 50 100 92T192 74V136H8Z" fill={b} /><Path d="M8 120Q70 88 120 114T192 106V136H8Z" fill={c} />{[128, 142, 158].map((x, i) => <Path key={x} d={`M${x} ${112 - i * 2}l8 -26l8 26Z`} fill={c} />)}</>}
      {s === 'Table' && <><Rect x={8} y={8} w={184} h={62} fill={b} /><Path d="M20 86H180L192 118V136H8V118Z" fill="#f3ece1" />{[40, 76, 112, 148].map(x => <Fragment key={x}><Circle cx={x + 6} cy={48} r={10} fill={a} /><Path d={`M${x - 8} 84Q${x - 6} 60 ${x + 6} 60T${x + 20} 84Z`} fill={c} /><Circle cx={x + 6} cy={104} r={9} fill={a} stroke={d} strokeW={2} /></Fragment>)}</>}
      {s === 'Road' && <><Circle cx={150} cy={36} r={11} fill={d} /><Path d="M8 92L60 78L120 88L192 74V136H8Z" fill={b} /><Path d="M84 136L108 88H114L150 136Z" fill={c} /><Rect x={96} y={62} w={40} h={26} r={5} fill={d} /><Path d="M102 68h12v8h-12zM118 68h12v8h-12z" fill={c} /></>}
      {s === 'Window' && <><Rect x={56} y={18} w={88} h={104} fill={b} /><Path d="M94 118V74Q74 70 82 50Q100 30 118 48Q128 70 104 74V118Z" fill={c} /><Path d="M56 18H144V122H56ZM100 18V122M56 66H144" stroke="#f3ece1" strokeW={6} /><Rect x={48} y={120} w={104} h={7} fill={d} /></>}
    </Draw>)
}
const Mount = ({ m, w, onPress }) => { const h = w * .72, k = 17; return ( // a print held by four paper corners
  <Stack w={w + 12} h={h + 12} onPress={onPress} label={m.title}><Col x={6} y={6}><Print m={m} w={w} /></Col><Draw x={0} y={0} w={w + 12} h={h + 12}>{[[0, 0, 1, 1], [w + 12, 0, -1, 1], [0, h + 12, 1, -1], [w + 12, h + 12, -1, -1]].map(([x, y, a, b]) => <Poly key={x + ' ' + y} closed points={[[x, y], [x + a * k * 1.7, y], [x, y + b * k * 1.7]]} fill="#3a322e" />)}</Draw></Stack>) }

export default function Album() {
  const all = useRecords('./memories', { sort: 'at' }), small = screen.narrow
  const [leaf, setLeaf] = useSaved('leaf', 0)
  const [draft, setDraft] = useState(null)
  const per = small ? 1 : 2, last = Math.max(0, Math.ceil((all.length + 1) / per) - 1), at = Math.min(leaf, last), turn = d => setLeaf(Math.max(0, Math.min(last, at + d)))
  useKey('left', () => !draft && turn(-1)); useKey('right', () => !draft && turn(1))
  const save = () => { if (!draft.title.trim()) { app.notify('Give the memory a few words as a title'); return } const { id, ...f } = draft; id ? all.put(id, f) : all.add({ ...f, at: (all.at(-1)?.at ?? 0) + 1 }); setDraft(null) }
  const W = small ? screen.width - 24 : Math.min(500, (screen.width - 150) / 2), H = small ? screen.height - 120 : Math.min(690, screen.height - 100)
  const sheet = i => { const m = all[i], w = W - (small ? 60 : 96); return (
    <Col key={i} w={W} h={H} bg="surface" pad={small ? 24 : [42, 36]} gap={small ? 20 : 26} align="center" justify={m ? 'start' : 'center'}>
      {m ? <><Mount m={m} w={w} onPress={() => setDraft(m)} /><Col w="fill" gap={6}><Text font="title" size={small ? 38 : 44} weight={700} leading={1} color="accent">{m.title}</Text><Text color="muted" italic>{m.when}</Text><Text font="title" size={small ? 24 : 27} leading={1.2}>{m.words}</Text></Col><Space /><Text size="sm" color="muted">{i + 1}</Text></>
        : i === all.length ? <Col align="center" gap={14} onPress={() => setDraft({ title: '', when: '', words: '', scene: 'Sea', tint: i % 6 })} label="Add a memory"><Draw w={w * .7} h={w * .5}>{({ w: a, h: b }) => <Rect x={1} y={1} w={a - 2} h={b - 2} stroke="line" strokeW={2} dash={[6, 7]} />}</Draw><Text font="title" size={30} color="accent">Something to remember</Text></Col> : null}
    </Col>) }
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" gap={small ? 14 : 18} pad={small ? 12 : 20}>
      <Stack w={W * per}><Row w="hug" gap={0} shadow={{ y: 16, blur: 36, color: '#00000077' }}>{Array.from({ length: per }, (_, i) => sheet(at * per + i))}</Row>{!small && <Col x={W - 14} y={0} w={28} h={H} bg={{ from: '#00000000', via: '#000000aa', to: '#00000000', angle: 90 }} />}</Stack>
      <Row w="hug" gap={14}><Button kind="outline" icon="arrow-left" label="Turn back" off={!at} onPress={() => turn(-1)} /><Text w={150} align="center" color="muted">{all.length} memories</Text><Button kind="outline" icon="arrow-right" label="Turn the page" off={at >= last} onPress={() => turn(1)} /></Row>
      {draft && <Dialog title={draft.id ? 'On this page' : 'Something to remember'} w={500} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { all.remove(draft.id); setDraft(null) }}>Take out</Button>}<Button kind="primary" onPress={save}>Mount it</Button></>}>
        <Row w="fill" gap={12}><Input grow placeholder="Title" value={draft.title} onChange={title => setDraft({ ...draft, title })} focus /><Input w={140} placeholder="When" value={draft.when} onChange={when => setDraft({ ...draft, when })} /></Row><Input lines={4} placeholder="What you want to keep of it" value={draft.words} onChange={words => setDraft({ ...draft, words })} />
        <Grid cols={3} gap={8}>{SCENES.map(scene => <Col key={scene} border={draft.scene === scene ? 'accent' : 'raised'} borderW={3} onPress={() => setDraft({ ...draft, scene })} label={scene}><Print m={{ ...draft, scene }} w={small ? 98 : 140} /></Col>)}</Grid><Row gap={8}>{INKS.map(([a, b, c], i) => <Row key={i} gap={0} border={draft.tint === i ? 'accent' : 'raised'} borderW={3} onPress={() => setDraft({ ...draft, tint: i })} label={`Colours ${i + 1}`}>{[a, b, c].map(x => <Col key={x} w={12} h={26} bg={x} />)}</Row>)}</Row></Dialog>}
    </Col>)
}
