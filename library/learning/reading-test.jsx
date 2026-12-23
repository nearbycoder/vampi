export const page = { title: 'Reading speed', icon: 'newspaper', about: 'Words a minute, and how much of it stayed', style: {
  dark: false, colors: { bg: '#eceae4', surface: '#f7f5f0', raised: '#dedbd2', line: '#1a1a1a', text: '#1a1a1a', muted: '#66635b', accent: '#1a1a1a', onAccent: '#f7f5f0', good: '#1f6b45', bad: '#a8321f' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 0, card: 0 }, sizes: { md: 16 } } }

const TEXTS = [
  { title: 'The long childhood of the bicycle', lead: 'It took two wheels seventy years to find their chain', body: 'In 1817 Karl Drais, a forest official in Baden, rode a wooden machine with two wheels in a line. It had no pedals. The rider sat on a padded bar and pushed the ground away with his feet, and on a good road he went faster than the post coach. Pedals came to France in the 1860s, fixed straight to the front wheel. One turn of the legs was one turn of the wheel, so the only way to go faster was a bigger wheel. By the 1870s front wheels stood as high as a man\'s chest, and a stone in the road could throw the rider over the top. The answer was a chain. In 1885 John Kemp Starley of Coventry sold the Rover, with two wheels of nearly equal size and a chain to the rear one. Three years later John Boyd Dunlop, a vet in Belfast, fitted tyres filled with air to his son\'s tricycle. Within ten years of the Rover the bicycle looked almost exactly as it does today.',
    ask: [['How did you move the machine of 1817?', ['With pedals', 'By pushing with your feet', 'With a hand crank'], 1], ['Why did front wheels grow so large?', ['For comfort', 'For fashion', 'For speed'], 2], ['What did the Rover have?', ['A chain to the rear wheel', 'Tyres filled with air', 'Three wheels'], 0]] },
  { title: 'Why the sea is salt', lead: 'Rivers carry it in, and very little carries it out', body: 'Rain is slightly acid, because it takes up carbon dioxide on its way down. As it runs over rock it dissolves a little of it, and rivers bring what they have dissolved to the sea. River water does not taste of salt, since the amounts are tiny. But the sea has no way out except evaporation, and evaporation takes the water and leaves the salt. Hot springs on the sea floor add more. The sea does not grow saltier for ever, for salts also leave it: they are built into shells, buried in mud, and left behind when shallow bays dry up. The two have been close to balance for a very long time. On average a kilogram of sea water holds about thirty-five grams of salts, and most of that is the same sodium chloride that stands on the table. In the Baltic, where many rivers meet little evaporation, it is far less. In the Dead Sea, a lake with no outlet in a hot valley, it is about ten times as much.',
    ask: [['What makes rain slightly acid?', ['Salt', 'Carbon dioxide', 'Oxygen'], 1], ['How much salt is in a kilogram of sea water?', ['About 3.5 grams', 'About 35 grams', 'About 350 grams'], 1], ['Why is the Baltic less salty?', ['Many rivers, little evaporation', 'It is colder', 'It has no mud'], 0]] }]
export const samples = { './runs': [{ on: today(-12), wpm: 214, right: 2 }, { on: today(-9), wpm: 238, right: 3 }, { on: today(-6), wpm: 262, right: 2 }, { on: today(-4), wpm: 251, right: 3 }, { on: today(-1), wpm: 276, right: 3 }] }

