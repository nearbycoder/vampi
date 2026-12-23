export const page = { title: 'Slug line', icon: 'film', about: 'A screenplay that formats itself', style: {
  dark: true, colors: { bg: '#2b2d31', surface: '#fdfdfb', raised: '#3a3d42', line: '#4b4f55', text: '#f2f2ef', muted: '#a9adb3', accent: '#ff6a3d', onAccent: '#1b1c1f' },
  fonts: { body: 'type', title: 'type' }, radius: { control: 2, card: 0 } } }
const KINDS = {
  scene: { name: 'Scene', left: 0, wide: 61, next: 'action', hint: 'INT. KITCHEN - NIGHT' }, action: { name: 'Action', left: 0, wide: 61, next: 'action', hint: 'What we see and hear' },
  who: { name: 'Character', left: 20, wide: 30, next: 'says', hint: 'WHO SPEAKS' }, how: { name: 'Aside', left: 15, wide: 24, next: 'says', hint: '(quietly)' },
  says: { name: 'Dialogue', left: 10, wide: 35, next: 'who', hint: 'What they say' }, cut: { name: 'Transition', left: 44, wide: 17, next: 'scene', hint: 'CUT TO:' } }
export const samples = { './script': [
  ['scene', 'INT. NIGHT BUS - 2 A.M.'], ['action', 'Rain on the windows. Four passengers, each in a pool of their own light. MAEVE, sixties, holds a cake box on her knees with both hands.'], ['who', 'DRIVER'], ['how', '(over the speaker)'], ['says', 'Last stop. This is as far as I go, folks.'], ['who', 'MAEVE'], ['says', 'It isn’t, though.'],
  ['cut', 'CUT TO:'], ['scene', 'EXT. DEPOT - CONTINUOUS'], ['action', 'The bus stands with its doors open. Nobody gets off.'], ['scene', 'INT. NIGHT BUS - LATER'], ['action', 'The driver has turned round in his seat. The cake box is open. It says SORRY in blue icing.'], ['who', 'DRIVER'], ['says', 'Who’s it for?'],
].map(([kind, text], i) => ({ kind, text, place: i + 1 })) }
const PAGE = 55
// Lines on paper: the text wrapped to its column, and a blank one before most kinds.
const height = b => Math.max(1, Math.ceil(b.text.length / KINDS[b.kind].wide)) + (b.kind === 'says' || b.kind === 'how' ? 0 : 1)

