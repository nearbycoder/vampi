export const page = { title: 'Closer, bigger', icon: 'flag', about: 'Deadlines that grow as they come nearer', style: {
  dark: false, colors: { bg: '#ffd91a', surface: '#ffe666', raised: '#f5c900', line: '#111111', text: '#111111', muted: '#5c4e00', accent: '#111111', onAccent: '#ffd91a' },
  fonts: { body: 'condensed', title: 'display' }, sizes: { xs: 13, sm: 15, md: 18, lg: 22, xl: 28 }, radius: { control: 0, card: 0 } } }
export const samples = { './deadlines': [{ what: 'Grant report', due: today(1) }, { what: 'Renew passport', due: today(4) }, { what: 'Tax return', due: today(39) }, { what: 'Book the hall', due: today(9) }, { what: 'Chapter four to Ines', due: today(16) }, { what: 'Boiler service', due: today(27) }, { what: 'Thesis', due: today(128) }, { what: 'Library books', due: today(-2) }] }

const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), DAYS = 'Sun Mon Tue Wed Thu Fri Sat'.split(' '), plus = (d, k) => new Date(Date.parse(d) + k * 864e5).toISOString().slice(0, 10)
const nice = d => { const t = new Date(Date.parse(d)); return `${DAYS[t.getUTCDay()]} ${t.getUTCDate()} ${MONTHS[t.getUTCMonth()]}` }
// `7 Jan Tax return`, `Fri Tax return`, `+10 Tax return` or `tomorrow Tax return`.
function read(t) {
  const now0 = today(), s = t.trim(); let m = s.match(/^\+(\d{1,4})\s+(.+)$/); if (m) return { due: plus(now0, +m[1]), what: m[2] }
  m = s.match(/^(today|tomorrow)\s+(.+)$/i); if (m) return { due: plus(now0, /tom/i.test(m[1]) ? 1 : 0), what: m[2] }
  m = s.match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*(?:\s+(\d{4}))?\s+(.+)$/)
  if (m) { const k = MONTHS.findIndex(x => x.toLowerCase() === m[2].toLowerCase()); if (k < 0) return null; let y = +(m[3] ?? now0.slice(0, 4)), d = new Date(Date.UTC(y, k, +m[1])); if (d.getUTCDate() !== +m[1]) return null; if (!m[3] && d.toISOString().slice(0, 10) < now0) d = new Date(Date.UTC(y + 1, k, +m[1])); return { due: d.toISOString().slice(0, 10), what: m[4] } }
  m = s.match(/^(sun|mon|tue|wed|thu|fri|sat)[a-z]*\s+(.+)$/i); if (m) { const k = DAYS.findIndex(x => x.toLowerCase() === m[1].toLowerCase()), by = (k - new Date(Date.parse(now0)).getUTCDay() + 7) % 7 || 7; return { due: plus(now0, by), what: m[2] } }
  return null
}

export default function CloserBigger() {
  const n = screen.narrow, all = useRecords('./deadlines'), day0 = today(), left = d => Math.round((Date.parse(d) - Date.parse(day0)) / 864e5)
  const [open, setOpen] = useState(null)
  const [words, setWords] = useState('')
  const list = all.filter(d => !d.done).sort((a, b) => a.due < b.due ? -1 : 1), met = all.filter(d => d.done), item = read(words), W = screen.width - (n ? 28 : 112)
  // The size of a line halves about each time the days left grow fourfold, and never outgrows the page.
  const size = (d, far) => { const s = (n ? 74 : 150) / Math.sqrt(Math.max(1, Math.abs(far)) * 0.55 + 0.45); return Math.max(n ? 21 : 24, Math.min(s, (W - (n ? 0 : 230)) / Math.max(5, d.what.length) * 2.15)) }
  const say = k => k === 0 ? 'today' : k === 1 ? 'tomorrow' : k === -1 ? 'yesterday' : k < 0 ? `${-k} days late` : `${k} days`
  const add = () => { if (!item) return; all.add({ ...item, done: false }); setWords('') }
  return (
    <Col w="fill" minH={screen.height} pad={n ? [14, 16] : [56, 32]} gap={n ? 14 : 18}>
      <Row w="fill" gap={12} border="text" borders="b" borderW={3} h={n ? 50 : 54}>
        <Entry grow size={n ? 19 : 24} weight={600} label="A new deadline" placeholder={n ? 'Fri Tax return' : 'Fri Tax return, 7 Jan Tax return, or +10 Tax return'} value={words} onChange={setWords} onEnter={add} />
        {item && !n && <Text size="lg">{nice(item.due)}</Text>}<Icon name="plus" size={26} stroke={2.6} label="Add" opacity={item ? 1 : 0.4} onPress={add} />
      </Row>
      <Col w="fill" gap={n ? 4 : 2}>
        {list.map(d => { const k = left(d.due), s = size(d, k), on = open === d.id; return (
          <Col key={d.id} w="fill" gap={0} pad={[0, n ? 5 : 3]} bg={k < 0 ? 'text' : undefined}>
            <Row w="fill" gap={n ? 10 : 22} align="baseline" wrap={n} onPress={() => setOpen(on ? null : d.id)} label={`${d.what}, ${say(k)}`} pad={k < 0 ? [n ? 8 : 14, 6] : 0}>
              <Text font="display" size={s} leading={1.16} upper lines={1} color={k < 0 ? "bg" : "text"}>{d.what}</Text>
              <Text size={n ? 16 : Math.max(18, Math.min(34, s * 0.3))} weight={600} color={k < 0 ? 'bg' : 'text'} lines={1}>{say(k)}</Text>{!n && <><Space /><Text color={k < 0 ? 'bg' : 'muted'}>{nice(d.due)}</Text></>}
            </Row>
            {on && <Row w="fill" gap={8} pad={[6, 0, 10, k < 0 ? 14 : 0]} wrap enter="fade"><Button kind="primary" icon="check" bg={k < 0 ? 'bg' : 'accent'} color={k < 0 ? 'text' : 'onAccent'} onPress={() => { all.put(d.id, { done: true }); setOpen(null) }}>Met</Button>{[1, 7].map(x => <Button key={x} kind="outline" color={k < 0 ? 'bg' : 'text'} border={k < 0 ? 'bg' : 'text'} onPress={() => all.put(d.id, { due: plus(k < 0 ? day0 : d.due, x) })}>{x === 1 ? 'A day later' : 'A week later'}</Button>)}<Button kind="quiet" color={k < 0 ? 'bg' : 'text'} icon="trash" label={`Remove ${d.what}`} onPress={() => all.remove(d.id)} /></Row>}
          </Col>) })}
        {!list.length && <Text font="display" size={n ? 60 : 150} leading={1.1} upper>Nothing due</Text>}
      </Col>
      <Space />
      {met.length > 0 && <Row w="fill" gap={10}><Text grow weight={600}>{met.length} met. Last: {met.at(-1).what}</Text><Button kind="outline" size="sm" border="text" onPress={() => all.put(met.at(-1).id, { done: false })}>Take it back</Button><Button kind="quiet" color="text" size="sm" onPress={() => met.forEach(m => all.remove(m.id))}>Clear</Button></Row>}
    </Col>
  )
}
