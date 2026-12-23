export const page = { title: 'Book jacket', icon: 'book', about: 'Back, spine and front, with a spine that fits' }

export const samples = { './books': [
  { title: 'The Salt Road', by: 'Ines Halvorsen', note: 'A family of salt carriers crosses the plateau for the last time.', pages: 312, gsm: 90, size: 'Demy', art: 'Dunes', tone: 0, hard: true },
  { title: 'Small Engines', by: 'P. R. Mbeki', note: 'Eleven stories about people who mend things.', pages: 176, gsm: 80, size: 'Pocket', art: 'Discs', tone: 1, hard: false },
  { title: 'Weather for Beginners', by: 'Clara Oduya', note: 'How to read a sky, with ninety drawings.', pages: 448, gsm: 115, size: 'Square', art: 'Rain', tone: 2, hard: true },
] }
const SIZES = { Pocket: [111, 178], Demy: [138, 216], Royal: [156, 234], Square: [190, 190] }, TONES = [['#e9b872', '#90323d', '#fdf3dc', '#3a1c20'], ['#1f3a4d', '#ef8354', '#f4f1e6', '#f4f1e6'], ['#dfe9ea', '#2f6690', '#f0a202', '#16324a'], ['#2f3e34', '#c9d6a3', '#e4572e', '#f2f2df'], ['#f7f2ea', '#111111', '#d7263d', '#111111']], ARTS = ['Dunes', 'Discs', 'Rain', 'Gate', 'Plain']
// A leaf is two pages, and 80 gram paper is about a tenth of a millimetre thick.
const spineOf = b => Math.max(3, Math.round((b.pages / 2 * b.gsm * 0.00128 + (b.hard ? 5.5 : 0.6)) * 2) / 2)

function Art({ kind, x, w, h, c }) {
  const [, a, b] = c
  if (kind === 'Dunes') return <><Circle cx={x + w * 0.7} cy={h * 0.45} r={w * 0.17} fill={b} />{[0, 1, 2, 3].map(i => <Path key={i} fill={i % 2 ? b : a} opacity={i % 2 ? 0.55 : 0.6 + i * 0.13} d={`M0 ${h * (0.62 + i * 0.095)}C${x * 0.4} ${h * (0.5 + i * 0.1)} ${x * 0.8} ${h * (0.74 + i * 0.09)} ${x + w * 0.2} ${h * (0.62 + i * 0.1)}S${x + w * 0.8} ${h * (0.52 + i * 0.12)} ${x + w} ${h * (0.6 + i * 0.1)}V${h}H0Z`} />)}</>
  if (kind === 'Discs') return Array.from({ length: 24 }, (_, i) => { const u = (x + w) / 6, X = (i % 6 + 0.5) * u, Y = h * 0.42 + Math.floor(i / 6) * u * 0.62; return Y < h ? <Fragment key={i}><Circle cx={X} cy={Y} r={u * 0.42} fill={i % 3 ? a : b} /><Circle cx={X} cy={Y} r={u * 0.12} fill={c[0]} /></Fragment> : null })
  if (kind === 'Rain') return <><Path d={Array.from({ length: 90 }, (_, i) => { const X = (i * 47.3) % (x + w + 30), Y = h * 0.4 + (i * 31.7) % (h * 0.55); return `M${X.toFixed(1)} ${Y.toFixed(1)}l-6 ${10 + i % 5 * 3}` }).join('')} stroke={a} strokeW={1.6} /><Path d={`M${x + w * 0.2} ${h * 0.66}A${w * 0.3} ${w * 0.3} 0 0 1 ${x + w * 0.8} ${h * 0.66}Z`} fill={b} /><Path d={`M${x + w * 0.5} ${h * 0.66}V${h * 0.86}`} stroke={b} strokeW={3} /></>
  if (kind === 'Gate') return [0, 1, 2, 3].map(i => { const s = w * (0.72 - i * 0.17), X = x + (w - s) / 2, Y = h * (0.5 + i * 0.05) + s / 2 - w * 0.16; return <Path key={i} fill={i % 2 ? c[0] : i ? b : a} d={`M${X} ${h}V${Y}A${s / 2} ${s / 2} 0 0 1 ${X + s} ${Y}V${h}Z`} /> })
  return <Rect x={x + w * 0.1} y={h * 0.56} w={w * 0.8} h={h * 0.012} fill={b} />
}
const wrap = (t, n) => { const out = ['']; for (const w of (t || '').split(/\s+/)) { if ((out.at(-1) + ' ' + w).length > n && out.at(-1)) out.push(w); else out[out.length - 1] = (out.at(-1) + ' ' + w).trim() } return out }

