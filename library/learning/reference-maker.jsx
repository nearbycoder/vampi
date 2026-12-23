export const page = { title: 'References', icon: 'quote', about: 'A bibliography in APA, MLA or Chicago' }

const R = (kind, authors, title, year, more) => ({ kind, authors, title, year, within: '', volume: '', issue: '', pages: '', link: '', month: '', day: '', added: 1, ...more })
export const samples = { './sources': [
  R('Book', 'Kahneman, Daniel', 'Thinking, Fast and Slow', '2011', { within: 'Farrar, Straus and Giroux', added: 3 }),
  R('Article', 'Roediger, Henry L.; Karpicke, Jeffrey D.', 'Test-Enhanced Learning: Taking Memory Tests Improves Long-Term Retention', '2006', { within: 'Psychological Science', volume: '17', issue: '3', pages: '249–255', link: 'https://doi.org/10.1111/j.1467-9280.2006.01693.x', added: 2 }),
  R('Website', 'NASA', 'Moon Phases', '', { within: 'NASA Science', link: 'https://science.nasa.gov/moon/moon-phases/' })] }
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const NEED = { Book: ['authors', 'title', 'year', 'within'], Article: ['authors', 'title', 'year', 'within', 'volume', 'pages'], Website: ['title', 'within', 'link'] }
const NAME = { authors: 'authors', title: 'title', year: 'year', within: 'where it appeared', volume: 'volume', pages: 'pages', link: 'address' }

const people = s => s.split(';').map(x => x.trim()).filter(Boolean).map(x => { const [last, first = ''] = x.split(',').map(p => p.trim()); return { last, first } })
const stop = s => !s ? '' : /[.?!]$/.test(s) ? s : s + '.'
const turned = p => p.first ? `${p.last}, ${p.first}` : p.last
const straight = p => p.first ? `${p.first} ${p.last}` : p.last
const small = p => p.first ? `${p.last}, ${p.first.split(/[\s]+/).map(n => n.split('-').map(x => x[0].toUpperCase() + '.').join('-')).join(' ')}` : p.last
const short = m => m.length > 4 ? (m === 'September' ? 'Sept.' : m.slice(0, 3) + '.') : m

// A reference is a list of pieces; the ones in italics are [words, true].
function write(s, way) {
  const a = people(s.authors), i = t => [t, true], date = [s.month, s.day].filter(Boolean).join(' '), T = s.title || 'Untitled', out = []
  if (way === 'APA') {
    const l = a.map(small), who = l.length > 20 ? l.slice(0, 19).join(', ') + ', ... ' + l.at(-1) : l.length > 1 ? l.slice(0, -1).join(', ') + ', & ' + l.at(-1) : l[0], when = `(${s.year || 'n.d.'}${s.kind === 'Website' && s.year && date ? ', ' + date : ''}).`
    if (who) out.push(stop(who) + ' ' + when + ' ')
    out.push(s.kind === 'Article' ? stop(T) + ' ' : i(stop(T)), who ? (s.kind === 'Article' ? '' : ' ') : ` ${when} `)
    if (s.kind === 'Article') out.push(i(s.within + (s.volume ? ', ' + s.volume : '')), (s.issue ? `(${s.issue})` : '') + (s.pages ? ', ' + s.pages : '') + '.' + (s.link ? ' ' + s.link : ''))
    else out.push((s.within && s.within !== s.authors.trim() ? stop(s.within) + ' ' : '') + s.link)
    return out
  }
  const mla = way === 'MLA', n = a.length, who = !n ? '' : n > (mla ? 2 : 6) ? a.slice(0, mla ? 1 : 3).map((p, k) => k ? straight(p) : turned(p)).join(', ') + ', et al.' : [turned(a[0]), ...a.slice(1).map(straight)].reduce((t, p, k, l) => k === 0 ? p : t + (k === l.length - 1 ? ', and ' : ', ') + p, '')
  if (who) out.push(stop(who) + ' ')
  out.push(...(s.kind === 'Book' ? [i(T), /[?!]$/.test(T) ? ' ' : '. '] : [`“${stop(T)}” `]))
  if (s.kind === 'Book') out.push([s.within, s.year].filter(Boolean).join(', ') + '.')
  if (s.kind === 'Article') out.push(i(s.within), mla ? [s.volume && ', vol. ' + s.volume, s.issue && ', no. ' + s.issue, s.year && ', ' + s.year, s.pages && (/[–-]/.test(s.pages) ? ', pp. ' : ', p. ') + s.pages, s.link && ', ' + s.link].filter(Boolean).join('') + '.' : `${s.volume && ' ' + s.volume}${s.issue && ', no. ' + s.issue}${s.year && ` (${s.year})`}${s.pages && ': ' + s.pages}.${s.link && ` ${s.link}.`}`)
  if (s.kind === 'Website') { const d = new Date(now()), seen = MONTHS[d.getMonth()]
    out.push(...(mla ? [i(s.within), `${s.year && `, ${[s.day, short(s.month), s.year].filter(Boolean).join(' ')}`}${s.link && ', ' + s.link.replace(/^https?:\/\//, '')}.${s.year ? '' : ` Accessed ${d.getDate()} ${short(seen)} ${d.getFullYear()}.`}`] : [`${stop(s.within)} ${s.year ? `${date ? date + ', ' : ''}${s.year}. ` : `Accessed ${seen} ${d.getDate()}, ${d.getFullYear()}. `}${s.link && s.link + '.'}`])) }
  return out
}
const plain = parts => parts.map(p => Array.isArray(p) ? p[0] : p).join('').trim()
const show = parts => parts.map((p, i) => Array.isArray(p) ? <Text key={i} italic>{p[0]}</Text> : p)
const cite = (s, way) => {
  const l = people(s.authors).map(p => p.last), t = (s.title || 'Untitled').split(':')[0], who = !l.length ? t : l.length > 2 ? l[0] + ' et al.' : l.join(way === 'APA' ? ' & ' : ' and ')
  return way === 'APA' ? [`In the text: (${who}, ${s.year || 'n.d.'})`] : way === 'MLA' ? [`In the text: (${who}), with the page after the name`] : ['Short note: ' + (l.length ? who + ', ' : ''), s.kind === 'Book' ? [t, true] : `“${t}”`]
}

