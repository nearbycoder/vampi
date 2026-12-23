export const page = { title: 'Parts of a flower', icon: 'flower', about: 'A plate from an old encyclopedia, cut open', style: {
  dark: true, colors: { bg: '#0f1712', surface: '#17221b', raised: '#223127', line: '#3b4f41', text: '#f1ead8', muted: '#a8b3a0', accent: '#e6b34c', onAccent: '#1c1503', good: '#9fd08a', bad: '#f0907c' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 2, card: 2 }, sizes: { md: 16 } } }

// name, where its number stands, where its line ends, what it does
const PARTS = [
  ['Petal', 60, 86, 118, 128, 'Coloured or scented, it calls the insects.'], ['Stigma', 330, 60, 256, 82, 'The sticky tip where pollen lands.'], ['Style', 372, 150, 254, 160, 'The stalk a pollen tube grows down through.'],
  ['Anther', 62, 180, 190, 148, 'Makes the pollen and lets it go.'], ['Filament', 50, 250, 202, 214, 'Holds the anther up in the way of visitors.'], ['Ovary', 440, 262, 268, 290, 'Closed room for the ovules. It becomes the fruit.'],
  ['Ovule', 446, 322, 252, 302, 'Holds the egg cell. After fertilisation it is a seed.'], ['Sepal', 56, 330, 172, 326, 'Green leaves that wrapped the bud.'], ['Receptacle', 424, 384, 258, 346, 'The end of the stalk that all parts sit on.'], ['Pedicel', 70, 420, 246, 420, 'The stalk of a single flower.']]
const PETAL = ['M236 322C150 316 62 226 84 110C96 66 142 74 168 116C204 176 226 250 246 318Z', 'M264 322C350 316 438 226 416 110C404 66 358 74 332 116C296 176 274 250 254 318Z']

