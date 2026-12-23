export const page = { title: 'Mood wall', icon: 'pin', about: 'Swatches, words and textures, pinned where they belong', style: {
  dark: false, colors: { bg: '#d6cdbf', surface: '#fbf8f2', raised: '#c8bdac', line: '#aea18d', text: '#2c2620', muted: '#655a4c', accent: '#9c3d2a', onAccent: '#fbf8f2' },
  fonts: { body: 'geo', title: 'didone' }, radius: { control: 4, card: 2 } } }

// The wall is 1000 by 700. A piece has a kind, a place, a size and a colour.
export const samples = { './pieces': [
  { kind: 'paint', x: 60, y: 60, w: 190, h: 250, c: '#9c3d2a', t: 'Oxide', z: 1 }, { kind: 'linen', x: 215, y: 215, w: 200, h: 190, c: '#d9c7a5', t: 'Raw linen', z: 2 }, { kind: 'word', x: 285, y: 60, w: 320, h: 120, c: '#2c2620', t: 'slow mornings', z: 3 },
  { kind: 'tile', x: 640, y: 70, w: 240, h: 240, c: '#2f5d62', t: 'Glazed tile', z: 4 }, { kind: 'wood', x: 455, y: 245, w: 150, h: 330, c: '#8a5a3a', t: 'Walnut', z: 5 }, { kind: 'paint', x: 85, y: 440, w: 130, h: 160, c: '#c9a24b', t: 'Straw', z: 6 },
  { kind: 'stone', x: 630, y: 345, w: 200, h: 200, c: '#b9b4a8', t: 'Terrazzo', z: 7 }, { kind: 'word', x: 640, y: 575, w: 280, h: 80, c: '#9c3d2a', t: 'nothing shiny', z: 8 }, { kind: 'plant', x: 245, y: 430, w: 180, h: 210, c: '#5d7350', t: 'Olive', z: 9 }, { kind: 'paint', x: 850, y: 330, w: 90, h: 120, c: '#e9dcc6', t: 'Chalk', z: 10 },
] }
const KINDS = [['paint', 'Paint'], ['word', 'Words'], ['linen', 'Cloth'], ['wood', 'Wood'], ['tile', 'Tile'], ['stone', 'Stone'], ['plant', 'Plant']]
const TINTS = ['#9c3d2a', '#c9a24b', '#e9dcc6', '#5d7350', '#2f5d62', '#8a5a3a', '#b9b4a8', '#2c2620', '#c98d86', '#7f93a6']
const noise = i => { const v = Math.sin(i * 91.7 + 13.1) * 43758.5; return v - Math.floor(v) }