function Jacket({ b, k, marks }) {
  const [w, h] = SIZES[b.size], s = spineOf(b), c = TONES[b.tone], x = w + s, all = w * 2 + s, lines = wrap(b.title, 11).slice(0, 4), big = Math.min(w * 0.19, w * 0.84 / Math.max(5, ...lines.map(l => l.length)) / 0.5), letters = [...b.title].slice(0, 26), step = Math.min(6.4, h * 0.6 / Math.max(1, letters.length))
  return (
    <Draw w={all * k} h={h * k} view={[all, h]} bg={c[0]} label={`Jacket of ${b.title}`}>
      <Art kind={b.art} x={x} w={w} h={h} c={c} />
      {lines.map((l, i) => <Label key={i} x={x + w * 0.08} y={h * 0.07 + big * (0.78 + i * 0.98)} size={big} weight={700} font="serif" color={c[3]}>{l}</Label>)}
      <Label x={x + w * 0.08} y={h * 0.07 + big * (lines.length + 0.42)} size={w * 0.05} color={c[3]}>{b.by || ''}</Label>
      <Rect x={w} y={0} w={s} h={h} fill={c[1]} />{s >= 7 && letters.map((l, i) => <Label key={i} x={w + s / 2} y={h * 0.1 + i * step} size={Math.min(s * 0.5, step * 0.95)} anchor="center" weight={700} color={c[0]}>{l}</Label>)}<Circle cx={w + s / 2} cy={h * 0.93} r={Math.min(3.5, s * 0.25)} fill={c[2]} />
      {wrap(b.note, 34).slice(0, 7).map((l, i) => <Label key={i} x={w * 0.09} y={h * 0.13 + i * w * 0.068} size={w * 0.046} color={c[3]}>{l}</Label>)}
      <Rect x={w * 0.6} y={h * 0.84} w={w * 0.31} h={h * 0.1} fill="#ffffff" /><Path d={Array.from({ length: 28 }, (_, i) => (i * 7 % 5 < 3 ? `M${w * (0.625 + i * 0.0095)} ${h * 0.852}v${h * 0.076}` : '')).join('')} stroke="#111111" strokeW={w * 0.005} />
      {marks && <Path d={`M8 8H${w - 8}V${h - 8}H8ZM${x + 8} 8H${all - 8}V${h - 8}H${x + 8}Z`} stroke="#00b0e0" strokeW={0.8} dash={[3, 2]} />}
    </Draw>
  )
}

