export const page = { title: 'Honours board', icon: 'medal', about: 'Club records in gold leaf', style: {
  colors: { bg: '#2a140c', surface: '#3a1d12', raised: '#4a2818', line: '#8a6a2f', text: '#efd48b', muted: '#c7a865', accent: '#efd48b', onAccent: '#2a140c' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { sm: 14, md: 17, lg: 20 }, radius: { control: 2, card: 2 } } }
export const samples = { './marks': [
  ['100 metres', 'time', 'Yasmin Holt', 11.92, 2019], ['100 metres', 'time', 'Joan Bristow', 12.31, 1988], ['800 metres', 'time', 'Kate Orme', 128.4, 2022], ['800 metres', 'time', 'Lena Forsyth', 131.05, 2007], ['1500 metres', 'time', 'Kate Orme', 262.7, 2023],
  ['Long jump', 'metres', 'Ada Mensah', 6.14, 2015], ['Long jump', 'metres', 'Ruth Pell', 5.87, 1979], ['High jump', 'metres', 'Greta Vance', 1.79, 1996], ['Shot put', 'metres', 'Moira Kean', 13.62, 2001], ['Javelin', 'metres', 'Tess Arkwright', 48.3, 2018],
].map(([event, kind, name, mark, year]) => ({ event, kind, name, mark, year })) }
const show = (m, kind) => (kind === 'metres' ? `${m.toFixed(2)} m` : m >= 60 ? `${Math.floor(m / 60)}:${(m % 60).toFixed(2).padStart(5, '0')}` : m.toFixed(2))
// Reads 2:08.40 or 11.92 or 6,14.
const read = t => { const p = t.trim().replace(',', '.').split(':').map(Number); return p.length > 2 || p.some(n => !(n >= 0)) ? null : p.length === 2 ? p[0] * 60 + p[1] : p[0] || null }

export default function HonoursBoard() {
  const marks = useRecords('./marks')
  const [title, setTitle] = useSaved('title', 'Ladies’ Records')
  const [open, setOpen] = useState(null)
  const [draft, setDraft] = useState({ event: '', kind: 'time', name: '', mark: '' })
  const small = screen.narrow, better = (a, b) => (a.kind === 'time' ? a.mark - b.mark : b.mark - a.mark)
  const events = [...new Set(marks.map(m => m.event))].map(e => ({ event: e, list: marks.filter(m => m.event === e).sort(better) }))
  const value = read(draft.mark), old = events.find(e => e.event === draft.event)?.list[0], ready = value && draft.name.trim() && draft.event.trim(), beats = ready && (!old || better({ ...draft, mark: value }, old) < 0)
  const start = e => setDraft({ event: e?.event ?? '', kind: e?.list[0].kind ?? 'time', name: '', mark: '' })
  const save = () => { if (!ready) return; marks.add({ ...draft, event: draft.event.trim(), name: draft.name.trim(), mark: value, year: Number(today().slice(0, 4)) }); setOpen(null) }
  const half = Math.ceil(events.length / (small ? 1 : 2)), cols = small ? [events] : [events.slice(0, half), events.slice(half)]
  const line = e => {
    const [top, ...rest] = e.list, on = open === e.event
    return (
      <Col key={e.event} gap={2} pad={[0, 14]} border="line" borders="b" onPress={() => { setOpen(on ? null : e.event); start(e) }} label={`${e.event}, ${top.name}`} hover={{ bg: 'surface' }}>
        <Text italic color="muted">{e.event}</Text>
        <Row w="fill" gap={12} align="baseline"><Text grow font="title" size={small ? 23 : 28} weight={700} lines={1}>{top.name}</Text><Text font="title" size={small ? 23 : 28} weight={700}>{show(top.mark, top.kind)}</Text></Row>
        <Text size="sm" color="muted">{rest.length ? `${top.year}, from ${rest[0].name} ${show(rest[0].mark, top.kind)} (${rest[0].year})` : `${top.year}, the first on the board`}</Text>
      </Col>
    )
  }
  return (
    <Col w="fill" minH={screen.height} pad={small ? 10 : 28} align="center">
      <Col w="fill" grow border="line" borderW={3} pad={small ? 5 : 8} bg="surface"><Col w="fill" grow border="line" pad={small ? [14, 24] : [64, 40]} gap={small ? 20 : 30} bg="bg">
        <Col align="center" gap={6}>
          <Entry value={title} onChange={setTitle} label="Name of the board" font="title" size={small ? 34 : 58} weight={700} align="center" h={small ? 48 : 78} />
          <Row w="fill" justify="center" gap={14}><Col w={small ? 40 : 120} h={1} bg="line" /><Text italic align="center">Thornfield Athletic Club, founded 1921</Text><Col w={small ? 40 : 120} h={1} bg="line" /></Row>
        </Col>
        <Grid cols={cols.length} gap={72}>{cols.map((c, i) => <Col key={i} gap={0}>{c.map(line)}</Col>)}</Grid>
        {!events.length && <Text align="center" w="fill" italic color="muted">The board is bare. Add the first record.</Text>}
        <Row w="fill" justify="center"><Button kind="outline" icon="plus" onPress={() => { start(null); setOpen('') }}>New event</Button></Row>
      </Col></Col>
      {open !== null && (
        <Dialog title={open || 'New event'} onClose={() => setOpen(null)} actions={<Button kind="primary" off={!ready} onPress={save}>{beats ? 'Paint it on the board' : 'Keep it in the book'}</Button>}>
          {!open && <Row w="fill" gap={8}><Input grow placeholder="Event" value={draft.event} onChange={event => setDraft({ ...draft, event })} /><Choice value={draft.kind} options={[{ value: 'time', label: 'Time' }, { value: 'metres', label: 'Distance' }]} onChange={kind => setDraft({ ...draft, kind })} /></Row>}
          <Row w="fill" gap={8}><Input grow placeholder="Name" value={draft.name} onChange={name => setDraft({ ...draft, name })} /><Input w={120} placeholder={draft.kind === 'time' ? '2:08.40' : '6.14'} value={draft.mark} onChange={mark => setDraft({ ...draft, mark })} onEnter={save} /></Row>
          {ready && <Text color={beats ? 'text' : 'muted'}>{beats ? (old ? `A record, better than ${old.name} by ${Math.abs(value - old.mark).toFixed(2)}.` : 'The first mark for this event.') : `Not a record. ${old.name} has ${show(old.mark, old.kind)}.`}</Text>}
          <Col gap={0}>{marks.filter(m => m.event === open).sort(better).map(m => <Row key={m.id} w="fill" h={42} gap={10} border="line" borders="t"><Text grow lines={1}>{m.name}</Text><Text color="muted">{m.year}</Text><Text>{show(m.mark, m.kind)}</Text><Button kind="quiet" size="sm" icon="trash" label={`Remove ${m.name}`} onPress={() => marks.remove(m.id)} /></Row>)}</Col>
        </Dialog>
      )}
    </Col>
  )
}
