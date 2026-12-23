export const page = { title: 'Raised bed', icon: 'grid', about: 'Plant it square by square, with good neighbours', style: {
  dark: false, colors: { bg: '#dfe3d0', surface: '#f3f4e8', raised: '#cdd4b8', line: '#b3bc99', text: '#2c2a1f', muted: '#62634d', accent: '#4d6b2c', onAccent: '#f8f8ec', bad: '#a43b1e', good: '#4d6b2c' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 10, card: 14 }, sizes: { sm: 14, md: 15 } } }
// How many to a square of 30 cm, the leaf, who it likes and who it does not.
const CROPS = {
  Tomato: [1, '#c8402a', ['Basil', 'Marigold', 'Carrot'], ['Potato', 'Cabbage']], Basil: [4, '#5b9a4a', ['Tomato', 'Pepper'], ['Cucumber']], Carrot: [16, '#e07b28', ['Onion', 'Lettuce', 'Tomato'], []], Onion: [9, '#c9a2c4', ['Carrot', 'Beetroot', 'Lettuce'], ['Bean', 'Pea']],
  Bean: [4, '#7fae57', ['Cucumber', 'Potato', 'Carrot'], ['Onion']], Pea: [8, '#9cc76a', ['Carrot', 'Radish'], ['Onion']], Lettuce: [4, '#b7cf63', ['Radish', 'Carrot', 'Onion'], []], Radish: [16, '#d4466d', ['Lettuce', 'Pea'], []],
  Beetroot: [9, '#7b2347', ['Onion', 'Lettuce'], ['Bean']], Cabbage: [1, '#7ea796', ['Beetroot', 'Onion'], ['Tomato']], Potato: [1, '#c4a369', ['Bean', 'Cabbage'], ['Tomato', 'Cucumber']], Cucumber: [1, '#3f7a3c', ['Bean', 'Radish'], ['Potato', 'Basil']], Pepper: [1, '#e2b32c', ['Basil', 'Onion'], ['Bean']], Marigold: [1, '#f0a021', ['Tomato', 'Bean'], []] }
const W = 8, H = 4, START = 'Tomato Basil Tomato Basil Carrot Carrot Onion Onion|Marigold Tomato Marigold  Carrot Lettuce Onion Beetroot|Lettuce Lettuce Radish  Pea Pea Bean Beetroot|Radish   Cucumber Pea  Bean Bean'.split('|').flatMap(r => { const l = r.split(' ');
  return Array.from({ length: W }, (_, i) => l[i] || null) })
const SOIL = Array.from({ length: 90 }, (_, i) => [(i * 137.5) % 100, (i * 61.8) % 100, i % 3])

function Plants({ crop, x, y, s }) {
  const [n, color] = CROPS[crop], k = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / k), r = n === 1 ? s * 0.34 : s / k * 0.33
  return Array.from({ length: n }, (_, i) => {
    const cx = x + (i % k + 0.5) * s / k, cy = y + (Math.floor(i / k) + 0.5) * s / rows
    if (n > 4) return <Circle key={i} cx={cx} cy={cy} r={Math.min(r, s * 0.09)} fill={color} />
    return <Fragment key={i}>{Array.from({ length: n === 1 ? 8 : 5 }, (_, j, a = j * 2 * Math.PI / (n === 1 ? 8 : 5) + i) => <Circle key={j} cx={cx + Math.cos(a) * r * 0.62} cy={cy + Math.sin(a) * r * 0.62} r={r * 0.44} fill={color} opacity={0.86} />)}<Circle cx={cx} cy={cy} r={r * 0.36} fill="#ffffff" opacity={0.4} /></Fragment>
  })
}

