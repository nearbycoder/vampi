export const page = { title: 'Issue Triage', icon: 'inbox', about: 'Go through new reports from the keyboard', style: {
  dark: true, colors: { bg: '#101214', surface: '#15181b', raised: '#1e2226', line: '#262b30', text: '#d9dde1', muted: '#838c95', accent: '#e2b33c', onAccent: '#191500', good: '#76b48c', warn: '#e2b33c', bad: '#e5735f' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 11, sm: 12, md: 13, lg: 15 }, radius: { control: 4, card: 4 }, control: { h: 28, pad: 10 } } }
const hour = 36e5
export const samples = { './reports': [
  ['Export drops the last row when the filter is on', 'Marta Oliveira', 'Export', 2, 0.4, 'Filter by status, then export to CSV. The file has 41 rows, the table shows 42. Without the filter both are 42.'],
  ['Password reset link opens a blank page on phones', 'Dev Khanna', 'Accounts', 0, 1.2, 'Newest version. The address is right but nothing is drawn. Works in a private window.'],
  ['Column widths are forgotten after signing out', 'Ines Roth', 'Table', 0, 2.6, 'I set them every morning. They should follow my account.'],
  ['Search is slow above fifty thousand records', 'Paul Adeyemi', 'Search', 3, 3.1, 'Four to six seconds for a single word. It used to be under one before the update of last Tuesday.'],
  ['Wrong currency on invoices for Norway', 'Sigrid Lund', 'Billing', 1, 5.5, 'The amount is right but it says SEK. Two customers have refused to pay until we send new ones.'],
  ['Drag and drop does not scroll the list', 'Chen Yu', 'Table', 0, 7, 'With more than one screen of rows you cannot reach the end while you hold one.'],
  ['Add a shortcut to duplicate a record', 'Ola Brandt', 'Table', 0, 20, 'Mod D would be what I expect.'],
  ['Emails arrive twice', 'Farah Aziz', 'Email', 0, 22, 'Since yesterday at about four. Same id in the header of both.'],
  ['Dark mode: disabled buttons cannot be read', 'Jonas Weber', 'Interface', 0, 26, 'Grey on grey. Contrast is about 1.6 to 1.'],
  ['API returns 500 for an empty list', 'Kaya Demir', 'API', 0, 31, 'GET /v2/lists/empty/items. I expect an empty array.'],
].map(([title, from, area, level, h, words], i) => ({ id: 'r' + (418 - i), title, from, area, level, at: now() - h * hour, words, state: i > 7 ? 'taken' : i > 6 ? 'later' : 'new' })) }
const LEVELS = ['Not set', 'Urgent', 'High', 'Normal', 'Low'], INK = ['muted', 'bad', 'warn', 'text', 'muted'], STATES = [['new', 'New'], ['taken', 'Accepted'], ['later', 'Later'], ['no', 'Declined']]
const since = ms => { const m = Math.floor((now() - ms) / 6e4); return m < 60 ? `${m}m` : m < 1440 ? `${Math.floor(m / 60)}h` : `${Math.floor(m / 1440)}d` }

// Four bars that fill with the level.
const Level = ({ n }) => <Draw w={16} h={14}>{[0, 1, 2, 3].map(i => <Rect key={i} x={i * 4} y={10 - i * 3} w={2.6} h={4 + i * 3} fill={n && i < 5 - n ? INK[n] : 'line'} />)}</Draw>

