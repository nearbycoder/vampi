export const page = { title: 'Polyrhythm loom', icon: 'grid', about: 'Two rhythms against each other, woven as cloth', style: {
  dark: false, colors: { bg: '#e9e4da', surface: '#f4f0e8', raised: '#dcd5c7', line: '#beb5a3', text: '#1e2748', muted: '#646886', accent: '#27357a', onAccent: '#f4f0e8' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { md: 15 }, radius: { control: 20, card: 0 } } }
const INKS = [['#27357a', '#c8553d'], ['#1f5c4d', '#d99b2b'], ['#5a2a4d', '#6fa3b8'], ['#1d1d1f', '#a63a50']]
export const samples = { './cloths': [{ name: 'Hemiola', a: 3, b: 2, shift: 0, ink: 3 }, { name: 'Four over three', a: 4, b: 3, shift: 1, ink: 0 }, { name: 'Five and four', a: 5, b: 4, shift: 2, ink: 1 }, { name: 'Seven and three', a: 7, b: 3, shift: 1, ink: 2 }] }
const gcd = (a, b) => b ? gcd(b, a % b) : a, WORDS = { '3:2': 'Nice cup of tea', '2:3': 'Nice cup of tea', '4:3': 'Pass the bread and butter', '3:4': 'Pass the bread and butter' }

export default function PolyrhythmLoom() {
  const cloths = useRecords('./cloths'), n = screen.narrow, Box = n ? Col : Row
  const [a, setA] = useSaved('a', 4)
  const [b, setB] = useSaved('b', 3)
  const [shift, setShift] = useSaved('shift', 1)
  const [ink, setInk] = useSaved('ink', 0)
  const [bpm, setBpm] = useSaved('bpm', 60)
  const [name, setName] = useState('')
  const [at, setAt] = useState(null)
  const lcm = a * b / gcd(a, b), hit = (n, i) => i % (lcm / n) === 0, [one, two] = INKS[ink % 4], here = cloths.find(c => c.a === a && c.b === b && c.shift === shift && c.ink === ink)
  useInterval(() => setAt(i => (i + 1) % lcm), at === null ? null : 240000 / bpm / lcm)
  useKey('space', () => setAt(at === null ? 0 : null))
  const both = Array.from({ length: lcm }, (_, i) => i).filter(i => hit(a, i) && hit(b, i)).length
  const load = c => { setA(c.a); setB(c.b); setShift(c.shift); setInk(c.ink); setAt(null) }
  const keep = () => { cloths.add({ name: name.trim() || `${a} against ${b}`, a, b, shift, ink }); setName('') }
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Draw w="fill" h={n ? 330 : 452} label="Woven rhythm" cursor="pointer" onPress={() => setAt(at === null ? 0 : null)}>
        {({ w, h }) => {
          const rep = Math.max(1, Math.round(w / 34 / lcm)), cols = lcm * rep, cw = w / cols, rows = Math.max(6, Math.min(24, Math.floor(1100 / cols))), rh = h / rows
          return <>
            <Rect x={0} y={0} w={w} h={h} fill="surface" />
            {Array.from({ length: rows }, (_, r) => { const mine = r % 2 ? b : a, move = Math.floor(r / 2) * shift; return Array.from({ length: cols }, (_, c) => hit(mine, (c + move) % lcm) && <Rect key={r + ':' + c} x={c * cw + 1} y={r * rh + 1} w={cw - 2} h={rh - 2} r={Math.min(cw, rh) * 0.18} fill={r % 2 ? two : one} opacity={at === null || c % lcm === at ? 1 : 0.42} />) })}
            {at !== null && Array.from({ length: rep }, (_, k) => <Rect key={'n' + k} x={(at + k * lcm) * cw} y={h - 6} w={cw} h={6} fill="text" />)}
          </>
        }}
      </Draw>
      <Col w="fill" grow={!n} pad={n ? [18, 20] : [56, 28]} gap={n ? 20 : 26}>
        <Box w="fill" gap={n ? 18 : 48} align={n ? 'stretch' : 'center'}>
          <Row gap={n ? 14 : 22}>
            {[[a, setA, one], [b, setB, two]].map(([v, set, color], i) => <Fragment key={i}>{i === 1 && <Text color="muted" size="lg">against</Text>}<Row gap={8}><Col gap={4}><Button size="sm" icon="plus" label="One more" onPress={() => set(Math.min(9, v + 1))} /><Button size="sm" icon="minus" label="One less" onPress={() => set(Math.max(2, v - 1))} /></Col><Text w={n ? 48 : 66} size={n ? 76 : 108} weight={700} leading={1} color={color}>{v}</Text></Row></Fragment>)}
          </Row>
          <Col grow={!n} gap={10}>
            {[[a, one], [b, two]].map(([v, color], k) => <Row key={k} w="fill" gap={n ? 2 : 4}>{Array.from({ length: lcm }, (_, i) => <Stack key={i} grow h={n ? 26 : 32} radius={6} bg={hit(v, i) ? color : 'raised'} opacity={at === null || at === i || !hit(v, i) ? 1 : 0.5} align="center" justify="center">{hit(v, i) && (lcm < 25 || !n) && <Text size={n ? 12 : 14} weight={700} color="#ffffff">{i / (lcm / v) + 1}</Text>}</Stack>)}</Row>)}
            <Text color="muted">{lcm} small steps, together {both === 1 ? 'once' : `${both} times`} in every round.{WORDS[`${a}:${b}`] ? ` Say it: ${WORDS[`${a}:${b}`]}.` : ''}</Text>
          </Col>
        </Box>
        <Box w="fill" gap={n ? 14 : 14} align={n ? 'stretch' : 'center'}>
          <Row gap={8}><Button kind="primary" size="lg" icon={at === null ? 'play' : 'stop'} onPress={() => setAt(at === null ? 0 : null)}>{at === null ? 'Weave' : 'Hold'}</Button><Stepper value={bpm} min={20} max={160} step={4} onChange={setBpm} /></Row>
          <Row gap={8}><Text color="muted">Slant</Text><Stepper value={shift} min={0} max={6} onChange={setShift} />{INKS.map(([x, y], i) => <Row key={i} w={34} h={34} radius={17} clip gap={0} border={i === ink ? 'text' : 'line'} borderW={i === ink ? 3 : 1} onPress={() => setInk(i)} label={`Yarn ${i + 1}`}><Col w={17} h={34} bg={x} /><Col w={17} h={34} bg={y} /></Row>)}</Row>
          {!n && <Space />}
          {here ? <Row gap={8}><Text weight={700}>{here.name}</Text><Button icon="trash" label="Remove this cloth" onPress={() => cloths.remove(here.id)} /></Row> : <Row gap={8} w={n ? 'fill' : undefined}><Input w={n ? 230 : 190} placeholder="Name this cloth" value={name} onChange={setName} onEnter={keep} /><Button onPress={keep}>Keep</Button></Row>}
        </Box>
        <Row w="fill" gap={8} wrap>{cloths.map(c => <Row key={c.id} h={38} pad={[14, 0]} gap={8} radius={19} bg={c.id === here?.id ? 'text' : 'surface'} onPress={() => load(c)} label={c.name}><Col w={10} h={10} radius={5} bg={INKS[c.ink % 4][0]} /><Col w={10} h={10} radius={5} bg={INKS[c.ink % 4][1]} /><Text weight={600} color={c.id === here?.id ? 'surface' : 'text'}>{c.name}</Text></Row>)}</Row>
      </Col>
    </Col>
  )
}
