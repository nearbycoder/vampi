export const page = { title: 'Round numbers', icon: 'hash', about: 'The next time something is ten thousand days or a billion seconds old', style: {
  dark: false, colors: { bg: '#fdfdfb', surface: '#f2f3f6', raised: '#e6e8ef', line: '#c9cdda', text: '#10131f', muted: '#616781', accent: '#1f35ff', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 14, md: 16, lg: 20, xl: 28 }, radius: { control: 2, card: 2 } } }
export const samples = { './starts': [{ name: 'Since I was born', day: '1988-02-29' }, { name: 'Since Nils was born', day: '2017-11-04' }, { name: 'Since we met', day: '2015-05-22' }, { name: 'Since I stopped smoking', day: '2019-09-02' }, { name: 'In this house', day: '2009-08-15' }] }

const DAY = 864e5, MONTHS = 'January February March April May June July August September October November December'.split(' '), nice = t => { const d = new Date(t); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}` }, comma = v => String(v).replace(/\B(?=(\d{3})+$)/g, ' ')
const read = t => { const m = t.trim().match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})$/), k = m && MONTHS.findIndex(x => x.slice(0, 3).toLowerCase() === m[2].toLowerCase()); if (!m || k < 0) return null; const d = new Date(Date.UTC(+m[3], k, +m[1])); return d.getUTCDate() === +m[1] ? d.toISOString().slice(0, 10) : null }
// A month added to the 31st is the last day of a shorter month.
const months = (t, k) => { const d = new Date(t), y = d.getUTCFullYear(), m = d.getUTCMonth() + k, last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return Date.UTC(y, m, Math.min(last, d.getUTCDate())) }
const nth = v => ({ 11: 1, 22: 1, 33: 1, 44: 1, 55: 1, 66: 1, 77: 1, 88: 1, 99: 1 })[v / 10 ** (String(v).length - 2)] === 1 && /^(\d)\1+$/.test(String(v))
function comes(s, from, to) {
  const t0 = Date.parse(s.day), out = [], put = (v, unit, t, w) => { if (t >= from && t <= to) out.push({ v, unit, t, w, name: s.name, id: `${s.id} ${unit} ${v}`, start: s.id }) }
  for (let v = 1000; v <= 40000; v += 500) put(v, 'days', t0 + v * DAY, v % 10000 === 0 ? 5 : v % 5000 === 0 ? 4 : v % 1000 === 0 ? 3 : 1)
  for (const v of [1111, 2222, 3333, 4444, 5555, 6666, 7777, 8888, 9999, 11111, 12345, 22222, 33333]) if (nth(v) || v === 12345) put(v, 'days', t0 + v * DAY, v > 9999 ? 4 : 2)
  for (let v = 100; v <= 5000; v += 100) put(v, 'weeks', t0 + v * 7 * DAY, v % 1000 === 0 ? 4 : v % 500 === 0 ? 3 : 1)
  for (let v = 100; v <= 1200; v += 50) put(v, 'months', months(t0, v), v % 500 === 0 ? 4 : v % 100 === 0 ? 3 : 1)
  for (let v = 5; v <= 100; v += 5) put(v, 'years', months(t0, v * 12), v % 10 === 0 ? 3 : 2)
  for (let v = 1; v <= 32; v++) put(v * 1e8, 'seconds', t0 + Math.floor(v * 1e8 / 86400) * DAY, v % 10 === 0 ? 5 : v % 5 === 0 ? 3 : 1)
  for (let v = 1; v <= 9; v++) put(v * 1e5, 'hours', t0 + Math.floor(v * 1e5 / 24) * DAY, 3)
  return out
}

export default function RoundNumbers() {
  const n = screen.narrow, starts = useRecords('./starts'), t = Date.parse(today())
  const [who, setWho] = useState('')
  const [open, setOpen] = useState('')
  const [draft, setDraft] = useState({ name: '', day: '' })
  const all = useMemo(() => starts.filter(s => !who || s.id === who).flatMap(s => comes(s, t, t + 366 * 12 * DAY)).sort((a, b) => a.t - b.t || b.w - a.w), [JSON.stringify(starts), who, t])
  const list = all.filter(m => m.t < t + 800 * DAY ? m.w > 1 : m.w > 3).slice(0, n ? 10 : 12), top = all.find(m => m.id === open) ?? list[0], days = m => Math.round((m.t - t) / DAY), say = k => k === 0 ? 'today' : k === 1 ? 'tomorrow' : k < 90 ? `in ${k} days` : k < 730 ? `in ${Math.round(k / 30.44)} months` : `in ${Math.floor(k / 365.25)} years`
  const day = read(draft.day), ready = day && draft.name.trim(), add = () => { if (!ready) return; setWho(starts.add({ name: draft.name.trim(), day })); setDraft({ name: '', day: '' }); setOpen('') }
  const digits = top ? comma(top.v) : '', size = n ? Math.min(150, (screen.width - 28) / Math.max(3, digits.length) * 1.72) : Math.min(270, (screen.width - 128) / Math.max(4, digits.length) * 1.62)
  const chosen = starts.get(who), Side = n ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={n ? [18, 14, 30, 14] : [64, 36]} gap={n ? 22 : 20} justify="between">
      {top ? <Col w="fill" gap={n ? 4 : 0}>
        <Text size={size} weight={200} leading={1.02} track={-size * 0.035} color="accent" lines={1}>{digits}</Text>
        <Side w="fill" gap={n ? 2 : 24} align={n ? 'start' : 'baseline'}><Text size={n ? 25 : 38} weight={500} grow={!n} leading={1.2}>{top.unit} {top.name.charAt(0).toLowerCase() + top.name.slice(1)}</Text><Text size={n ? 17 : 22} color="muted">{nice(top.t)}, {say(days(top))}</Text></Side>
      </Col> : <Text size={n ? 34 : 60} weight={200}>Add a day that something began.</Text>}
      <Side w="fill" gap={n ? 24 : 72} align="start">
        <Grid grow={!n} w={n ? '100%' : undefined} cols={n ? 1 : 2} gap={[48, 0]}>
          {list.map(m => { const on = m.id === top?.id; return (
            <Row key={m.id} w="fill" h={n ? 52 : 46} gap={12} border={on ? 'accent' : 'line'} borders="t" borderW={on ? 2 : 1} onPress={() => setOpen(m.id)} label={`${comma(m.v)} ${m.unit}, ${m.name}`}>
              <Text lines={1} weight={on ? 700 : 500} color={on ? 'accent' : 'text'}>{m.v >= 1e8 ? `${m.v / 1e9} billion` : comma(m.v)} {m.unit}</Text><Text grow color="muted" size="sm" lines={1}>{who ? nice(m.t) : m.name}</Text><Text size="sm">{say(days(m))}</Text>
            </Row>) })}
        </Grid>
        <Col w={n ? '100%' : 300} gap={0}>
          <Row w="fill" h={42} border="line" borders="t" onPress={() => { setWho(''); setOpen('') }} label="All of them"><Text weight={who ? 400 : 700}>All of them</Text></Row>
          {starts.map(s => <Row key={s.id} w="fill" h={42} gap={8} border="line" borders="t" onPress={() => { setWho(s.id); setOpen('') }} label={s.name}><Text grow lines={1} weight={who === s.id ? 700 : 400}>{s.name}</Text>{who === s.id ? <Icon name="trash" size={15} color="muted" label={`Remove ${s.name}`} onPress={() => { starts.remove(s.id); setWho('') }} /> : <Text size="sm" color="muted">{comma(Math.round((t - Date.parse(s.day)) / DAY))} d</Text>}</Row>)}
          <Col w="fill" gap={8} pad={[10, 0, 0, 0]} border="line" borders="t"><Row w="fill" gap={8}><Input grow placeholder="Since the first swim" value={draft.name} onChange={name => setDraft({ ...draft, name })} onEnter={add} /><Input w={118} placeholder="4 Nov 2017" value={draft.day} onChange={v => setDraft({ ...draft, day: v })} onEnter={add} /></Row>{draft.name !== '' && <Button kind="primary" off={!ready} onPress={add}>Add it</Button>}</Col>
          {chosen && <Text size="sm" color="muted">{comma(Math.round((t - Date.parse(chosen.day)) / DAY))} days so far, since {nice(Date.parse(chosen.day))}</Text>}
        </Col>
      </Side>
    </Col>
  )
}