function Texture({ p, w, h }) {
  const f = v => v.toFixed(1), dark = '#1a130c'
  if (p.kind === 'linen') return <><Rect x={0} y={0} w={w} h={h} fill={p.c} /><Path d={Array.from({ length: Math.ceil(w / 4) }, (_, i) => `M${i * 4 + noise(i) * 1.5} 0V${h}`).join('')} stroke={dark} strokeW={0.8} opacity={0.16} /><Path d={Array.from({ length: Math.ceil(h / 4) }, (_, i) => `M0 ${f(i * 4 + noise(i + 90) * 1.5)}H${w}`).join('')} stroke="#ffffff" strokeW={1} opacity={0.3} /></>
  if (p.kind === 'wood') return <><Rect x={0} y={0} w={w} h={h} fill={p.c} /><Path d={Array.from({ length: Math.ceil(w / 6) }, (_, i) => { const x = i * 6 + noise(i) * 4, k = Math.sin(i * 0.7) * w * 0.09; return `M${f(x)} 0C${f(x + k)} ${f(h * 0.3)} ${f(x - k)} ${f(h * 0.6)} ${f(x + k * 0.6)} ${h}` }).join('')} stroke={dark} strokeW={1.3} opacity={0.3} /></>
  if (p.kind === 'tile') { const n = 4, u = w / n; return <><Rect x={0} y={0} w={w} h={h} fill="#e8e1d3" />{Array.from({ length: n * Math.ceil(h / u) }, (_, i) => <Rect key={i} x={(i % n) * u + 1.5} y={Math.floor(i / n) * u + 1.5} w={u - 3} h={u - 3} r={2} fill={p.c} opacity={0.72 + noise(i) * 0.28} />)}</> }
  if (p.kind === 'stone') return <><Rect x={0} y={0} w={w} h={h} fill={p.c} />{['#f3eee2', '#7a5a4a', '#4d5650'].map((c, k) => <Path key={c} fill={c} d={Array.from({ length: 26 }, (_, i) => { const x = noise(i + k * 40) * w, y = noise(i * 3 + k * 70) * h, r = 3 + noise(i + k * 9) * w * 0.035, a = noise(i * 7 + k) * 6; return 'M' + [0, 1, 2, 3, 4].map(q => `${f(x + Math.cos(a + q * 1.26) * r * (0.7 + noise(i + q) * 0.6))} ${f(y + Math.sin(a + q * 1.26) * r)}`).join('L') + 'Z' }).join('')} />)}</>
  if (p.kind === 'plant') return <><Rect x={0} y={0} w={w} h={h} fill="#f3eee2" /><Path d={`M${f(w * 0.5)} ${h}C${f(w * 0.46)} ${f(h * 0.7)} ${f(w * 0.56)} ${f(h * 0.4)} ${f(w * 0.52)} ${f(h * 0.12)}`} stroke={p.c} strokeW={2} /><Path fill={p.c} d={Array.from({ length: 13 }, (_, i) => { const y = h * (0.88 - i * 0.063), x = w * (0.49 + Math.sin(i / 3) * 0.03), s = i % 2 ? 1 : -1, l = w * (0.34 - i * 0.013), q = h * 0.09; return `M${f(x)} ${f(y)}Q${f(x + s * l * 0.4)} ${f(y - q * 1.3)} ${f(x + s * l)} ${f(y - q)}Q${f(x + s * l * 0.6)} ${f(y + q * 0.1)} ${f(x)} ${f(y)}Z` }).join('')} /></>
  return <Rect x={0} y={0} w={w} h={h} fill={p.c} />
}

