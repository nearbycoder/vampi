export const page = { title: 'Slide rule', icon: 'ruler', about: 'Multiply, divide, square and root by sliding', style: {
  dark: false, colors: { bg: '#d5d8d4', surface: '#e4e6e2', raised: '#c5c9c4', line: '#a7ada6', text: '#191a18', muted: '#565b55', accent: '#c4201d', onAccent: '#ffffff' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 13, sm: 15, md: 17, lg: 20, xl: 26, title: 36, hero: 84 }, radius: { control: 3, card: 3 } } }

const three = v => Number(v.toPrecision(3)), lead = v => { const e = Math.floor(Math.log10(v) + 1e-9); return [v / 10 ** e, e] }
// The marks between 1 and 10: every fiftieth to 2, every twentieth to 4, then every tenth.
const MARKS = [...Array.from({ length: 50 }, (_, i) => 1 + i / 50), ...Array.from({ length: 40 }, (_, i) => 2 + i / 20), ...Array.from({ length: 61 }, (_, i) => 4 + i / 10)].map(v => Math.round(v * 100) / 100)
const tall = v => Math.abs(v - Math.round(v)) < 1e-6 ? 20 : Math.abs(v * 2 - Math.round(v * 2)) < 1e-6 ? 15 : Math.abs(v * 10 - Math.round(v * 10)) < 1e-6 ? 11 : 7
const SUMS = [['2.5', '×', '3.2'], ['1.6', '×', '4.5'], ['7.2', '÷', '3'], ['3.14', '×', '2.8'], ['8.4', '÷', '1.2'], ['1.75', '×', '5.2']]

