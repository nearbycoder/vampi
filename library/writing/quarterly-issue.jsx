export const page = { title: 'Quarterly', icon: 'newspaper', about: 'Plan an issue of a magazine, page by page', style: {
  dark: false, colors: { bg: '#d5e0df', surface: '#eaf0ee', raised: '#c5d3d1', line: '#16201f', text: '#101817', muted: '#4b5c5a', accent: '#e2452c', onAccent: '#ffffff' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 0, card: 0 } } }
const INK = { Fiction: '#e2452c', Poems: '#f0b429', Essay: '#20524f', Interview: '#7fa8c9', Pictures: '#101817' }
export const samples = { './pieces': [
  { place: 1, title: 'The salt road', by: 'Ines Varga', kind: 'Fiction', pages: 14 }, { place: 2, title: 'Four winter poems', by: 'Colm Reddy', kind: 'Poems', pages: 5 },
  { place: 3, title: 'What the archive forgets', by: 'Ruth Adeyemi', kind: 'Essay', pages: 11 }, { place: 4, title: 'Harbours, off season', by: 'Mikkel Lund', kind: 'Pictures', pages: 8 },
  { place: 5, title: 'A translator’s hours', by: 'Hana Mori', kind: 'Interview', pages: 9 }, { place: 6, title: 'Lodgers', by: 'Tessa Quill', kind: 'Fiction', pages: 10 } ] }
const FRONT = 4, SHEET = 16

export default function Quarterly() {
  const pieces = useRecords('./pieces').by('place')
  const [no, setNo] = useSaved('number', 27)
  const [season, setSeason] = useSaved('season', 'Winter')
  const [open, setOpen] = useState(null)
  let page = FRONT + 1
  const run = pieces.map(p => { const from = page; page += p.pages; return { ...p, from } })
  const used = page - 1, total = Math.max(SHEET, Math.ceil(used / SHEET) * SHEET), spare = total - used
  const swap = (i, j) => { if (j < 0 || j >= run.length) return; pieces.put(run[i].id, { place: j + 1 }); pieces.put(run[j].id, { place: i + 1 }) }
  const add = () => setOpen(pieces.add({ place: pieces.length + 1, title: 'Untitled', by: 'Writer', kind: 'Essay', pages: Math.max(1, spare || 4) }))
  const inkAt = n => run.find(p => n >= p.from && n < p.from + p.pages)
  const across = screen.narrow ? 8 : 16, unit = screen.narrow ? (screen.width - 40) / 8 : 26
  const Side = screen.narrow ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={screen.narrow ? [20, 20] : [48, 36]} gap={screen.narrow ? 28 : 34}>
      <Side w="fill" align="start" gap={screen.narrow ? 32 : 56}>
        <Col w={screen.narrow ? 'fill' : 400} gap={0}>
          <Row w="fill" justify="between" border="line" borders="b" pad={[0, 0, 6, 0]}>
            <Entry w={150} size={17} value={season} onChange={setSeason} label="Season" /><Row gap={2}><Button kind="quiet" size="sm" icon="minus" label="Issue before" onPress={() => setNo(Math.max(1, no - 1))} /><Button kind="quiet" size="sm" icon="plus" label="Issue after" onPress={() => setNo(no + 1)} /></Row>
          </Row>
          <Text font="didone" weight={900} size={screen.narrow ? 190 : 290} leading={1.24} track={-12} color="accent">{no}</Text>
          <Text size={19} leading={1.35}>{total} pages in {total / SHEET} {total === SHEET ? 'section' : 'sections'}. {spare ? <Text italic>{spare} still white.</Text> : <Text italic>Every page is spoken for.</Text>}</Text>
          <Space h={16} />
          <Grid cols={across / 2} gap={0} w={across * unit}>
            {Array.from({ length: total / 2 }, (_, s) => (
              <Draw key={s} w={unit * 2} h={unit * 1.35} label={`Pages ${s * 2 + 1} and ${s * 2 + 2}`} onPress={() => setOpen(inkAt(s * 2 + 1)?.id ?? inkAt(s * 2 + 2)?.id ?? null)}>
                {[1, 2].map(k => { const n = s * 2 + k, p = inkAt(n); return <Rect key={k} x={(k - 1) * (unit - 3) + 0.5} y={0.5} w={unit - 3} h={unit * 1.35 - 6} fill={p ? INK[p.kind] : n <= FRONT ? 'muted' : 'surface'} stroke={p?.id === open && open ? 'surface' : 'line'} strokeW={p?.id === open && open ? 2.5 : 0.7} motion="smooth" /> })}
              </Draw>))}
          </Grid>
        </Col>
        <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} gap={0}>
          <Row w="fill" justify="between" pad={[0, 0, 14, 0]}><Text size={30} font="didone" italic>Contents</Text><Button kind="outline" icon="plus" onPress={add}>A piece</Button></Row>
          {run.map((p, i) => (
            <Col key={p.id} w="fill" border="line" borders="t" pad={[0, 11]} gap={12}>
              <Row w="fill" gap={16} align="start" onPress={() => setOpen(open === p.id ? null : p.id)} label={p.title}>
                <Text w={screen.narrow ? 42 : 56} font="didone" size={screen.narrow ? 26 : 32} leading={1}>{p.from}</Text>
                <Col grow gap={1}><Text size={screen.narrow ? 19 : 22} font="didone" leading={1.2}>{p.title}</Text><Text size={15} color="muted" italic>{p.by}</Text></Col>
                <Row gap={7} pad={[0, 5]}><Col w={10} h={10} bg={INK[p.kind]} /><Text size={14}>{p.kind}, {p.pages} pp</Text></Row>
              </Row>
              {open === p.id && (
                <Col w="fill" gap={12} pad={[0, 0, 8, screen.narrow ? 0 : 72]} enter="fade">
                  <Row w="fill" gap={8}><Input grow value={p.title} onChange={title => pieces.put(p.id, { title })} label="Title" placeholder="Title" /><Input w={screen.narrow ? 120 : 160} value={p.by} onChange={by => pieces.put(p.id, { by })} label="Writer" placeholder="Writer" /></Row>
                  <Row w="fill" gap={12} wrap>{Object.keys(INK).map(k => <Text key={k} size={15} underline={p.kind === k} weight={p.kind === k ? 700 : 400} onPress={() => pieces.put(p.id, { kind: k })}>{k}</Text>)}</Row>
                  <Row w="fill" gap={8} wrap><Stepper min={1} max={60} value={p.pages} onChange={pages => pieces.put(p.id, { pages })} /><Text grow size={14} color="muted">pages</Text><Button size="sm" kind="outline" icon="arrow-up" label="Earlier" off={!i} onPress={() => swap(i, i - 1)} /><Button size="sm" kind="outline" icon="arrow-down" label="Later" off={i === run.length - 1} onPress={() => swap(i, i + 1)} /><Button size="sm" kind="quiet" icon="trash" label="Remove" onPress={() => pieces.remove(p.id)} /></Row>
                </Col>)}
            </Col>))}
          {!run.length && <Text size={19} italic color="muted">Nothing accepted yet. The first piece starts on page {FRONT + 1}.</Text>}
        </Col>
      </Side>
    </Col>
  )
}
