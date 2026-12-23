export const page = { title: 'Record crate', icon: 'archive', about: 'Flip through the records you own', style: {
  dark: false, colors: { bg: '#ece8df', surface: '#f6f3ec', raised: '#dedacf', line: '#c9c3b5', text: '#111417', muted: '#62635f', accent: '#0d4f9e', onAccent: '#f5f2ea' },
  fonts: { body: 'grotesk', title: 'black' }, radius: { control: 0, card: 0 } } }
export const samples = { './records': [
  { title: 'Blue Train', artist: 'John Coltrane', label: 'Blue Note', year: 1957, grade: 'VG+', paid: 38, art: 0, ink: '#0d4f9e', paper: '#e9e3d2', played: today(-3) },
  { title: 'Moanin\'', artist: 'Art Blakey', label: 'Blue Note', year: 1958, grade: 'VG', paid: 24, art: 3, ink: '#d8411f', paper: '#f2e7cf', played: today(-51) },
  { title: 'Time Out', artist: 'Dave Brubeck Quartet', label: 'Columbia', year: 1959, grade: 'NM', paid: 30, art: 2, ink: '#e6a91c', paper: '#1c2b2a', played: today(-9) },
  { title: 'Kind of Blue', artist: 'Miles Davis', label: 'Columbia', year: 1959, grade: 'VG+', paid: 27, art: 4, ink: '#6fb0c9', paper: '#10212f', played: today(-1) },
  { title: 'Mingus Ah Um', artist: 'Charles Mingus', label: 'Columbia', year: 1959, grade: 'VG', paid: 22, art: 1, ink: '#b8322a', paper: '#efe2c4' },
  { title: 'Out to Lunch', artist: 'Eric Dolphy', label: 'Blue Note', year: 1964, grade: 'NM', paid: 45, art: 5, ink: '#1f6b54', paper: '#dfe3d3', played: today(-73) } ] }
const INKS = [['#0d4f9e', '#e9e3d2'], ['#d8411f', '#f2e7cf'], ['#e6a91c', '#1c2b2a'], ['#1f6b54', '#dfe3d3'], ['#6fb0c9', '#10212f']], GRADES = ['NM', 'VG+', 'VG', 'G']

