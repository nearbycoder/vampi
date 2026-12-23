export const page = { title: 'Word roots', icon: 'layers', about: 'Greek beginnings and endings that make words', style: {
  dark: false, colors: { bg: '#8ed6cb', surface: '#a5e0d6', raised: '#c3ece5', line: '#12201e',
  text: '#0e1a18', muted: '#234a44', accent: '#0e1a18', onAccent: '#c3ece5', good: '#0e1a18', bad: '#a02512' },
  fonts: { body: 'grotesk', title: 'slab' }, radius: { control: 0, card: 0 }, sizes: { md: 15 } } }

const HEAD = { tele: 'far', micro: 'small', photo: 'light', bio: 'life', geo: 'earth',
  thermo: 'heat', chrono: 'time', phono: 'sound', auto: 'self', peri: 'around' }
const TAIL = { graph: 'a thing written', graphy: 'writing, drawing', scope: 'a thing to look with',
  meter: 'a measure', logy: 'study of', sphere: 'ball', phone: 'sound, voice' }
const WORDS = {
  telegraph: 'sends written messages over a wire', telegraphy: 'the craft of sending messages by wire',
  telescope: 'makes far things look near', telephone: 'carries a voice far away',
  telemeter: 'measures at a distance and reports back', micrograph: 'a picture taken through a microscope',
  microscope: 'makes small things look large', micrometer: 'measures very small widths', microphone: 'turns sound into a signal',
  photograph: 'a picture drawn by light', photography: 'making pictures with light',
  photometer: 'measures how strong a light is', photosphere: 'the shining surface of the sun',
  biography: 'the story of a life, written down', biology: 'the study of living things',
  biosphere: 'every part of the earth where life is', bioscope: 'an early name for a film projector',
  geography: 'describing the earth and its places', geology: 'the study of rock and the ground',
  geometer: 'someone who works in geometry', thermoscope: 'an early thermometer, before there was a scale',
  thermometer: 'measures how hot it is', thermosphere: 'the hot, thin layer of air about 90 km up',
  thermograph: 'writes down temperature as it changes', thermography: 'making pictures of heat',
  chronograph: 'a watch that also times', chronology: 'the order in which things happened', chronometer: 'a clock exact enough to steer a ship by',
  phonograph: 'the first machine to play back sound', phonology: 'the study of the sounds of a language',
  autograph: 'a name written by its owner', periscope: 'looks around a corner or over the water', perimeter: 'the length around a shape' }

export default function WordRoots() {
  const [a, setA] = useState('tele')
  const [b, setB] = useState('scope')
  const [found, setFound] = useSaved('found', ['telescope', 'telephone', 'biology', 'perimeter', 'photograph'])
  const word = a + b, means = WORDS[word], narrow = screen.narrow,
    total = Object.keys(WORDS).length, heads = Object.keys(HEAD), tails = Object.keys(TAIL)
  const pick = (x, y) => { setA(x); setB(y); const n = x + y; if (WORDS[n] && !found.includes(n)) setFound([...found, n]) }
  const W = screen.width - (narrow ? 32 : 112), big = Math.min(narrow ? 54 : 132, W / word.length * 1.62),
    side = narrow ? 64 : 150, cw = (W - side) / tails.length, ch = narrow ? 34 : Math.max(29, Math.min(42, (screen.height - 480) / 10))
  useKey('right', () => pick(a, tails[(tails.indexOf(b) + 1) % 7])); useKey('left', () => pick(a, tails[(tails.indexOf(b) + 6) % 7]))
  useKey('down', () => pick(heads[(heads.indexOf(a) + 1) % 10], b)); useKey('up', () => pick(heads[(heads.indexOf(a) + 9) % 10], b))
  return (
    <Col w="fill" minH={screen.height} justify="between" gap={narrow ? 22 : 28} pad={narrow ? [16, 22] : [56, 40]}>
      <Col w="fill" gap={narrow ? 12 : 16}>
        <Text font="slab" size={big} weight={800} leading={1.05} track={-1} color={means ? 'text' : 'muted'} strike={!means}>{word}</Text>
        <Row w="fill" gap={narrow ? 14 : 40} align="start" wrap>
          <Text w={narrow ? W : 300} color="muted">{a}, {HEAD[a]}, with {b}, {TAIL[b]}</Text>
          <Text w={narrow ? W : W - 340} minW={260} size={narrow ? 18 : 22} weight={500} leading={1.35}>{means ? means[0].toUpperCase() + means.slice(1) + '.' : 'Not a word in this set. The parts still make sense: what could it be?'}</Text>
        </Row>
      </Col>
      <Col w="fill" gap={0} borders="t" border="line" borderW={3}>
        <Row w="fill" gap={0} h={narrow ? 52 : 44} borders="b" border="line">
          <Text w={side} size={12} color="muted">{found.length} of {total} found</Text>
          {tails.map(t => <Col key={t} w={cw} h="fill" justify="center" align="center" onPress={() => pick(a, t)} label={'Ending ' + t} bg={t === b ? 'text' : undefined}><Text font="slab" size={narrow ? 11 : 17} weight={700} color={t === b ? 'raised' : 'text'}>{t}</Text></Col>)}
        </Row>
        {heads.map(h => <Row key={h} w="fill" gap={0} h={ch} borders="b" border="#12201e55">
          <Row w={side} h="fill" gap={8} pad={[narrow ? 4 : 10, 0]} bg={h === a ? 'text' : undefined} onPress={() => pick(h, b)} label={'Beginning ' + h}><Text font="slab" size={narrow ? 13 : 18} weight={700} color={h === a ? 'raised' : 'text'}>{h}</Text>{!narrow && <Text size={12} color={h === a ? 'raised' : 'muted'}>{HEAD[h]}</Text>}</Row>
          {tails.map(t => { const real = WORDS[h + t], got = found.includes(h + t), on = h === a && t === b; return <Col key={t} w={cw} h="fill" align="center" justify="center" bg={on ? 'raised' : h === a || t === b ? 'surface' : undefined} hover={{ bg: 'raised' }} onPress={() => pick(h, t)} label={h + t}>
            <Draw w={24} h={24}>{got ? <Circle cx={12} cy={12} r={9} fill="text" /> : real ? <Circle cx={12} cy={12} r={8} stroke="text" strokeW={2} /> : <Circle cx={12} cy={12} r={1.6} fill="#12201e88" />}</Draw></Col> })}
        </Row>)}
      </Col>
      <Row w="fill" gap={14} wrap><Text grow minW={240} size={13} color="muted">A ring is a word you have not opened yet. A full disc is one you know.</Text>{found.length > 0 && <Button size="sm" onPress={() => { setFound([]); setA('auto'); setB('phone') }}>Forget them all</Button>}</Row>
    </Col>
  )
}
