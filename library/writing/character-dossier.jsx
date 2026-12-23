export const page = { title: 'Dossiers', icon: 'folder', about: 'A file on everyone in the story', style: {
  dark: false, colors: { bg: '#4a5a5e', surface: '#ecd6a0', raised: '#e0c588', line: '#b39650', text: '#2a2215', muted: '#6a5630', accent: '#9c2b1f', onAccent: '#fff3d6' },
  fonts: { body: 'type', title: 'type' }, radius: { control: 2, card: 4 } } }
const SKIN = ['#f1cfae', '#d9a679', '#a9714b', '#6b4128'], HAIR = ['#1f1a17', '#6b3f22', '#c98d3c', '#b9b5ac', '#8c3a22'], CUTS = ['Cropped', 'Bob', 'Long', 'Bald', 'Bun']
const AXES = [['Says', 'hides'], ['Plans', 'leaps'], ['Leads', 'follows'], ['Forgives', 'counts']]
const ASKS = [['want', 'Wants', 'out loud'], ['need', 'Needs', 'and does not know it'], ['lie', 'Believes', 'wrongly'], ['habit', 'Always', 'with the hands']]
export const samples = { './people': [
  { name: 'Nora Vance', part: 'Restorer of paintings, 34', skin: 0, hair: 1, cut: 1, axes: [30, 20, 45, 80], want: 'To sell the house by spring and never say its name again.', need: 'To be told it was not her fault.', lie: 'That people who leave are the strong ones.', habit: 'Smells old paper before reading it.' },
  { name: 'Idris Pugh', part: 'Keeps the keys, 61', skin: 2, hair: 3, cut: 0, axes: [85, 35, 70, 30], want: 'The road kept clear.', need: 'Someone to hand the keys to.', lie: 'That silence is a kindness.', habit: 'Winds his watch when lied to.' },
  { name: 'Aunt Hester', part: 'Dead before page one', skin: 0, hair: 4, cut: 4, axes: [95, 5, 10, 95], want: 'The ledger found, but late.', need: '', lie: 'That she had more time.', habit: 'Wrote in brown ink only.' } ] }

