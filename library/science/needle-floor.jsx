export const page = { title: 'Needle floor', icon: 'target', about: 'Find pi by dropping needles on floorboards', style: {
  dark: false, colors: { bg: '#fdfdfb', surface: '#ffffff', raised: '#efeeea', line: '#d9d7d0', text: '#0e0e0f', muted: '#6b6a66', accent: '#0a4bff', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'display' }, radius: { control: 2, card: 0 } } }

// Boards are one unit wide. A needle crosses a gap when half of its reach across is more than its middle's distance.
const drop = long => {
  const y = Math.random(), a = Math.random() * Math.PI, reach = Math.abs(Math.sin(a)) * long / 2
  return { x: Math.random(), y, a, board: Math.floor(Math.random() * 64), hit: Math.min(y, 1 - y) <= reach }
}
const guess = (long, thrown, hits) => hits ? 2 * long * thrown / hits : null

export default function NeedleFloor() {
  const n = screen.narrow, boards = n ? 8 : 7, high = n ? 560 : screen.height
  const [long, setLong] = useSaved('length', 0.8)
  const [sum, setSum] = useSaved('sum', { thrown: 0, hits: 0, past: [] })
  const [floor, setFloor] = useState(() => Array.from({ length: 150 }, () => drop(long)))
  const [run, setRun] = useState(false)
  // The needles already lying here count too, until the first throw is saved.
  const base = sum.thrown ? sum : { thrown: floor.length, hits: floor.filter(f => f.hit).length, past: [] }
  const throwSome = count => {
    let hits = 0
    const fresh = Array.from({ length: Math.min(count, 420) }, () => drop(long))
    for (let i = fresh.length; i < count; i++) if (drop(long).hit) hits++
    hits += fresh.filter(f => f.hit).length
    const thrown = base.thrown + count, all = base.hits + hits
    setSum({ thrown, hits: all, past: [...base.past.slice(-89), +(guess(long, thrown, all) ?? 0).toFixed(4)] })
    setFloor([...floor, ...fresh].slice(-420))
  }
  useInterval(() => throwSome(8), run ? 90 : null)
  const fresh = to => { setLong(to); setFloor([]); setRun(false); setSum({ thrown: 0, hits: 0, past: [] }) }
  const { thrown, hits, past } = floor.length || sum.thrown ? base : { thrown: 0, hits: 0, past: [] }, pi = guess(long, thrown, hits), off = pi ? Math.abs(pi - Math.PI) / Math.PI * 100 : null
  const wood = ({ w, h }) => {
    const u = h / boards, lines = list => list.map(f => { const cx = f.x * w, cy = (f.board % boards + f.y) * u, dx = Math.cos(f.a) * long * u / 2, dy = Math.sin(f.a) * long * u / 2; return `M${(cx - dx).toFixed(1)} ${(cy - dy).toFixed(1)}L${(cx + dx).toFixed(1)} ${(cy + dy).toFixed(1)}` }).join('') || 'M0 0'
    return (
      <>
        <Path d={Array.from({ length: boards + 1 }, (_, i) => `M0 ${i * u}H${w}`).join('')} stroke="text" strokeW={1.2} />
        <Path d={lines(floor.filter(f => !f.hit))} stroke="#b9b7b0" strokeW={2.2} /><Path d={lines(floor.filter(f => f.hit))} stroke="accent" strokeW={2.4} />
      </>
    )
  }
  const track = ({ w, h }) => {
    const Y = v => h / 2 - Math.max(-1, Math.min(1, (v - Math.PI) / 0.4)) * h / 2.2
    return (<><Line x1={0} x2={w} y1={h / 2} y2={h / 2} stroke="text" strokeW={1} dash={[2, 4]} /><Path d={past.map((v, i) => `${i ? 'L' : 'M'}${(i / Math.max(1, past.length - 1) * w).toFixed(1)} ${Y(v).toFixed(1)}`).join('') || 'M0 0'} stroke="accent" strokeW={2} /></>)
  }
  return (
    <Stack w="fill">
      <Draw w="fill" h={high} label="Floor: press to throw ten needles" cursor="pointer" onPress={() => throwSome(10)}>{wood}</Draw>
      <Col x={n ? 0 : 56} y={n ? high : screen.height - 470} w={n ? screen.width : 470} pad={n ? 20 : [30, 26]} gap={18} bg="bg" border="text" borderW={1.2} borders={n ? 't' : undefined}>
        <Col gap={4}>
          <Text color="muted">{pi ? 'From these needles, pi is about' : 'Throw some needles to find pi'}</Text>
          <Text size={n ? 104 : 142} font="display" leading={1} color="text" track={-1}>{pi ? pi.toFixed(4) : '?'}</Text>
          <Text color="accent" weight={600}>{off === null ? 'No needle has crossed a gap yet' : `${off.toFixed(2)} % away from 3.1416`}</Text>
        </Col>
        <Row w="fill" gap={20} align="end">
          <Col gap={0}><Text size={22} weight={600}>{thrown.toLocaleString('en-US')}</Text><Text size="sm" color="muted">thrown</Text></Col>
          <Col gap={0}><Text size={22} weight={600} color="accent">{hits.toLocaleString('en-US')}</Text><Text size="sm" color="muted">across a gap</Text></Col>
          <Draw grow h={46} label="Estimate so far">{track}</Draw>
        </Row>
        <Row w="fill" gap={8} wrap><Button kind="primary" onPress={() => throwSome(100)}>Throw 100</Button><Button onPress={() => throwSome(5000)}>5,000</Button><Button kind="outline" icon={run ? 'pause' : 'play'} onPress={() => setRun(!run)}>{run ? 'Stop' : 'Keep throwing'}</Button><Button kind="quiet" icon="trash" label="Sweep the floor" onPress={() => fresh(long)} /></Row>
        <Col w="fill" gap={2}><Row w="fill"><Text grow color="muted">Needle, against the width of a board</Text><Text>{long.toFixed(2)}</Text></Row><Slider label="Needle length" min={0.3} max={1} step={0.05} value={long} onChange={v => v !== long && fresh(v)} /></Col>
      </Col>
      {n && <Space h={high + 420} />}
    </Stack>
  )
}
