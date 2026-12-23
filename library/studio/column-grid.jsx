export const page = { title: 'Column grid', icon: 'columns', about: 'Margins, gutters and columns that come out whole', style: {
  dark: false, colors: { bg: '#fbfbfa', surface: '#ffffff', raised: '#f0f0ef', line: '#dededb', text: '#1a1a1a', muted: '#6b6b68', accent: '#e0218a', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 6, card: 0 } } }

export const samples = { './grids': [
  { name: 'Desktop', w: 1440, cols: 12, gap: 24, side: 96, row: 8 }, { name: 'Tablet', w: 834, cols: 8, gap: 20, side: 40, row: 8 }, { name: 'Phone', w: 390, cols: 4, gap: 16, side: 20, row: 4 }, { name: 'Magazine, 210 mm', w: 595, cols: 6, gap: 14, side: 42, row: 12 },
] }
// Blocks of a page, as the columns they take in a grid of twelve.
const PAGES = {
  Article: [[[0, 12, 0.08, 'Masthead']], [[0, 8, 0.44, 'Picture'], [8, 4, 0.44, 'Summary']], [[0, 2, 0.4, 'Date'], [2, 6, 0.4, 'Text'], [8, 4, 0.4, 'Notes']]],
  Shop: [[[0, 12, 0.08, 'Masthead']], [[0, 3, 0.86, 'Filters'], [3, 3, 0.42, 'Item'], [6, 3, 0.42, 'Item'], [9, 3, 0.42, 'Item']]], Form: [[[0, 12, 0.08, 'Masthead']], [[3, 6, 0.6, 'Form']], [[3, 3, 0.12, 'Back'], [6, 3, 0.12, 'Next']]],
}

