export const page = { title: 'Egg', icon: 'egg', about: 'See the yolk before you boil it', style: {
  dark: false, colors: { bg: '#ffd21f', surface: '#ffe36b', raised: '#ffe788', line: '#c79a00', text: '#241b00', muted: '#5e4a00', accent: '#241b00', onAccent: '#ffd21f' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 999, card: 28 }, weights: { title: 800, label: 700 } } }

const DONE = [[0, 'Barely held', 'The white still trembles. Only for the brave.'], [5, 'Dipping', 'White just set, yolk like cream. Cut the toast thin.'], [6, 'Runny', 'Peels with care. Spills over rice or leaves.'], [7, 'Jammy', 'Holds its shape and shines. For ramen and salads.'], [8.5, 'Fudgy', 'Set at the rim, soft in the middle.'], [10, 'Firm', 'Yellow all through, still moist.'], [11.5, 'Hard', 'For sandwiches and the lunchbox.']]
const SIZES = { Small: -0.5, Medium: 0, Large: 0.5 }
const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')
const half = n => `${Math.floor(n)}${n % 1 >= 0.5 ? '½' : ''}`

// Half an egg, cut down its length. `k` is how far the yolk has set, 0 to 1.
function Egg({ w, k, left, onSet }) {
  const h = w * 1.3, c = w / 2, egg = (s, up = 0) => { const a = w / 2 * s, t = h * 0.5 - h * 0.5 * s + up, b = h - h * 0.5 + h * 0.5 * s + up, m = h * 0.61 + up; return `M${c} ${t}C${c + a * 0.62} ${t} ${c + a} ${m - h * 0.24 * s} ${c + a} ${m}C${c + a} ${m + h * 0.23 * s} ${c + a * 0.56} ${b} ${c} ${b}C${c - a * 0.56} ${b} ${c - a} ${m + h * 0.23 * s} ${c - a} ${m}C${c - a} ${m - h * 0.24 * s} ${c - a * 0.62} ${t} ${c} ${t}Z` }
  const y = h * 0.62, r = w * 0.27, soft = 1 - k
  return (
    <Draw w={w} h={h} label="How long to boil" cursor="ew-resize" onPress={onSet} onDrag={onSet}>
      <Path d={egg(1)} fill="#e3ad6e" /><Path d={egg(0.965)} fill={{ from: '#ffffff', to: mix('#eef0ea', '#fffdf5', k) }} />
      <Circle cx={c} cy={y} r={r + 3} fill={mix('#fff3c4', '#dfe0b8', Math.max(0, k * 2 - 1))} />
      <Circle cx={c} cy={y} r={r} fill={mix('#f7a51c', '#f6d25a', k)} motion="smooth" />
      {soft > 0.05 && <Circle cx={c} cy={y} r={r * Math.min(0.93, soft * 1.15 + 0.12)} fill={mix('#f07c00', '#f5b52a', k)} motion="smooth" />}
      {soft > 0.8 && <Path d={`M${c - r * 0.5} ${y + r * 0.66}C${c - r * 0.6} ${y + r * (1 + soft * 0.7)} ${c - r * 0.1} ${y + r * (1.1 + soft * 0.6)} ${c} ${y + r * 0.8}Z`} fill="#f07c00" />}
      <Arc cx={c} cy={y} r={r * 0.72} from={200} to={262} stroke="#ffffff" strokeW={w * 0.022} opacity={0.25 + soft * 0.6} />
      {left !== null && <Path d={egg(0.985)} stroke="#241b00" strokeW={8} opacity={0.12} />}
    </Draw>
  )
}
export default function EggTimer() {
  const [mins, setMins] = useSaved('mins', 7)
  const [size, setSize] = useSaved('size', 'Medium')
  const [cold, setCold] = useSaved('cold', true)
  const [ends, setEnds] = useSaved('ends', null)
  const time = useNow(ends ? 250 : 60000), small = screen.narrow
  const real = mins + SIZES[size] + (cold ? 0.5 : 0), left = ends ? Math.max(0, (ends - time) / 1000) : null
  const at = ends ? Math.max(3, Math.min(mins, mins - left / 60 * mins / real)) : mins, k = Math.max(0, Math.min(1, (at - 4.5) / 7)), word = DONE.findLast(d => mins >= d[0])
  const set = e => { if (!ends) setMins(Math.round((3 + Math.max(0, Math.min(1, e.x / e.w)) * 10) * 2) / 2) }
  useKey('left', () => !ends && setMins(Math.max(3, mins - 0.5))); useKey('right', () => !ends && setMins(Math.min(13, mins + 0.5)))
  const over = ends && left <= 0, Flow = small ? Col : Row, w = small ? 230 : Math.min(500, screen.height / 1.3 - 70)
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={small ? 18 : 90} pad={small ? [20, 20] : [60, 30]}>
      <Egg w={w} k={k} left={left} onSet={set} />
      <Col w={small ? 'fill' : 470} gap={small ? 14 : 22}>
        {ends ? (
          <Col gap={4}>
            <Text size={small ? 20 : 26} weight={700}>{over ? 'Out of the water, into the cold' : `${word[1]} in`}</Text>
            <Text size={small ? 104 : 168} weight={800} leading={0.9} track={-6}>{over ? 'Now' : `${Math.floor(Math.ceil(left) / 60)}:${String(Math.ceil(left) % 60).padStart(2, '0')}`}</Text>
          </Col>
        ) : (
          <Col gap={6}>
            <Row align="end" gap={12}><Text size={small ? 104 : 190} weight={800} leading={0.82} track={-8}>{half(real)}</Text><Text size={small ? 26 : 38} weight={800}>min</Text></Row>
            <Space h={small ? 2 : 10} />
            <Text size={small ? 32 : 44} weight={800} leading={1.05}>{word[1]}</Text>
            <Text size={small ? 16 : 19} color="muted" leading={1.4}>{word[2]}</Text>
          </Col>)}
        {!ends && <Slider value={mins} min={3} max={13} step={0.5} onChange={setMins} label="Minutes" />}
        {!ends && <Row w="fill" gap={8} wrap>
          {Object.keys(SIZES).map(s => <Row key={s} h={44} pad={[16, 0]} radius="pill" bg={s === size ? 'text' : 'surface'} onPress={() => setSize(s)}><Text weight={700} color={s === size ? 'bg' : 'text'}>{s}</Text></Row>)}
          <Row h={44} pad={[16, 0]} gap={8} radius="pill" bg={cold ? 'text' : 'surface'} onPress={() => setCold(!cold)}><Icon name="snow" size={16} color={cold ? 'bg' : 'text'} /><Text weight={700} color={cold ? 'bg' : 'text'}>From the fridge</Text></Row>
        </Row>}
        <Row gap={12}><Row h={60} pad={[30, 0]} gap={10} radius="pill" bg="text" onPress={() => setEnds(ends ? null : now() + real * 60000)} hover={{ opacity: 0.88 }}><Icon name={ends ? 'stop' : 'play'} color="bg" /><Text size={19} weight={800} color="bg">{over ? 'Another egg' : ends ? 'Stop' : 'It is in the water'}</Text></Row></Row>
        {!ends && <Text size={14} color="muted">Counted from lowering it into boiling water.</Text>}
      </Col>
    </Flow>
  )
}