export default function ReadingTest() {
  const runs = useRecords('./runs', { sort: 'on' })
  const [n, setN] = useSaved('text', 0)
  const [stage, setStage] = useState('ready')
  const [from, setFrom] = useState(0)
  const [took, setTook] = useState(0)
  const [said, setSaid] = useState([])
  const t = TEXTS[n % TEXTS.length], words = t.body.split(' '), wpm = took ? Math.round(words.length / took * 60) : 0, right = t.ask.filter((q, i) => said[i] === q[2]).length, over = said.length === 3
  const start = () => { setFrom(now()); setStage('read'); setSaid([]) }
  const stop = () => { setTook(Math.max(5, (now() - from) / 1000)); setStage('ask') }
  const answer = i => { const l = [...said, i]; setSaid(l); if (l.length === 3) runs.add({ on: today(), wpm: Math.min(1500, wpm), right: t.ask.filter((q, k) => l[k] === q[2]).length }) }
  useKey('space', () => stage === 'ready' ? start() : stage === 'read' ? stop() : null)
  const cols = screen.narrow ? 1 : 3, per = Math.ceil(words.length / cols), top = Math.max(300, ...runs.map(r => r.wpm)), shown = runs.slice(-14), mean = runs.length ? Math.round(runs.slice(-5).reduce((s, r) => s + r.wpm, 0) / Math.min(5, runs.length)) : 0
  const q = t.ask[said.length]
  return (
    <Col w="fill" minH={screen.height} gap={0} pad={screen.narrow ? [16, 14] : [56, 24]}>
      <Row w="fill" h={34} gap={14}><Text grow size="sm">{today()}</Text>{!screen.narrow && <Text size="sm">{words.length} words</Text>}<Text size="sm">{mean} words a minute lately</Text></Row>
      <Col w="fill" h={4} border="line" borders="tb" />
      <Col w="fill" align="center" gap={6} pad={[0, screen.narrow ? 16 : 24]}>
        <Text font="didone" size={screen.narrow ? 36 : 66} weight={700} leading={1.02} align="center">{t.title}</Text>
        <Text italic size={screen.narrow ? 16 : 20} align="center" color="muted">{t.lead}</Text>
      </Col>
      <Col w="fill" h={1} bg="line" />
      {stage === 'read' && <Row w="fill" gap={0} align="stretch" pad={[0, 18]} enter="fade">
        {Array.from({ length: cols }, (_, i) => <Fragment key={i}>{i > 0 && <Col w={1} bg="muted" opacity={0.5} />}<Col grow pad={screen.narrow ? 0 : [0, i < 2 ? 24 : 0, 0, i ? 24 : 0]}><Text size={screen.narrow ? 17 : 18} leading={1.55}>{words.slice(i * per, (i + 1) * per).join(' ')}</Text></Col></Fragment>)}
      </Row>}
      {stage === 'ready' && <Row w="fill" gap={screen.narrow ? 20 : 60} wrap={screen.narrow} align="center" pad={[0, 40]} minH={300}>
        <Col grow minW={280} gap={16}><Text size={screen.narrow ? 20 : 26} leading={1.35}>Read at your own pace, the way you would read a paper. Stop the moment you reach the last word. Three questions follow.</Text>
          <Row gap={10} wrap><Button size="lg" kind="primary" onPress={start}>Open the paper</Button><Button size="lg" onPress={() => setN(n + 1)}>Another story</Button></Row></Col>
        <Col w={screen.narrow ? screen.width - 32 : 440} gap={6}>
          <Draw w="fill" h={200} label="Earlier readings">{({ w }) => <>
            {[100, 200, 300].map(v => <Fragment key={v}><Line x1={30} x2={w} y1={180 - v / top * 160} y2={180 - v / top * 160} stroke="muted" strokeW={0.6} dash={[1, 4]} /><Label x={0} y={180 - v / top * 160} base="middle" size={12} color="muted">{v}</Label></Fragment>)}
            {shown.map((r, i) => { const s = (w - 40) / Math.max(6, shown.length), x = 38 + i * s; return <Fragment key={r.id}><Rect x={x} y={180 - r.wpm / top * 160} w={s * 0.62} h={r.wpm / top * 160} fill="text" opacity={0.25 + r.right * 0.25} />
              <Label x={x + s * 0.31} y={174 - r.wpm / top * 160} anchor="center" size={12} weight={600}>{r.wpm}</Label></Fragment> })}
            <Line x1={30} x2={w} y1={180} y2={180} stroke="text" strokeW={1} /></>}</Draw>
          <Text size="sm" italic color="muted">The darker the bar, the more questions were right.</Text>
        </Col>
      </Row>}
      {stage === 'read' && <Row w="fill" justify="center" border="line" borders="t" pad={[0, 18]}><Button size="lg" kind="primary" onPress={stop}>I have read the last word</Button></Row>}
      {stage === 'ask' && <Row w="fill" gap={screen.narrow ? 20 : 60} wrap={screen.narrow} align="start" pad={[0, 34]}>
        <Col w={screen.narrow ? screen.width - 32 : 360} gap={0}><Text font="didone" size={screen.narrow ? 88 : 150} leading={0.95}>{wpm}</Text><Text size="lg">words a minute, in {Math.round(took)} seconds</Text>
          <Text italic color="muted">{wpm > 700 ? 'That is faster than people can take in every word.' : wpm < 180 ? 'Unhurried. Most adults read between 200 and 300.' : 'Most adults read between 200 and 300.'}</Text></Col>
        <Col grow minW={280} gap={14}>
          {over ? <><Text font="didone" size={40}>{right} of 3 right</Text>{t.ask.map(([a, l, k], i) => <Col key={i} w="fill" gap={2} border="line" borders="t" pad={[0, 10]}><Text color="muted">{a}</Text>
            <Text weight={600} color={said[i] === k ? 'good' : 'bad'}>{l[k]}{said[i] === k ? '' : `, not: ${l[said[i]].toLowerCase()}`}</Text></Col>)}<Row gap={10}><Button kind="primary" onPress={() => { setN(n + 1); setStage('ready') }}>Next story</Button></Row></>
            : <><Text size="sm" color="muted">Question {said.length + 1} of 3</Text><Text size={screen.narrow ? 24 : 32} weight={600} leading={1.2}>{q[0]}</Text>{q[1].map((a, i) => <Row key={a} w="fill" minH={54} pad={[16, 8]} border="line" bg="surface" hover={{ bg: 'raised' }} onPress={() => answer(i)}><Text size="lg">{a}</Text></Row>)}</>}
        </Col>
      </Row>}
    </Col>
  )
}
