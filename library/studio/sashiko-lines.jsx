export const page = { title: 'Sashiko', icon: 'scissors', about: 'White running stitches on indigo', style: {
  dark: true, colors: { bg: '#16243f', surface: '#1d2f50', raised: '#263b62', line: '#3b5381', text: '#f4f1e6', muted: '#a8b6d0', accent: '#f4f1e6', onAccent: '#16243f' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 0, card: 0 } } }

const n = v => v.toFixed(1)
// Each pattern gives stitched lines for one repeat, and how wide and high that repeat is in units of the spacing.
const PATTERNS = {
  Seigaiha: { mean: 'Waves of the blue sea', w: 2, h: 1, lines: () => [0, 1].flatMap(k => [1, 0.72, 0.44].map(r => { const cx = k ? 0 : 1, cy = k ? 0.5 : 1; return arc(cx, cy, r, 180, 360) })) },
  Asanoha: { mean: 'Hemp leaf, for strong growth', w: 1.732, h: 1, lines: () => { const a = 0.866, b = a * 2, c = b / 3; return [[[0, 0], [a, 0.5]], [[a, 0.5], [b, 0]], [[0, 1], [a, 0.5]], [[a, 0.5], [b, 1]], [[a, 0], [a, 1]], [[0, 0], [0, 1]], [[0, 0], [c / 2 * 1, 0.5]], [[c / 2, 0.5], [0, 1]], [[c / 2, 0.5], [a, 0.5]], [[b, 0], [b - c / 2, 0.5]], [[b - c / 2, 0.5], [b, 1]], [[b - c / 2, 0.5], [a, 0.5]], [[0, 0], [a - c / 2, 0]], [[a - c / 2, 0], [a, 0.5]], [[a - c / 2, 0], [a, 0]], [[a, 0], [a + c / 2, 0]], [[a + c / 2, 0], [a, 0.5]], [[a + c / 2, 0], [b, 0]], [[a - c / 2, 1], [a, 0.5]], [[a + c / 2, 1], [a, 0.5]]] } },
  Shippo: { mean: 'Seven treasures, linked rings', w: 1, h: 1, lines: () => [arc(0.5, 0.5, 0.707, -135, -45), arc(0.5, 0.5, 0.707, -45, 45), arc(0.5, 0.5, 0.707, 45, 135), arc(0.5, 0.5, 0.707, 135, 225)].map(l => l.map(([x, y]) => [x, y])) },
  Yabane: { mean: 'Arrow feathers, for a straight path', w: 1, h: 1, lines: () => [[[0, 0], [0, 1]], [[0.5, 0], [0.5, 1]], ...[0, 1 / 3, 2 / 3].flatMap(y => [[[0, y], [0.5, y + 1 / 3]], [[0.5, y + 1 / 3], [1, y]]])] },
  Hishi: { mean: 'Diamonds in diamonds', w: 1, h: 1.6, lines: () => [0.5, 0.36, 0.2].map(r => [[0.5, 0.8 - r * 1.6], [0.5 + r, 0.8], [0.5, 0.8 + r * 1.6], [0.5 - r, 0.8], [0.5, 0.8 - r * 1.6]]) },
  Juji: { mean: 'Crosses, the stitch to begin with', w: 1, h: 1, lines: () => [[[0.2, 0.25], [0.8, 0.25]], [[0.5, 0], [0.5, 0.5]], [[-0.3, 0.75], [0.3, 0.75]], [[0, 0.5], [0, 1]]] },
}
const arc = (cx, cy, r, a, b) => Array.from({ length: 13 }, (_, i) => { const t = (a + (b - a) * i / 12) * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)] })
const long = l => l.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - l[i][0], p[1] - l[i][1]), 0)
const stitch = (id, u, w, h) => {
  const p = PATTERNS[id], one = p.lines(), pw = p.w * u, ph = p.h * u; let d = ''
  for (let y = -1; y * ph < h; y++) for (let x = -1; x * pw < w; x++) for (const l of one) d += l.map((q, i) => `${i ? 'L' : 'M'}${n(x * pw + q[0] * u)} ${n(y * ph + q[1] * u)}`).join('')
  return d
}

