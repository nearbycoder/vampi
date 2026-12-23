export const page = { title: 'South America', icon: 'map', about: 'Tap the country you are asked for', style: {
  dark: true, colors: { bg: '#0e3b43', surface: '#14505a', raised: '#1b616c', line: '#2c7480', text: '#f3efe0', muted: '#9fc0bf', accent: '#ffb627', onAccent: '#2b1c00', good: '#8fd694', bad: '#ff8a70' },
  fonts: { body: 'condensed', title: 'condensed' }, radius: { control: 4, card: 4 }, sizes: { sm: 15, md: 17, lg: 21 } } }

// Outlines after Natural Earth, which is in the public domain.
const LAND = [
  ['Argentina', 'Buenos Aires', 'M152 280L149 297L147 310L155 319L154 324L158 330L149 343L131 347L123 345L123 362L115 365L105 362L106 373L110 375L114 373L115 378L106 377L110 380L105 385L102 398L94 400L90 407L95 416L101 417L99 423L101 424L91 434L88 444L83 441L81 444L85 445L78 460L85 467L63 463L60 451L55 451L53 440L59 432L64 412L67 400L62 396L68 394L64 392L62 377L64 352L70 343L68 330L72 324L72 318L76 310L72 287L76 280L77 267L86 257L84 242L92 237L93 229L99 222L109 225L110 229L113 223L121 225L131 235L152 246L146 260L164 260L170 254L171 247L176 248L176 258L164 266ZM83 494L84 470L84 477L92 485L105 492L97 496Z', 84, 330, 13],
  ['Bolivia', 'Sucre', 'M78 193L82 185L79 181L83 161L78 151L84 152L104 143L106 157L134 169L136 185L148 185L148 191L153 198L149 211L143 205L127 207L121 225L113 223L110 229L109 225L99 222L93 229L88 229L83 212L85 206Z', 113, 183, 12],
  ['Brazil', 'Brasília', 'M95 74L103 78L116 68L108 55L120 59L131 54L133 49L137 49L139 55L138 65L142 73L159 70L163 70L163 66L171 67L182 68L190 57L192 56L201 75L183 92L194 88L197 95L204 93L202 99L212 87L216 86L233 93L233 102L236 97L241 97L263 100L280 113L291 115L295 132L275 161L270 163L268 194L256 223L250 229L234 230L208 246L207 268L187 294L196 282L192 279L192 284L179 306L180 299L176 294L165 285L162 286L157 279L152 280L164 266L176 258L176 248L171 247L173 237L166 236L163 225L150 224L149 211L153 198L148 191L148 185L136 185L134 169L106 157L104 143L84 152L78 151L71 151L72 141L62 145L55 141L56 138L50 129L57 114L75 108L79 89L75 78L80 78L76 75L76 71L91 69ZM202 83L210 84L207 91L197 93L196 84Z', 190, 140, 20],
  ['Chile', 'Santiago', 'M72 199L78 193L85 206L83 212L88 229L93 229L92 237L84 242L86 257L77 267L76 280L72 287L76 310L72 318L72 324L68 330L70 343L64 352L62 377L64 392L68 394L62 396L67 400L64 412L59 432L53 440L55 451L60 451L63 463L85 467L80 466L70 472L67 483L60 478L64 479L67 472L59 479L56 477L58 472L66 470L58 469L55 475L52 472L55 469L50 470L48 465L58 463L59 466L59 461L55 458L59 462L53 464L49 461L50 456L43 451L46 447L51 453L52 449L50 452L46 446L51 440L50 434L48 438L50 429L47 429L46 425L54 426L52 422L49 425L46 422L49 421L48 414L44 411L39 414L43 405L50 401L48 408L52 405L51 412L52 402L57 402L54 398L58 394L55 390L61 368L53 370L50 364L55 349L52 334L66 298L65 271L71 253L74 220ZM84 470L83 494L63 490L73 490L70 486L72 481L73 488L80 490L74 483L79 478L73 478L73 471ZM51 383L48 382L50 370L54 373ZM47 436L46 444L45 438L40 442L44 432ZM57 479L61 482L57 486L58 483L55 484L51 480ZM77 494L85 495L87 502L80 497L78 500L75 497ZM52 392L50 401L46 394L50 390Z', 40, 300, 10],
  ['Colombia', 'Bogotá', 'M67 7L58 14L54 24L58 25L62 38L74 38L79 44L91 43L88 54L92 61L88 64L95 74L91 69L76 71L76 75L80 78L75 78L79 89L75 108L70 106L74 99L69 96L57 97L42 83L29 79L20 73L31 57L28 56L30 46L26 37L30 32L29 28L33 32L32 28L40 23L39 18L45 12L47 14L64 4Z', 63, 58, 10],
  ['Ecuador', 'Quito', 'M42 83L40 92L23 103L19 113L10 110L10 103L13 95L11 99L7 96L7 89L11 86L12 77L20 73L29 79Z', 24, 92, 8],
  ['Guyana', 'Georgetown', 'M133 49L129 45L130 40L135 38L133 35L137 28L147 36L146 42L150 39L155 47L150 56L159 70L142 73L138 65L139 55L137 49Z', 148, 60, 7],
  ['Paraguay', 'Asunción', 'M149 211L150 224L163 225L166 236L173 237L171 247L170 254L164 260L146 260L152 246L131 235L121 225L127 207L143 205Z', 148, 234, 8],
  ['Peru', 'Lima', 'M75 108L57 114L50 129L56 138L55 141L62 145L72 141L71 151L78 151L83 161L79 181L82 185L78 193L72 199L36 171L36 166L20 136L13 124L5 120L4 109L10 103L10 110L19 113L23 103L40 92L42 83L57 97L69 96L74 99L70 106Z', 42, 130, 12],
  ['Suriname', 'Paramaribo', 'M174 48L172 52L175 60L171 67L163 66L163 70L159 70L150 56L155 47L156 44L170 44L175 46Z', 166, 57, 6],
  ['Uruguay', 'Montevideo', 'M179 306L174 313L161 315L147 307L149 297L152 280L157 279L162 286L165 285L176 294L180 299Z', 164, 301, 7],
  ['Venezuela', 'Caracas', 'M137 28L133 35L135 38L130 40L129 45L133 49L131 54L120 59L108 55L116 68L103 78L95 74L88 64L92 61L88 54L91 43L79 44L74 38L62 38L58 25L54 24L58 14L67 7L63 9L65 15L62 20L65 25L68 21L66 13L76 10L75 5L87 16L98 15L105 19L114 16L111 15L126 14L119 16L123 21L133 23L127 28Z', 102, 34, 11],
  ['French Guiana', '', 'M171 67L175 60L172 52L174 48L176 46L182 48L190 57L182 68Z'],
]
const INK = ['#e4572e', '#ffb627', '#76b041', '#f08a4b', '#17a398', '#e8c547', '#d1495b', '#5fa8d3']

