export const page = { title: 'Quilt blocks', icon: 'layers', about: 'Turn triangles, see the whole quilt, buy the cloth', style: {
  dark: false, colors: { bg: '#f1ddd6', surface: '#fbf3ee', raised: '#e6cbc1', line: '#cfa99c', text: '#2b2233', muted: '#75606a', accent: '#2f3f73', onAccent: '#fbf3ee' },
  fonts: { body: 'rounded', title: 'slab' }, radius: { control: 8, card: 4 } } }

const CLOTH = [['Calico', '#f7efe2'], ['Navy', '#2f3f73'], ['Barn', '#b23a3a'], ['Straw', '#dfa93d'], ['Sage', '#7f9b83'], ['Rose', '#d98c94']]
// A patch is two signs: how it is turned (0 to 3 for two triangles, 4 for plain) and the pair of cloths it uses.
const BLOCKS = {
  Pinwheel: '10 20 10 20 00 30 00 30 10 20 10 20 00 30 00 30', Star: '40 31 11 40 01 42 42 21 11 42 42 31 40 21 01 40', Geese: '10 00 10 00 12 02 12 02 10 00 10 00 12 02 12 02',
  Barn: '11 41 41 01 41 10 00 41 41 20 30 41 21 41 41 31', Ribbon: '10 10 01 01 10 41 41 01 21 41 41 31 21 21 31 31',
}
const PAIRS = [[0, 1], [2, 0], [3, 1]]
const parse = s => s.split(' ').map(p => [+p[0], +p[1]])
const CORNER = [[[0, 0], [1, 0], [1, 1]], [[1, 0], [1, 1], [0, 1]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 1], [0, 1]]]
const paint = (patch, pairs, ox, oy, u, out) => patch.forEach(([turn, pair], i) => {
  const x = ox + (i % 4) * u, y = oy + Math.floor(i / 4) * u, [a, b] = pairs[pair] ?? pairs[0]
  if (turn === 4) out[a] = (out[a] ?? '') + `M${x} ${y}h${u}v${u}h${-u}Z`
  else { out[b] = (out[b] ?? '') + `M${x} ${y}h${u}v${u}h${-u}Z`; out['t' + a] = (out['t' + a] ?? '') + 'M' + CORNER[turn].map(([p, q]) => `${x + p * u} ${y + q * u}`).join('L') + 'Z' }
})
const Patches = ({ out }) => Object.entries(out).sort((a, b) => a[0].length - b[0].length).map(([k, d]) => <Path key={k} d={d} fill={CLOTH[+k.replace('t', '')][1]} />)

