export const page = { title: 'Weaving draft', icon: 'table', about: 'Threading, tie-up and treadling make cloth', style: {
  dark: false, colors: { bg: '#ece8df', surface: '#f8f5ee', raised: '#dcd6c8', line: '#b9b1a0', text: '#23211c', muted: '#6b6557', accent: '#8c3b2a', onAccent: '#f8f5ee' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 2, card: 2 } } }

const ENDS = 32, PICKS = 32, SHAFTS = 4
const run = (seq, n) => Array.from({ length: n }, (_, i) => +seq[i % seq.length]), TWILL = '1100011000111001'
// The tie-up is 16 signs: for each treadle, the shafts it lifts.
const DRAFTS = {
  'Plain': { th: run('02', 32), tr: run('02', 32), tie: '1000010000100001'.replace(/./g, (c, i) => ((i >> 2) % 2 === (i % 4) % 2 ? '1' : '0')) },
  'Twill': { th: run('0123', 32), tr: run('0123', 32), tie: TWILL }, 'Herringbone': { th: run('0123012321032103', 32), tr: run('0123', 32), tie: TWILL },
  'Diamonds': { th: run('01230123210321', 32), tr: run('01230123210321', 32), tie: TWILL }, 'Basket': { th: run('0022', 32), tr: run('0022', 32), tie: '1010000001010000' },
  'Rosepath': { th: run('012321', 32), tr: run('012321', 32), tie: TWILL },
}
const YARNS = ['#23211c', '#f3ecdc', '#8c3b2a', '#c9922e', '#2f4a5e', '#6c7f5b', '#b98a8a', '#8f8371']
const up = (d, x, y) => d.tie[d.tr[y] * 4 + d.th[x]] === '1'

