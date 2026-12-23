export const page = { title: 'Lyric draft', icon: 'mic', about: 'Lines with their syllables and rhymes counted', style: {
  dark: false, colors: { bg: '#f6f6f4', surface: '#ffffff', raised: '#e9e9e5', line: '#d3d3cd', text: '#1c1c1c', muted: '#6d6d68', accent: '#ef5b43', onAccent: '#ffffff' },
  fonts: { body: 'type', title: 'type' }, sizes: { sm: 14, md: 16 }, radius: { control: 2, card: 0 } } }
const draft = (title, text) => ({ title, lines: text.split('/') })
export const samples = { './songs': [
  draft('Harbour Road', '#Verse 1/The ferry lights are moving on the water/You left your coat and took the morning train/I never learned the things your father taught her/I only know the timetable of rain/#Chorus/So leave a lamp on down on Harbour Road/I\'m coming slowly with a heavy load/And every window that I used to know/Is burning low, is burning low/#Verse 2/The bakery is selling yesterday/They painted over all the names we wrote/'),
  draft('Second Shift', '#Verse 1/Clock in, the hallway hums a minor third/You can hear it if you never say a word'), draft('Salt', '#Idea/Something about her hands and the sea') ] }
const INKS = ['#ef5b43', '#1f7a8c', '#c98a0b', '#5b4db2', '#2f8f4e', '#b2387e', '#6b5a48', '#2563c9']

// Groups of vowels, less a silent e: right for nine words in ten, which is enough to feel a line.
const beats = word => { const w = word.toLowerCase().replace(/[^a-z]/g, ''); if (!w) return 0; const n = (w.replace(/(?:[^laeiouy]es|[^td]ed|[^laeiouy]e)$/, m => m[0]).match(/[aeiouy]+/g) ?? []).length; return Math.max(1, n + (/[^aeiou]ia|io[^nu]|ua[^r]/.test(w) ? 1 : 0)) }
const count = line => line.split(/\s+/).reduce((a, w) => a + beats(w), 0)
// How a line sounds at its end: the last vowels and what follows, with a few spellings brought together.
const ending = line => { const w = (line.trim().split(/\s+/).at(-1) ?? '').toLowerCase().replace(/[^a-z]/g, ''); if (!w) return ''
  const s = w.replace(/igh/g, 'y').replace(/([aiou])([^aeiouyw])e$/, '$1$1$2').replace(/aught|ought/g, 'aut').replace(/ai|ei|ay$/g, 'aa').replace(/oa/g, 'oo').replace(/ow$/, 'oo').replace(/wh/g, 'w'), m = s.match(/([aeiouy]+[^aeiouy]*(?:er|y)?)$/); return m ? (/(er)$/.test(s) ? s.slice(-4) : m[1]) : s }
const schemeOf = lines => { const all = lines.map(l => l[0] === '#' ? '' : ending(l)), many = {}, seen = []; for (const e of all) many[e] = (many[e] ?? 0) + 1; return all.map(e => { if (!e || many[e] < 2) return null; if (!seen.includes(e)) seen.push(e); return seen.indexOf(e) }) }