export default function MoodWall() {
  const pieces = useRecords('./pieces', { sort: 'z' })
  const [title, setTitle] = useSaved('title', 'Kitchen by the harbour')
  const [on, setOn] = useState(null)
  const from = useRef(null)
  const slim = screen.narrow, W = slim ? 560 : screen.width, H = slim ? 560 : screen.height, k = slim ? 0.56 : Math.min(W / 1000, (H - 96) / 700), left = slim ? 0 : (W - 1000 * k) / 2, down = slim ? 12 : 66
  const p = pieces.get(on), high = Math.max(0, ...pieces.map(q => q.z)), save = f => pieces.put(on, f)
  const drag = (q, e) => {
    if (e.phase === 'start') { from.current = { x: q.x, y: q.y }; setOn(q.id); if (q.z !== high) pieces.put(q.id, { z: high + 1 }) }
    if (from.current) pieces.put(q.id, { x: Math.round(Math.max(0, Math.min(1000 - q.w, from.current.x + e.dx / k)) / 5) * 5, y: Math.round(Math.max(0, Math.min(700 - q.h, from.current.y + e.dy / k)) / 5) * 5 })
    if (e.phase === 'end') from.current = null
  }
  const add = kind => setOn(pieces.add({ kind, x: 380 + pieces.length % 5 * 30, y: 220 + pieces.length % 4 * 30, w: kind === 'word' ? 260 : 170, h: kind === 'word' ? 90 : 170, c: TINTS[pieces.length % TINTS.length], t: kind === 'word' ? 'a few words' : KINDS.find(q => q[0] === kind)[1], z: high + 1 }))
  const wall = (
    <Stack w={slim ? 560 : W} h={slim ? 416 : H}>
      {pieces.map(q => { const w = q.w * k, h = q.h * k, me = q.id === on; return (
        <Stack key={q.id} x={left + q.x * k} y={down + q.y * k} w={w} h={h} cursor="grab" label={`${q.t}, ${q.kind}`} shadow={q.kind === 'word' ? null : { y: me ? 12 : 4, blur: me ? 26 : 9, color: '#2c262055' }} border={me ? 'text' : undefined} borderW={me ? 2 : 0} motion={me ? undefined : 'smooth'} onPress={() => setOn(me ? null : q.id)} onDrag={e => drag(q, e)} align="start" justify={q.kind === 'word' ? 'center' : 'end'}>
          {q.kind === 'word' ? <Text font="title" italic size={Math.max(12, Math.min(h * 0.62, w / Math.max(3, q.t.length) * 2))} color={q.c} leading={1.35} lines={1}>{q.t}</Text>
            : <><Draw x={0} y={0} w={w} h={h}><Texture p={q} w={w} h={h} /></Draw>{w > 60 && <Row w="fill" h={slim ? 20 : 26} pad={[8, 0]} bg="surface"><Text size={slim ? 11 : 12} lines={1}>{q.t}</Text></Row>}</>}
        </Stack>) })}
    </Stack>
  )
  const adders = <Row gap={slim ? 6 : 8} w={slim ? 'fill' : 'hug'} wrap={slim}>{KINDS.map(([kind, name]) => <Button key={kind} size="sm" kind="plain" off={pieces.length > 29} onPress={() => add(kind)}>{name}</Button>)}</Row>
  const editor = p && (
    <Col w={slim ? 'fill' : 720} gap={12} pad={14} bg="surface" radius="card" shadow="pop" enter="rise">
      <Row w="fill" gap={12}><Entry grow value={p.t} label="What it says" size={16} weight={500} onChange={t => save({ t })} /><Button size="sm" kind="quiet" icon="layers" label="Send to the back" onPress={() => save({ z: Math.min(...pieces.map(q => q.z)) - 1 })} /><Button size="sm" kind="quiet" icon="trash" label="Take it down" onPress={() => { pieces.remove(on); setOn(null) }} /><Button size="sm" onPress={() => setOn(null)}>Done</Button></Row>
      <Row w="fill" gap={slim ? 10 : 20} wrap={slim}><Row gap={6}>{TINTS.map(c => <Col key={c} w={26} h={26} radius={13} bg={c} border={p.c === c ? 'text' : 'line'} borderW={p.c === c ? 3 : 1} label={`Colour ${c}`} onPress={() => save({ c })} />)}</Row>
        <Row grow gap={8} minW={140}><Text size="sm" color="muted">Wide</Text><Col grow><Slider label="Wide" min={60} max={480} step={10} value={p.w} onChange={w => save({ w, x: Math.min(p.x, 1000 - w) })} /></Col></Row><Row grow gap={8} minW={140}><Text size="sm" color="muted">High</Text><Col grow><Slider label="High" min={50} max={480} step={10} value={p.h} onChange={h => save({ h, y: Math.min(p.y, 700 - h) })} /></Col></Row></Row>
    </Col>
  )
  const name = <Entry value={title} label="Name of the wall" font="title" size={slim ? 26 : 28} w={slim ? undefined : 420} onChange={setTitle} />
  if (slim) return <Col w="fill" gap={12} pad={[0, 14]}><Col pad={[16, 0]}>{name}</Col><Scroll dir="x">{wall}</Scroll><Col pad={[16, 0]} gap={14}>{editor}<Text size="sm" color="muted">{pieces.length ? 'Pin something new' : 'The wall is bare. Pin something'}</Text>{adders}</Col></Col>
  return <Stack w="fill" h={H} align="center" justify="end">{wall}<Row x={36} y={18} w={W - 72} align="center">{name}<Space />{adders}</Row>{editor && <Col w="hug" pad={[0, 0, 20, 0]}>{editor}</Col>}</Stack>
}
