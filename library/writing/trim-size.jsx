export const page = { title: 'Trim size', icon: 'ruler', about: 'How thick your manuscript is as a printed book', style: {
  dark: true, colors: { bg: '#123c69', surface: '#184a80', raised: '#205891', line: '#5b8cc0', text: '#eaf3ff', muted: '#a9c8ea', accent: '#ffffff', onAccent: '#123c69', warn: '#ffd479' },
  fonts: { body: 'mono', title: 'mono' }, sizes: { sm: 13, md: 14 }, radius: { control: 0, card: 0 } } }
const TRIMS = { Pocket: [111, 178], Paperback: [129, 198], Demy: [138, 216], Trade: [152, 229], Square: [210, 210] }
// Thickness of one leaf in millimetres.
const PAPER = { 'Bible 45 g': 0.055, 'Smooth 80 g': 0.1, 'Cream 80 g': 0.125, 'Bulky 90 g': 0.17 }
const BLANK = { title: 'The Lock-keeper', words: 82000, trim: 'Demy', type: 11, lead: 14, margin: 18, paper: 'Cream 80 g', chapters: 24 }
export const samples = { './plans': [{ ...BLANK }, { ...BLANK, title: 'The Lock-keeper, for a coat pocket', trim: 'Pocket', type: 9, lead: 11, margin: 12, paper: 'Smooth 80 g' }] }
const work = b => {
  const [w, h] = TRIMS[b.trim], line = (w - b.margin * 2) / (b.type * 0.3528 * 0.43), rows = Math.max(1, Math.floor((h - b.margin * 2.3) / (b.lead * 0.3528))), per = Math.max(20, line / 5.9 * rows * 0.93), body = Math.ceil(b.words / per + b.chapters * 0.5), pages = Math.ceil((body + 8) / 16) * 16
  return { w, h, line: Math.round(line), rows, per: Math.round(per), body, pages, spine: pages / 2 * PAPER[b.paper] + 0.6 }
}
const big = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ')