export default function LyricDraft() {
  const songs = useRecords('./songs'), n = screen.narrow
  const [open, setOpen] = useSaved('open', 's1')
  const [at, setAt] = useState(null)
  const song = songs.get(open) ?? songs[0], lines = song?.lines ?? [], put = l => songs.put(song.id, { lines: l }), scheme = schemeOf(lines)
  const fresh = () => { setOpen(songs.add({ title: 'Untitled', lines: ['#Verse 1', ''] })); setAt(1) }
  const type = (i, v) => { setAt(i); put(lines.map((x, k) => k === i ? (x[0] === '#' ? '#' : '') + v : x)) }
  // Enter goes to the empty line below when there is one, and makes one when there is not.
  const below = i => { if (lines[i] === '') return; if (lines[i + 1] !== '') put([...lines.slice(0, i + 1), '', ...lines.slice(i + 1)]); setAt(i + 1) }
  // The length most lines of a part share is its measure; a line two off it is worth a look.
  const counts = lines.map(l => l[0] === '#' ? 0 : count(l)), parts = [], middles = {}; lines.forEach((l, i) => { if (l[0] === '#' || !parts.length) parts.push([]); if (l[0] !== '#' && l.trim()) parts.at(-1).push(i) })
  for (const p of parts) { const sorted = p.map(i => counts[i]).sort((a, b) => a - b); for (const i of p) middles[i] = sorted[Math.floor(p.length / 2)] }
  const stray = i => middles[i] !== undefined && Math.abs(counts[i] - middles[i]) > 1
  const words = lines.filter(l => l[0] !== '#').join(' ').split(/\s+/).filter(Boolean).length
  return (
    <Row w="fill" minH={screen.height} gap={0} align="stretch">
      {!n && <Col w={230} pad={[28, 44]} gap={4}>
        <Text color="muted" size="sm">{songs.length} drafts</Text>
        {songs.map(s => <Row key={s.id} w="fill" minH={36} gap={8} onPress={() => { setOpen(s.id); setAt(null) }}><Col w={8} h={8} radius={4} bg={s.id === song?.id ? 'accent' : 'bg'} /><Text grow lines={1} weight={s.id === song?.id ? 700 : 400}>{s.title || 'Untitled'}</Text></Row>)}
        <Button kind="quiet" icon="plus" onPress={fresh}>New draft</Button>
      </Col>}
      <Col grow bg="surface" pad={n ? [12, 20] : [44, 44]} gap={2} border="line" borders={n ? '' : 'l'}>
        {!song && <Empty icon="pen" title="No drafts yet" action={<Button kind="primary" onPress={fresh}>Start one</Button>} />}
        {song && <>
          {n && <Row w="fill" gap={8}><Select w={210} value={song.id} options={songs.map(s => ({ value: s.id, label: s.title || 'Untitled' }))} onChange={setOpen} /><Button icon="plus" label="New draft" onPress={fresh} /></Row>}
          <Row w="fill" gap={8} pad={[0, 0, 14, 0]}><Entry grow value={song.title} placeholder="Title" onChange={title => songs.put(song.id, { title })} size={n ? 27 : 38} weight={700} />
            <Button kind="quiet" icon="copy" label="Copy the words" onPress={() => { app.copy(lines.map(l => l[0] === '#' ? `\n${l.slice(1)}` : l).join('\n').trim()); app.notify('Words copied') }} /><Button kind="quiet" icon="trash" label="Remove draft" onPress={() => songs.remove(song.id)} /></Row>
          {lines.map((l, i) => l[0] === '#' ? (
            <Row key={i} w="fill" h={44} align="end" gap={8} pad={[0, 0, 6, n ? 34 : 58]}><Entry grow value={l.slice(1)} label="Part" onChange={v => type(i, v)} onEnter={() => below(i)} size={14} color="accent" weight={700} /><Icon name="minus" size={14} color="muted" label="Remove this part" onPress={() => put(lines.filter((_, k) => k !== i))} /></Row>
          ) : (
            <Row key={i} w="fill" minH={n ? 38 : 32} gap={n ? 8 : 16} bg={at === i ? 'raised/60' : undefined}>
              <Text w={n ? 26 : 42} align="right" size={n ? 14 : 16} weight={stray(i) ? 700 : 400} color={stray(i) ? 'accent' : 'muted'}>{counts[i] || ''}</Text>
              <Entry grow focus={at === i} value={l} placeholder={i === lines.length - 1 ? 'Next line' : ''} label={`Line ${i + 1}`} onChange={v => type(i, v)} onEnter={() => below(i)} size={n ? 14 : 19} lines={n && l.length > 34 ? 2 : undefined} />
              {scheme[i] !== null && <Stack w={24} h={24} radius={12} bg={INKS[scheme[i] % 8]} align="center" justify="center"><Text size={13} weight={700} color="#ffffff">{String.fromCharCode(65 + scheme[i])}</Text></Stack>}
              {(!n || at === i) && <Icon name="minus" size={14} color="muted" label="Remove line" onPress={() => put(lines.filter((_, k) => k !== i))} />}
            </Row>
          ))}
          <Row w="fill" gap={8} pad={[16, 0, 0, n ? 0 : 58]} wrap>
            {['Verse', 'Chorus', 'Bridge'].map(k => <Button key={k} size="sm" icon="plus" onPress={() => { const c = lines.filter(l => l.startsWith('#' + k)).length; put([...lines, `#${k}${k === 'Verse' ? ` ${c + 1}` : ''}`, '']); setAt(lines.length + 1) }}>{k}</Button>)}
            <Button size="sm" kind="quiet" onPress={() => below(lines.length - 1)}>Add a line</Button>
          </Row>
          <Text size="sm" color="muted">{words} words. Red counts stray from their part, equal letters rhyme.</Text>
        </>}
      </Col>
    </Row>
  )
}