function Portrait({ p, size = 180, onPress }) {
  const skin = SKIN[p.skin], hair = HAIR[p.hair], shade = '#00000022', cut = CUTS[p.cut]
  return (
    <Col bg="#f7f3e8" pad={[10, 10, 26, 10]} shadow={{ y: 3, blur: 8, color: '#2a221566' }} onPress={onPress} label={`Portrait of ${p.name}. Press for another haircut`} w="hug">
      <Draw w={size} h={size * 1.15} view={[100, 115]} bg="#8fa3a2">
        {cut === 'Long' && <Path d="M24 50C24 16 76 16 76 50V96H24Z" fill={hair} />}
        {cut === 'Bun' && <Circle cx={50} cy={16} r={11} fill={hair} />}
        <Path d="M8 115C10 92 30 86 50 86S90 92 92 115Z" fill="#2f3a40" /><Rect x={41} y={66} w={18} h={26} r={8} fill={skin} /><Rect x={41} y={74} w={18} h={8} fill={shade} />
        <Path d="M29 46C29 24 71 24 71 46C71 66 62 78 50 78S29 66 29 46Z" fill={skin} />
        <Path d="M50 28C71 28 71 40 71 46C71 66 62 78 50 78Z" fill={shade} />
        {cut === 'Cropped' && <Path d="M28 46C25 18 75 18 72 46C68 34 60 32 50 32S32 34 28 46Z" fill={hair} />}
        {(cut === 'Bob' || cut === 'Long') && <Path d="M50 22C24 20 22 44 25 68H33C31 52 36 40 50 36C64 40 69 52 67 68H75C78 44 76 20 50 22Z" fill={hair} />}
        {cut === 'Bun' && <Path d="M28 46C26 20 74 20 72 46C64 36 58 33 50 33S36 36 28 46Z" fill={hair} />}
        {[41, 59].map(x => <Line key={x} x1={x - 4} x2={x + 4} y1={51} y2={51} stroke="#2a2215" strokeW={2} />)}<Path d="M50 52L47 61H51" stroke="#2a221599" strokeW={1.4} /><Line x1={44} x2={56} y1={68} y2={68} stroke="#2a221599" strokeW={1.6} />
      </Draw>
    </Col>
  )
}
export default function Dossiers() {
  const people = useRecords('./people')
  const [open, setOpen] = useState(null)
  const p = people.get(open) ?? people[0], set = f => people.put(p.id, f), Side = screen.narrow ? Col : Row, at = people.findIndex(x => x.id === p?.id)
  const add = () => { const blank = people.find(x => !x.name); setOpen(blank ? blank.id : people.add({ name: '', part: '', skin: 0, hair: people.length % 5, cut: people.length % 5, axes: [50, 50, 50, 50], want: '', need: '', lie: '', habit: '' })) }
  return (
    <Col w="fill" minH={screen.height} pad={screen.narrow ? [16, 10, 30, 10] : [40, 56]} gap={0}>
      <Row w="fill" align="end" gap={4} pad={[screen.narrow ? 6 : 24, 0]}>
        <Scroll dir="x" grow gap={4} align="end">{people.map(x => <Row key={x.id} h={x.id === p?.id ? 48 : 40} pad={[16, 0]} radius={[8, 8, 0, 0]} bg={x.id === p?.id ? 'surface' : '#c9ae72'} onPress={() => setOpen(x.id)} label={`File on ${x.name}`} motion="smooth"><Text size={15} weight={x.id === p?.id ? 700 : 400} lines={1}>{x.name || 'Unnamed'}</Text></Row>)}</Scroll>
        <Button bg="#4a5a5e" color="#f3e6c4" border="#4a5a5e" icon="plus" onPress={add}>{screen.narrow ? '' : 'Open a file'}</Button>
      </Row>
      {p ? (
        <Side w="fill" bg="surface" radius={6} shadow={{ y: 18, blur: 40, color: '#00000066' }} pad={screen.narrow ? [16, 20] : [48, 44]} gap={screen.narrow ? 22 : 54} align="start">
          <Col w={screen.narrow ? 'fill' : 230} gap={16} align={screen.narrow ? 'center' : 'start'}>
            <Portrait p={p} size={screen.narrow ? 150 : 196} onPress={() => set({ cut: (p.cut + 1) % CUTS.length })} />
            <Row gap={6}>{SKIN.map((c, i) => <Col key={c} w={26} h={26} radius={13} bg={c} border={p.skin === i ? 'text' : 'line'} borderW={p.skin === i ? 3 : 1} onPress={() => set({ skin: i })} label={`Skin ${i + 1}`} />)}</Row>
            <Row gap={6}>{HAIR.map((c, i) => <Col key={c} w={26} h={26} radius={4} bg={c} border={p.hair === i ? 'accent' : 'line'} borderW={p.hair === i ? 3 : 1} onPress={() => set({ hair: i })} label={`Hair ${i + 1}`} />)}</Row>
          </Col>
          <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} gap={screen.narrow ? 20 : 24}>
            <Row w="fill" align="start" gap={12}><Col grow gap={0}><Entry size={screen.narrow ? 27 : 42} weight={700} value={p.name} onChange={name => set({ name })} label="Name" placeholder="Name" /><Entry size={17} color="muted" value={p.part} onChange={part => set({ part })} label="Who they are" placeholder="Who they are to the world" /></Col>
              {!screen.narrow && <Col border="accent" borderW={3} pad={[12, 6]} align="center" radius={4}><Text color="accent" weight={700} size={20}>FILE {String(at + 1).padStart(2, '0')}</Text></Col>}</Row>
            <Grid cols={screen.narrow ? 1 : 2} gap={[36, 18]}>{ASKS.map(([k, a, b]) => <Col key={k} w="fill" gap={4} border="line" borders="t" pad={[0, 10]}><Text size={15}><Text weight={700}>{a}</Text> {b}</Text><Entry lines={3} size={17} value={p[k]} onChange={v => set({ [k]: v })} label={`${a} ${b}`} placeholder="Not known" /></Col>)}</Grid>
            <Col w="fill" gap={6}>{AXES.map(([a, b], i) => <Row key={a} w="fill" gap={12} h={32}><Text w={82} size={15} align="right">{a}</Text><Col grow><Slider value={p.axes[i]} onChange={v => set({ axes: p.axes.with(i, v) })} label={`${a} or ${b}`} color="line" /></Col><Text w={72} size={15}>{b}</Text></Row>)}</Col>
            <Row w="fill" justify="end"><Button kind="quiet" icon="trash" onPress={() => { people.remove(p.id); setOpen(null) }}>Close this file</Button></Row>
          </Col>
        </Side>
      ) : <Col w="fill" bg="surface" radius={6} h={300} align="center" justify="center" gap={12}><Text size={20}>The cabinet is empty.</Text><Button kind="primary" onPress={add}>Open the first file</Button></Col>}
    </Col>
  )
}