export default function RaisedBed() {
  const [bed, setBed] = useSaved('bed', START)
  const [tool, setTool] = useState('Lettuce')
  const [last, setLast] = useState(null)
  const [before, setBefore] = useState(null)
  const cols = screen.narrow ? H : W, rows = screen.narrow ? W : H, at = (c, r) => screen.narrow ? r + c * W : c + r * W, spot = i => screen.narrow ? [Math.floor(i / W), i % W] : [i % W, Math.floor(i / W)]
  const near = i => { const x = i % W, y = Math.floor(i / W); return [[x + 1, y], [x, y + 1]].filter(([a, b]) => a < W && b < H).map(([a, b]) => b * W + a) }
  const pairs = bed.flatMap((c, i) => c ? near(i).filter(j => bed[j]).map(j => [i, j, CROPS[c][3].includes(bed[j]) || CROPS[bed[j]][3].includes(c) ? -1 : CROPS[c][2].includes(bed[j]) || CROPS[bed[j]][2].includes(c) ? 1 : 0]) : [])
  const foes = pairs.filter(p => p[2] < 0), friends = pairs.filter(p => p[2] > 0), counts = Object.keys(CROPS).map(c => [c, bed.filter(b => b === c).length]).filter(([, n]) => n), empty = bed.filter(b => !b).length
  const paint = e => {
    if (e.phase === 'end') return setLast(null)
    const i = at(Math.max(0, Math.min(cols - 1, Math.floor(e.x / e.w * cols))), Math.max(0, Math.min(rows - 1, Math.floor(e.y / e.h * rows))))
    if (e.phase === 'move' && last !== null && last === i) return
    if (e.phase !== 'move') setBefore(bed)
    setLast(i); setBed(bed.map((b, k) => k === i ? (e.phase !== 'move' && b === tool ? null : tool) : b))
  }
  const wide = screen.narrow ? screen.width - 32 - 20 : Math.min(1080, screen.width - 96) - 32, high = screen.narrow ? wide * 1.72 : wide / 2.55, info = tool && CROPS[tool]
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" gap={screen.narrow ? 18 : 26} pad={screen.narrow ? [16, 18] : [48, 32]}>
      <Row w="fill" maxW={1080} gap={14}>
        <Text grow size={screen.narrow ? 21 : 28} weight={600} leading={1.2}>{foes.length ? `${bed[foes[0][0]]} and ${bed[foes[0][1]].toLowerCase()} do not get on` : `${friends.length} good neighbours, ${empty} squares free`}</Text>
        {before && <Button icon="undo" onPress={() => { setBed(before); setBefore(null) }}>Undo</Button>}<Button kind="quiet" onPress={() => { setBefore(bed); setBed(bed.map(() => null)) }}>Clear bed</Button>
      </Row>
      <Col w="hug" pad={screen.narrow ? 10 : 16} bg="#a77b4f" radius={6} shadow={{ y: 14, blur: 26, color: '#2c2a1f55' }}>
        <Draw w={wide} h={high} bg="#4a3524" radius={3} label="The bed, seen from above" cursor="pointer" onPress={e => paint({ ...e, phase: 'tap' })} onDrag={e => e.phase !== 'start' && paint(e)}>
          {SOIL.map(([x, y, r], i) => <Circle key={i} cx={x / 100 * wide} cy={y / 100 * high} r={1.2 + r} fill={i % 2 ? '#5d4531' : '#39281a'} />)}
          {bed.map((c, i) => { const [x, y] = spot(i), sw = wide / cols, sh = high / rows, s = Math.min(sw, sh) - 14;
            return c && <Plants key={i} crop={c} x={x * sw + (sw - s) / 2} y={y * sh + (sh - s) / 2} s={s} /> })}
          <Path d={Array.from({ length: cols - 1 }, (_, i) => `M${(i + 1) * wide / cols} 0V${high}`).join('') + Array.from({ length: rows - 1 }, (_, i) => `M0 ${(i + 1) * high / rows}H${wide}`).join('')} stroke="#d9c39a" strokeW={1.5} />
          {pairs.filter(p => p[2]).map(([i, j, v]) => { const [a, b] = spot(i), [c, d] = spot(j), x = (a + c + 1) / 2 * wide / cols, y = (b + d + 1) / 2 * high / rows;
            return v < 0 ? <Fragment key={`${i}-${j}`}><Circle cx={x} cy={y} r={10} fill="bad" />
            <Path d={`M${x - 4} ${y - 4}l8 8m0 -8l-8 8`} stroke="#ffffff" strokeW={2.2} /></Fragment> : <Circle key={`${i}-${j}`} cx={x} cy={y} r={4.5} fill="#cfe39a" stroke="#4a3524" strokeW={1.5} /> })}
        </Draw>
      </Col>
      <Row w="fill" maxW={1080} gap={6} wrap justify={screen.narrow ? 'start' : 'center'}>
        {Object.entries(CROPS).map(([c, [, color]]) => <Row key={c} h={screen.narrow ? 40 : 36} gap={8} pad={[12, 0]} radius={99} bg={tool === c ? 'text' : 'surface'} onPress={() => setTool(c)}><Col w={12} h={12} radius={6} bg={color} />
          <Text size="sm" weight={500} color={tool === c ? 'surface' : 'text'}>{c}</Text></Row>)}
      </Row>
      <Text align="center" maxW={620} color="muted">{info[0]} to a square. {info[2].length ? `Likes ${info[2].join(', ').toLowerCase()}.` : ''} {info[3].length ? `Keep away from ${info[3].join(' and ').toLowerCase()}.` : 'Gets on with everybody.'}</Text>
      <Text align="center" maxW={760}>{counts.length ? `To buy or sow: ${counts.map(([c, n]) => `${n * CROPS[c][0]} ${c.toLowerCase()}`).join(', ')}` : 'Pick a crop, then tap or drag over the soil.'}</Text>
    </Col>
  )
}