export default function Sashiko() {
  const [id, setId] = useSaved('pattern', 'Asanoha')
  const [space, setSpace] = useSaved('space', 6)
  const [per, setPer] = useSaved('per', 3)
  const [cloth, setCloth] = useSaved('cloth', { w: 40, h: 40 })
  const [thread, setThread] = useSaved('thread', '#f4f1e6')
  const [done, setDone] = useSaved('done', { Juji: 100, Shippo: 35 })
  const slim = screen.narrow, p = PATTERNS[id], left = slim ? 0 : 372, W = screen.width - left, H = slim ? 380 : screen.height, cm = slim ? 14 : 20, u = space * cm
  const d = useMemo(() => stitch(id, u, W, H), [id, u, W, H])
  // Thread: the length of every line, half as much again for the back of the cloth, the knots and the turns.
  const lines = p.lines().reduce((a, l) => a + long(l), 0) * space * (cloth.w / (p.w * space)) * (cloth.h / (p.h * space)), metres = lines * 1.5 / 100, part = done[id] ?? 0, hours = lines * per / 900
  const Fact = ({ v, k }) => <Col grow gap={0}><Text size={slim ? 22 : 23} leading={1.2} lines={1}>{v}</Text><Text size="sm" color="muted">{k}</Text></Col>
  const field = (
    <Draw w={W} h={H} bg="surface" label={`${id} stitched`}><Path d={d} stroke="#0e1a30" strokeW={cm * 0.2} dash={[cm / per * 0.62, cm / per * 0.38]} cap="butt" opacity={0.6} /><Path d={d} stroke={thread} strokeW={cm * 0.13} dash={[cm / per * 0.62, cm / per * 0.38]} cap="butt" /></Draw>
  )
  const panel = (
    <Col w={slim ? 'fill' : left} h={slim ? undefined : H} pad={slim ? [18, 22] : [36, 38]} gap={24} justify="between">
      <Col w="fill" gap={slim ? 4 : 2}>{Object.entries(PATTERNS).map(([k, q]) => <Col key={k} w="fill" gap={0} pad={[0, k === id ? 6 : slim ? 6 : 3]} onPress={() => setId(k)} label={k}><Row w="fill" align="baseline"><Text size={k === id ? (slim ? 36 : 44) : 21} leading={1.15} color={k === id ? 'text' : 'muted'} grow>{k}</Text>{(done[k] ?? 0) > 0 && <Text size="sm" color="muted">{done[k] === 100 ? 'finished' : `${done[k]}%`}</Text>}</Row>{k === id && <Text italic color="muted">{q.mean}</Text>}</Col>)}</Col>
      <Col w="fill" gap={14}>
        <Row w="fill" gap={14}><Text color="muted" w={112}>{`Spacing ${space} cm`}</Text><Col grow><Slider label="Spacing" min={3} max={12} step={0.5} value={space} onChange={setSpace} /></Col></Row>
        <Row w="fill" gap={14}><Text color="muted" w={112}>{`${per} to the cm`}</Text><Col grow><Slider label="Stitches to the centimetre" min={2} max={5} step={0.5} value={per} onChange={setPer} /></Col></Row>
        <Row w="fill" gap={14}><Text color="muted" w={112}>{`${part}% sewn`}</Text><Col grow><Slider label="How much is sewn" step={5} value={part} onChange={v => setDone({ ...done, [id]: v })} /></Col></Row>
        <Row w="fill" gap={10}><Text color="muted" w={112}>Thread</Text>{['#f4f1e6', '#d9513f', '#e3b04b', '#8fb7c9'].map(c => <Col key={c} w={34} h={34} radius={17} bg={c} border="bg" borderW={thread === c ? 4 : 0} shadow={thread === c ? { y: 0, blur: 0, spread: 1.5, color: c } : null} label={`Thread ${c}`} onPress={() => setThread(c)} />)}</Row>
      </Col>
      <Col w="fill" gap={14}>
        <Row w="fill" gap={10}><Text color="muted" grow>Cloth, cm</Text><Stepper value={cloth.w} min={10} max={200} step={5} onChange={w => setCloth({ ...cloth, w })} /><Stepper value={cloth.h} min={10} max={200} step={5} onChange={h => setCloth({ ...cloth, h })} /></Row>
        <Row w="fill" gap={12} border="line" borders="t" pad={[14, 0, 0, 0]}><Fact v={`${metres.toFixed(1)} m`} k="thread" /><Fact v={hours < 1 ? `${Math.max(5, Math.round(hours * 60))} min` : `${hours.toFixed(1)} h`} k="of sewing" /><Fact v={Math.round(lines * per).toLocaleString('en')} k="stitches" /></Row>
      </Col>
    </Col>
  )
  return slim ? <Col w="fill" gap={0}>{field}{panel}</Col> : <Row w="fill" h={H} gap={0}>{panel}{field}</Row>
}
