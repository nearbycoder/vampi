export const page = { title: 'Colour the flag', icon: 'flag', about: 'You get the shapes, you remember the colours', style: {
  dark: false, colors: { bg: '#e6e6e9', surface: '#ffffff', raised: '#d9d9de', line: '#c3c3cb',
  text: '#17171c', muted: '#696974', accent: '#17171c', onAccent: '#ffffff', good: '#13734a', bad: '#c22b2b' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 10, card: 0 } } }

const INK = { red: '#d3202f', blue: '#1b3f94', sky: '#5bb5e8', green: '#0e8a4a',
  yellow: '#f9cf1f', orange: '#f47c20', black: '#141414', white: '#ffffff' }
// Shapes on a field of 150 × 100. Each takes the next colour.
const V3 = ['M0 0H50V100H0Z', 'M50 0H100V100H50Z', 'M100 0H150V100H100Z'],
  H3 = ['M0 0H150V33.3H0Z', 'M0 33.3H150V66.7H0Z', 'M0 66.7H150V100H0Z'], H2 = ['M0 0H150V50H0Z', 'M0 50H150V100H0Z']
const F = 'M0 0H150V100H0Z', cross = (x, w) => `M0 ${50 - w}H${x - w}V0H${x + w}V${50 - w}H150V${50 + w}H${x + w}V100H${x - w}V${50 + w}H0Z`,
  disc = (x, r) => `M${x - r} 50a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
const FLAGS = [
  ['France', V3, 'blue white red'], ['Italy', V3, 'green white red'], ['Ireland', V3, 'green white orange'], ['Belgium', V3, 'black yellow red'], ['Romania', V3, 'blue yellow red'], ['Nigeria', V3, 'green white green'], ['Ivory Coast', V3, 'orange white green'], ['Mali', V3, 'green yellow red'], ['Guinea', V3, 'red yellow green'], ['Peru', V3, 'red white red'],
  ['Germany', H3, 'black red yellow'], ['Netherlands', H3, 'red white blue'], ['Austria', H3, 'red white red'], ['Hungary', H3, 'red white green'], ['Bulgaria', H3, 'white green red'], ['Estonia', H3, 'blue black white'], ['Lithuania', H3, 'yellow green red'], ['Armenia', H3, 'red blue orange'], ['Gabon', H3, 'green yellow blue'],
  ['Poland', H2, 'white red'], ['Ukraine', H2, 'blue yellow'], ['Indonesia', H2, 'red white'], ['Colombia', ['M0 0H150V50H0Z', 'M0 50H150V75H0Z', 'M0 75H150V100H0Z'], 'yellow blue red'],
  ['Sweden', [F, cross(55, 9)], 'blue yellow'], ['Finland', [F, cross(50, 13)], 'white blue'], ['Denmark', [F, cross(48, 7)], 'red white'], ['Norway', [F, cross(48, 12), cross(48, 6)], 'red white blue'], ['Iceland', [F, cross(48, 11), cross(48, 5.5)], 'blue white red'],
  ['Japan', [F, disc(75, 30)], 'white red'], ['Bangladesh', [F, disc(67, 32)], 'green red'], ['Palau', [F, disc(66, 29)], 'sky yellow'],
  ['Czechia', ['M0 0H150V50H0Z', 'M0 50H150V100H0Z', 'M0 0L75 50L0 100Z'], 'white red blue'], ['Thailand', ['M0 0H150V16.7H0Z', 'M0 16.7H150V33.3H0Z', 'M0 33.3H150V66.7H0Z', 'M0 66.7H150V83.3H0Z', 'M0 83.3H150V100H0Z'], 'red white blue white red'],
].map(([name, parts, c]) => ({ name, parts, right: c.split(' ') }))

function Flag({ f, fill, w, onPart, wrong = [] }) {
  return <Draw w={w} h={w * 2 / 3} view={[150, 100]} label={`Flag of ${f.name}`}>{f.parts.map((d, i) => <Path key={i} d={d} fill={fill[i] ? INK[fill[i]] : i % 2 ? '#f3f3f5' : '#fafafb'} stroke={fill.every(Boolean) && !wrong.length ? undefined : '#b9b9c2'} strokeW={0.5} motion="smooth" onPress={onPart ? () => onPart(i) : undefined} />)}
    {wrong.map(i => { const n = f.parts[i].match(/[\d.]+/g).map(Number), at = f.parts === V3 ? [25 + i * 50, 50] : f.parts.length === 5 ? [75, [8, 25, 50, 75, 92][i]] : f.parts === H3 ? [75, 17 + i * 33] : i === 0 ? [130, 15] : [75, n[1] > 40 ? 75 : 50]; return <Fragment key={'w' + i}><Circle cx={at[0]} cy={at[1]} r={5} fill="#17171c" />
      <Path d={`M${at[0] - 1.8} ${at[1] - 1.8}l3.6 3.6m0 -3.6l-3.6 3.6`} stroke="#ffffff" strokeW={1} /></Fragment> })}</Draw>
}

export default function ColourTheFlag() {
  const [done, setDone] = useSaved('done', ['Japan', 'France', 'Poland', 'Sweden'])
  const [name, setName] = useSaved('now', 'Estonia')
  const [fill, setFill] = useState(['blue'])
  const [ink, setInk] = useState('black')
  const [wrong, setWrong] = useState(null)
  const f = FLAGS.find(x => x.name === name) ?? FLAGS[0], full = f.parts.every((_, i) => fill[i]), ok = wrong?.length === 0
  const w = screen.narrow ? screen.width - 40 : Math.min(690, (screen.height - 310) * 1.5)
  const start = n => { setName(n); setFill([]); setWrong(null) }
  const paint = i => { if (ok) return; const l = f.parts.map((_, k) => k === i ? ink : fill[k]); setFill(l); setWrong(null) }
  const check = () => { const l = f.right.map((c, i) => c === fill[i] ? -1 : i).filter(i => i >= 0); setWrong(l); if (!l.length && !done.includes(name)) setDone([...done, name]) }
  const next = () => { const left = FLAGS.filter(x => !done.includes(x.name) && x.name !== name), l = left.length ? left : FLAGS; start(l[Math.floor(Math.random() * l.length)].name) }
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" gap={22} pad={screen.narrow ? [16, 20] : [48, 28]}>
      <Row w="fill" align="end" gap={14}>
        <Text grow size={screen.narrow ? 44 : 72} weight={700} leading={0.95} track={-1}>{f.name}</Text>
        <Text color="muted" size="sm">{done.length} of {FLAGS.length}</Text>
      </Row>
      <Col w="hug" shadow={{ y: 22, blur: 50, color: '#17171c33' }}><Flag f={f} w={w} fill={f.parts.map((_, i) => fill[i])} wrong={wrong ?? []} onPart={paint} /></Col>
      <Row w="hug" gap={screen.narrow ? 6 : 14}>
        {Object.keys(INK).map(c => <Stack key={c} w={screen.narrow ? 38 : 54} h={screen.narrow ? 38 : 54} radius={27} align="center" justify="center" border={c === ink ? 'text' : 'bg'} borderW={2.5} onPress={() => setInk(c)} label={c}><Col w={screen.narrow ? 28 : 40} h={screen.narrow ? 28 : 40} radius={20} bg={INK[c]} border="#00000022" /></Stack>)}
      </Row>
      <Row w="hug" gap={12} h={46}>
        {ok ? <><Text size="lg" weight={600} color="good">That is the flag of {f.name}</Text>
          <Button kind="primary" onPress={next}>Next flag</Button></> : wrong ? <><Text size="lg" color="bad">{wrong.length === 1 ? 'One part is' : `${wrong.length} parts are`} a different colour</Text>
          <Button onPress={() => { setFill(f.right); setWrong(null) }}>Show me</Button></> : <><Button kind="primary" size="lg" off={!full} onPress={check}>{full ? 'Is it right' : 'Pick a colour, tap a part'}</Button>
            <Button size="lg" kind="quiet" onPress={next}>Another country</Button></>}
      </Row>
      <Scroll dir="x" w="fill" gap={10} h={46}>
        {FLAGS.map(x => <Col key={x.name} w={63} h={42} opacity={x.name === name ? 1 : 0.92} onPress={() => start(x.name)} label={x.name}><Flag f={x} w={63} fill={done.includes(x.name) ? x.right : []} /></Col>)}
      </Scroll>
    </Col>
  )
}