export default function ColumnGrid() {
  const grids = useRecords('./grids')
  const [openId, setOpenId] = useSaved('open', 's1')
  const [layout, setLayout] = useSaved('layout', 'Article')
  const [rows, setRows] = useState(false)
  const slim = screen.narrow, g = grids.get(openId) ?? grids[0]
  const add = () => setOpenId(grids.add({ name: 'New grid', w: 1200, cols: 12, gap: 24, side: 48, row: 8 }))
  if (!g) return <Page title="Column grid"><Empty icon="columns" title="No grids yet" action={<Button kind="primary" onPress={add}>Set one up</Button>} /></Page>
  const save = f => grids.put(g.id, f), inner = g.w - g.side * 2, col = (inner - g.gap * (g.cols - 1)) / g.cols, whole = Math.abs(col - Math.round(col)) < 0.001, span = n => n * col + (n - 1) * g.gap
  // The nearest margin that leaves whole columns.
  const settle = () => { for (let d = 0; d < 80; d++) for (const s of [g.side + d, g.side - d]) { const c = (g.w - s * 2 - g.gap * (g.cols - 1)) / g.cols; if (s >= 0 && c >= 8 && Number.isInteger(c)) { save({ side: s }); return } } }
  const W = screen.width - (slim ? 32 : 88), k = Math.min(W / g.w, slim ? 1 : 1.4), w = g.w * k, H = slim ? 330 : 420, at = c => (g.side + c * (col + g.gap)) * k
  let y = 14
  const blocks = PAGES[layout].flatMap(line => { const top = y, out = line.map(([from, n, h, name]) => { const a = Math.round(from / 12 * g.cols), b = Math.max(a + 1, Math.round((from + n) / 12 * g.cols)); return { name, x: at(a), w: Math.max(4, at(b - 1) + col * k - at(a)), y: top, h: h * (H - 40) } }); y = top + Math.max(...out.map(o => o.h)) + g.gap * k; return out })
  const sheet = (
    <Draw w={w} h={H} label={`${g.name}, ${g.w} wide`}>
      <Rect x={0} y={0} w={w} h={H} fill="surface" /><Rect x={0} y={0} w={Math.max(0, g.side * k)} h={H} fill="accent/8" /><Rect x={w - g.side * k} y={0} w={Math.max(0, g.side * k)} h={H} fill="accent/8" />
      {blocks.map((b, i) => <Rect key={'b' + i} x={b.x} y={b.y} w={b.w} h={b.h} fill="#1a1a1a" opacity={i % 2 ? 0.13 : 0.2} />)}
      {Array.from({ length: g.cols }, (_, i) => <Rect key={i} x={at(i)} y={0} w={Math.max(0, col * k)} h={H} fill="accent" opacity={0.16} />)}
      {rows && <Path d={Array.from({ length: Math.floor(H / Math.max(3, g.row * k)) }, (_, i) => `M0 ${((i + 1) * Math.max(3, g.row * k)).toFixed(1)}H${w}`).join('')} stroke="accent" strokeW={0.5} opacity={0.5} />}
      {blocks.map((b, i) => b.w > 44 && <Label key={'l' + i} x={b.x + 10} y={b.y + 20} size={12} weight={600} color="text">{b.name}</Label>)}
    </Draw>
  )
  // A ruler in the page's own points, drawn to the same scale as the sheet above it.
  const ruler = <Draw w={w} h={34}><Path d={`M0 4V16M${w} 4V16M0 10H${w}`} stroke="muted" strokeW={1} />{[[0, g.side], ...(slim ? [] : [[g.side, col]])].filter(q => q[1] * k > 26).map(([x, n], i) => <Label key={i} x={(x + n / 2) * k} y={30} anchor="center" size={11.5} weight={600} color="accent">{+n.toFixed(2)}</Label>)}<Label x={w / 2} y={30} anchor="center" size={11.5} color="muted">{`${g.w} in all, ${inner} between the margins`}</Label></Draw>
  const Dial = ({ name, value, field, min, max, step = 1 }) => (
    <Col gap={6} grow={!slim} w={slim ? 'fill' : undefined}><Row w="fill" align="baseline"><Text size="sm" color="muted" grow>{name}</Text><Text size={slim ? 24 : 30} weight={600} leading={1.1}>{value}</Text></Row><Slider label={name} min={min} max={max} step={step} value={value} onChange={v => save({ [field]: v })} /></Col>
  )
  const dials = [<Dial key="w" name="Width" value={g.w} field="w" min={320} max={1920} step={2} />, <Dial key="c" name="Columns" value={g.cols} field="cols" min={1} max={16} />, <Dial key="g" name="Gutter" value={g.gap} field="gap" min={0} max={64} />, <Dial key="s" name="Margin" value={g.side} field="side" min={0} max={200} />]
  const table = (
    <Row w="fill" gap={0} wrap={slim} align="stretch">{Array.from({ length: g.cols }, (_, i) => i + 1).filter(n => slim ? n <= 12 : true).map(n => <Col key={n} grow={!slim} w={slim ? '25%' : undefined} gap={2} pad={[8, 8]} border="line" borders="t"><Text size="xs" color="muted">{n === 1 ? '1 column' : n}</Text><Text size="sm" weight={600}>{+span(n).toFixed(1)}</Text></Col>)}</Row>
  )
  const css = `width: ${g.w}px; padding: 0 ${g.side}px; box-sizing: border-box; display: grid; grid-template-columns: repeat(${g.cols}, 1fr); gap: ${g.gap}px;`
  return (
    <Col w="fill" minH={screen.height} gap={slim ? 18 : 22} pad={slim ? [16, 18] : [44, 26]} justify="between">
      <Row w="fill" gap={slim ? 14 : 26} wrap={slim}>
        <Icon name="plus" size={18} label="New grid" onPress={add} />{grids.map(q => <Text key={q.id} size={slim ? 15 : 16} weight={q.id === g.id ? 700 : 400} color={q.id === g.id ? 'text' : 'muted'} onPress={() => setOpenId(q.id)}>{q.name || 'No name'}</Text>)}
        <Space /><Choice size="sm" value={layout} options={Object.keys(PAGES)} onChange={setLayout} />
      </Row>
      <Col w="fill" align="center" gap={6}><Col w="hug" border="line">{sheet}</Col>{ruler}</Col>
      {slim ? <Grid cols={2} gap={[22, 14]}>{dials}</Grid> : <Row w="fill" gap={44}>{dials}</Row>}
      <Row w="fill" gap={slim ? 10 : 16} wrap={slim}>
        <Text size={slim ? 18 : 20} weight={600} color={whole ? 'text' : 'accent'}>{col < 1 ? 'No room for the columns' : whole ? `Each column is ${Math.round(col)} wide` : `Each column is ${col.toFixed(2)} wide, not whole`}</Text>
        {!whole && <Button kind="primary" onPress={settle}>Move the margin until it is</Button>}
        <Space /><Entry value={g.name} label="Name" w={slim ? 140 : 170} align={slim ? 'start' : 'end'} onChange={name => save({ name })} /><Button kind={rows ? 'plain' : 'quiet'} icon="rows" label="Lines of the text" onPress={() => setRows(!rows)} /><Choice size="sm" value={g.row} options={[4, 8, 12]} onChange={row => { save({ row }); setRows(true) }} /><Button kind="quiet" icon="copy" label="Copy as CSS" onPress={() => { app.copy(css); app.notify('Grid copied') }} /><Button kind="quiet" icon="trash" label="Delete grid" onPress={() => grids.remove(g.id)} />
      </Row>
      {table}
    </Col>
  )
}
