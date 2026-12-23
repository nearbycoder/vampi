export const page = { title: 'Wall map of the world', icon: 'globe', about: 'Seven continents, five oceans, no names on it', style: {
  dark: false, colors: { bg: '#a9b8a8', surface: '#f3ead2', raised: '#e3d6b6', line: '#8b7a55', text: '#2a2417', muted: '#6b5f45', accent: '#9c3b22', onAccent: '#fdf5e2', good: '#2d6a45', bad: '#9c3b22' },
  fonts: { body: 'serif', title: 'condensed' }, radius: { control: 3, card: 3 }, sizes: { md: 16 } } }

// Land after Natural Earth (public domain). Russia is parted at 60 E.
const LAND = {
  Oceania: 'M776 212L803 217L827 236L812 229L803 233ZM874 319L886 313L873 327L866 325ZM765 291L738 295L734 266L752 259L764 246L774 247L781 238L791 240L789 247L801 254L806 237L834 280L825 304L816 308L802 305L792 298L795 292L790 297L778 289Z',
  Africa: 'M548 222L552 247L537 259L539 270L521 292L499 297L479 255L484 237L472 213L474 201L461 194L427 198L408 180L408 155L435 121L474 117L476 126L498 134L504 128L536 132L532 138L557 181L578 180L571 197ZM574 241L576 249L564 274L560 254Z',
  'North America': 'M98 36L210 42L212 30L232 42L243 36L247 42L214 58L219 67L244 72L250 82L250 73L259 69L255 54L265 54L281 64L289 59L311 77L272 93L287 87L289 94L300 95L287 101L289 97L282 97L260 117L259 112L261 121L247 131L249 147L234 134L207 142L210 163L232 156L228 170L241 172L241 184L256 191L191 164L165 131L176 152L170 148L139 109L143 87L115 65L82 58L71 62L73 57L38 74L57 63L37 59L48 48L30 46L46 45L34 38L59 32ZM253 29L295 43L280 44L288 52L278 51L285 55L256 49L267 40L224 29ZM146 24L161 26L142 33L135 30L138 24ZM184 27L198 35L194 38L167 39L157 35L169 34L151 31ZM221 5L295 3L258 12L249 20L226 19L238 16L230 14L237 12L233 9L245 9ZM333 3L419 7L400 10L406 10L404 18L396 18L402 24L388 29L396 33L384 34L394 35L350 46L338 60L321 51L315 42L323 35L313 36L322 34L304 21L267 15L293 6Z',
  Asia: 'M769 111L773 122L766 124L763 111L753 113L754 108L744 113L756 116L748 123L755 137L740 153L715 161L723 181L713 188L700 176L698 187L711 207L696 191L693 168L685 170L679 153L651 170L644 190L632 157L572 134L579 150L591 144L600 154L588 167L559 178L537 140L540 118L516 114L523 107L551 107L550 101L571 105L573 116L585 118L582 110L587 108L576 98L583 93L571 94L569 84L603 83L600 83L601 35L621 40L617 32L631 28L631 45L638 41L637 28L654 31L651 26L711 16L735 20L723 25L767 26L778 33L801 28L874 38L900 46L898 54L859 60L855 73L842 82L840 68L861 54L838 62L805 62L788 73L803 77L800 89L777 104L788 89ZM739 196L748 196L740 220L726 217L723 207ZM711 213L712 225L688 196ZM805 112L801 122L777 125L776 131L774 127L799 114L801 107ZM0 38L25 45L18 49L0 46Z',
  'South America': 'M304 295L308 302L287 313L291 316L282 324L286 328L280 341L271 345L262 339L275 259L246 222L256 189L271 179L271 187L275 180L295 183L315 196L314 204L322 199L329 213L362 224L348 265L331 272L315 296Z',
  Europe: 'M488 11L504 13L490 18L476 11ZM510 45L495 53L490 70L482 72L476 61L464 64L465 53L511 32L528 34L521 39L529 53L520 59L503 58L513 47ZM475 73L507 74L503 68L510 67L508 62L520 61L529 80L550 89L527 94L520 105L507 109L508 119L483 96L496 110L490 115L472 99L458 102L448 116L435 120L428 118L427 102L445 101L447 95L439 88L470 76L471 67L476 66ZM442 76L437 63L454 78L437 85ZM414 44L403 51L389 46ZM584 26L600 20L589 29L594 33L579 31ZM600 80L569 84L570 107L544 98L550 86L529 80L518 66L529 53L521 37L551 40L533 43L543 50L560 45L559 39L566 43L600 39Z',
  Antarctica: 'M0 435V422L92 423L54 402L88 398L278 393L282 377L305 368L286 380L298 394L257 402L266 405L255 408L304 418L379 411L362 405L433 387L547 384L586 375L622 380L620 390L625 391L670 376L788 373L878 389L859 401L900 422V435Z',
}
const INK = { Oceania: '#c98bab', Africa: '#d9a441', 'North America': '#d8765a', Asia: '#9db35a', 'South America': '#6fa58a', Europe: '#8f7fb5', Antarctica: '#f7f4ea' }
const SEA = ['Pacific Ocean', 'Atlantic Ocean', 'Indian Ocean', 'Southern Ocean', 'Arctic Ocean']
const AT = { 'North America': [195, 92], 'South America': [300, 250], Africa: [492, 172], Europe: [508, 88], Asia: [680, 105], Oceania: [786, 272], Antarctica: [560, 402], 'Pacific Ocean': [110, 210], 'Atlantic Ocean': [382, 150], 'Indian Ocean': [640, 250], 'Southern Ocean': [400, 362], 'Arctic Ocean': [520, 12] }
const FACT = { 'North America': '16% of all land, from Greenland to Panama', 'South America': '12% of all land, with the longest mountains', Africa: '20% of all land, on the equator and both tropics', Europe: '7% of all land, ending at the Urals', Asia: '30% of all land, and over half of all people', Oceania: '6% of all land, most of it Australia', Antarctica: '9% of all land, nearly all under ice', 'Pacific Ocean': 'The largest: wider than all the land together', 'Atlantic Ocean': 'The second largest, slowly growing', 'Indian Ocean': 'The third, and the warmest', 'Southern Ocean': 'The ring of water around Antarctica', 'Arctic Ocean': 'The smallest and the shallowest' }
const ALL = Object.keys(AT)