export default function FlowerPlate() {
  const [at, setAt] = useState(5)
  const [test, setTest] = useState(false)
  const [order, setOrder] = useState([])
  const [tries, setTries] = useState({})
  const [slip, setSlip] = useState(null)
  const [best, setBest] = useSaved('best', 7)
  const cur = test ? order[0] : at, W = screen.narrow ? screen.width - 16 : Math.min(620, screen.height * 0.98), H = W * 470 / 500
  const start = () => { const l = PARTS.map((_, i) => i); for (let i = 9; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[l[i], l[j]] = [l[j], l[i]] } setOrder(l); setTries({}); setTest(true); setSlip(null) }
  const guess = i => {
    if (!test) { setAt(i); return }
    if (cur === undefined || tries[i]) return
    if (i !== cur) { setSlip(i); setTries({ ...tries, ['m' + cur]: true }); return }
    const t = { ...tries, [i]: true }; setTries(t); setOrder(order.slice(1)); setSlip(null)
    if (order.length === 1) setBest(Math.max(best, PARTS.filter((_, k) => !t['m' + k]).length))
  }
  const clean = PARTS.filter((_, k) => tries[k] && !tries['m' + k]).length, over = test && !order.length
  const Box = screen.narrow ? Col : Row
  return (
    <Box w="fill" minH={screen.height} align="center" justify="center" gap={screen.narrow ? 12 : 56} pad={screen.narrow ? [8, 16] : 30}>
      <Draw w={W} h={H} view={[500, 470]} label="A flower cut open">
        <Rect x={4} y={4} w={492} h={462} stroke="line" strokeW={1} /><Rect x={9} y={9} w={482} h={452} stroke="line" strokeW={0.5} />
        {PETAL.map(d => <Path key={d} d={d} fill={{ from: '#e58aa0', to: '#8e3350', angle: 170 }} stroke="#f6c9d2" strokeW={1.2} />)}
        {[0, 1].map(k => Array.from({ length: 6 }, (_, i) => { const s = k ? 1 : -1, a = 250 + s * (i * 13 + 60), top = 104 + i * 17; return <Path key={k + ':' + i} d={`M${250 + s * (8 + i)} 312Q${250 + s * (46 + i * 11)} ${220 + i * 9} ${a + s * (22 + i * 3)} ${top}`} stroke="#f6c9d2" strokeW={0.7} opacity={0.5} /> }))}
        <Path d="M240 336C196 344 160 326 140 288C176 292 214 306 246 330Z" fill="#5f8f4e" stroke="#b9d9a0" strokeW={1} /><Path d="M260 336C304 344 340 326 360 288C324 292 286 306 254 330Z" fill="#5f8f4e" stroke="#b9d9a0" strokeW={1} />
        <Path d="M243 345C242 390 240 420 238 462H262C260 420 258 390 257 345Z" fill="#6f9c57" stroke="#b9d9a0" strokeW={1} /><Path d="M218 330Q250 366 282 330L262 352Q250 360 238 352Z" fill="#86b169" stroke="#b9d9a0" strokeW={1} />
        {[[190, 146, 224], [214, 112, 234], [310, 146, 276], [286, 112, 266]].map(([x, y, b]) => <Fragment key={x}><Path d={`M${b} 326Q${(x + b) / 2 - (x < 250 ? 14 : -14)} 230 ${x} ${y}`} stroke="#f4e6bf" strokeW={3} />
          <Path d={`M${x - 9} ${y + 10}q-6 -24 5 -30q5 -3 8 0q10 8 4 30q-8 6 -17 0ZM${x} ${y - 18}v28`} fill="#e6b34c" stroke="#7a5312" strokeW={1} /></Fragment>)}
        <Path d="M245 250C246 190 246 130 245 92H256C255 130 255 190 256 250Z" fill="#cfe0a4" stroke="#f0f5d8" strokeW={1} /><Path d="M234 92Q236 76 250 80Q265 76 267 92Q250 102 234 92Z" fill="#e9f2b8" stroke="#ffffff" strokeW={1} />
        <Path d="M250 244C282 254 290 300 272 328Q250 342 229 328C210 300 219 254 250 244Z" fill="#a9c774" stroke="#f0f5d8" strokeW={1.4} />
          <Path d="M250 260C270 268 275 300 264 318Q250 326 237 318C226 300 231 268 250 260Z" fill="#4d6b34" />
        {[[244, 278], [257, 284], [244, 294], [256, 302], [246, 311]].map(([x, y]) => <Circle key={y} cx={x} cy={y} r={5} fill="#f4ecd0" stroke="#7d8f55" strokeW={1} />)}
        {PARTS.map(([n, x, y, a, b], i) => { const on = i === cur, known = !test || tries[i]; return <Fragment key={n}>
          <Line x1={x} y1={y} x2={a} y2={b} stroke={on ? 'accent' : 'text'} strokeW={on ? 1.8 : 0.8} opacity={on ? 1 : 0.6} /><Circle cx={a} cy={b} r={2.4} fill={on ? 'accent' : 'text'} />
          <Circle cx={x} cy={y} r={on ? 16 : 13} fill={on ? 'accent' : 'bg'} stroke={on ? 'accent' : known ? 'text' : 'line'} strokeW={1} onPress={() => !test && setAt(i)} motion="spring" />
            <Label x={x} y={y + 0.5} anchor="center" base="middle" font="serif" size={14} weight={600} color={on ? 'onAccent' : 'text'}>{i + 1}</Label></Fragment> })}
      </Draw>
      <Col w={screen.narrow ? screen.width - 32 : 400} gap={screen.narrow ? 12 : 20}>
        {!screen.narrow && <Text upper track={3} size="sm" color="muted">Botany, plate IV</Text>}
        <Text font="didone" size={screen.narrow ? 34 : 58} leading={1.02}>{over ? `${clean} of 10 at once` : test ? `What is number ${cur + 1}?` : PARTS[at][0]}</Text>
        <Text size="lg" color={slip !== null ? 'bad' : 'muted'} leading={1.4}>{over ? `Best so far: ${Math.max(best, clean)}` : test ? slip !== null ? `No, the ${PARTS[slip][0].toLowerCase()} is number ${slip + 1}. ${PARTS[cur][5]}` : 'Choose its name below' : PARTS[at][5]}</Text>
        <Grid cols={2} gap={[20, 0]}>
          {PARTS.map(([n], i) => <Row key={n} w="fill" h={40} gap={10} border="line" borders="b" onPress={() => guess(i)} label={n}><Text w={22} color="accent">{!test || tries[i] ? i + 1 : ''}</Text>
            <Text grow italic={!test && i === at} weight={!test && i === at ? 600 : 400} color={test && tries[i] ? 'muted' : 'text'}>{n}</Text></Row>)}
        </Grid>
        <Row gap={10} wrap><Button kind="primary" onPress={() => test && !over ? setTest(false) : start()}>{over ? 'Once more' : test ? 'Show the names' : 'Hide the names'}</Button>{over && <Button onPress={() => setTest(false)}>Back to the plate</Button>}</Row>
        {!screen.narrow && <Text size="sm" color="muted">Stigma, style and ovary together are the carpel. Anther and filament together are a stamen.</Text>}
      </Col>
    </Box>
  )
}