export default function QuiltBlocks() {
  const [patch, setPatch] = useSaved('patch', parse(BLOCKS.Star))
  const [pairs, setPairs] = useSaved('pairs', PAIRS)
  const [size, setSize] = useSaved('size', { cols: 4, rows: 5, block: 24, strip: 4 })
  const [hand, setHand] = useState(1)
  const [name, setName] = useSaved('name', 'Star')
  const plans = useRecords('./plans')
  const slim = screen.narrow, { cols, rows, block, strip } = size
  const wideCm = cols * block + (cols + 1) * strip, highCm = rows * block + (rows + 1) * strip, k = Math.min((slim ? 330 : 560) / wideCm, (slim ? 420 : 690) / highCm), w = wideCm * k, h = highCm * k
  const quilt = {}; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) paint(patch, pairs, (strip + c * (block + strip)) * k, (strip + r * (block + strip)) * k, block * k / 4, quilt)
  const one = {}; paint(patch, pairs, 0, 0, 1, one)
  const turn = e => { const i = Math.min(3, Math.floor(e.y / e.h * 4)) * 4 + Math.min(3, Math.floor(e.x / e.w * 4)); setName('Own block'); setPatch(p => p.map((q, j) => (j === i ? (q[1] !== hand ? [q[0], hand] : [(q[0] + 1) % 5, hand]) : q))) }
  // Cloth is 110 cm wide. Every piece gets 1.5 cm for its seams, and an eighth is added for waste.
  const area = CLOTH.map(() => 0), u = block / 4 + 1.5
  patch.forEach(([t, p]) => { const [a, b] = pairs[p]; if (t === 4) area[a] += u * u; else { area[a] += (u + 0.8) * (u + 0.8) / 2; area[b] += (u + 0.8) * (u + 0.8) / 2 } })
  const buy = area.map((a, i) => { const cm2 = a * cols * rows + (i === pairs[0][0] ? (wideCm * highCm - cols * rows * block * block) * 1.2 : 0); return Math.ceil(cm2 * 1.125 / 110 / 10) / 10 })
  const Line = ({ k: key, label, min, max, unit }) => <Row w="fill" gap={8}><Text size="sm" grow>{label}</Text><Text size="sm" color="muted">{unit}</Text><Stepper value={size[key]} min={min} max={max} onChange={v => setSize({ ...size, [key]: v })} /></Row>
  const wall = (
    <Col w={slim ? 'fill' : 640} align="center" gap={14}>
      <Draw w={w} h={h} label={`Quilt, ${wideCm} by ${highCm} centimetres`}><Rect x={0} y={0} w={w} h={h} fill={CLOTH[pairs[0][0]][1]} /><Patches out={quilt} /><Path d={Array.from({ length: Math.ceil((w + h) / 26) }, (_, i) => `M${i * 26} 0L${(i * 26 - h).toFixed(0)} ${h}`).join('')} stroke="#2b2233" strokeW={0.8} opacity={0.16} dash={[4, 4]} /><Rect x={2} y={2} w={w - 4} h={h - 4} stroke={CLOTH[pairs[1][0]][1]} strokeW={4} /></Draw>
      <Text size="sm" color="muted">{`${wideCm} by ${highCm} cm, ${cols * rows} blocks, ${cols * rows * 16} patches`}</Text>
    </Col>
  )
  const panel = (
    <Col w={slim ? 'fill' : undefined} grow={!slim} gap={slim ? 22 : 24}>
      <Row w="fill" align="end"><Text font="title" size={slim ? 30 : 40} weight={600} leading={1} grow>{name}</Text><Button icon="plus" onPress={() => plans.add({ name, patch, pairs })}>Keep</Button></Row>
      <Row w="fill" gap={22} align="start">
        <Draw w={slim ? 172 : 204} h={slim ? 172 : 204} view={[4, 4]} label="Block. Press a patch to turn it" onPress={turn}><Patches out={one} /><Path d="M1 0V4M2 0V4M3 0V4M0 1H4M0 2H4M0 3H4" stroke="#2b2233" strokeW={0.02} opacity={0.4} /></Draw>
        <Col grow gap={8}>{pairs.map(([a, b], i) => <Row key={i} w="fill" h={48} gap={10} pad={[8, 0]} radius="control" bg={hand === i ? 'surface' : undefined} border={hand === i ? 'text' : 'line'} label={`Use pair ${i + 1}`} onPress={() => setHand(i)}><Draw w={32} h={32} view={[1, 1]}><Rect x={0} y={0} w={1} h={1} fill={CLOTH[b][1]} /><Poly closed points={CORNER[0]} fill={CLOTH[a][1]} /></Draw><Text size="sm" weight={600} lines={2} grow leading={1.15}>{`${CLOTH[a][0]}, ${CLOTH[b][0].toLowerCase()}`}</Text></Row>)}</Col>
      </Row>
      <Col w="fill" gap={8}>{[0, 1].map(s => <Row key={s} w="fill" gap={8}><Text size="sm" color="muted" w={70}>{s ? 'Ground' : 'Triangle'}</Text>{CLOTH.map(([n, c], i) => <Col key={n} grow h={slim ? 36 : 28} bg={c} radius={4} border={pairs[hand][s] === i ? 'text' : 'line'} borderW={pairs[hand][s] === i ? 3 : 1} label={`${s ? 'Ground' : 'Triangle'} ${n}`} onPress={() => setPairs(pairs.map((p, j) => (j === hand ? (s ? [p[0], i] : [i, p[1]]) : p)))} />)}</Row>)}</Col>
      <Row w="fill" gap={8} wrap>{Object.keys(BLOCKS).map(b => <Button key={b} size="sm" kind={name === b ? 'primary' : 'outline'} onPress={() => { setName(b); setPatch(parse(BLOCKS[b])) }}>{b}</Button>)}{plans.map(p => <Row key={p.id} gap={2}><Button size="sm" kind="outline" onPress={() => { setName(p.name); setPatch(p.patch); setPairs(p.pairs) }}>{p.name}</Button><Icon name="close" size={14} color="muted" label="Remove kept block" onPress={() => plans.remove(p.id)} /></Row>)}</Row>
      <Grid cols={slim ? 1 : 2} gap={[36, 20]}>
        <Col gap={8}><Line k="cols" label="Across" min={1} max={8} /><Line k="rows" label="Down" min={1} max={9} /><Line k="block" label="Block" unit="cm" min={12} max={40} /><Line k="strip" label="Strips" unit="cm" min={0} max={12} /></Col>
        <Col gap={9}><Text weight={700}>Cloth to buy</Text>{CLOTH.map(([n, c], i) => (buy[i] > 0 ? <Row key={n} w="fill" gap={10}><Col w={18} h={18} radius={3} bg={c} border="line" /><Text size="sm" grow>{n}</Text><Text size="sm" weight={700}>{`${buy[i].toFixed(1)} m`}</Text></Row> : null))}<Text size="xs" color="muted">110 cm wide, seams and waste included</Text></Col>
      </Grid>
    </Col>
  )
  return slim ? <Col w="fill" gap={24} pad={[16, 20]}>{wall}{panel}</Col> : <Row w="fill" minH={screen.height} gap={36} pad={[36, 28]}>{wall}{panel}</Row>
}
