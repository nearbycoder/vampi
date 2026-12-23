export const page = { title: 'Shelf sag', icon: 'book', about: 'Load a shelf and see whether it bends', style: {
  dark: true, colors: { bg: '#1f3a34', surface: '#294840', raised: '#355a50', line: '#4b7266', text: '#f3ead7', muted: '#b3c5b6', accent: '#e8a33d', onAccent: '#23170a', good: '#a9d28e', bad: '#ff9a7a' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 2, card: 2 }, sizes: { sm: 14, md: 16 } } }
// Stiffness along the board in N/mm², typical figures.
const WOODS = [['Oak', 12000, '#b98b52'], ['Pine', 9000, '#d9b276'], ['Birch ply', 8000, '#dcc39a'], ['Chipboard', 2500, '#b7a27d'], ['MDF', 2800, '#a98c6a']]
const LOADS = [['Paperbacks', 18], ['Novels, hardback', 27], ['Records', 50], ['Art books', 45], ['Jars', 32]]
const COVERS = ['#c7502f', '#e6d3a8', '#6b8fa3', '#8a2f3b', '#d9a441', '#41607a', '#b9bfa0', '#5d3a4c']

export default function ShelfSag() {
  const n = screen.narrow
  const [L, setL] = useSaved('span', 900), [t, setT] = useSaved('thick', 18),
    [d, setD] = useSaved('deep', 250),
    [wood, setWood] = useSaved('wood', 'Pine'), [kind, setKind] = useSaved('load', 'Novels, hardback'), [lip, setLip] = useSaved('lip', 0),
    [full, setFull] = useSaved('full', 1)
  const it = WOODS.find(w => w[0] === wood) ?? WOODS[1],
    load = LOADS.find(l => l[0] === kind) ?? LOADS[1]
  // An evenly loaded board resting on two supports: five w L⁴ over 384 E I. Wood creeps, so what stays is half as much again.
  const inertia = (T, h) => { const A = d * T, B = 22 * h, y = (A * T / 2 + B * h / 2) / (A + B || 1); return d * T ** 3 / 12 + A * (y - T / 2) ** 2 + (h ? 22 * h ** 3 / 12 + B * (y - h / 2) ** 2 : 0) }
  const w = load[1] * full * 9.81 / 1000,
    sag = (T, h, len = L) => 1.5 * 5 * w * len ** 4 / (384 * it[1] * inertia(T, h)), now_ = sag(t, lip),
    eye = L / 600, ok = now_ <= eye, sorry = now_ > L / 100
  const thicker = [15, 18, 22, 25, 30, 38, 45].find(T => sag(T, lip) <= eye),
    reach = Math.floor(Array.from({ length: 171 }, (_, i) => 300 + i * 10).filter(x => sag(t, lip, x) <= x / 600).at(-1) / 10 || 30) * 10
  const books = useMemo(() => Array.from({ length: 70 }, (_, i) => ({ w: 22 + (i * 37 % 29), h: 180 + (i * 53 % 95), c: COVERS[(i * 5 + i % 3) % 8] })), [])
  return (
    <Col w="fill" minH={screen.height} pad={n ? [0, 24] : [0, 44]} gap={n ? 18 : 24}>
      <Row w="fill" align="end" wrap={n} gap={n ? 4 : 28} pad={[n ? 20 : 64, 0]}>
        <Text font="didone" weight={700} size={n ? 72 : 118} leading={.9} color={ok ? 'text' : 'bad'}>{now_ < 9.95 ? now_.toFixed(1) : Math.round(now_)} mm</Text>
        <Text size={19} leading={1.35} grow minW={260} maxW={460}>{ok ? 'It will look straight. The eye starts to notice at' : sorry ? 'It will hang like a hammock, and may break. The eye starts to notice at' : 'You will see it sag. The eye starts to notice at'} {eye.toFixed(1)} mm.</Text>
      </Row>
      <Draw w="fill" h={n ? 250 : 330} label="The shelf from the front. Drag an end to make it longer" cursor="grab" onDrag={e => setL(Math.max(300, Math.min(1800, Math.round(Math.abs(e.x - e.w / 2) * 2 / ((e.w - 30) / 1900) / 20) * 20)))}>
        {({ w: W, h: H }) => {
          const u = (W - 30) / 1900, x0 = W / 2 - L * u / 2, len = L * u, y0 = H - 74,
            drop = Math.min(46, now_ * (n ? 1.6 : 3)),
            Y = x => y0 + drop * (1 - ((x - W / 2) / (len / 2)) ** 2), T = Math.max(5, t * u * 1.7), out = []
          let x = x0 + 5; for (const b of books) { const bw = b.w * u, bh = b.h * u * 1.35; if (x + bw > x0 + 5 + (len - 10) * full) break; out.push([x, bw, bh, b.c]); x += bw + 1 }
          const c = `Q${W / 2} ${y0 + drop * 2} `
          return <>
            <Rect x={0} y={0} w={W} h={H} fill="#1a312c" />
            {out.map(([bx, bw, bh, col], i) => { const y = Y(bx + bw / 2); return <Fragment key={i}><Rect x={bx} y={y - bh} w={bw} h={bh} fill={col} r={1} /><Path d={`M${bx + 2} ${y - bh * .84}h${Math.max(0, bw - 4)}M${bx + 2} ${y - bh * .16}h${Math.max(0, bw - 4)}`} stroke="#1a312c" strokeW={1.2} opacity={.5} /></Fragment> })}
            <Path d={`M${x0} ${y0}${c}${x0 + len} ${y0}v${T}Q${W / 2} ${y0 + drop * 2 + T} ${x0} ${y0 + T}Z`} fill={it[2]} />
            {lip > 0 && <Path d={`M${x0} ${y0}${c}${x0 + len} ${y0}v${lip * u * 1.7}Q${W / 2} ${y0 + drop * 2 + lip * u * 1.7} ${x0} ${y0 + lip * u * 1.7}Z`} fill="#7c5a30" />}
            <Line x1={x0} y1={y0 + T} x2={x0 + len} y2={y0 + T} stroke="accent" strokeW={1.5} dash={[4, 5]} />
            {[x0, x0 + len].map(q => <Path key={q} d={`M${q} ${y0 + Math.max(T, lip * u * 1.7) + 1}v26h${q === x0 ? 16 : -16}Z`} fill="muted" />)}
            <Label x={W / 2} y={H - 8} anchor="center" size={15} color="text">{`${L} mm between supports`}</Label>
          </>
        }}
      </Draw>
      <Row w="fill" wrap={n} align="start" gap={n ? 22 : 56} pad={[n ? 20 : 64, 0]}>
        <Col grow minW={270} gap={10}>
          {[['Span', L, setL, 300, 1800, 20], ['Thickness', t, setT, 12, 45, 1], ['Depth', d, setD, 150, 450, 10]].map(([l, v, set, a, b, s]) => <Row key={l} w="fill" gap={14}><Text w={78}>{l}</Text><Slider label={l} value={v} min={a} max={b} step={s} onChange={set} /><Text w={44} align="end" weight={600}>{v}</Text></Row>)}
          <Row w="fill" gap={10}><Text grow>Front lip</Text><Choice value={lip} options={[{ value: 0, label: 'None' }, { value: 40, label: '40 mm' }, { value: 60, label: '60 mm' }]} onChange={setLip} /></Row>
          <Row w="fill" gap={10}><Text grow>How full</Text><Choice value={full} options={[{ value: .5, label: 'Half' }, { value: 1, label: 'Packed' }]} onChange={setFull} /></Row>
        </Col>
        <Col w={n ? '45%' : 170} gap={0}>{WOODS.map(([l, , c]) => <Row key={l} w="fill" h={38} gap={10} onPress={() => setWood(l)} label={l}><Col w={16} h={16} bg={c} border={l === wood ? 'text' : c} borderW={2} /><Text color={l === wood ? 'text' : 'muted'} weight={l === wood ? 600 : 400}>{l}</Text></Row>)}</Col>
        <Col w={n ? '46%' : 200} gap={0}>{LOADS.map(([l, k]) => <Row key={l} w="fill" minH={38} gap={8} onPress={() => setKind(l)} label={l}><Text grow color={l === kind ? 'text' : 'muted'} weight={l === kind ? 600 : 400}>{l}</Text>{!n && <Text size="sm" color="muted">{k} kg/m</Text>}</Row>)}</Col>
        <Col w={n ? 'fill' : 230} minW={220} gap={8} border="accent" borders="l" borderW={3} pad={[0, 0, 0, 16]}><Text leading={1.5}>{ok ? `This board could span ${reach} mm.` : thicker ? `A board of ${thicker} mm would stay straight.` : 'No single board will do. Add a support.'}</Text>{!ok && thicker && <Button kind="primary" onPress={() => setT(thicker)}>Use {thicker} mm</Button>}{!ok && <Button onPress={() => setL(Math.max(300, reach))}>Or span {Math.max(300, reach)} mm</Button>}<Text size="sm" color="muted" leading={1.4}>A rule of thumb for rested shelves, with half added for years of creep.</Text></Col>
      </Row>
    </Col>
  )
}