function Plan({ b, x }) {
  const H = screen.narrow ? 380 : 610
  return (
    <Draw w="fill" h={H} label={`A book ${x.w} by ${x.h} millimetres, ${x.spine.toFixed(1)} thick`}>{({ w }) => {
      const k = Math.min((H - 110) / 240, (w - 90) / (210 + 60)), bw = x.w * k, bh = x.h * k, s = Math.max(3, x.spine * k), left = (w - bw - s) / 2 + s, top = (H - bh) / 2 + 12, m = b.margin * k, step = b.lead * 0.3528 * k
      const words = b.title.split(' ').reduce((l, t) => (l.at(-1) + ' ' + t).length > 13 ? [...l, t] : [...l.slice(0, -1), (l.at(-1) + ' ' + t).trim()], ['']).filter(Boolean).slice(0, 5)
      const dim = (x1, y1, x2, y2, t, up) => <><Line x1={x1} y1={y1} x2={x2} y2={y2} stroke="muted" strokeW={1} />{[[x1, y1], [x2, y2]].map(([a, c], i) => <Line key={i} x1={a - (up ? 5 : 0)} x2={a + (up ? 5 : 0)} y1={c - (up ? 0 : 5)} y2={c + (up ? 0 : 5)} stroke="muted" strokeW={1} />)}<Label x={up ? x1 + 10 : (x1 + x2) / 2} y={up ? (y1 + y2) / 2 : y1 - 9} anchor={up ? 'start' : 'center'} size={14} color="text">{t}</Label></>
      return (
        <>
          {Array.from({ length: Math.ceil(w / 24) }, (_, i) => <Line key={'v' + i} x1={i * 24} x2={i * 24} y1={0} y2={H} stroke="line/18" strokeW={1} />)}{Array.from({ length: Math.ceil(H / 24) }, (_, i) => <Line key={'h' + i} x1={0} x2={w} y1={i * 24} y2={i * 24} stroke="line/18" strokeW={1} />)}
          <Rect x={left - s} y={top} w={s} h={bh} fill="raised" stroke="text" strokeW={2} motion="spring" /><Rect x={left} y={top} w={bw} h={bh} fill="surface" stroke="text" strokeW={2} motion="spring" />
          <Rect x={left + m} y={top + m} w={bw - m * 2} h={bh - m * 2.3} stroke="muted" strokeW={1} dash={[4, 4]} />
          {words.map((t, i) => <Label key={i} x={left + m + 6} y={top + m + 30 * k * 1.2 + i * 17 * k * 1.15} size={14 * k * 1.1} font="serif" weight={700} color="text">{t}</Label>)}
          {Array.from({ length: Math.min(60, Math.floor((bh * 0.42 - m) / step)) }, (_, i) => <Line key={'t' + i} x1={left + m + 6} x2={left + bw - m - 6 - (i * 17 % 11)} y1={top + bh * 0.58 + i * step} y2={top + bh * 0.58 + i * step} stroke="line" strokeW={Math.max(1, b.type * 0.12 * k)} />)}
          {dim(left, top + bh + 26, left + bw, top + bh + 26, `${x.w} mm`)}{dim(left + bw + 18, top, left + bw + 18, top + bh, `${x.h}`, true)}{dim(left - s, top - 14, left, top - 14, `${x.spine.toFixed(1)} mm`)}
        </>)
    }}</Draw>
  )
}
export default function TrimSize() {
  const plans = useRecords('./plans')
  const [open, setOpen] = useState(null)
  const b = plans.get(open) ?? plans[0], x = b && work(b), set = f => plans.put(b.id, f), Side = screen.narrow ? Col : Row
  const notes = !b ? [] : [x.line > 75 ? `${x.line} letters in a line is too many to follow.` : x.line < 45 && `${x.line} letters in a line will break often.`, b.lead < b.type * 1.15 && 'The lines stand too close.', x.spine < 5 && 'Too thin for a title on the spine.', x.spine > 45 && 'Over 45 mm. Think of two volumes.'].filter(Boolean)
  const Part = ({ name, k, min, max, step, unit }) => <Col w="fill" gap={3}><Row w="fill"><Text grow color="muted">{name}</Text><Text weight={700}>{big(b[k])}{unit}</Text></Row><Slider min={min} max={max} step={step} value={b[k]} onChange={v => set({ [k]: v })} label={name} /></Col>
  if (!b) return <Col w="fill" h={screen.height} align="center" justify="center" gap={16}><Text size={20}>Nothing to measure</Text><Button kind="primary" onPress={() => setOpen(plans.add(BLANK))}>Plan a book</Button></Col>
  return (
    <Side w="fill" minH={screen.height} align="stretch" gap={0}>
      <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} pad={screen.narrow ? [0, 0] : [44, 34]} gap={16}>
        <Row w="fill" gap={8} pad={screen.narrow ? [16, 16, 0, 16] : 0} wrap>{plans.map(p => <Button key={p.id} kind={p.id === b.id ? 'plain' : 'quiet'} color={p.id === b.id ? 'text' : 'muted'} onPress={() => setOpen(p.id)}>{p.title.slice(0, 24) || 'Untitled'}</Button>)}<Button kind="quiet" icon="copy" label="Try a variant" onPress={() => { const { id, ...f } = b; setOpen(plans.add({ ...f, title: `${f.title.slice(0, 40)} +` })) }} /></Row>
        <Plan b={b} x={x} />
        <Row w="fill" gap={screen.narrow ? 14 : 40} pad={screen.narrow ? [16, 0] : 0}>{[[x.pages, 'pages'], [x.per, 'words a page'], [x.line, 'letters a line']].map(([n, t]) => <Col key={t} gap={0}><Text size={screen.narrow ? 25 : 34} weight={700} leading={1.1}>{n}</Text><Text size="sm" color="muted">{t}</Text></Col>)}</Row>
      </Col>
      <Col w={screen.narrow ? 'fill' : 380} bg="surface" pad={screen.narrow ? [16, 22, 36, 16] : [30, 36]} gap={17}>
        <Entry size={20} weight={700} value={b.title} onChange={title => set({ title })} label="Title" placeholder="Title" />
        <Row w="fill" gap={8} align="end" justify="between">{Object.entries(TRIMS).map(([k, [w, h]]) => <Col key={k} align="center" gap={6} onPress={() => set({ trim: k })} label={k}><Col w={w * 0.24} h={h * 0.24} bg={b.trim === k ? 'accent' : undefined} border={b.trim === k ? 'accent' : 'line'} borderW={1.5} motion="smooth" /><Text size={12} color={b.trim === k ? 'text' : 'muted'}>{k}</Text></Col>)}</Row>
        <Part name="Words" k="words" min={5000} max={300000} step={1000} unit="" /><Part name="Chapters" k="chapters" min={1} max={80} step={1} unit="" /><Part name="Type" k="type" min={8} max={16} step={0.5} unit=" pt" /><Part name="Line height" k="lead" min={9} max={24} step={0.5} unit=" pt" /><Part name="Margins" k="margin" min={8} max={35} step={1} unit=" mm" />
        <Grid cols={2} gap={6}>{Object.keys(PAPER).map(p => <Row key={p} h={38} justify="center" border={b.paper === p ? 'accent' : 'line'} bg={b.paper === p ? 'raised' : undefined} onPress={() => set({ paper: p })}><Text size="sm">{p}</Text></Row>)}</Grid>
        {notes.map(n => <Text key={n} color="warn" leading={1.4}>{n}</Text>)}<Row><Button kind="quiet" icon="trash" onPress={() => { plans.remove(b.id); setOpen(null) }}>Remove this plan</Button></Row>
      </Col>
    </Side>
  )
}
