export const page = { title: 'Brick bond', icon: 'layers', about: 'Lay a wall in a bond, leave an opening, count bricks', style: {
  dark: true, colors: { bg: '#7d2f22', surface: '#692519', raised: '#93402f', line: '#b0604c', text: '#fff2e6', muted: '#f0c7b4', accent: '#fff2e6', onAccent: '#7d2f22' },
  fonts: { body: 'condensed', title: 'display' }, radius: { control: 0, card: 0 }, sizes: { sm: 15, md: 17, lg: 20 } } }
// A brick is 215 by 102.5 by 65 with 10 mm of mortar, so a stretcher takes 225 of the wall and a course 75.
const S = 225, HD = 112.5, C = 75, Q = 56.25
const BONDS = {
  stretcher: ['Stretcher', 1, r => ({ start: r % 2 ? [HD] : [], run: [S] })], english: ['English', 2, r => r % 2 ? { start: [HD, Q], run: [HD] } : { start: [], run: [S] }],
  flemish: ['Flemish', 2, r => r % 2 ? { start: [HD, Q], run: [S, HD] } : { start: [], run: [S, HD] }], garden: ['Garden wall', 2, r => r % 4 === 3 ? { start: [HD, Q], run: [HD] } : { start: r % 2 ? [HD] : [], run: [S] }], stack: ['Stack', 1, () => ({ start: [], run: [S] })],
}
const TONES = ['#c0563d', '#b34a33', '#cb6549', '#a5412c'], HEAD = ['#8e3524', '#9a3d2a']
const lay = (bond, W, rows, hole) => {
  const out = [], rule = BONDS[bond][2]
  for (let r = 0; r < rows; r++) {
    const { start, run } = rule(r), open = hole && r * C < hole.y + hole.h - 1 && (r + 1) * C > hole.y + 1,
      parts = open ? [[0, hole.x], [hole.x + hole.w, W]] : [[0, W]]
    let x = 0, i = 0; const row = []; while (x < W - 1) { const len = i < start.length ? start[i] : run[(i - start.length) % run.length]; row.push([x, Math.min(W, x + len), len]); x += len; i++ }
    for (const [a, b] of parts) for (const [p, q, len] of row) { const s = Math.max(a, p), e = Math.min(b, q); if (e - s > 24) out.push({ x: s, r, w: e - s, len, cut: e - s < len - 1 || len === Q }) }
  }
  return out
}
export default function BrickBond() {
  const n = screen.narrow, [bond, setBond] = useSaved('bond', 'flemish'), [across, setAcross] = useSaved('across', 16),
    [rows, setRows] = useSaved('courses', 24), [hole, setHole] = useSaved('hole', { x: 1350, y: 675, w: 900, h: 900 }), [grab, setGrab] = useState(null)
  const W = across * S - 0, H = rows * C,
    open = hole && { ...hole, x: Math.min(hole.x, W - hole.w), y: Math.min(hole.y, H - Math.min(hole.h, H)), h: Math.min(hole.h, H) },
    bricks = useMemo(() => lay(bond, W, rows, open), [bond, W, rows, hole])
  const thick = BONDS[bond][1], stretch = bricks.filter(b => b.len === S && !b.cut).length,
    heads = bricks.filter(b => b.len === HD && !b.cut).length,
    cut = bricks.filter(b => b.cut).length
  // In a wall one brick thick a stretcher has a twin behind it; a header goes right through.
  const whole = stretch * thick + (thick === 2 ? heads : Math.ceil(heads / 2)) + Math.ceil(cut * (thick === 2 ? 1 : .5)),
    area = (W * H - (open ? open.w * open.h : 0)) / 1e6, buy = Math.ceil(whole * 1.05 / 10) * 10, mortar = area * (thick === 2 ? .054 : .02)
  const wide = n ? screen.width : screen.width - 96, high = n ? 330 : screen.height - 330,
    u = Math.min(wide / W, high / H), ox = (wide - W * u) / 2,
    dh = H * u
  const groups = useMemo(() => { const g = {}; for (const b of bricks) { const head = b.len !== S && bond !== 'stretcher', c = head ? HEAD[(b.x * 7 + b.r * 3) % 2 | 0] : TONES[Math.abs(Math.round(b.x / 37) * 5 + b.r * 7) % 4]; g[c] = (g[c] ?? '') + `M${(ox + b.x * u + .5).toFixed(1)} ${(dh - (b.r + 1) * C * u + .6).toFixed(1)}h${Math.max(1, b.w * u - 10 * u - .3).toFixed(1)}v${(65 * u).toFixed(1)}h-${Math.max(1, b.w * u - 10 * u - .3).toFixed(1)}Z` } return g }, [bricks, u, ox])
  const drag = e => { if (!open) return; const x = (e.x - ox) / u, y = (dh - e.y) / u
    if (e.phase === 'start') setGrab(x > open.x && x < open.x + open.w && y > open.y && y < open.y + open.h ? { x: x - open.x, y: y - open.y } : null)
    else if (grab) { setHole({ ...hole, x: Math.max(0, Math.min(W - open.w, Math.round((x - grab.x) / HD) * HD)), y: Math.max(0, Math.min(H - open.h, Math.round((y - grab.y) / C) * C)) }); if (e.phase === 'end') setGrab(null) } }
  const Line_ = ({ l, v, set, a, b, s = 1, say }) => <Col gap={4} w={n ? '46%' : 170}><Text color="muted">{l}</Text><Row gap={8}><Stepper value={v} min={a} max={b} step={s} onChange={set} /><Text color="muted">{say}</Text></Row></Col>
  return (
    <Col w="fill" minH={screen.height} pad={n ? [0, 18] : [48, 32]} gap={n ? 18 : 24} justify="between">
      <Row w="fill" wrap gap={n ? 14 : 30} align="end" pad={[n ? 18 : 0, 0]}>
        <Text font="display" size={n ? 84 : 128} leading={.88}>{buy}</Text>
        <Text size={20} leading={1.3} minW={150} grow>bricks to order, with one in twenty spare{n ? '.' : `. ${whole} in the wall, ${cut} of the faces cut.`}</Text>
        <Row wrap gap={n ? 16 : 20} minW={n ? screen.width - 36 : 0}>{Object.entries(BONDS).map(([id, b]) => <Col key={id} w="hug" gap={5} onPress={() => setBond(id)} label={`${b[0]} bond`}><Text size={19} weight={600} color={id === bond ? 'text' : 'muted'}>{b[0]}</Text><Col w="fill" h={3} bg={id === bond ? 'text' : 'line/0'} /></Col>)}</Row>
      </Row>
      <Draw w={wide} h={dh + 2} bg="#e3cdb8" label="The wall. Drag the opening" cursor="grab" onDrag={drag}>
        <Rect x={0} y={0} w={ox} h={dh + 2} fill="bg" /><Rect x={ox + W * u} y={0} w={ox + 1} h={dh + 2} fill="bg" />
        {Object.entries(groups).map(([c, d]) => <Path key={c} d={d} fill={c} />)}
        {open && <><Rect x={ox + open.x * u} y={dh - (open.y + open.h) * u} w={open.w * u - 10 * u} h={open.h * u} fill="#4a1810" /><Path d={`M${ox + (open.x + open.w / 2) * u} ${dh - (open.y + open.h / 2) * u}m-14 0h28m-14 -14v28`} stroke="#fff2e6" strokeW={1.5} /><Label x={ox + (open.x + open.w / 2) * u} y={dh - open.y * u - 10} anchor="center" size={13}>{`${open.w} × ${open.h}`}</Label></>}
      </Draw>
      <Row w="fill" wrap gap={n ? 16 : 26} pad={[n ? 18 : 0, 0]} align="start">
        <Line_ l="Long, in bricks" v={across} set={setAcross} a={6} b={28} say={`${(W / 1000).toFixed(2)} m`} /><Line_ l="High, in courses" v={rows} set={setRows} a={6} b={36} say={`${(H / 1000).toFixed(2)} m`} />
        {hole ? <><Line_ l="Opening wide" v={hole.w} set={w => setHole({ ...hole, w })} a={450} b={1350} s={225} say="" /><Line_ l="Opening high" v={hole.h} set={h => setHole({ ...hole, h })} a={300} b={2100} s={75} say="" /></> : null}
        <Col gap={8} w={n ? 'fill' : 'hug'}><Text color="muted">{area.toFixed(1)} m² of face, {thick === 2 ? '215' : '102'} mm thick, about {Math.ceil(mortar * 1000 / 10) * 10} litres of mortar</Text><Button kind="outline" onPress={() => setHole(hole ? null : { x: 1350, y: 675, w: 900, h: 900 })}>{hole ? 'Close the opening' : 'Cut an opening'}</Button></Col>
      </Row>
    </Col>
  )
}
