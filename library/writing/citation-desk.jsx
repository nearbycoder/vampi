export const page = { title: 'Citation desk', icon: 'graduation', about: 'Sources in, a finished bibliography out', style: {
  dark: false, colors: { bg: '#e8eaee', surface: '#f7f8fa', raised: '#d9dde4', line: '#1c2fa3', text: '#1c2fa3', muted: '#5160ad', accent: '#1c2fa3', onAccent: '#f7f8fa' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 0, card: 0 } } }
export const samples = { './sources': [
  { kind: 'Book', last: 'Eisenstein', first: 'Elizabeth L.', year: '1979', title: 'The Printing Press as an Agent of Change', where: 'Cambridge University Press', city: 'Cambridge', no: '', pages: '', link: '' },
  { kind: 'Article', last: 'Darnton', first: 'Robert', year: '1982', title: 'What Is the History of Books?', where: 'Daedalus', city: '', no: '111.3', pages: '65–83', link: '' },
  { kind: 'Book', last: 'Manguel', first: 'Alberto', year: '1996', title: 'A History of Reading', where: 'HarperCollins', city: 'London', no: '', pages: '', link: '' },
  { kind: 'Book', last: 'Ong', first: 'Walter J.', year: '1982', title: 'Orality and Literacy', where: 'Methuen', city: 'London', no: '', pages: '', link: '' },
  { kind: 'Web page', last: '', first: '', year: '2021', title: 'Treasures in Full: Gutenberg Bible', where: 'British Library', city: '', no: '', pages: '', link: 'bl.uk' } ] }
const initials = f => f.split(/[\s.]+/).filter(Boolean).map(x => x[0] + '.').join(' ')
const dot = s => s && !/[.?!]$/.test(s) ? s + '.' : s
// Each style gives plain and slanted pieces; [text, true] is set in italics.
const STYLES = {
  MLA: { full: s => {
    const who = s.last ? dot(s.first ? `${s.last}, ${s.first}` : s.last) + ' ' : ''
    if (s.kind === 'Book') return [[who], [dot(s.title), true], [` ${[s.where, s.year].filter(Boolean).join(', ')}.`]]
    const [vol, no] = s.no.split('.')
    return [[`${who}“${dot(s.title)}” `], [s.where, true], [`${vol ? `, vol. ${vol}` : ''}${no ? `, no. ${no}` : ''}${s.year ? ', ' + s.year : ''}${s.pages ? `, pp. ${s.pages}` : ''}${s.link ? `, ${s.link}` : ''}.`]]
  }, short: s => `(${s.last || `“${s.title}”`})` },
  APA: { full: s => {
    const who = s.last ? `${s.last}${s.first ? ', ' + initials(s.first) : ''}` : '', year = `(${s.year || 'n.d.'}).`, lead = who ? `${dot(who)} ${year} ` : ''
    if (s.kind !== 'Article') return [[lead], [who ? dot(s.title) : `${s.title}.`, true], [`${who ? '' : ' ' + year} ${dot(s.where)}${s.link ? ' ' + s.link : ''}`]]
    const [vol, no] = s.no.split('.')
    return [[`${lead}${dot(s.title)} `], [`${s.where}${vol ? ', ' + vol : ''}`, true], [`${no ? `(${no})` : ''}${s.pages ? ', ' + s.pages : ''}.`]]
  }, short: s => `(${s.last || s.title}, ${s.year || 'n.d.'})` },
  Chicago: { full: s => {
    const who = s.last ? dot(s.first ? `${s.last}, ${s.first}` : s.last) + ' ' : ''
    if (s.kind === 'Book') return [[who], [dot(s.title), true], [` ${s.city ? s.city + ': ' : ''}${[s.where, s.year].filter(Boolean).join(', ')}.`]]
    const [vol, no] = s.no.split('.')
    return [[`${who}“${dot(s.title)}” `], [s.where, true], [`${vol ? ' ' + vol : ''}${no ? `, no. ${no}` : ''}${s.year ? s.kind === 'Article' ? ` (${s.year})` : `, ${s.year}` : ''}${s.pages ? `: ${s.pages}` : ''}${s.link ? `. ${s.link}` : ''}.`]]
  }, short: s => `${s.last ? s.last + ', ' : ''}${s.kind === 'Book' ? s.title : `“${s.title}”`}` } }
const plain = bits => bits.map(b => b[0]).join('').trim()
const BLANK = { kind: 'Book', last: '', first: '', year: '', title: '', where: '', city: '', no: '', pages: '', link: '' }