export default function IssueTriage() {
  const all = useRecords('./reports'), small = screen.narrow
  const [view, setView] = useSaved('view', 'new'), [at, setAt] = useState(0), [last, setLast] = useState(null), [adding, setAdding] = useState(false), [title, setTitle] = useState('')
  const list = all.where({ state: view }).by('-at'), i = Math.max(0, Math.min(at, list.length - 1)), one = list[i]
  const set = f => { if (!one) return; setLast({ id: one.id, was: { state: one.state, level: one.level }, title: one.title }); all.put(one.id, f) }
  const undo = () => { if (last) { all.put(last.id, last.was); setLast(null) } }
  const add = () => { if (title.trim()) all.add({ title: title.trim(), from: 'You', area: 'Interface', level: 0, at: now(), words: '', state: 'new' }); setTitle(''); setAdding(false) }
  useKey(['j', 'down'], () => setAt(Math.min(i + 1, list.length - 1))); useKey(['k', 'up'], () => setAt(Math.max(0, i - 1)))
  useKey(['1', '2', '3', '4'], k => set({ level: +k })); useKey('a', () => set({ state: 'taken' })); useKey('l', () => set({ state: 'later' })); useKey('d', () => set({ state: 'no' })); useKey('u', undo)
  const Detail = () => one && (
    <Col w="fill" gap={14} pad={small ? [14, 14] : [26, 22]}>
      <Text mono size={12} color="muted">{one.id.replace('r', '#')}   {one.area}   {one.from}   {since(one.at)} ago</Text>
      {!small && <Text size={20} weight={600} leading={1.25}>{one.title}</Text>}
      <Entry w="fill" lines={small ? 4 : 5} size={14} label="Details" placeholder="What happens, and what should" value={one.words} onChange={words => all.put(one.id, { words })} />
      <Row gap={6} wrap>
        {[1, 2, 3, 4].map(n => <Button key={n} size="sm" kind={one.level === n ? 'plain' : 'quiet'} onPress={() => set({ level: n })}>{small ? LEVELS[n] : `${n}  ${LEVELS[n]}`}</Button>)}
      </Row>
      <Row gap={8} wrap>
        {one.state !== 'taken' && <Button kind="primary" icon="check" onPress={() => set({ state: 'taken' })}>Accept</Button>}
        {one.state !== 'later' && <Button onPress={() => set({ state: 'later' })}>Later</Button>}
        {one.state !== 'no' && <Button onPress={() => set({ state: 'no' })}>Decline</Button>}
        {one.state !== 'new' && <Button kind="quiet" onPress={() => set({ state: 'new' })}>Back to new</Button>}
        {one.state === 'no' && <Button kind="danger" onPress={() => all.remove(one.id)}>Delete</Button>}
      </Row>
    </Col>
  )
  return (
    <Col w="fill" h={small ? undefined : screen.height}>
      <Row w="fill" h={small ? 52 : 44} pad={[small ? 8 : 14, 0]} gap={small ? 2 : 4} border="line" borders="b">
        {STATES.map(([k, l]) => (
          <Row key={k} h={small ? 40 : 28} pad={[9, 0]} gap={6} radius={4} bg={view === k ? 'raised' : undefined} onPress={() => { setView(k); setAt(0) }} label={l}>
            <Text size={13} weight={500} color={view === k ? 'text' : 'muted'}>{l}</Text>{(!small || view === k) && <Text mono size={11} color={view === k ? 'accent' : 'muted'}>{all.where({ state: k }).length}</Text>}
          </Row>
        ))}
        <Space />
        <Button kind="quiet" size="sm" icon="plus" label="New report" onPress={() => setAdding(true)} />
      </Row>
      {adding && <Row w="fill" pad={[14, 8]} gap={8} border="line" borders="b"><Input grow focus placeholder="What is wrong, in one line" value={title} onChange={setTitle} onEnter={add} /><Button kind="primary" onPress={add}>Add</Button></Row>}
      <Row w="fill" grow={!small} align="start">
        <Scroll w={small ? 'fill' : '54%'} h={small ? undefined : 'fill'} border="line" borders={small ? '' : 'r'}>
          {list.map((r, n) => (
            <Col key={r.id} w="fill" border="line" borders="b" bg={n === i ? 'surface' : undefined}>
              <Row w="fill" h={small ? 46 : 33} gap={10} pad={[14, 0]} onPress={() => setAt(n)} hover={{ bg: 'surface' }} label={r.title}>
                <Level n={r.level} />
                {!small && <Text mono size={12} color="muted" w={34}>{r.id.slice(1)}</Text>}
                <Text grow lines={1} color={n === i ? 'text' : '#b4bac0'} weight={n === i ? 600 : 400}>{r.title}</Text>
                {!small && <Text size={12} color="muted">{r.area}</Text>}
                <Text mono size={12} color="muted" w={28} align="right">{since(r.at)}</Text>
              </Row>
              {small && n === i && <Detail />}
            </Col>
          ))}
          {list.length === 0 && <Empty icon="check" title={view === 'new' ? 'Nothing left to look at' : 'None here'} />}
        </Scroll>
        {!small && <Col grow><Detail /></Col>}
      </Row>
      <Row w="fill" minH={36} pad={[14, 6]} gap={18} border="line" borders="t" wrap={small}>
        {last ? <Row gap={8} onPress={undo} minH={small ? 36 : 22}><Icon name="undo" size={14} color="accent" /><Text size={12} lines={1} maxW={300}>Undo: {last.title}</Text></Row> : <Text size={12} color="muted">{all.where({ state: 'new' }).filter(r => r.level === 1).length} urgent among the new</Text>}
        <Space />
        {!small && <Text mono size={12} color="muted">j k move   1-4 level   a accept   l later   d decline   u undo</Text>}
      </Row>
    </Col>
  )
}
