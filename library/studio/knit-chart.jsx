export const page = { title: 'Knitting chart', icon: 'grid', about: 'Draw the pattern, then knit it row by row', style: {
  dark: false, colors: { bg: '#d8dfd9', surface: '#f4f5ef', raised: '#c3cec6', line: '#a9b8ae', text: '#1f2f2a', muted: '#53665e', accent: '#b5402e', onAccent: '#ffffff' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 10, card: 14 } } }

const W = 24, H = 22
const WOOL = [['Oat', '#efe6d2'], ['Spruce', '#24504a'], ['Barn red', '#b5402e'], ['Mustard', '#d29a2c'], ['Slate', '#5d7383'], ['Peat', '#4a3a32']]
const FIRST = ['000000000000000000000000', '100010001000100010001000', '110111011101110111011101', '111111111111111111111111', '111111111112111111111112', '111110111122211111011112', '211100011222221110001122', '221000001122211100000112', '210020000112111002000011', '100222000111110022200001', '000020000011100002000000', '100222000111110022200001', '210020000112111002000011', '221000001122211100000112', '211100011222221110001122', '111110111122211111011112', '111111111112111111111112', '111111111111111111111111', '110111011101110111011101', '100010001000100010001000', '000000000000000000000000', '303030303030303030303030'].join('')
// Knitting is worked from the bottom right. Odd rows are the right side and read right to left.
const words = (px, row) => {
  const line = [...px.slice((H - row) * W, (H - row + 1) * W)], l = row % 2 ? line.toReversed() : line, out = []
  for (const c of l) { if (out.at(-1)?.c === c) out.at(-1).n++; else out.push({ c, n: 1 }) }
  return out
}
const vee = (x, y, u) => { const X = x * u, Y = y * u * 0.84, w = u / 2, h = u * 0.84, s = u * 0.05; return `M${(X + s).toFixed(1)} ${(Y - h * 0.18).toFixed(1)}L${(X + w).toFixed(1)} ${(Y + h * 0.42).toFixed(1)}L${(X + u - s).toFixed(1)} ${(Y - h * 0.18).toFixed(1)}V${(Y + h * 0.5).toFixed(1)}L${(X + w).toFixed(1)} ${(Y + h * 1.14).toFixed(1)}L${(X + s).toFixed(1)} ${(Y + h * 0.5).toFixed(1)}Z` }

