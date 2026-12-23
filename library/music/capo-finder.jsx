export const page = { title: 'Capo finder', icon: 'pin', about: 'The fret where hard chords turn into easy ones', style: {
  dark: false, colors: { bg: '#f3b8a5', surface: '#f8cdbd', raised: '#eaa48e', line: '#c97a62', text: '#2c1210', muted: '#74392d', accent: '#2c1210', onAccent: '#f8cdbd' },
  fonts: { body: 'grotesk', title: 'display' }, sizes: { md: 15 }, radius: { control: 0, card: 0 } } }
export const samples = { './songs': [{ name: 'Glasshouse', chords: 'F#m D A E' }, { name: 'Paper Lanterns', chords: 'Eb Bb Cm Ab' }, { name: 'Salt', chords: 'Bb Gm Eb F7' }, { name: 'Northbound', chords: 'C#m A E B' }] }
const NOTES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'], FLAT = { Db: 1, 'D#': 3, Gb: 6, 'G#': 8, 'A#': 10, Cb: 11, 'E#': 5, 'B#': 0, Fb: 4 }
// What a hand finds easy near the nut: 0 is open and simple, 3 is a full barre.
const EASE = { C: 0, D: 0, E: 0, G: 0, A: 0, Am: 0, Em: 0, Dm: 0, C7: 1, D7: 0, E7: 0, G7: 1, A7: 0, B7: 1, Am7: 0, Em7: 0, Dm7: 1, Cmaj7: 0, Gmaj7: 1, Fmaj7: 1, Dmaj7: 0, Amaj7: 0, F: 2, Bm7: 1, Bm: 3, Fm: 3 }
const read = word => { const m = word.match(/^([A-G][#b]?)(.*)$/); if (!m) return null; const at = FLAT[m[1]] ?? NOTES.indexOf(m[1]); return at < 0 ? null : { at, tail: m[2].split('/')[0] } }
const down = (c, fret) => NOTES[(c.at - fret + 12) % 12] + c.tail, hard = name => EASE[name] ?? 3

export default function CapoFinder() {
  const songs = useRecords('./songs'), n = screen.narrow, Box = n ? Col : Row
  const [open, setOpen] = useSaved('open', 's2')
  const [fret, setFret] = useState(null)
  const song = songs.get(open) ?? songs[0], words = (song?.chords ?? '').split(/[\s,|-]+/).filter(Boolean), chords = words.map(read).filter(Boolean), wrong = words.filter(w => !read(w))
  const rows = Array.from({ length: 8 }, (_, f) => { const shapes = chords.map(c => down(c, f)); return { f, shapes, cost: shapes.reduce((a, s) => a + hard(s), 0) + f * 0.25 } }), best = [...rows].sort((a, b) => a.cost - b.cost)[0].f
  const at = fret ?? best, now = rows[at], easy = now.shapes.filter(s => hard(s) < 2).length
  const put = f => { if (song) songs.put(song.id, f); setFret(null) }
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Box w="fill" grow={!n} pad={n ? [18, 16] : [56, 20]} gap={n ? 10 : 56} align={n ? 'stretch' : 'center'}>
        <Text w={n ? undefined : 380} align="center" font="title" size={n ? 230 : 480} leading={1}>{at}</Text>
        <Col grow={!n} gap={n ? 16 : 26}>
          <Col gap={2}><Text size={n ? 22 : 30} weight={600} leading={1.2}>{at ? `Capo on fret ${at}.` : 'No capo needed.'}</Text><Text size={n ? 16 : 19} color="muted">{chords.length ? `${easy} of ${chords.length} shapes are easy${at === best ? '' : `. Fret ${best} is kinder`}` : 'Write some chords below'}</Text></Col>
          <Row w="fill" gap={n ? 12 : 26} wrap>{now.shapes.map((s, i) => <Col key={i} gap={0}><Text color="muted" size={n ? 14 : 16}>{NOTES[chords[i].at] + chords[i].tail}</Text><Text font="title" size={n ? 40 : 68} leading={1.1} opacity={hard(s) > 1 ? 0.5 : 1}>{s}</Text></Col>)}</Row>
          <Col w="fill" gap={8}>
            {song && <Row w="fill" gap={8}><Input grow label="Chords as they sound" placeholder="Chords as they sound: Eb Bb Cm" value={song.chords} onChange={v => put({ chords: v })} /></Row>}
            {!!wrong.length && <Text size="sm">Not read: {wrong.join(' ')}</Text>}
            <Row w="fill" gap={6} wrap>{songs.map(s => <Row key={s.id} h={36} pad={[12, 0]} bg={s.id === song?.id ? 'text' : 'surface'} onPress={() => { setOpen(s.id); setFret(null) }}><Text weight={600} color={s.id === song?.id ? 'surface' : 'text'}>{s.name || 'Untitled'}</Text></Row>)}<Button icon="plus" label="Add a song" h={36} onPress={() => { setOpen(songs.add({ name: `Song ${songs.length + 1}`, chords: '' })); setFret(null) }} /></Row>
            {song && <Row w="fill" gap={8}><Input w={n ? 200 : 240} label="Name of the song" value={song.name} onChange={name => put({ name })} /><Button icon="trash" label="Remove song" onPress={() => songs.remove(song.id)} /></Row>}
          </Col>
        </Col>
      </Box>
      <Row w="fill" gap={0} align="stretch" bg="#2c1210">
        {rows.map(r => { const good = r.shapes.filter(s => hard(s) < 2).length; return (
          <Col key={r.f} grow={r.f ? 1.4 - r.f * 0.07 : 0.7} h={n ? 236 : 210} pad={n ? [0, 12] : [14, 16]} align={n ? 'center' : 'start'} gap={n ? 3 : 4} bg={r.f === at ? '#f8cdbd' : undefined} border="#c9b08a" borders="r" borderW={r.f ? 3 : 8} onPress={() => setFret(r.f)} label={`Fret ${r.f}`} motion="smooth">
            <Text font="title" size={n ? 20 : 28} color={r.f === at ? 'text' : '#f8cdbd'} leading={1}>{r.f || (n ? '0' : 'Open')}</Text>
            {r.shapes.slice(0, n ? 5 : 6).map((s, i) => <Text key={i} size={n ? 13 : 15} lines={1} weight={hard(s) < 2 ? 700 : 400} color={r.f === at ? hard(s) < 2 ? 'text' : 'muted' : hard(s) < 2 ? '#f8cdbd' : '#b07c6d'}>{s}</Text>)}
            <Space />{!n && <Text size="sm" color={r.f === at ? 'muted' : '#c99585'}>{good} easy</Text>}
          </Col>) })}
      </Row>
    </Col>
  )
}