export default function SlideRule() {
  const n = screen.narrow
  const [slide, setSlide] = useSaved('slide', Math.log10(2.5))
  const [hair, setHair] = useSaved('hair', Math.log10(8))
  const [task, setTask] = useSaved('task', 0)
  const from = useRef(null)
  const [p, op, q] = SUMS[task % SUMS.length], answer = op === '×' ? p * q : p / q
  const D = 10 ** hair, back = slide < 0, cPos = hair - slide, C = cPos >= -1e-9 && cPos <= 1 + 1e-9 ? 10 ** cPos : null, first = 10 ** (back ? slide + 1 : slide)
  const right = C && (op === '×' ? Math.abs(lead(D)[0] / lead(answer)[0] - 1) < 0.012 && (Math.abs(C / q - 1) < 0.012 || Math.abs(C / p - 1) < 0.012) : Math.abs(D / p - 1) < 0.012 && Math.abs(C / q - 1) < 0.012)
  const sizes = w => { const L = n ? 900 : w - 150; return { L, x0: n ? w / 2 - hair * L : 75 } }
  const drag = e => {
    const { L } = sizes(e.w)
    if (e.phase === 'start') from.current = { slide, hair, what: Math.abs(e.y - e.h / 2) < 54 ? 'slide' : 'hair' }
    const f = from.current
    if (!f || e.phase === 'end') return
    if (f.what === 'slide') setSlide(Math.max(-1, Math.min(1, f.slide + e.dx / L)))
    else setHair(Math.max(0, Math.min(1, n ? f.hair - e.dx / L : (e.x - 75) / L)))
  }
  const rule = ({ w, h }) => {
    const { L, x0 } = sizes(w), m = h / 2, sx = x0 + slide * L, top = m - 128, X = v => Math.log10(v) * L
    const ticks = (at, y, dir) => MARKS.map(v => `M${(at + X(v)).toFixed(1)} ${y}v${dir * tall(v)}`).join('')
    // Two decades side by side, so that a number on D stands under its square.
    const squares = (at, y, dir) => [0, 1].map(k => MARKS.filter(v => v < 2 ? Math.abs(v * 10 - Math.round(v * 10)) < 1e-6 : v < 5 ? Math.abs(v * 5 - Math.round(v * 5)) < 1e-6 : Math.abs(v * 2 - Math.round(v * 2)) < 1e-6).map(v => `M${(at + (k + Math.log10(v)) * L / 2).toFixed(1)} ${y}v${dir * tall(v) * 0.85}`).join('')).join('')
    const digits = (at, y, red) => Array.from({ length: 10 }, (_, i) => <Label key={i} x={at + X(i + 1)} y={y} anchor="center" base="middle" size={i === 0 || i === 9 ? 22 : 19} weight={600} color={red ? 'accent' : '#191a18'}>{i === 9 ? 1 : i + 1}</Label>)
    const small = (at, y) => Array.from({ length: 19 }, (_, i) => (i % 9 + 1)).map((v, i) => (v < 6 || v === 1) && <Label key={i} x={at + (Math.floor(i / 9) + Math.log10(v)) * L / 2} y={y} anchor="center" base="middle" size={15} weight={500} color="#191a18">{v}</Label>)
    const tenths = (at, y) => [1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9].map(v => <Label key={v} x={at + X(v)} y={y} anchor="center" base="middle" size={13} color="#565b55">{Math.round(v * 10) % 10}</Label>)
    const hx = x0 + hair * L, end = 60
    return (
      <>
        <Rect x={x0 - end + 4} y={top + 10} w={L + end * 2} h={264} r={4} fill="#00000026" />
        <Rect x={x0 - end} y={top} w={L + end * 2} h={76} r={3} fill="#f7f0dc" stroke="#cdbf9b" strokeW={1} /><Rect x={x0 - end} y={m + 52} w={L + end * 2} h={76} r={3} fill="#f7f0dc" stroke="#cdbf9b" strokeW={1} />
        <Rect x={sx - end} y={m - 51} w={L + end * 2} h={102} fill="#fffaea" stroke="#b9ab86" strokeW={1.4} />
        <Path d={`M${x0 - end} ${top + 6}h${L + end * 2}`} stroke="#ffffff" strokeW={4} opacity={0.7} />
        <Path d={squares(x0, m - 53, -1) + ticks(x0, m + 53, 1)} stroke="#191a18" strokeW={1.1} cap="butt" /><Path d={squares(sx, m - 50, 1) + ticks(sx, m + 50, -1)} stroke="#191a18" strokeW={1.1} cap="butt" />
        {small(x0, m - 82)}{small(sx, m - 21)}{digits(sx, m + 18)}{digits(x0, m + 86)}{tenths(sx, m + 27)}{tenths(x0, m + 77)}
        {[['A', x0 - 38, m - 82], ['B', sx - 38, m - 21], ['C', sx - 38, m + 20], ['D', x0 - 38, m + 86]].map(([l, x, y]) => <Label key={l} x={x} y={y} anchor="center" base="middle" size={20} weight={700} color="accent">{l}</Label>)}
        <Rect x={hx - 38} y={top - 12} w={76} h={280} r={5} fill="#a9c3cf" opacity={0.22} /><Rect x={hx - 38} y={top - 12} w={76} h={280} r={5} stroke="#6f7f86" strokeW={2} /><Rect x={hx - 38} y={top - 16} w={76} h={9} r={3} fill="#59646a" /><Rect x={hx - 38} y={m + 131} w={76} h={9} r={3} fill="#59646a" />
        <Line x1={hx} x2={hx} y1={top - 8} y2={m + 132} stroke="accent" strokeW={1.6} />
      </>
    )
  }
  const Read = ({ name, about, v }) => <Col grow minW={n ? 150 : 0} gap={0} pad={[10, 0, 0, 0]} border="text" borders="t"><Text color="muted">{name}</Text><Text size={n ? 30 : 42} weight={600} leading={1.05}>{v}</Text><Text size="sm" color="muted">{about}</Text></Col>
  const set = () => { const [a] = lead(+p), [b] = lead(+q); if (op === '×') { const s = Math.log10(a), c = Math.log10(b); if (s + c <= 1) { setSlide(s); setHair(s + c) } else { setSlide(s - 1); setHair(s + c - 1) } } else { const s = Math.log10(a) - Math.log10(b); setSlide(s); setHair(Math.log10(a)) } }
  return (
    <Col w="fill" minH={screen.height} pad={[0, n ? 22 : 44]} gap={n ? 18 : 30} justify="between">
      <Row w="fill" pad={[n ? 16 : 75, 0]} gap={20} align="end" wrap={n}>
        <Text grow minW={280} size={n ? 40 : 72} weight={600} leading={1}>{C ? `${first.toFixed(2)} × ${C.toFixed(2)} = ${(first * C).toPrecision(3)}` : 'The slide ends before the line'}</Text>
        <Text w={n ? 340 : 300} color="muted" leading={1.35}>{C ? 'The first number is on D, under the end of C. The second is on C, under the red line. Their product is on D, under the same line.' : 'Move the red line back over the slide, or use the other end of it.'}</Text>
      </Row>
      <Draw w="fill" h={n ? 330 : 320} label="Rule: drag the middle strip, or drag the glass" cursor="ew-resize" onDrag={drag}>{rule}</Draw>
      <Row w="fill" pad={[n ? 16 : 75, 0]} gap={n ? 14 : 26} align="start" wrap={n}>
        <Read name="On D" v={D.toFixed(2)} about="under the line" /><Read name="On A" v={(D * D).toPrecision(3)} about="the square of D" /><Read name="On C" v={C ? C.toFixed(2) : 'none'} about="on the slide" /><Read name="D over C" v={C ? three(D / C) : 'none'} about="divided" />
        <Col w={n ? '100%' : 330} gap={8} pad={[12, 0, 0, 0]} border="accent" borders="t" borderW={2}>
          <Row w="fill"><Text grow size="xl" weight={600}>{right ? `${p} ${op} ${q} = ${three(answer)}` : `Now try ${p} ${op} ${q}`}</Text>{right && <Icon name="check" size={22} color="accent" />}</Row>
          <Row gap={8}><Button kind={right ? 'primary' : 'outline'} onPress={() => setTask(task + 1)}>Another</Button><Button kind="quiet" onPress={set}>Show me</Button></Row>
        </Col>
      </Row>
    </Col>
  )
}
