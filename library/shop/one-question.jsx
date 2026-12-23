export const page = { title: 'One Question', icon: 'smile', about: 'Ask each customer one thing, zero to ten', style: {
  dark: false, colors: { bg: '#f4f1ea', surface: '#ffffff', raised: '#e6e1d6', line: '#cfc8ba', text: '#14120e', muted: '#6a6457', accent: '#14120e', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { sm: 14, md: 16, lg: 20 }, radius: { control: 24, card: 20 }, control: { h: 44, touch: 50, pad: 20 } } }
export const samples = { './answers': [[9, 'You remembered my name.'], [10, ''], [7, 'Parking is hard on Saturdays.'], [8, ''], [3, 'I waited twenty minutes at the till.'], [9, ''], [10, 'The repair held for two years now.'], [6, 'Fewer sizes than last year.'], [8, ''], [10, ''], [9, 'Good advice, no pushing.'], [5, ''], [8, 'Open one evening a week, please.'], [9, ''], [2, 'Nobody answered the telephone.']].map(([n, why], i) => ({ n, why, day: today(-Math.floor(i / 3)) })) }
// From a warm red through yellow to a deep green.
const TONES = ['#d3372b', '#de4f2c', '#e7682d', '#ee8231', '#f39c36', '#f6b63e', '#ecc53f', '#c3c244', '#93b74b', '#5ba552', '#2c8f58'], WORDS = ['Never again', 'Very poor', 'Poor', 'Rather poor', 'Below average', 'It was fine', 'Quite good', 'Good', 'Very good', 'Excellent', 'I tell everyone']
const inkOn = n => n < 3 || n > 9 ? '#ffffff' : '#14120e'

function Face({ n, size, ink }) {
  const k = n / 10, lift = (k - 0.5) * 34
  return <Draw w={size} h={size * 0.62} view={[100, 62]}><Circle cx={30} cy={16} r={5.5} fill={ink} motion="smooth" /><Circle cx={70} cy={16} r={5.5} fill={ink} motion="smooth" /><Path d={`M22 ${42 - lift * 0.35}Q50 ${42 + lift * 1.15} 78 ${42 - lift * 0.35}`} stroke={ink} strokeW={5.5} motion="smooth" /></Draw>
}

export default function OneQuestion() {
  const answers = useRecords('./answers')
  const [ask, setAsk] = useSaved('question', 'Would you send a friend to us?')
  const [n, setN] = useState(8)
  const [step, setStep] = useState('ask')
  const [why, setWhy] = useState('')
  const [only, setOnly] = useState(null)
  const narrow = screen.narrow, H = screen.height, ink = inkOn(n), all = answers.length
  const slide = e => setN(Math.max(0, Math.min(10, Math.floor(e.x / e.w * 11))))
  const send = () => { answers.add({ n, why: why.trim(), day: today() }); setWhy(''); setStep('thanks') }
  useKey('left', () => step === 'ask' && setN(Math.max(0, n - 1))); useKey('right', () => step === 'ask' && setN(Math.min(10, n + 1)))
  const count = Array.from({ length: 11 }, (_, i) => answers.filter(a => a.n === i).length), top = Math.max(1, ...count), fans = answers.filter(a => a.n > 8).length, foes = answers.filter(a => a.n < 7).length, score = all ? Math.round((fans - foes) / all * 100) : 0
  if (step === 'read') {
    const said = answers.filter(a => a.why && (only === null || a.n === only)).toReversed()
    return (
      <Col w="fill" minH={H} pad={narrow ? [18, 20] : [56, 36]} gap={narrow ? 22 : 30}>
        <Row w="fill" gap={12}><Entry grow size={narrow ? 19 : 24} weight={600} label="The question" value={ask} onChange={setAsk} /><Button kind="primary" onPress={() => setStep('ask')}>Ask the next one</Button></Row>
        <Row w="fill" gap={narrow ? 20 : 60} align="end" wrap={narrow}>
          <Col gap={0} w={narrow ? 354 : 300}><Text size={narrow ? 104 : 160} weight={700} leading={0.95} track={-5}>{score > 0 ? '+' : ''}{score}</Text><Text color="muted">{all} answer{all === 1 ? '' : 's'}. {fans} would send a friend, {foes} would not, the rest shrug.</Text></Col>
          <Draw grow minW={narrow ? 354 : 0} h={narrow ? 210 : 320} onPress={e => { const i = Math.max(0, Math.min(10, Math.floor(e.x / e.w * 11))); setOnly(only === i ? null : i) }} label="Answers by score">
            {({ w, h }) => count.map((c, i) => { const cw = w / 11, r = Math.min(cw * 0.42, (h - 34) / top / 2); return <Fragment key={i}>{Array.from({ length: c }, (_, j) => <Circle key={j} cx={cw * (i + 0.5)} cy={h - 34 - r - j * r * 2.06} r={r} fill={TONES[i]} opacity={only === null || only === i ? 1 : 0.25} />)}{c === 0 && <Circle cx={cw * (i + 0.5)} cy={h - 40} r={3} fill="line" />}<Label x={cw * (i + 0.5)} y={h - 8} anchor="center" size={15} weight={only === i ? 700 : 500} color={only === i ? 'text' : 'muted'} font="geo">{i}</Label></Fragment> })}
          </Draw>
        </Row>
        <Grid cols={narrow ? 1 : 2} gap={[48, 0]}>{said.map(a => <Row key={a.id} w="fill" gap={14} pad={[0, 14]} border="line" borders="b"><Stack w={38} h={38} radius={19} bg={TONES[a.n]} align="center" justify="center"><Text weight={700} color={inkOn(a.n)}>{a.n}</Text></Stack><Text grow size={17}>{a.why}</Text><Button size="sm" kind="quiet" icon="close" label="Remove this answer" onPress={() => answers.remove(a.id)} /></Row>)}</Grid>
        {!said.length && <Text color="muted">{only === null ? 'Nobody wrote a reason yet.' : `Nobody who gave ${only} said why.`}</Text>}
      </Col>
    )
  }
  return (
    <Stack w="fill" h={H} bg={TONES[n]} motion="smooth">
      <Col w="fill" h="fill" pad={narrow ? [22, 24] : [60, 44]} justify="between">
        <Row w="fill" align="start" gap={20}><Col grow><Text size={narrow ? 30 : 46} weight={600} color={ink} leading={1.12} maxW={780}>{step === 'thanks' ? 'Thank you.' : ask}</Text></Col><Row h={44} gap={8} onPress={() => setStep('read')} label="Read the answers"><Icon name="chart" size={20} color={ink} />{!narrow && <Text color={ink} weight={600}>{all} answer{all === 1 ? '' : 's'}</Text>}</Row></Row>
        {step === 'ask' && <>
          <Row w="fill" justify="between" align="end" wrap={narrow} gap={narrow ? 0 : 20}><Text size={narrow ? 220 : 380} weight={700} leading={0.85} color={ink} track={-8}>{n}</Text><Col gap={narrow ? 6 : 18} align={narrow ? 'start' : 'end'}><Face n={n} size={narrow ? 120 : 220} ink={ink} /><Text size={narrow ? 24 : 32} weight={600} color={ink}>{WORDS[n]}</Text></Col></Row>
          <Col w="fill" gap={18}>
            <Draw w="fill" h={72} onDrag={slide} onPress={slide} label="Slide from zero to ten" cursor="grab">{({ w }) => { const c = w / 11; return Array.from({ length: 11 }, (_, i) => <Fragment key={i}><Circle cx={c * (i + 0.5)} cy={36} r={i === n ? Math.min(30, c * 0.62) : Math.min(7, c * 0.2)} fill={ink} motion="spring" />{i === n && <Label x={c * (i + 0.5)} y={37} anchor="center" base="middle" size={20} weight={700} color={TONES[n]} font="geo">{i}</Label>}</Fragment>) }}</Draw>
            <Row w="fill" gap={10}><Row grow h={54} radius={27} bg="#ffffff" pad={[22, 0]}><Entry grow placeholder="Why? You may skip this" label="Why" color="#14120e" value={why} onChange={setWhy} onEnter={send} /></Row><Row h={54} radius={27} bg="#14120e" pad={[narrow ? 22 : 32, 0]} onPress={send} label="Give this answer"><Text weight={600} color="#ffffff" size={18}>Done</Text></Row></Row>
          </Col></>}
        {step === 'thanks' && <><Face n={10} size={narrow ? 260 : 420} ink={ink} /><Row><Row h={54} radius={27} bg="#14120e" pad={[32, 0]} onPress={() => { setN(8); setStep('ask') }} label="Next customer"><Text weight={600} color="#ffffff" size={18}>Next customer</Text></Row></Row></>}
      </Col>
    </Stack>
  )
}
