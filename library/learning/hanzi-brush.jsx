export const page = { title: 'Order of the brush', icon: 'brush', about: 'Sixteen Chinese characters, stroke after stroke', style: {
  dark: true, colors: { bg: '#2b2522', surface: '#362f2b', raised: '#443b36', line: '#5c504a', text: '#f0e7da', muted: '#b3a496', accent: '#c93a2b', onAccent: '#fff4ec' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 2, card: 2 }, sizes: { md: 15 } } }

// h across, v down, p sweeps left, n sweeps right, d a dot, z turns. Points stand on a square of 100.
const ALL = [
  ['one', 'yi', 1, 'h 12 52 88 49'], ['two', 'er', 4, 'h 28 32 72 30|h 12 74 88 72'], ['three', 'san', 1, 'h 20 22 80 20|h 27 48 73 46|h 10 78 90 75'], ['ten', 'shi', 2, 'h 12 44 88 42|v 50 12 50 91'],
  ['person', 'ren', 2, 'p 50 14 12 86|n 44 37 90 84'], ['big', 'da', 4, 'h 14 38 86 36|p 50 12 14 88|n 51 40 88 86'], ['small', 'xiao', 3, 'z 50 12 50 86 38 76|p 30 40 14 66|d 68 38 87 66'], ['mountain', 'shan', 1, 'v 50 14 50 78|z 18 42 18 80 82 80|v 82 40 82 85'],
  ['mouth', 'kou', 3, 'v 24 28 26 82|z 24 28 77 28 74 82|h 26 76 74 76'], ['sun', 'ri', 4, 'v 28 16 28 88|z 28 16 72 16 72 88|h 29 50 71 50|h 28 84 72 84'], ['tree', 'mu', 4, 'h 12 36 88 34|v 50 10 50 92|p 48 38 12 78|n 52 38 90 76'], ['water', 'shui', 3, 'z 50 10 50 88 38 78|z 14 38 40 36 12 76|p 82 24 58 46|n 55 44 91 82'],
  ['middle', 'zhong', 1, 'v 20 30 22 64|z 20 30 80 30 78 64|h 21 60 79 60|v 50 8 50 95'], ['sky, day', 'tian', 1, 'h 24 22 76 20|h 12 46 88 44|p 50 22 13 90|n 52 46 89 88'], ['fire', 'huo', 3, 'd 24 34 34 54|p 80 30 66 50|p 50 10 12 90|n 52 54 90 89'], ['moon, month', 'yue', 4, 'p 30 14 18 90|z 30 14 74 14 74 88 62 80|h 30 38 73 38|h 29 60 73 60'],
].map(([means, say, tone, s]) => ({ means, say, tone, strokes: s.split('|').map(x => { const [k, ...n] = x.split(' '); return { k, n: n.map(Number) } }) }))
const RULES = { h: 'across', v: 'down', p: 'sweep to the left', n: 'sweep to the right', d: 'a dot', z: 'one stroke with a turn' }
const FAT = { h: [5.5, 3.6, 3.4, 6.5], v: [6.5, 4.6, 4.6, 5], p: [6, 5, 3.4, 0.8], n: [1.6, 4, 8.2, 0.8], d: [1.5, 5, 7, 2] }

// The outline of a stroke: a line whose width swells and thins as a brush is pressed and lifted.
const outline = ({ k, n }) => {
  const pts = []
  if (k === 'z') { for (let i = 0; i < n.length; i += 2) pts.push([n[i], n[i + 1], i === n.length - 2 && n[i] < n[i - 2] - 5 ? 0.8 : i ? 5.4 : 5]) }
  else { const [a, b, c, d] = n, bend = k === 'p' ? 0.16 : k === 'n' ? 0.12 : 0, mx = (a + c) / 2 - (b - d) * bend * (k === 'p' ? -1 : 1), my = (b + d) / 2 + Math.abs(c - a) * bend, w = FAT[k]
    for (let i = 0; i <= 12; i++) { const t = i / 12, s = t * 3, j = Math.min(2, Math.floor(s)); pts.push([(1 - t) ** 2 * a + 2 * t * (1 - t) * mx + t * t * c, (1 - t) ** 2 * b + 2 * t * (1 - t) * my + t * t * d, w[j] + (w[j + 1] - w[j]) * (s - j)]) } }
  const side = s => pts.map(([x, y, w], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = k === 'z' && i && i < pts.length - 1 ? 1.3 : 1; return `${(x - s * (b[1] - a[1]) / l * w * m / 1.7).toFixed(1)} ${(y + s * (b[0] - a[0]) / l * w * m / 1.7).toFixed(1)}` })
  return 'M' + [...side(1), ...side(-1).reverse()].join('L') + 'Z'
}