export default function BookJacket() {
  const books = useRecords('./books')
  const [openId, setOpenId] = useSaved('open', 's1')
  const [marks, setMarks] = useState(false)
  const slim = screen.narrow, b = books.get(openId) ?? books[0]
  const add = () => setOpenId(books.add({ title: 'New Book', by: '', note: '', pages: 240, gsm: 80, size: 'Demy', art: 'Gate', tone: books.length % 5, hard: false }))
  if (!b) return <Page title="Book jacket"><Empty icon="book" title="No books" action={<Button kind="primary" onPress={add}>Start one</Button>} /></Page>
  const save = f => books.put(b.id, f), [w, h] = SIZES[b.size], s = spineOf(b), all = w * 2 + s, W = slim ? screen.width - 32 : screen.width - 96, k = Math.min(W / all, (slim ? 300 : 405) / h)
  const Measure = ({ n, wide }) => <Col w={wide * k} align="center" gap={4}><Row w="fill" h={7} border="muted" borders="blr" /><Text size={slim ? 11 : 12} color="muted" lines={1}>{n}</Text></Col>
  const shelf = <Row gap={3} align="end" w="hug"><Col w={34} h={96} align="center" justify="center" border="line" label="New jacket" onPress={add}><Icon name="plus" color="muted" /></Col>{books.map(q => { const c = TONES[q.tone]; return <Col key={q.id} w={Math.max(20, spineOf(q) * 1.5)} h={SIZES[q.size][1] * 0.46} bg={c[1]} border={q.id === b.id ? 'text' : c[1]} borderW={q.id === b.id ? 2 : 0} align="center" justify="end" pad={[0, 7]} label={`Open ${q.title}`} tip={q.title} onPress={() => setOpenId(q.id)}><Col w={8} h={8} radius={4} bg={c[2]} /></Col> })}</Row>
  const Num = ({ name, children }) => <Row w="fill" gap={10} minH={36}><Text size="sm" color="muted" w={slim ? 90 : 76}>{name}</Text>{children}</Row>
  return (
    <Col w="fill" minH={screen.height} gap={slim ? 22 : 26} pad={slim ? [16, 18] : [48, 30]} justify="between">
      <Row w="fill" gap={16} align="end"><Col grow gap={2}><Text size={slim ? 24 : 30} weight={600} leading={1.1}>{`Spine ${s} mm`}</Text><Text color="muted" size="sm">{`${b.pages} pages of ${b.gsm} gram, ${b.hard ? 'cloth boards' : 'soft cover'}. Sheet ${all + 6} by ${h + 6} mm with trim.`}</Text></Col>{!slim && shelf}</Row>
      <Col w="fill" align="center" gap={8}><Col w="hug" shadow={{ y: 12, blur: 34, color: '#00000066' }}><Jacket b={b} k={k} marks={marks} /></Col><Row w="hug" gap={0}><Measure n={`back ${w}`} wide={w} /><Measure n={s * k > 30 ? s : ''} wide={s} /><Measure n={`front ${w}`} wide={w} /></Row></Col>
      <Grid cols={slim ? 1 : 3} gap={slim ? 18 : 44} align="start">
        <Col gap={6}><Input value={b.title} label="Title" placeholder="Title" onChange={title => save({ title })} /><Input value={b.by} label="Author" placeholder="Author" onChange={by => save({ by })} /><Input lines={2} value={b.note} label="Back of the book" placeholder="Back of the book" onChange={note => save({ note })} /></Col>
        <Col gap={4}><Num name="Pages"><Col grow><Slider label="Pages" min={48} max={900} step={16} value={b.pages} onChange={pages => save({ pages })} /></Col><Text w={36} align="end" weight={600}>{b.pages}</Text></Num><Num name="Paper, g"><Choice size="sm" value={b.gsm} options={[70, 80, 90, 115]} onChange={gsm => save({ gsm })} /></Num><Num name="Size"><Choice size="sm" value={b.size} options={Object.keys(SIZES)} onChange={size => save({ size })} /></Num><Num name="Cover"><Switch checked={b.hard} onChange={hard => save({ hard })}>Cloth boards</Switch></Num></Col>
        <Col gap={12}><Row w="fill" gap={slim ? 14 : 16} wrap>{ARTS.map(a => <Text key={a} weight={b.art === a ? 700 : 400} color={b.art === a ? 'text' : 'muted'} underline={b.art === a} onPress={() => save({ art: a })}>{a}</Text>)}</Row><Row w="fill" gap={8}>{TONES.map((c, i) => <Row key={i} grow h={38} gap={0} border={b.tone === i ? 'text' : 'line'} borderW={b.tone === i ? 2 : 1} label={`Tone ${i + 1}`} onPress={() => save({ tone: i })}>{c.slice(0, 3).map((q, j) => <Col key={j} grow h="fill" bg={q} />)}</Row>)}</Row><Row w="fill" gap={8}><Button icon="ruler" kind={marks ? 'primary' : 'plain'} onPress={() => setMarks(!marks)}>Margins</Button><Space /><Button kind="quiet" icon="trash" label="Delete jacket" onPress={() => books.remove(b.id)} /></Row></Col>
      </Grid>
      {slim && shelf}
    </Col>
  )
}