export default function KnittingChart() {
  const [px, setPx] = useSaved('chart', FIRST)
  const [row, setRow] = useSaved('row', 7)
  const [wool, setWool] = useSaved('wool', 2)
  const [draw, setDraw] = useSaved('draw', false)
  const [gauge, setGauge] = useSaved('gauge', 22)
  const [past, setPast] = useState([])
  const slim = screen.narrow, u = slim ? 14 : 29, w = W * u, h = H * u * 0.84 + u * 0.3
  const paint = e => {
    if (e.phase !== 'move' && e.phase !== 'end') setPast(p => [...p.slice(-40), px])
    const x = Math.max(0, Math.min(W - 1, Math.floor(e.x / e.w * W))), y = Math.max(0, Math.min(H - 1, Math.floor(e.y / e.h * h / (u * 0.84))))
    if (!draw) { setRow(H - y); return }
    setPx(p => p.slice(0, y * W + x) + wool + p.slice(y * W + x + 1))
  }
  const by = useMemo(() => { const m = {}; for (let i = 0; i < W * H; i++) m[px[i]] = (m[px[i]] ?? '') + vee(i % W, Math.floor(i / W), u); return Object.entries(m) }, [px, u])
  const top = (H - row) * u * 0.84, used = WOOL.map((_, i) => [...px].filter(c => +c === i).length), parts = words(px, row)
  useKey('up', () => setRow(Math.min(H, row + 1)))
  useKey('down', () => setRow(Math.max(1, row - 1)))
  const chart = (
    <Row w="hug" gap={6} align="start">
      <Draw w={w} h={h} radius={6} label={draw ? 'Chart. Drag to colour stitches' : 'Chart. Press the row you are on'} cursor={draw ? 'crosshair' : 'pointer'} onPress={paint} onDrag={paint}>
        <Rect x={0} y={0} w={w} h={h} fill="#31403a" />{by.map(([c, d]) => <Path key={c} d={d} fill={WOOL[c][1]} />)}
        {!draw && <><Rect x={0} y={0} w={w} h={Math.max(0, top)} fill="#d8dfd9" opacity={0.45} /><Rect x={1} y={top - u * 0.08} w={w - 2} h={u * 1.02} stroke="accent" strokeW={slim ? 2 : 3} r={3} /></>}
      </Draw>
      <Draw w={22} h={h}>{Array.from({ length: H }, (_, i) => H - i).filter(n => n === row || (n % 5 === 0 && Math.abs(n - row) > 1) || (n === 1 && row > 2)).map(n => <Label key={n} x={2} y={(H - n + 0.55) * u * 0.84} base="middle" size={n === row ? 14 : 11.5} weight={n === row ? 800 : 500} color={n === row ? 'accent' : 'muted'}>{n}</Label>)}</Draw>
    </Row>
  )
  const guide = (
    <Col w="fill" gap={slim ? 14 : 18} bg="surface" radius="card" pad={slim ? 18 : 26}>
      <Row w="fill" align="end"><Text size={slim ? 56 : 84} weight={800} leading={0.86} color="accent">{row}</Text><Col grow pad={[10, 0]}><Text weight={700} size={16}>{row % 2 ? 'Right side, knit' : 'Wrong side, purl'}</Text><Text size="sm" color="muted">{`Row ${row} of ${H}, read ${row % 2 ? 'right to left' : 'left to right'}`}</Text></Col></Row>
      <Row w="fill" gap={6} wrap>{parts.map((p, i) => <Row key={i} h={30} pad={[9, 0]} radius={15} bg={WOOL[p.c][1]} border="line"><Text weight={700} color={+p.c === 0 || +p.c === 3 ? '#1f2f2a' : '#ffffff'}>{p.n}</Text></Row>)}</Row>
      <Text color="muted">{parts.length > 6 ? `${parts.length - 1} changes of wool in this row` : parts.map(p => `${p.n} ${WOOL[p.c][0].toLowerCase()}`).join(', ')}</Text>
      <Row w="fill" gap={8}><Button icon="arrow-down" label="Row back" size="lg" off={row < 2} onPress={() => setRow(row - 1)} /><Button kind="primary" size="lg" grow icon={row === H ? 'check' : 'arrow-up'} onPress={() => setRow(row === H ? 1 : row + 1)}>{row === H ? 'Done, start the repeat' : 'Next row'}</Button></Row>
    </Col>
  )
  const wools = (
    <Col w="fill" gap={12}>
      <Row w="fill" gap={8}><Button kind={draw ? 'primary' : 'outline'} icon="brush" onPress={() => setDraw(!draw)}>{draw ? 'Drawing' : 'Change the chart'}</Button><Button kind="quiet" icon="undo" label="Undo" off={!past.length} onPress={() => { setPx(past.at(-1)); setPast(past.slice(0, -1)) }} /><Space />
        <Text size="sm" color="muted">{`${(W / gauge * 10).toFixed(1)} cm wide`}</Text></Row>
      <Grid cols={3} gap={8}>{WOOL.map(([n, c], i) => <Row key={n} w="fill" gap={8} pad={6} radius="control" border={draw && wool === i ? 'text' : 'line'} bg={draw && wool === i ? 'surface' : undefined} label={n} onPress={() => { setWool(i); setDraw(true) }}><Col w={26} h={26} radius={13} bg={c} /><Col grow gap={0}><Text size="sm" weight={700} lines={1}>{n}</Text><Text size="xs" color="muted">{used[i]}</Text></Col></Row>)}</Grid>
      <Row w="fill" gap={12}><Text size="sm" color="muted" grow>Stitches on 10 cm</Text><Stepper value={gauge} min={10} max={40} onChange={setGauge} /></Row>
    </Col>
  )
  return slim ? <Col w="fill" gap={16} pad={[14, 14]} align="center">{chart}{guide}{wools}</Col> : <Row w="fill" minH={screen.height} gap={40} pad={36} justify="center">{chart}<Col w={400} gap={26}>{guide}{wools}</Col></Row>
}
