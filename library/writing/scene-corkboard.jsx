export const page = { title: 'Scene board', icon: 'layers', about: 'Scenes on cards, pinned by chapter', style: {
  dark: false, colors: { bg: '#bf9263', surface: '#fffdf6', raised: '#e9dcc2', line: '#8d6840', text: '#2a1d11', muted: '#5a4229', accent: '#2a1d11', onAccent: '#fffdf6' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 3, card: 2 } } }
const POV = { Nora: ['#fffdf6', '#d23b2f'], Idris: ['#cfe3ee', '#1f5f8b'], 'The aunt': ['#f6d8cf', '#7a2f4a'], Nobody: ['#f4e6a2', '#6d6a1e'] }
export const samples = { './scenes': [
  ['Post on the mat', 'A solicitor’s letter under the pizza menus.', 'Nora', 1, 900], ['Platform nine', 'She buys a single, not a return.', 'Nora', 1, 1200],
  ['The keys', 'Idris has a set. He does not say why.', 'Idris', 1, 1500], ['Dust, except one chair', 'Somebody has been sitting by the window.', 'Nora', 2, 1100],
  ['1987', 'The aunt writes the first false entry.', 'The aunt', 2, 1800], ['The well at noon', 'Village, seen from above. No one speaks.', 'Nobody', 2, 450],
  ['Soup', 'They eat together and lie politely.', 'Idris', 3, 1300], ['The ledger', 'Her own name, aged six, in brown ink.', 'Nora', 3, 2100],
].map(([title, what, pov, chapter, words], i) => ({ title, what, pov, chapter, words, place: i + 1 })) }

function SceneCard({ s, n, held, any, onPress }) {
  const [paper, pin] = POV[s.pov] ?? POV.Nobody
  return (
    <Stack w={screen.narrow ? (screen.width - 42) / 2 : 176} h={158} bg={paper} radius={2} onPress={onPress} motion="spring" label={s.title} opacity={any && !held ? 0.86 : 1}
      shadow={held ? { y: 16, blur: 22, color: '#2a1d1199' } : { y: 3, blur: 5, color: '#2a1d1155' }} border={held ? 'text' : undefined} borderW={2}>
      <Col w="fill" h="fill" pad={[26, 12, 10, 12]} gap={5}>
        <Text weight={700} size={16} leading={1.15} lines={2}>{s.title}</Text>
        <Text size={13} leading={1.35} lines={4} color="#3d2e20">{s.what}</Text>
      </Col>
      <Draw x={0} y={0} w={140} h={24}><Circle cx={18} cy={14} r={6} fill="#2a1d1144" /><Circle cx={16} cy={11} r={6} fill={pin} /><Circle cx={14.5} cy={9.5} r={1.8} fill="#ffffff" opacity={0.7} /><Label x={30} y={15} size={12} color={pin} weight={700}>{n}</Label></Draw>
    </Stack>
  )
}
export default function SceneBoard() {
  const scenes = useRecords('./scenes').by('place')
  const [held, setHeld] = useState(null)
  const chapters = [...new Set(scenes.map(s => s.chapter))].sort((a, b) => a - b), next = (chapters.at(-1) ?? 0) + 1
  const story = chapters.flatMap(c => scenes.filter(s => s.chapter === c)), scene = scenes.get(held), words = story.reduce((n, s) => n + s.words, 0)
  // A card in the hand goes in front of the card you press next, or at the end of a chapter.
  const before = s => { const l = scenes.filter(x => x.id !== held), i = l.findIndex(x => x.id === s.id), a = l[i - 1]?.place ?? s.place - 1; scenes.put(held, { chapter: s.chapter, place: (a + s.place) / 2 }); setHeld(null) }
  const blank = scenes.find(s => s.title === 'New scene' && !s.what)
  const end = c => { const top = Math.max(0, ...scenes.map(s => s.place)) + 1; if (held) scenes.put(held, { chapter: c, place: top }); else return setHeld(blank ? blank.id : scenes.add({ title: 'New scene', what: '', pov: 'Nora', chapter: c, words: 1000, place: top })); setHeld(null) }
  const press = s => !held ? setHeld(s.id) : held === s.id ? setHeld(null) : before(s)
  useKey('escape', () => setHeld(null))
  return (
    <Col w="fill" pad={screen.narrow ? [18, 14, 330, 14] : [34, 40, 230, 40]} gap={24}>
      <Row w="fill" gap={20} align="end" wrap>
        <Text grow minW={220} size={screen.narrow ? 24 : 30} weight={700} leading={1.1}>{scene ? 'Now press where it goes' : `${story.length} scenes, ${(words / 1000).toFixed(1)} thousand words`}</Text>
        <Row gap={14} wrap>{Object.keys(POV).map(k => { const part = story.filter(s => s.pov === k).reduce((n, s) => n + s.words, 0); return <Row key={k} gap={6}><Col w={12} h={12} radius={6} bg={POV[k][1]} /><Text size={14}>{k} {words ? Math.round(part / words * 100) : 0}%</Text></Row> })}</Row>
      </Row>
      {[...chapters, next].map(c => (
        <Col key={c} w="fill" gap={12}>
          <Row w="hug" pad={[12, 4]} bg="#efe5cc" opacity={0.92}><Text size={14} weight={700}>{c === next ? 'A new chapter' : `Chapter ${c}`}</Text></Row>
          <Row w="fill" gap={14} wrap align="start">
            {scenes.filter(s => s.chapter === c).map(s => <SceneCard key={s.id} s={s} n={story.indexOf(s) + 1} any={!!held} held={s.id === held} onPress={() => press(s)} />)}
            <Col w={screen.narrow ? (screen.width - 42) / 2 : 110} h={158} border="line" borderW={2} radius={2} align="center" justify="center" gap={6} onPress={() => end(c)} hover={{ bg: '#ffffff22' }} label={held ? 'Pin it here' : 'New scene'}><Icon name={held ? 'pin' : 'plus'} /><Text size={14}>{held ? 'Pin it here' : 'New scene'}</Text></Col>
          </Row>
        </Col>))}
      {scene && (
        <Layer place="bottom">
          <Col w={screen.narrow ? screen.width : 860} pad={20} gap={12} bg="surface" enter="rise" shadow={{ y: -4, blur: 30, color: '#2a1d1177' }}>
            <Row w="fill" gap={10}><Entry grow size={22} weight={700} value={scene.title} onChange={title => scenes.put(held, { title })} label="Scene" placeholder="Scene" /><Button kind="quiet" icon="trash" label="Remove scene" onPress={() => { scenes.remove(held); setHeld(null) }} /><Button kind="primary" onPress={() => setHeld(null)}>Put back</Button></Row>
            <Entry lines={2} size={16} value={scene.what} onChange={what => scenes.put(held, { what })} label="What happens" placeholder="What happens, in a sentence or two" />
            <Row w="fill" gap={8} wrap>{Object.keys(POV).map(k => <Row key={k} h={36} pad={[12, 0]} bg={POV[k][0]} border={scene.pov === k ? POV[k][1] : 'line/40'} borderW={scene.pov === k ? 2 : 1} radius={3} onPress={() => scenes.put(held, { pov: k })} label={`Seen by ${k}`}><Text size={14}>{k}</Text></Row>)}<Space /><Stepper min={0} max={9000} step={100} value={scene.words} onChange={n => scenes.put(held, { words: n })} /><Text size={14}>words</Text></Row>
          </Col>
        </Layer>)}
    </Col>
  )
}