export default function SlugLine() {
  const script = useRecords('./script').by('place')
  const [on, setOn] = useState(null)
  const here = script.findIndex(b => b.id === on), block = script[here], em = screen.narrow ? 7.2 : 9.6, size = screen.narrow ? 12.5 : 16, shift = screen.narrow ? 0.42 : 1
  let line = 0, scene = 0
  const set = script.map(b => { const at = line; line += height(b); if (b.kind === 'scene') scene++; return { ...b, page: Math.floor(at / PAGE) + 1, at, scene } })
  const scenes = set.filter(b => b.kind === 'scene').map((s, i, all) => ({ ...s, long: ((all[i + 1]?.at ?? line) - s.at) / PAGE * 8 }))
  const insert = kind => { const empty = script.find(b => !b.text); if (empty) { script.put(empty.id, { kind }); return setOn(empty.id) } const i = here < 0 ? script.length - 1 : here, a = script[i]?.place ?? 0, b = script[i + 1]?.place ?? a + 1; setOn(script.add({ kind, text: '', place: (a + b) / 2 })) }
  // Return ends a block and opens what usually comes after it.
  const write = v => { const text = v.replaceAll('\n', ''), up = ['scene', 'who', 'cut'].includes(block.kind); script.put(on, { text: up ? text.toUpperCase() : text }); if (v.includes('\n') && text.trim()) insert(KINDS[block.kind].next) }
  const drop = () => { script.remove(on); setOn(script[here - 1]?.id ?? null) }
  const minutes = line / PAGE, Side = screen.narrow ? Col : Row
  return (
    <Side w="fill" minH={screen.height} align="start">
      <Col w={screen.narrow ? 'fill' : 330} pad={screen.narrow ? [18, 16] : [34, 40]} gap={16}>
        <Row gap={10} align="baseline"><Text size={screen.narrow ? 40 : 62} leading={1}>{Math.floor(minutes)}:{String(Math.round(minutes % 1 * 60) % 60).padStart(2, '0')}</Text><Text size={14} color="muted">on screen</Text></Row>
        <Scroll dir={screen.narrow ? 'x' : 'y'} w="fill" gap={screen.narrow ? 8 : 0}>
          {scenes.map(s => (
            <Col key={s.id} w={screen.narrow ? 210 : 'fill'} gap={5} pad={[0, 10]} border="line" borders="t" onPress={() => setOn(s.id)} label={s.text}>
              <Text size={13} lines={1}>{s.scene}. {s.text || 'Unnamed scene'}</Text>
              <Row gap={2}>{Array.from({ length: Math.min(20, Math.max(1, Math.round(s.long))) }, (_, i) => <Col key={i} w={8} h={8} bg="accent" />)}<Space w={6} /><Text size={12} color="muted">{Math.max(1, Math.round(s.long))}/8 of a page</Text></Row>
            </Col>))}
        </Scroll>
      </Col>
      <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} align="center" pad={screen.narrow ? [0, 0, 130, 0] : [34, 34, 120, 0]}>
        <Col w={screen.narrow ? 'fill' : 760} minH={screen.height - 60} bg="surface" pad={screen.narrow ? [18, 22] : [64, 84, 60, 100]} gap={0} shadow={{ y: 16, blur: 40, color: '#00000077' }}>
          {set.map((b, i) => {
            const k = KINDS[b.kind], tight = b.kind === 'says' || b.kind === 'how', wide = Math.min(k.wide * em * (screen.narrow && k.left ? 1.02 : 1), screen.narrow ? screen.width - 40 : 580), rows = Math.max(1, Math.ceil((b.text.length + 1) / (wide / em - 1)))
            return (
              <Fragment key={b.id}>
                {i > 0 && b.page !== set[i - 1].page && <Row w="fill" pad={[0, 14]} gap={10}><Col grow h={1} bg="#c9c9c3" /><Text size={12} color="#6b6b66">{b.page}.</Text></Row>}
                <Col w={wide} minH={24} pad={[tight || !i ? 0 : size * 1.2, 0, 0, 0]} opacity={1}>
                  <Row w="hug" gap={0} align="start"><Space w={k.left * em * shift} />
                    {b.id === on ? <Entry focus w={wide} lines={rows} size={size} bg="#ffe9df" color="#17181a" weight={b.kind === 'scene' ? 700 : 400} value={b.text} onChange={write} onEnter={() => block.text.trim() && insert(KINDS[block.kind].next)} placeholder={k.hint} label={k.name} />
                      : <Text w={wide} size={size} leading={1.3} color={b.text ? '#17181a' : '#77777a'} weight={b.kind === 'scene' ? 700 : 400} onPress={() => setOn(b.id)}>{b.text || k.hint}</Text>}</Row>
                </Col>
              </Fragment>)
          })}
          {!script.length && <Text size={size} color="#55565a">FADE IN:</Text>}
        </Col>
      </Col>
      <Layer place="bottom">
        <Row w={screen.width} bg="raised" pad={[screen.narrow ? 10 : 34, 10]} gap={6} wrap justify="center">
          {Object.entries(KINDS).map(([id, k]) => <Button key={id} size="sm" kind={block?.kind === id ? 'primary' : 'quiet'} color={block?.kind === id ? 'onAccent' : 'text'} onPress={() => block && !block.text ? script.put(on, { kind: id }) : insert(id)}>{k.name}</Button>)}
          {block && <Button size="sm" kind="quiet" color="text" icon="trash" label="Remove block" onPress={drop} />}
        </Row>
      </Layer>
    </Side>
  )
}