export default function CitationDesk() {
  const sources = useRecords('./sources')
  const [style, setStyle] = useSaved('style', 'MLA')
  const [open, setOpen] = useState(null)
  const st = STYLES[style], key = s => (s.last || s.title).toLowerCase(), list = [...sources].sort((a, b) => key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : (a.year > b.year ? 1 : -1)), s = open && sources.get(open)
  const add = () => { const blank = sources.find(x => !x.title); setOpen(blank ? blank.id : sources.add(BLANK)) }
  const field = (k, label, w) => <Col grow={w ?? 1} gap={0} key={k} minW={screen.narrow ? 140 : 90} border="line" borders="b"><Text size={13} color="muted">{label}</Text><Entry size={17} value={s[k]} onChange={v => sources.put(s.id, { [k]: v })} label={label} pad={[0, 5]} /></Col>
  return (
    <Row w="fill" align="start" gap={0} minH={screen.height}>
      {!screen.narrow && <Col w={210} h={screen.height} bg="accent" pad={[24, 40]} justify="between">
        <Col gap={0}>{Object.keys(STYLES).map(k => <Text key={k} size={k === style ? 44 : 26} weight={k === style ? 700 : 400} leading={1.35} color={k === style ? 'onAccent' : 'onAccent/70'} onPress={() => setStyle(k)}>{k}</Text>)}</Col>
        <Col gap={8} align="start"><Text size={15} color="onAccent">{list.length} sources</Text><Text size={16} underline color="onAccent" onPress={() => app.copy(list.map(x => plain(st.full(x))).join('\n'))}>Copy them all</Text></Col>
      </Col>}
      <Col grow pad={screen.narrow ? [18, 22, 40, 18] : [40, 72, 60, 72]} gap={screen.narrow ? 18 : 26}>
        {screen.narrow && <Row w="fill" gap={18} align="baseline">{Object.keys(STYLES).map(k => <Text key={k} size={k === style ? 28 : 19} weight={k === style ? 700 : 400} onPress={() => setStyle(k)}>{k}</Text>)}<Space /><Icon name="copy" size={20} label="Copy them all" onPress={() => app.copy(list.map(x => plain(st.full(x))).join('\n'))} /></Row>}
        <Row w="fill" gap={12}><Text grow size={screen.narrow ? 26 : 34} weight={600}>{style === 'APA' ? 'References' : style === 'MLA' ? 'Works cited' : 'Bibliography'}</Text><Button kind="primary" icon="plus" onPress={add}>Source</Button></Row>
        <Col w="fill" gap={0}>
          {list.map((x, i) => {
            const letter = (key(x)[0] ?? '?').toUpperCase(), fresh = i === 0 || letter !== (key(list[i - 1])[0] ?? '?').toUpperCase()
            return (
              <Col key={x.id} w="fill" border="line/25" borders="t" pad={[0, 14]} gap={14} motion="smooth">
                <Row w="fill" gap={screen.narrow ? 8 : 18} align="start" onPress={() => setOpen(open === x.id ? null : x.id)} label={x.title || 'A new source'}>
                  <Text w={screen.narrow ? 22 : 34} size={screen.narrow ? 20 : 26} weight={700} leading={1.15}>{fresh ? letter : ''}</Text>
                  <Text grow size={screen.narrow ? 17 : 20} leading={1.5}>{x.title ? st.full(x).map(([t, slant], j) => <Text key={j} italic={!!slant}>{t}</Text>) : 'A new source'}</Text>
                </Row>
                {open === x.id && s && (
                  <Col w="fill" gap={14} pad={[0, 4, 8, screen.narrow ? 0 : 52]} enter="fade">
                    <Choice value={s.kind} options={['Book', 'Article', 'Web page']} onChange={kind => sources.put(s.id, { kind })} />
                    <Row w="fill" gap={18} wrap>{field('title', 'Title', 3)}{field('year', 'Year')}</Row>
                    <Row w="fill" gap={18} wrap>{field('last', 'Surname')}{field('first', 'First names')}{field('where', { Book: 'Publisher', Article: 'Journal', 'Web page': 'Site' }[s.kind], 2)}</Row>
                    <Row w="fill" gap={18} wrap>{s.kind === 'Book' && field('city', 'City')}{s.kind === 'Article' && field('no', 'Volume.issue')}{s.kind === 'Article' && field('pages', 'Pages')}{s.kind === 'Web page' && field('link', 'Address')}</Row>
                    <Row w="fill" gap={8} wrap><Button kind="outline" icon="copy" onPress={() => app.copy(st.short(s))}>{st.short(s).slice(0, 34)}</Button><Button kind="outline" icon="copy" onPress={() => app.copy(plain(st.full(s)))}>Whole entry</Button><Button kind="quiet" icon="trash" label="Remove source" onPress={() => { sources.remove(s.id); setOpen(null) }} /></Row>
                  </Col>)}
              </Col>)
          })}
          {!list.length && <Text size={20} italic color="muted">Nothing cited yet. The first source sorts itself in.</Text>}
        </Col>
      </Col>
    </Row>
  )
}