export default function SouthAmerica() {
  const [ask, setAsk] = useSaved('ask', 'name')
  const [found, setFound] = useSaved('found', { Uruguay: 1, Ecuador: 2 })
  const [turn, setTurn] = useSaved('turn', 3)
  const [miss, setMiss] = useState(0)
  const [said, setSaid] = useState('')
  const [score, setScore] = useSaved('best', 0)
  const left = LAND.filter(c => c[1] && !found[c[0]]), goal = left[turn % Math.max(1, left.length)]
  const h = screen.narrow ? 560 : Math.max(560, screen.height - 60), w = h * 300 / 506
  const tap = name => {
    if (!goal || found[name]) return
    if (name === goal[0]) {
      const all = { ...found, [name]: miss + 1 }
      setFound(all); setMiss(0); setTurn(turn * 3 + 5 & 1023); setSaid(miss ? `Yes, that is ${name}` : `${name}, at the first try`)
      if (left.length === 1) setScore(Math.max(score, Object.values(all).filter(n => n === 1).length))
    } else { setMiss(miss + 1); setSaid(name === 'French Guiana' ? 'That is French Guiana, a part of France' : `No, that is ${name}`) }
  }
  const Box = screen.narrow ? Col : Row
  const again = () => { setFound({}); setMiss(0); setSaid('') }
  return (
    <Box w="fill" minH={screen.height} align="center" justify="center" gap={screen.narrow ? 10 : 60} pad={screen.narrow ? [16, 20] : [48, 30]}>
      <Col w={screen.narrow ? screen.width - 32 : 420} gap={screen.narrow ? 8 : 20}>
        {goal ? <>
          <Text color="muted" size="lg">{ask === 'name' ? 'Where is' : 'Which country has the capital'}</Text>
          <Text size={screen.narrow ? 58 : 96} weight={700} leading={0.92} upper>{ask === 'name' ? goal[0] : goal[1]}</Text>
        </> : <>
          <Text color="muted" size="lg">All twelve found</Text>
          <Text size={screen.narrow ? 58 : 96} weight={700} leading={0.92} upper>{Object.values(found).filter(n => n === 1).length} at once</Text>
        </>}
        <Text size="lg" color={said.startsWith('No') || said.startsWith('That') ? 'bad' : 'good'}>{miss > 2 ? 'It is the one with the bright edge' : said || ' '}</Text>
        <Row gap={10} wrap>
          <Choice value={ask} options={[{ value: 'name', label: 'Countries' }, { value: 'capital', label: 'Capitals' }]} onChange={setAsk} />
          <Button icon="refresh" onPress={again}>Start again</Button>
        </Row>
        {!screen.narrow && <Col w="fill" gap={0} pad={[12, 0, 0, 0]}>
          {LAND.filter(c => c[1]).map((c, i) => <Row key={c[0]} w="fill" h={30} border="line" borders="t" gap={10}>
            <Text grow weight={600} color={found[c[0]] ? 'text' : 'muted'} opacity={found[c[0]] ? 1 : 0.6}>{found[c[0]] ? c[0] : 'not found yet'}</Text>
            <Text color="muted" opacity={found[c[0]] ? 1 : 0}>{c[1]}</Text>
            <Row w={44} gap={4} justify="end">{found[c[0]] && Array.from({ length: Math.min(4, found[c[0]]) }, (_, k) => <Col key={k} w={7} h={7} radius={4} bg={k ? 'bad' : 'good'} />)}</Row>
          </Row>)}
        </Col>}
        {!screen.narrow && score > 0 && <Text color="muted">Best round: {score} of 12 at the first try</Text>}
      </Col>
      <Draw w={w} h={h} view={[300, 506]} label="Map of South America">
        {LAND.map(([name, , d], i) => <Path key={name} d={d} fill={found[name] ? INK[i % 8] : name === 'French Guiana' ? '#1b616c' : '#2f7f8a'} stroke={miss > 2 && goal?.[0] === name ? 'accent' : 'bg'} strokeW={miss > 2 && goal?.[0] === name ? 3 : 1.2} motion="smooth" onPress={() => tap(name)} />)}
        {LAND.map(([name, , , x, y, size]) => found[name] && <Label key={name} x={x} y={y} anchor="center" base="middle" size={size ?? 11} weight={700} color="#10292e">{name}</Label>)}
      </Draw>
    </Box>
  )
}
