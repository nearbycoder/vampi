export const page = { title: 'Place value', icon: 'layers', about: 'Ten of these make one of those', style: {
  dark: false, colors: { bg: '#e2efe4', surface: '#f5faf4', raised: '#cfe3d2', line: '#a9c9ae', text: '#15301f', muted: '#53735c', accent: '#15301f', onAccent: '#f5faf4' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 14, card: 22 }, sizes: { md: 16 } } }

const PLACE = [['Thousands', 1000, '#2f8f4e', 1], ['Hundreds', 100, '#d1402f', 9], ['Tens', 10, '#2b63b8', 9], ['Units', 1, '#2f8f4e', 9]]
const WORD = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS = '. . twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')
const small = n => n < 20 ? WORD[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + WORD[n % 10] : '')
const say = n => n >= 1000 ? `${WORD[Math.floor(n / 1000)]} thousand${n % 1000 ? (n % 1000 < 100 ? ' and ' : ' ') + say(n % 1000) : ''}` : n >= 100 ? `${WORD[Math.floor(n / 100)]} hundred${n % 100 ? ' and ' + small(n % 100) : ''}` : small(n)

// A block of a × b × c small cubes seen from the front, with its top and right side.
function Block({ x, y, a, b, c, u, ink }) {
  const s = u * 0.45, w = a * u, h = b * u, d = c * s
  const cuts = []
  if (u * a > 12) { for (let i = 1; i < a; i++) cuts.push(`M${x + i * u} ${y}v${h}M${x + i * u} ${y}l${d} ${-d}`) }
  if (b > 1) for (let i = 1; i < b; i++) cuts.push(`M${x} ${y + i * u}h${w}l${d} ${-d}`)
  if (c > 1) for (let i = 1; i < c; i++) cuts.push(`M${x + i * s} ${y - i * s}h${w}v${h}`)
  return <>
    <Path d={`M${x} ${y}h${w}v${h}h${-w}Z`} fill={ink} /><Path d={`M${x} ${y}l${d} ${-d}h${w}l${-d} ${d}Z`} fill={ink} /><Path d={`M${x} ${y}l${d} ${-d}h${w}l${-d} ${d}Z`} fill="#ffffff55" /><Path d={`M${x + w} ${y}l${d} ${-d}v${h}l${-d} ${d}Z`} fill={ink} /><Path d={`M${x + w} ${y}l${d} ${-d}v${h}l${-d} ${d}Z`} fill="#00000033" />
    {cuts.length > 0 && <Path d={cuts.join('')} stroke="#ffffff99" strokeW={0.8} />}
  </>
}

function Pile({ kind, n, w, h }) {
  const [, value, ink] = PLACE[kind], out = []
  if (value === 1000) { const u = Math.min(w / 17, h / 34); for (let i = 0; i < n; i++) out.push(<Block key={i} x={6 + (i % 2) * u * 1.5} y={h - u * 11 - i * u * 7} a={10} b={10} c={10} u={u * 0.98} ink={ink} />) }
  if (value === 100) { const u = Math.min(w / 13, h / 34); for (let i = 0; i < n; i++) out.push(<Block key={i} x={8 + (i % 2) * u} y={h - u * 1.8 - i * u * 2.4} a={10} b={1} c={10} u={u * 0.8} ink={ink} />) }
  if (value === 10) { const u = Math.min(w / 17, h / 13); for (let i = 0; i < n; i++) out.push(<Block key={i} x={6 + i * u * 1.62} y={h - u * 10.4} a={1} b={10} c={1} u={u} ink={ink} />) }
  if (value === 1) { const u = Math.min(w / 6, h / 9); for (let i = 0; i < n; i++) out.push(<Block key={i} x={8 + (i % 3) * u * 1.75} y={h - u * 1.3 - Math.floor(i / 3) * u * 1.75} a={1} b={1} c={1} u={u} ink={ink} />) }
  return <>{out}</>
}