export default function WeavingDraft() {
  const [d, setD] = useSaved('draft', DRAFTS.Diamonds)
  const [warp, setWarp] = useSaved('warp', [1, 1])
  const [weft, setWeft] = useSaved('weft', [4, 4])
  const [name, setName] = useSaved('name', 'Diamonds')
  const [part, setPart] = useState('warp')
  const kept = useRecords('./cloths')
  const slim = screen.narrow, c = slim ? 9 : 18, gap = c, W = ENDS * c, H = PICKS * c, S = SHAFTS * c
  const edit = f => { setName('Own draft'); setD(v => ({ ...v, ...f(v) })) }
  const cell = (e, n, size) => Math.max(0, Math.min(n - 1, Math.floor(size * n)))
  const thread = e => { const x = cell(e, ENDS, e.x / e.w), s = SHAFTS - 1 - cell(e, SHAFTS, e.y / e.h); edit(v => ({ th: v.th.map((q, i) => (i === x ? s : q)) })) }
  const tread = e => { const t = cell(e, SHAFTS, e.x / e.w), y = cell(e, PICKS, e.y / e.h); edit(v => ({ tr: v.tr.map((q, i) => (i === y ? t : q)) })) }
  const tie = e => { const i = cell(e, 4, e.x / e.w) * 4 + 3 - cell(e, 4, e.y / e.h); edit(v => ({ tie: v.tie.slice(0, i) + (v.tie[i] === '1' ? '0' : '1') + v.tie.slice(i + 1) })) }
  const lattice = (w, h) => Array.from({ length: w + 1 }, (_, i) => `M${i * c} 0v${h * c}`).join('') + Array.from({ length: h + 1 }, (_, i) => `M0 ${i * c}h${w * c}`).join('')
  const box = (x, y) => `M${x * c + 1} ${y * c + 1}h${c - 2}v${c - 2}h${2 - c}Z`
  const cloth = useMemo(() => {
    const by = {}
    for (let y = 0; y < PICKS; y++) for (let x = 0; x < ENDS; x++) {
      const over = up(d, x, y), k = over ? warp[x % 2] : weft[y % 2], t = c * 0.08
      by[k] = (by[k] ?? '') + (over ? `M${x * c + t} ${y * c}h${c - 2 * t}v${c}h${2 * t - c}Z` : `M${x * c} ${y * c + t}h${c}v${c - 2 * t}h${-c}Z`)
    }
    return Object.entries(by)
  }, [d, warp, weft, c])
  let float = 0
  for (let x = 0; x < ENDS; x++) { let n = 0; for (let y = 0; y < PICKS * 2; y++) { n = y && up(d, x, y % PICKS) === up(d, x, (y - 1) % PICKS) ? n + 1 : 1; float = Math.max(float, n) } }
  const loom = (
    <Stack w={W + gap + S} h={H + gap + S}>
      <Draw x={0} y={0} w={W} h={S} label="Threading" onPress={thread} onDrag={thread} cursor="crosshair"><Rect x={0} y={0} w={W} h={S} fill="surface" /><Path d={d.th.map((s, x) => box(x, SHAFTS - 1 - s)).join('')} fill="text" /><Path d={lattice(ENDS, SHAFTS)} stroke="line" strokeW={0.6} /></Draw>
      <Draw x={W + gap} y={0} w={S} h={S} label="Tie-up" onPress={tie} cursor="pointer"><Rect x={0} y={0} w={S} h={S} fill="surface" /><Path d={[...d.tie].map((v, i) => (v === '1' ? box(Math.floor(i / 4), 3 - i % 4) : '')).join('')} fill="accent" /><Path d={lattice(4, 4)} stroke="line" strokeW={0.6} /></Draw>
      <Draw x={0} y={S + gap} w={W} h={H} label="Cloth"><Rect x={0} y={0} w={W} h={H} fill="#1b1915" />{cloth.map(([k, p]) => <Path key={k} d={p} fill={YARNS[k]} />)}</Draw>
      <Draw x={W + gap} y={S + gap} w={S} h={H} label="Treadling" onPress={tread} onDrag={tread} cursor="crosshair"><Rect x={0} y={0} w={S} h={H} fill="surface" /><Path d={d.tr.map((t, y) => box(t, y)).join('')} fill="text" /><Path d={lattice(SHAFTS, PICKS)} stroke="line" strokeW={0.6} /></Draw>
    </Stack>
  )
  const pick = i => (part === 'warp' ? setWarp : part === 'warp2' ? v => setWarp([warp[0], v[0]]) : part === 'weft' ? setWeft : v => setWeft([weft[0], v[0]]))([i, i])
  const Spool = ({ id, label, k }) => <Col grow gap={6} pad={[10, 8]} border={part === id ? 'text' : 'line'} borderW={part === id ? 2 : 1} bg="surface" onPress={() => setPart(id)} label={label}><Text size="xs" color="muted" lines={1}>{label}</Text><Col w="fill" h={20} bg={YARNS[k]} border="line" /></Col>
  const panel = (
    <Col grow={!slim} gap={slim ? 18 : 24} w={slim ? 'fill' : undefined}>
      <Col gap={2}><Text size={slim ? 28 : 38} font="title" weight={600} leading={1.05}>{name}</Text><Text color="muted">{`Four shafts, longest float ${float} ${float > 5 ? 'threads, loose for clothing' : 'threads'}`}</Text></Col>
      <Row w="fill" gap={8} wrap>{Object.keys(DRAFTS).map(k => <Text key={k} size={15} underline={name === k} color={name === k ? 'accent' : 'text'} onPress={() => { setD(DRAFTS[k]); setName(k) }}>{k}</Text>).flatMap((t, i) => [i ? <Text key={'s' + i} color="muted">/</Text> : null, t])}</Row>
      <Grid cols={4} gap={6}><Spool id="warp" label="Warp" k={warp[0]} /><Spool id="warp2" label="Every 2nd" k={warp[1]} /><Spool id="weft" label="Weft" k={weft[0]} /><Spool id="weft2" label="Every 2nd" k={weft[1]} /></Grid>
      <Row w="fill" gap={6}>{YARNS.map((y, i) => <Col key={y} grow h={38} bg={y} border="line" label={`Yarn ${i + 1}`} onPress={() => pick(i)} />)}</Row>
      <Row w="fill" gap={8}><Button kind="primary" icon="plus" onPress={() => kept.add({ name, d, warp, weft })}>Keep this cloth</Button></Row>
      {kept.length === 0 ? <Text size="sm" color="muted">Kept cloths hang here as samples.</Text> : kept.map(k => <Row key={k.id} w="fill" gap={12} border="line" borders="t" pad={[8, 0, 0, 0]}><Row gap={0}>{[...k.warp, ...k.weft].map((y, i) => <Col key={i} w={14} h={28} bg={YARNS[y]} />)}</Row><Text grow onPress={() => { setD(k.d); setWarp(k.warp); setWeft(k.weft); setName(k.name) }}>{k.name}</Text><Button size="sm" kind="quiet" icon="trash" label="Remove cloth" onPress={() => kept.remove(k.id)} /></Row>)}
    </Col>
  )
  return slim ? <Col w="fill" gap={22} pad={[16, 18]} align="center">{loom}{panel}</Col> : <Row w="fill" minH={screen.height} gap={56} pad={[48, 30]} align="center">{loom}{panel}</Row>
}