export default function References() {
  const sources = useRecords('./sources')
  const [way, setWay] = useSaved('way', 'APA')
  const [id, setId] = useState(null)
  const list = [...sources].sort((a, b) => plain(write(a, way)).localeCompare(plain(write(b, way)))), cur = sources.get(id), narrow = screen.narrow
  const set = k => v => sources.put(cur.id, { [k]: v })
  const add = kind => setId(sources.add(R(kind, '', '', '', { added: now() })))
  const F = (k, label, more) => <Field label={label} value={cur[k]} onChange={set(k)} {...more} />
  const form = cur && <Col w={narrow ? 'fill' : 360} gap={16} pad={20} bg="surface" border="line" radius="card">
    <Row w="fill" gap={8}><Choice value={cur.kind} options={['Book', 'Article', 'Website']} onChange={set('kind')} /><Space /><Button kind="quiet" icon="trash" label="Remove this source" onPress={() => { sources.remove(cur.id); setId(null) }} /></Row>
    {F('authors', 'Authors', { placeholder: 'Last, First; Last, First' })}
    {F('title', way === 'APA' ? 'Title, small letters after the first word' : 'Title', { lines: 2 })}
    {F('within', { Book: 'Publisher', Article: 'Journal', Website: 'Name of the site' }[cur.kind])}
    <Grid cols={3} gap={12}>{F('year', 'Year')}{cur.kind === 'Website' && <Fragment><Col gap={6}><Text size="sm" weight={500}>Month</Text><Select value={cur.month} options={[{ value: '', label: 'None' }, ...MONTHS]} onChange={set('month')} /></Col>{F('day', 'Day')}</Fragment>}{cur.kind === 'Article' && <Fragment>{F('volume', 'Volume')}{F('issue', 'Issue')}</Fragment>}</Grid>
    {cur.kind === 'Article' && F('pages', 'Pages', { placeholder: '45–67' })}
    {cur.kind !== 'Book' && F('link', cur.kind === 'Article' ? 'DOI as an address' : 'Address')}
    <Button wide onPress={() => setId(null)}>Done</Button>
  </Col>
  const Box = narrow ? Col : Row
  return (
    <Col w="fill" gap={narrow ? 22 : 34} pad={narrow ? [16, 22] : [56, 44]}>
      <Row w="fill" gap={14} wrap><Choice value={way} options={['APA', 'MLA', 'Chicago']} onChange={setWay} />{!narrow && <Space />}
        <Button icon="plus" off={sources.length > 40} onPress={() => add('Book')}>Source</Button>
        <Button kind="primary" icon="copy" off={!list.length} onPress={() => { app.copy(list.map(s => plain(write(s, way))).join('\n\n')); app.notify(`${list.length} references copied`) }}>Copy all</Button></Row>
      <Box w="fill" gap={narrow ? 24 : 56} align="start">
        {narrow && form}
        <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={18}>
          <Text font="serif" size={narrow ? 24 : 30} weight={600}>{way === 'APA' ? 'References' : way === 'MLA' ? 'Works Cited' : 'Bibliography'}</Text>
          {!list.length && <Empty icon="quote" title="No sources yet" action={<Button kind="primary" onPress={() => add('Book')}>Add a book</Button>} />}
          {list.map(s => { const parts = write(s, way), miss = NEED[s.kind].filter(k => !s[k]); return <Row key={s.id} w="fill" gap={14} align="start" pad={[14, 12]} radius={8} bg={s.id === id ? 'raised' : undefined} hover={{ bg: 'surface' }} onPress={() => setId(s.id)} label={'Edit ' + (s.title || 'untitled source')}>
            <Col grow gap={8}><Text font="serif" size={narrow ? 16 : 18} leading={1.55}>{show(parts)}</Text>
              <Text size="sm" color={miss.length ? 'warn' : 'muted'}>{miss.length ? 'Still missing: ' + miss.map(k => NAME[k]).join(', ') : show(cite(s, way))}</Text></Col>
            <Button kind="quiet" icon="copy" label="Copy this one" onPress={() => { app.copy(plain(parts)); app.notify('Copied') }} />
          </Row> })}
        </Col>
        {!narrow && form}
      </Box>
    </Col>
  )
}