export default function PlaceValue() {
  const [n, setN] = useSaved('blocks', [1, 3, 2, 7])
  const [goal, setGoal] = useState(null)
  const [built, setBuilt] = useSaved('built', 4)
  const total = n.reduce((s, x, i) => s + x * PLACE[i][1], 0), won = goal !== null && total === goal && n.every(x => x < 10), full = n.findIndex((x, i) => i && x >= 10)
  const add = (i, by) => setN(n.map((x, k) => k === i ? Math.max(0, Math.min(i ? 18 : 9, x + by)) : x))
  const up = i => { if (n[i - 1] < 9 || i > 1) setN(n.map((x, k) => k === i ? x - 10 : k === i - 1 ? x + 1 : x)) }
  const down = i => setN(n.map((x, k) => k === i ? x - 1 : k === i + 1 ? x + 10 : x))
  const ask = () => { let g = total; while (g === total) g = [Math.floor(Math.random() * 4), 0, 0, 0].reduce((s, x, i) => s * 10 + (i ? Math.floor(Math.random() * 10) : x), 0); setGoal(g) }
  const cw = screen.narrow ? (screen.width - 24 - 18) / 4 : (Math.min(1120, screen.width - 80) - 48) / 4, ph = screen.narrow ? 210 : Math.max(280, screen.height - 440)
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" gap={18} pad={screen.narrow ? [12, 18] : [40, 30]}>
      <Row w="fill" gap={14} wrap={screen.narrow}>
        <Col grow minW={220} gap={2}>
          <Text size={screen.narrow ? 22 : 30} weight={800} leading={1.2}>{goal === null ? say(total) : won ? `That is ${goal.toLocaleString('en-US')}` : `Build ${say(goal)}`}</Text>
          <Text color="muted">{full > 0 ? `Ten ${PLACE[full][0].toLowerCase()} or more: change ten of them for one of the next` : goal === null ? n.map((x, i) => x ? x * PLACE[i][1] : 0).filter(Boolean).join(' + ') || 'Add blocks with the plus' : `${built} numbers built so far`}</Text>
        </Col>
        <Button size={screen.narrow ? 'md' : 'lg'} kind={goal === null || won ? 'primary' : 'plain'} onPress={() => { if (won) setBuilt(built + 1); goal !== null && !won ? setGoal(null) : ask() }}>{goal === null ? 'Give me a number' : won ? 'Another' : 'Stop'}</Button>
        <Button size={screen.narrow ? 'md' : 'lg'} kind="quiet" onPress={() => setN([0, 0, 0, 0])}>Clear</Button>
      </Row>
      <Row gap={screen.narrow ? 6 : 16} align="start">
        {PLACE.map(([name, value, ink], i) => (
          <Col key={name} w={cw} gap={screen.narrow ? 8 : 12} align="center">
            <Text size={screen.narrow ? 64 : 128} weight={800} leading={0.95} color={n[i] >= 10 ? 'muted' : ink}>{n[i]}</Text>
            <Text size={screen.narrow ? 12 : 16} weight={700}>{name}</Text>
            <Draw w={cw} h={ph} bg="surface" radius={screen.narrow ? 12 : 20} label={`${n[i]} ${name}`} onPress={() => add(i, 1)} cursor="pointer"><Pile kind={i} n={n[i]} w={cw - 10} h={ph - 8} /></Draw>
            <Row gap={4} w="fill"><Button wide icon="minus" label={`One ${name} less`} off={!n[i]} onPress={() => add(i, -1)} /><Button wide icon="plus" label={`One ${name} more`} onPress={() => add(i, 1)} /></Row>
            <Col h={44} w="fill">{i > 0 && n[i] >= 10 ? <Button wide kind="primary" icon="arrow-left" label="Change ten for one" onPress={() => up(i)}>{screen.narrow ? '1' : 'Ten for one'}</Button> : i < 3 && n[i] > 0 && n[i + 1] < 9 ? <Button wide kind="quiet" iconEnd="arrow-right" label="Break one into ten" onPress={() => down(i)}>{screen.narrow ? '10' : 'One into ten'}</Button> : null}</Col>
          </Col>
        ))}
      </Row>
    </Col>
  )
}
