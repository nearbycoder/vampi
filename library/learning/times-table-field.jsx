export const page = { title: 'Fields of beads', icon: 'grid', about: 'See what seven times eight looks like', style: {
  dark: false, colors: { bg: '#efe3cd', surface: '#fbf4e4', raised: '#e3d2b2', line: '#cdb88f', text: '#3b2a17', muted: '#836a48', accent: '#b8432b', onAccent: '#fff6e6' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 10, card: 18 }, sizes: { md: 15 } } }

const N = 12
const rectsOf = n => { const l = []; for (let a = 1; a <= N; a++) for (let b = 1; b <= N; b++) if (a * b === n) l.push(`${a}x${b}`); return l }
const TARGETS = [24, 36, 12, 48, 20, 60, 18, 72, 16, 40, 30, 64]

export default function BeadField() {
  const [size, setSize] = useSaved('size', [7, 8])
  const [split, setSplit] = useSaved('split', true)
  const [quest, setQuest] = useSaved('quest', 0)
  const [found, setFound] = useSaved('found', [])
  const [hunting, setHunting] = useState(false)
  const [rows, cols] = size, w = screen.narrow ? screen.width - 32 : 580, step = w / (N + 0.6), target = TARGETS[quest % TARGETS.length], all = rectsOf(target)
  const set = (r, c) => {
    r = Math.max(1, Math.min(N, r)); c = Math.max(1, Math.min(N, c))
    setSize([r, c])
    if (hunting && r * c === target && !found.includes(`${r}x${c}`)) setFound([...found, `${r}x${c}`])
  }
  const drag = e => set(Math.ceil((e.y - step * 0.3) / step), Math.ceil((e.x - step * 0.3) / step))
  useKey('left', () => set(rows, cols - 1)); useKey('right', () => set(rows, cols + 1)); useKey('up', () => set(rows - 1, cols)); useKey('down', () => set(rows + 1, cols))
  const cut = split && rows > 5 ? 5 : 0, won = hunting && found.length === all.length
  return (
    <Row w="fill" minH={screen.height} align="center" justify="center" wrap gap={screen.narrow ? 22 : 64} pad={screen.narrow ? 16 : 40}>
      <Draw w={w} h={w} onDrag={drag} onPress={drag} label="The field of beads" cursor="pointer" bg="surface" radius={22}>
        {Array.from({ length: N * N }, (_, i) => {
          const r = Math.floor(i / N), c = i % N, on = r < rows && c < cols
          return <Circle key={i} cx={step * (c + 0.8)} cy={step * (r + 0.8)} r={on ? step * 0.36 : step * 0.09} fill={!on ? '#d8c7a4' : cut && r >= cut ? '#3d6f8e' : '#d99a1f'} motion="smooth" />
        })}
        <Rect x={step * 0.3} y={step * 0.3} w={step * cols} h={step * rows} r={step * 0.36} stroke="text" strokeW={2.5} motion="smooth" />
        <Circle cx={step * (cols + 0.3)} cy={step * (rows + 0.3)} r={13} fill="accent" motion="smooth" />
        <Path d={`M${step * (cols + 0.3) - 5} ${step * (rows + 0.3) - 5}l10 10m0-6v6h-6`} stroke="onAccent" strokeW={2} />
      </Draw>
      <Col w={screen.narrow ? 'fill' : 360} gap={screen.narrow ? 16 : 26}>
        <Col gap={0}>
          <Text size={screen.narrow ? 24 : 30} weight={600} color="muted">{rows} × {cols}</Text>
          <Text size={screen.narrow ? 88 : 150} weight={800} leading={0.95} track={-3}>{rows * cols}</Text>
        </Col>
        {cut ? <Col gap={8} enter="fade">
          <Row gap={12}><Col w={18} h={18} radius={9} bg="#d99a1f" />
            <Text size="xl" weight={700}>5 × {cols} = {5 * cols}</Text></Row>
          <Row gap={12}><Col w={18} h={18} radius={9} bg="#3d6f8e" />
            <Text size="xl" weight={700}>{rows - 5} × {cols} = {(rows - 5) * cols}</Text></Row>
          <Text color="muted">{5 * cols} and {(rows - 5) * cols} make {rows * cols}</Text>
        </Col> : <Text color="muted" size="lg">{rows} {rows === 1 ? 'row' : 'rows'} with {cols} in each. Turned on its side it is {cols} × {rows}, and still {rows * cols}.</Text>}
        <Switch checked={split} onChange={setSplit}>Break it after five rows</Switch>
        <Col w="fill" gap={12} pad={[20, 0, 0, 0]} border="line" borders="t">
          {hunting ? <>
            <Row w="fill" gap={8}><Text grow size="lg" weight={700}>Find every field of {target}</Text>
              <Text color="muted">{found.length} of {all.length}</Text></Row>
            <Row gap={8} wrap>{all.map(k => <Row key={k} w={66} h={36} radius={10} justify="center" bg={found.includes(k) ? 'text' : 'raised'}><Text weight={700} color={found.includes(k) ? 'bg' : 'muted'}>{found.includes(k) ? k.replace('x', ' × ') : '?'}</Text></Row>)}</Row>
            <Row gap={8}><Button kind={won ? 'primary' : 'plain'} onPress={() => { setQuest(quest + 1); setFound([]) }}>{won ? 'Next number' : 'Another number'}</Button>
              <Button kind="quiet" onPress={() => setHunting(false)}>Stop</Button></Row>
          </> : <Button icon="search" onPress={() => setHunting(true)}>Hunt for {target}</Button>}
        </Col>
      </Col>
    </Row>
  )
}