// Six sleeves a printer of 1960 could have set: two inks, plain shapes, big letters.
function Art({ kind, ink, bg }) {
  if (kind === 0) return Array.from({ length: 9 }, (_, i) => <Rect key={i} x={6 + i * 10} y={60 - [18, 34, 26, 46, 38, 52, 30, 42, 22][i]} w={7.4} h={[18, 34, 26, 46, 38, 52, 30, 42, 22][i]} fill={ink} opacity={i % 3 === 1 ? 0.55 : 1} />)
  if (kind === 1) return [[30, 34, 24], [56, 34, 24], [43, 48, 24]].map(([x, y, r], i) => <Circle key={i} cx={x} cy={y - 6} r={r} fill={i === 2 ? '#1b1b1b' : ink} opacity={i === 1 ? 0.6 : 0.95} />)
  if (kind === 2) return Array.from({ length: 20 }, (_, i) => { const x = 6 + (i % 5) * 18, y = 6 + Math.floor(i / 5) * 14; return i % 3 ? <Rect key={i} x={x} y={y} w={16} h={12} fill={i % 2 ? ink : '#d9512c'} /> : <Circle key={i} cx={x + 8} cy={y + 6} r={6} fill="#efe7d2" /> })
  if (kind === 3) return Array.from({ length: 7 }, (_, i) => <Poly key={i} points={[[6, 6 + i * 8], [94, 2 + i * 8 + (i % 2 ? 6 : 0)], [94, 6 + i * 8 + (i % 2 ? 6 : 0)], [6, 12 + i * 8]]} closed fill={ink} opacity={1 - i * 0.1} />)
  if (kind === 4) return [40, 33, 26, 19, 12, 5].map((r, i) => <Circle key={r} cx={62} cy={40} r={r} fill={i % 2 ? bg : ink} opacity={i % 2 ? 1 : 1 - i * 0.1} />)
  return Array.from({ length: 6 }, (_, i) => <Arc key={i} cx={50} cy={62} r={8 + i * 8} from={180} to={360 - i * 22} stroke={ink} strokeW={5} cap="butt" />)
}
function Sleeve({ r, size }) {
  const long = r.title.length > 11, ink = r.ink ?? '#0d4f9e', bg = r.paper ?? '#e9e3d2', dark = parseInt(bg.slice(1, 3), 16) < 90, words = dark ? '#f3ecdb' : '#15171a'
  return (
    <Draw w={size} h={size} view={[100, 100]} bg={bg}>
      <Rect x={0} y={0} w={100} h={100} fill={bg} /><Art kind={r.art ?? 0} ink={ink} bg={bg} />
      <Label x={6} y={82} size={long ? 9.5 : 13} font="black" color={words}>{r.title.slice(0, 18)}</Label>
      <Label x={6} y={90} size={5} font="grotesk" weight={600} color={dark ? ink : words}>{r.artist.slice(0, 30)}</Label>
      <Label x={94} y={96} size={4} anchor="end" font="grotesk" weight={600} color={words}>{r.label}</Label>
    </Draw>
  )
}
export default function RecordCrate() {
  const all = useRecords('./records'), n = screen.narrow, Box = n ? Col : Row
  const [at, setAt] = useSaved('at', 3)
  const [adding, setAdding] = useState(null)
  const list = all.by('artist'), i = Math.max(0, Math.min(list.length - 1, at)), r = list[i], size = n ? 280 : 470
  const flip = d => setAt(Math.max(0, Math.min(list.length - 1, i + d)))
  useKey('right', () => flip(1)); useKey('left', () => flip(-1))
  const keep = () => { if (!adding.title?.trim()) return; const [ink, paper] = INKS[list.length % INKS.length]; all.add({ grade: 'VG', artist: 'Unknown artist', label: '', ...adding, title: adding.title.trim(), year: Number(adding.year) || 1960, paid: Number(adding.paid) || 0, art: list.length % 6, ink, paper }); setAdding(null) }
  const ago = r?.played ? Math.round((Date.parse(today()) - Date.parse(r.played)) / 864e5) : null
  return (
    <Box w="fill" minH={screen.height} gap={n ? 26 : 64} pad={n ? [0, 24] : [72, 40]} align="center" justify={n ? 'start' : 'center'}>
      {r ? <Stack w={n ? 340 : size + 130} h={size + (n ? 50 : 96)} onDrag={e => { if (e.phase === 'end' && Math.abs(e.dx) > 40) flip(e.dx < 0 ? 1 : -1) }}>
        {[3, 2, 1, 0].map(k => { const x = list[i + k]; return x && (
          <Col key={x.id} w={size - k * (n ? 14 : 26)} h={size - k * (n ? 14 : 26)} x={k * (n ? 18 : 36)} y={(n ? 48 : 92) - k * (n ? 15 : 29)} shadow={{ x: -4, y: 10, blur: 26, color: '#00000040' }} motion="smooth" onPress={() => k ? setAt(i + k) : flip(1)} label={x.title}>
            <Sleeve r={x} size={size - k * (n ? 14 : 26)} /></Col>) })}
      </Stack> : <Empty icon="archive" title="The crate is empty">Add the first record you own.</Empty>}
      <Col w={n ? 340 : 410} gap={n ? 16 : 24}>
        {r && <>
          <Row w="fill"><Text grow color="muted">{i + 1} of {list.length}</Text><Button kind="quiet" icon="chevron-left" label="Back" off={i === 0} onPress={() => flip(-1)} /><Button kind="quiet" icon="chevron-right" label="Next" off={i === list.length - 1} onPress={() => flip(1)} /></Row>
          <Col gap={6}><Text font="title" size={n ? 32 : 46} leading={1.02}>{r.title}</Text><Text size={n ? 18 : 22}>{r.artist}</Text></Col>
          <Col w="fill" gap={0}>
            {[['Pressing', `${r.label ? r.label + ', ' : ''}${r.year}`], ['Paid', `$${r.paid}`], ['Last played', ago === null ? 'Never' : ago === 0 ? 'Today' : ago === 1 ? 'Yesterday' : `${ago} days ago`]].map(([k, v]) => <Row key={k} w="fill" h={38} border="text" borders="t"><Text grow color="muted">{k}</Text><Text weight={600}>{v}</Text></Row>)}
            <Row w="fill" h={48} border="text" borders="tb"><Text grow color="muted">Condition</Text>{GRADES.map(g => <Row key={g} h={30} pad={[9, 0]} bg={g === r.grade ? 'text' : undefined} onPress={() => all.put(r.id, { grade: g })}><Text weight={600} color={g === r.grade ? 'bg' : 'muted'}>{g}</Text></Row>)}</Row>
          </Col>
          <Row gap={8}><Button kind="primary" size="lg" icon="play" onPress={() => all.put(r.id, { played: today() })}>{ago === 0 ? 'Played today' : 'Play it now'}</Button><Button size="lg" icon="trash" label="Remove this record" onPress={() => all.remove(r.id)} /></Row>
        </>}
        <Row w="fill"><Text grow size="sm" color="muted">{list.length} record{list.length === 1 ? '' : 's'}, ${list.reduce((a, x) => a + (x.paid ?? 0), 0)} paid</Text><Button kind="outline" icon="plus" onPress={() => setAdding({})}>Add a record</Button></Row>
      </Col>
      {adding && <Dialog title="Add a record" onClose={() => setAdding(null)} actions={<Button kind="primary" onPress={keep}>Put it in the crate</Button>}>
        {[['title', 'Title'], ['artist', 'Artist'], ['label', 'Label'], ['year', 'Year', 'number'], ['paid', 'Paid', 'number']].map(([k, l, type]) => <Input key={k} placeholder={l} type={type} focus={k === 'title'} value={adding[k] ?? ''} onChange={v => setAdding({ ...adding, [k]: v })} onEnter={keep} />)}</Dialog>}
    </Box>
  )
}