const Sign = ({ c, size, color = 'text' }) => <Draw w={size} h={size} view={[100, 100]} label={c.means}>{c.strokes.map((s, i) => <Path key={i} d={outline(s)} fill={color} stroke={color} strokeW={1.5} />)}</Draw>
const Tone = ({ n }) => <Draw w={26} h={20} label={`Tone ${n}`}><Path d={{ 1: 'M3 5H23', 2: 'M4 17L22 4', 3: 'M3 7L11 17L23 3', 4: 'M4 4L22 17' }[n]} stroke="accent" strokeW={2.6} /></Draw>

export default function OrderOfTheBrush() {
  const [at, setAt] = useSaved('at', 11)
  const [n, setN] = useState(0)
  const [slip, setSlip] = useState(null)
  const [clean, setClean] = useState(true)
  const [known, setKnown] = useSaved('known', [0, 1, 3, 4])
  const [show, setShow] = useState(null)
  const c = ALL[at], total = c.strokes.length, done = n >= total, size = screen.narrow ? screen.width - 76 : 440, paper = '#f3ead8'
  useInterval(() => setShow(show + 1 >= total + 2 ? null : show + 1), show === null ? null : 600)
  const pick = i => { setAt(i); setN(0); setSlip(null); setClean(true); setShow(null) }
  const press = i => {
    if (done || i < n || show !== null) return
    if (i !== n) { setSlip(i); setClean(false); return }
    setSlip(null); setN(n + 1)
    if (n + 1 === total && clean && !known.includes(at)) setKnown([...known, at])
  }
  const Box = screen.narrow ? Col : Row
  return (
    <Box w="fill" minH={screen.height} align="center" justify="center" gap={screen.narrow ? 20 : 70} pad={screen.narrow ? [16, 18] : 30}>
      <Col w="hug" align="center" gap={0} shadow={{ y: 20, blur: 44, color: '#00000088' }}>
        <Col w={size + 56} h={14} radius={7} bg="#7a4a2a" />
        <Col w={size + 40} bg={paper} pad={[0, screen.narrow ? 14 : 24]} align="center" gap={14}>
          <Draw w={size} h={size} view={[100, 100]} label={`The character for ${c.means}`} clip={false}>
            <Rect x={1} y={1} w={98} h={98} stroke="#cf8f7e" strokeW={0.5} /><Path d="M50 1V99M1 50H99M1 1L99 99M99 1L1 99" stroke="#dcb0a0" strokeW={0.35} dash={[1.5, 1.8]} />
            {c.strokes.map((s, i) => { const lit = show !== null ? i < show : i < n; return <Path key={at + ':' + i} d={outline(s)} fill={lit ? '#1b1512' : slip === i ? '#c93a2b' : '#d9cbb4'} stroke={lit ? '#1b1512' : slip === i ? '#c93a2b' : '#d9cbb4'} strokeW={1.5} motion="smooth" onPress={() => press(i)} /> })}
          </Draw>
          <Row w={size} gap={10}>
            <Text size={screen.narrow ? 26 : 34} weight={600} color="#1b1512">{c.say}</Text><Tone n={c.tone} />
            <Text grow italic size="lg" color="#6d5a49">{c.means}</Text>
            <Stack w={40} h={40} bg="accent" radius={3} align="center" justify="center" opacity={known.includes(at) ? 1 : 0.18} label={known.includes(at) ? 'Known' : 'Not yet known'}><Sign c={c} size={30} color="#fff4ec" /></Stack>
          </Row>
        </Col>
        <Col w={size + 56} h={14} radius={7} bg="#7a4a2a" />
      </Col>
      <Col w={screen.narrow ? 'fill' : 330} gap={18}>
        <Text size={screen.narrow ? 20 : 26} leading={1.25}>{slip !== null ? `Not yet. Stroke ${n + 1} goes ${RULES[c.strokes[n]?.k]}.` : done ? (clean ? 'Every stroke in its turn. The seal is yours.' : 'Finished. Do it once without a slip for the seal.') : n ? `Stroke ${n + 1} of ${total}` : 'Tap the strokes in the order they are written.'}</Text>
        <Row gap={8}><Button icon="play" onPress={() => { setN(0); setShow(0); setSlip(null) }}>Show the order</Button><Button icon="undo" label="Start again" onPress={() => pick(at)} /></Row>
        <Grid cols={screen.narrow ? 8 : 4} gap={screen.narrow ? 4 : 8}>
          {ALL.map((x, i) => <Stack key={i} w="fill" h={screen.narrow ? 42 : 68} bg={i === at ? 'raised' : 'surface'} border={known.includes(i) ? 'accent' : 'surface'} align="center" justify="center" onPress={() => pick(i)} label={x.means}><Sign c={x} size={screen.narrow ? 28 : 44} color={i === at || known.includes(i) ? 'text' : 'muted'} /></Stack>)}
        </Grid>
        <Text size="sm" color="muted">Across before down, left before right, the frame before what is in it, and the frame closed last.</Text>
      </Col>
    </Box>
  )
}