export default function WallMap() {
  const [named, setNamed] = useSaved('named', ['Africa', 'Pacific Ocean'])
  const [at, setAt] = useState('Asia')
  const [slip, setSlip] = useState(null)
  const [first, setFirst] = useSaved('first', 2)
  const [best, setBest] = useSaved('best', 9)
  const done = named.length === ALL.length, w = screen.narrow ? 760 : Math.min(1060, screen.width - 110, (screen.height - 270) * 900 / 435), h = w * 435 / 900
  const say = n => {
    if (named.includes(n)) { setAt(n); setSlip(null); return }
    if (n !== at) { setSlip(n); return }
    const l = [...named, n], f = first + (slip ? 0 : 1), left = ALL.filter(x => !l.includes(x))
    setNamed(l); setFirst(f); setSlip(null)
    if (left.length) setAt(left[(l.length * 5) % left.length]); else setBest(Math.max(best, f))
  }
  const again = () => { setNamed([]); setFirst(0); setSlip(null); setAt('Europe') }
  const tap = n => { setAt(n); setSlip(null) }
  const known = named.includes(at)
  const map = <Col w={w + 40} align="center" gap={0}>
    <Draw w={w + 40} h={34}><Path d={`M${w * 0.3} 26L${w / 2 + 20} 3L${w * 0.7 + 40} 26`} stroke="#5d4a2c" strokeW={1.5} /><Circle cx={w / 2 + 20} cy={4} r={4} fill="#3c3020" /><Rect x={0} y={20} w={w + 40} h={13} r={6} fill="#4a3018" /><Rect x={2} y={22} w={w + 36} h={3} r={1.5} fill="#8a6238" /></Draw>
    <Draw w={w} h={h} view={[900, 435]} label="Map of the world" bg="#c3d6d6">
      <Path d="M0 210H900M0 151H900M0 269H900" stroke="#7f9c9c" strokeW={0.8} dash={[2, 5]} />
      {Object.entries(LAND).map(([n, d]) => <Path key={n} d={d} fill={INK[n]} stroke={n === at && !known ? '#2a2417' : INK[n]} strokeW={n === at && !known ? 2.2 : 0.6} onPress={() => tap(n)} />)}
      {ALL.map((n, i) => { const [x, y] = AT[n], sea = SEA.includes(n), on = n === at; return named.includes(n)
        ? <Label key={n} x={x} y={Math.max(13, y)} anchor="center" base="middle" font={sea ? 'serif' : 'condensed'} italic={sea} weight={sea ? 400 : 700} size={sea ? 15 : 19} track={sea ? 0 : 1} color={sea ? '#2f5358' : '#2a2417'}>{sea ? n : n.toUpperCase()}</Label>
        : <Fragment key={n}><Circle cx={x} cy={Math.max(16, y)} r={on ? 14 : 11} fill={on ? '#9c3b22' : '#fdf5e2'} stroke="#2a2417" strokeW={1} onPress={() => tap(n)} motion="spring" /><Label x={x} y={Math.max(16, y) + 0.5} anchor="center" base="middle" size={on ? 15 : 12} weight={700} color={on ? '#fdf5e2' : '#2a2417'}>{i + 1}</Label></Fragment> })}
      <Rect x={2} y={2} w={896} h={431} stroke="#8b7a55" strokeW={3} />
    </Draw>
    <Draw w={w + 40} h={14}><Rect x={0} y={0} w={w + 40} h={13} r={6} fill="#4a3018" /><Rect x={2} y={2} w={w + 36} h={3} r={1.5} fill="#8a6238" /></Draw>
  </Col>
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" gap={18} pad={screen.narrow ? [12, 16] : [36, 16]}>
      {screen.narrow ? <Scroll dir="x" w="fill">{map}</Scroll> : map}
      <Row w={screen.narrow ? screen.width - 24 : w} gap={16} wrap={screen.narrow} pad={[18, 12]} bg="surface" radius={3} shadow={{ y: 3, blur: 10, color: '#2a241744' }}>
        <Col grow minW={240} gap={2}><Text size={24} font="condensed" weight={700} leading={1.2}>{done ? `${first} of 12 at the first try` : known ? at : `What is number ${ALL.indexOf(at) + 1}?`}</Text>
          <Text italic color={slip ? 'bad' : 'muted'}>{slip ? `Not ${slip}. ${FACT[at]}.` : known || done ? `${FACT[at]}.` : SEA.includes(at) ? 'One of the five oceans' : 'One of the seven continents'}</Text></Col>
        <Button onPress={again}>{done ? `Again, best ${best}` : 'Start over'}</Button>
      </Row>
      <Row w={screen.narrow ? screen.width - 24 : w} gap={8} wrap justify="center">
        {ALL.map((_, i) => ALL[(i * 5 + 3) % 12]).map(n => <Row key={n} w="hug" h={38} pad={[14, 0]} radius={3} bg={named.includes(n) ? '#a9b8a8' : 'surface'} border={named.includes(n) ? '#8d9d8c' : slip === n ? 'bad' : 'surface'} borderW={1.5} onPress={() => say(n)} label={n}><Text font={SEA.includes(n) ? 'serif' : 'condensed'} italic={SEA.includes(n)} weight={SEA.includes(n) ? 500 : 700} size={17} color={named.includes(n) ? '#4d5b4c' : 'text'}>{n}</Text></Row>)}
      </Row>
    </Col>
  )
}
