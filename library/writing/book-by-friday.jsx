export const page = { title: 'Finish by', icon: 'bookmark', about: 'How many pages a day gets the book done in time' }
export const samples = { './books': [
  { title: 'The Odyssey', why: 'Reading group', pages: 541, by: today(12), start: today(-9), log: { [today(-9)]: 20, [today(-8)]: 58, [today(-7)]: 96, [today(-5)]: 141, [today(-4)]: 180, [today(-2)]: 214, [today(-1)]: 247 } },
  { title: 'Silent Spring', why: 'Back to the library', pages: 297, by: today(4), start: today(-3), log: { [today(-3)]: 31, [today(-1)]: 88 } } ] }
const many = n => `${n} ${n === 1 ? 'day' : 'days'}`
const DAYS = 'Sun Mon Tue Wed Thu Fri Sat'.split(' '), MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const span = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5), dateOf = d => `${DAYS[new Date(d + 'T12:00:00Z').getUTCDay()]} ${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]}`

// An open book: what is read lies on the left, what is left on the right.
function OpenBook({ part, at, pages, onTurn }) {
  const h = screen.narrow ? 230 : 380
  return (
    <Draw w="fill" h={h} label={`Page ${at} of ${pages}. Drag to where you are`} cursor="pointer" onDrag={e => onTurn(e.x / e.w)} onPress={e => onTurn(e.x / e.w)}>{({ w }) => {
      const c = w / 2, wide = Math.min(w * 0.46, 420), full = screen.narrow ? 36 : 62, L = 4 + part * full, R = 4 + (1 - part) * full, top = 30 + full - 10, low = h - 26, n = Math.round(L / 4), m = Math.round(R / 4), leaf = '#f3ead9'
      const side = (dir, t) => `M${c} ${top + 16}C${c + dir * wide * 0.25} ${top - t} ${c + dir * wide * 0.7} ${top - t} ${c + dir * wide} ${top - t + 14}V${low - t}C${c + dir * wide * 0.7} ${low - t - 14} ${c + dir * wide * 0.25} ${low - t - 14} ${c} ${low}Z`
      return (
        <>
          <Path d={`M${c - wide - 12} ${top + 10}H${c + wide + 12}V${low + 8}H${c - wide - 12}Z`} fill="accent" />
          {Array.from({ length: n }, (_, i) => <Path key={'l' + i} d={side(-1, i * 4)} fill={leaf} stroke="#bfae91" strokeW={0.8} />)}
          {Array.from({ length: m }, (_, i) => <Path key={'r' + i} d={side(1, i * 4)} fill={leaf} stroke="#bfae91" strokeW={0.8} />)}
          {[-1, 1].map(d => Array.from({ length: screen.narrow ? 5 : 9 }, (_, i) => { const t = d < 0 ? L : R, y = top - t + 44 + i * (screen.narrow ? 20 : 23); return <Path key={d + ':' + i} d={`M${c + d * wide * 0.14} ${y + 8}C${c + d * wide * 0.4} ${y - 2} ${c + d * wide * 0.7} ${y - 2} ${c + d * wide * (i === 8 ? 0.5 : 0.88)} ${y + 5}`} stroke="#8d7d63" strokeW={2} opacity={0.4} /> }))}
          <Label x={c - wide * 0.86} y={low - L - 24} size={14} color="#5b4d38" weight={600}>{at}</Label><Label x={c + wide * 0.86} y={low - R - 24} anchor="end" size={14} color="#5b4d38" weight={600}>{pages - at} left</Label>
        </>)
    }}</Draw>
  )
}
export default function FinishBy() {
  const books = useRecords('./books').by('by')
  const [open, setOpen] = useState(null)
  const [form, setForm] = useState(null)
  const b = books.get(open) ?? books[0], log = b?.log ?? {}, at = Math.max(0, ...Object.values(log)), left = b ? Math.max(0, b.pages - at) : 0, days = b ? Math.max(0, span(today(), b.by)) + 1 : 1, read = log[today()] ? log[today()] - Math.max(0, ...Object.entries(log).filter(([d]) => d < today()).map(x => x[1])) : 0
  const need = Math.ceil((left + read) / days), ran = b ? Math.max(1, span(b.start, today())) : 1, pace = at / ran, end = pace > 0 ? Math.ceil(left / pace) : null
  const mark = p => books.put(b.id, { log: { ...log, [today()]: Math.max(0, Math.min(b.pages, Math.round(p))) } })
  const save = () => { if (!form.title.trim()) return; const f = { title: form.title.trim(), why: form.why.trim(), pages: Math.max(1, Math.round(+form.pages) || 200), by: /^\d{4}-\d\d-\d\d$/.test(form.by) ? form.by : today(14) }; if (form.id) books.put(form.id, f); else setOpen(books.add({ ...f, start: today(), log: {} })); setForm(null) }
  const strip = Array.from({ length: screen.narrow ? 14 : 28 }, (_, i) => today(i - (screen.narrow ? 6 : 10))), Side = screen.narrow ? Col : Row
  return (
    <Page maxW={1000} pad={screen.narrow ? [16, 18] : [32, 34]} gap={screen.narrow ? 18 : 26}>
      <Row w="fill" gap={8} wrap>{books.map(x => <Button key={x.id} kind={x.id === b?.id ? 'plain' : 'quiet'} onPress={() => setOpen(x.id)}>{x.title}</Button>)}<Button kind="quiet" icon="plus" onPress={() => setForm({ title: '', why: '', pages: '', by: today(14) })}>Book</Button><Space />{b && <Button kind="quiet" icon="edit" label="Change this book" onPress={() => setForm({ ...b, pages: String(b.pages) })} />}</Row>
      {b ? <>
        <OpenBook part={at / b.pages} at={at} pages={b.pages} onTurn={x => mark(x * b.pages)} />
        <Side w="fill" gap={screen.narrow ? 14 : 40} align="start">
          <Row gap={16} align="center"><Text size={screen.narrow ? 72 : 96} weight={600} leading={0.95} track={-3}>{left ? need : 'Done'}</Text>{left > 0 && <Text size="lg" color="muted">pages a day{'\n'}until {dateOf(b.by)}</Text>}</Row>
          <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} gap={10} pad={[0, 8]}>
            <Text size="lg">{!left ? 'Every page is on the left.' : b.by < today() ? `The date has passed with ${left} pages to go.` : end === null ? 'Not begun yet.' : end <= days - 1 ? `At your pace you finish ${days - 1 - end ? `${many(days - 1 - end)} early` : 'on the day itself'}.` : `At your pace you are ${many(end - days + 1)} late.`}</Text>
            <Text color="muted">{read ? `${read} pages read today${read >= need ? ', which is enough' : `, ${need - read} to go`}.` : 'Nothing read today yet.'}{b.why ? ` For: ${b.why.toLowerCase()}.` : ''}</Text>
            <Row gap={8} wrap><Button kind="primary" off={!left} onPress={() => mark(at + need - Math.min(need, read) || at + need)}>Read today’s share</Button><Button off={!left} onPress={() => mark(at + 1)}>One page</Button><Button kind="quiet" off={!log[today()]} onPress={() => { const { [today()]: _, ...rest } = log; books.put(b.id, { log: rest }) }}>Undo today</Button></Row>
          </Col>
        </Side>
        <Row w="fill" gap={screen.narrow ? 3 : 5} align="end" h={76}>{strip.map(d => { const past = Math.max(0, ...Object.entries(log).filter(([x]) => x < d).map(x => x[1])), n = log[d] ? log[d] - past : 0, ahead = d >= today() && d <= b.by; return <Col key={d} grow gap={6} align="center" tip={`${dateOf(d)}: ${n || (ahead ? need + ' to read' : 0)}`}><Col w="fill" h={n ? Math.min(50, 5 + n * 0.8) : ahead ? Math.min(50, 5 + need * 0.8) : 3} radius={3} bg={n ? 'accent' : ahead ? 'raised' : 'line'} border={d === b.by ? 'text' : undefined} borderW={1.5} motion="smooth" /><Text size={11} color={d === today() ? 'text' : 'muted'} weight={d === today() ? 700 : 400}>{+d.slice(8)}</Text></Col> })}</Row>
      </> : <Empty icon="bookmark" title="No deadline">Books with a date to be finished by go here.</Empty>}
      {form && <Dialog title={form.id ? 'This book' : 'A book with a date'} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="danger" onPress={() => { books.remove(form.id); setForm(null) }}>Remove</Button>}<Button kind="primary" off={!form.title.trim()} onPress={save}>Save</Button></>}><Input focus placeholder="Title" value={form.title} onChange={title => setForm({ ...form, title })} /><Input placeholder="What it is for" value={form.why} onChange={why => setForm({ ...form, why })} /><Row w="fill" gap={8}><Input grow type="number" placeholder="Pages" value={form.pages} onChange={pages => setForm({ ...form, pages })} /><Input grow type="date" label="Finish by" value={form.by} onChange={by => setForm({ ...form, by })} /></Row></Dialog>}
    </Page>
  )
}
