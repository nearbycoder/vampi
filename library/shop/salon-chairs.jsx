export const page = { title: 'Salon Chairs', icon: 'scissors', about: 'Appointment book by chair and hour', style: {
  dark: false, colors: { bg: '#f6ecea', surface: '#fffaf8', raised: '#efdcd8', line: '#e3cbc6', text: '#3a1722', muted: '#85606a', bad: '#a3201a', accent: '#8c1d40', onAccent: '#fff5f3', cut: '#f3c6bd', colour: '#8c1d40', care: '#d9c7dd', beard: '#e9d5a5' },
  fonts: { body: 'geo', title: 'didone' }, sizes: { sm: 13, md: 15 }, radius: { control: 4, card: 6 } } }
export const samples = { './visits': [
  { day: today(), chair: 0, at: 540, name: 'Bea Lindqvist', what: 'Cut' }, { day: today(), chair: 0, at: 600, name: 'Hanna Fell', what: 'Colour', note: 'Copper, last time 7.43' }, { day: today(), chair: 0, at: 780, name: 'Mo Said', what: 'Cut' }, { day: today(), chair: 0, at: 885, name: 'Greta Holm', what: 'Care' },
  { day: today(), chair: 1, at: 570, name: 'Paul Reyes', what: 'Beard' }, { day: today(), chair: 1, at: 615, name: 'Ana Costa', what: 'Cut' }, { day: today(), chair: 1, at: 690, name: 'Yara Nasser', what: 'Colour', note: 'Allergy test done in May' }, { day: today(), chair: 1, at: 900, name: 'Finn Ode', what: 'Cut' },
  { day: today(), chair: 2, at: 600, name: 'Ruth Adeyemi', what: 'Care' }, { day: today(), chair: 2, at: 720, name: 'Kim Sato', what: 'Cut' }, { day: today(), chair: 2, at: 840, name: 'Leo Marsh', what: 'Beard' }, { day: today(1), chair: 1, at: 600, name: 'Olga Weiss', what: 'Colour' }, { day: today(1), chair: 0, at: 660, name: 'Sam Doyle', what: 'Cut' }] }
const WHO = ['Camille', 'Idris', 'Noa'], WORK = { Cut: [60, 'cut', 48], Colour: [120, 'colour', 115], Care: [75, 'care', 62], Beard: [30, 'beard', 24] }, FROM = 540, TO = 1080
const hm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, long = v => WORK[v.what]?.[0] ?? 60
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export default function SalonChairs() {
  const [ahead, setAhead] = useState(0)
  const [chair, setChair] = useSaved('chair', 0)
  const [form, setForm] = useState(null)
  const visits = useRecords('./visits'), day = visits.where({ day: today(ahead) }), narrow = screen.narrow, t = useNow(60000), d = new Date(t), clock = d.getHours() * 60 + d.getMinutes()
  const px = narrow ? 1.12 : (screen.height - 150) / (TO - FROM), high = (TO - FROM) * px, [y, m, n] = today(ahead).split('-').map(Number), wd = new Date(Date.UTC(y, m - 1, n)).getUTCDay()
  const free = (c, at, len, me) => at >= FROM && at + len <= TO && !day.some(v => v.id !== me && v.chair === c && at < v.at + long(v) && v.at < at + len)
  // The first gap long enough, from now on when it is today.
  const gap = (c, len) => { for (let at = ahead ? FROM : Math.max(FROM, Math.ceil(clock / 15) * 15); at + len <= TO; at += 15) if (free(c, at, len)) return at; return null }
  const touch = (c, e) => { const at = FROM + Math.floor(e.y / px / 15) * 15; if (!day.some(v => v.chair === c && at >= v.at && at < v.at + long(v))) setForm({ chair: c, at: Math.min(at, TO - 30), name: '', what: free(c, at, 60) ? 'Cut' : 'Beard', note: '' }) }
  const ok = form && free(form.chair, form.at, long(form), form.id), save = () => { if (!form.name.trim() || !ok) return; const { id, ...f } = form; if (id) visits.put(id, f); else visits.add({ ...f, name: f.name.trim(), day: today(ahead) }); setForm(null) }
  const Chair = ({ c }) => {
    const mine = day.where({ chair: c }), busy = mine.reduce((a, v) => a + long(v), 0)
    return (
      <Col grow w={narrow ? 'fill' : undefined} gap={10}>
        {!narrow && <Row w="fill" gap={8} align="end"><Text font="title" size={24} grow>{WHO[c]}</Text><Text size="sm" color="muted">{mine.length} guest{mine.length === 1 ? '' : 's'}, {Math.round(busy / (TO - FROM) * 100)}% full</Text></Row>}
        <Stack w="fill" h={high} bg="surface">
          <Draw x={0} y={0} w={narrow ? 306 : (screen.width - 172) / 3} h={high} onPress={e => touch(c, e)} label={`Book with ${WHO[c]}`}>{({ w }) => Array.from({ length: 19 }, (_, i) => <Line key={i} x1={0} x2={w} y1={i * 30 * px} y2={i * 30 * px} stroke="line" strokeW={i % 2 ? 0.5 : 1} opacity={i % 2 ? 0.6 : 1} />)}</Draw>
          {!ahead && clock > FROM && clock < TO && <Col x={0} y={(clock - FROM) * px} w={narrow ? 306 : (screen.width - 172) / 3} h={2} bg="accent" />}
          {mine.map(v => { const [len, tone] = WORK[v.what] ?? WORK.Cut, dark = tone === 'colour', small = len * px < 46; return (
            <Col key={v.id} x={0} y={(v.at - FROM) * px + 1} w={narrow ? 306 : (screen.width - 172) / 3} h={len * px - 2} bg={tone} pad={[12, small ? 4 : 9]} gap={1} clip onPress={() => setForm({ note: '', ...v })} label={`${v.name}, ${v.what} at ${hm(v.at)}`} hover={{ opacity: 0.9 }} opacity={!ahead && v.at + len < clock ? 0.55 : 1}>
              <Row w="fill"><Text weight={600} grow lines={1} color={dark ? 'onAccent' : 'text'}>{v.name}</Text><Text size="sm" color={dark ? 'onAccent' : 'text'}>{small ? `${v.what}, ` : ''}{hm(v.at)}</Text></Row>
              {!small && <Text size="sm" color={dark ? 'onAccent' : 'text'} lines={1}>{v.what}</Text>}
              {v.note && len * px > 90 && <Text size="sm" italic color={dark ? 'onAccent' : 'muted'} lines={2}>{v.note}</Text>}
            </Col>) })}
        </Stack>
      </Col>
    )
  }
  const hours = <Stack w={44} h={high}>{Array.from({ length: 10 }, (_, i) => <Text key={i} x={0} y={i * 60 * px - 9} size="sm" color="muted">{hm(FROM + i * 60)}</Text>)}</Stack>
  return (
    <Col w="fill" gap={narrow ? 16 : 18} pad={narrow ? [16, 18] : [36, 26]}>
      <Row w="fill" gap={8} align="end">
        <Col grow gap={0}><Text font="title" italic size={narrow ? 30 : 40} leading={1.15}>{ahead === 0 ? 'Today' : ahead === 1 ? 'Tomorrow' : DAYS[wd]}</Text>{narrow && <Text size="sm" color="muted">{DAYS[wd]} {n} {MON[m - 1]}</Text>}</Col>
        {!narrow && <Text color="muted" size={17}>{DAYS[wd]} {n} {MON[m - 1]}, {day.length} guest{day.length === 1 ? '' : 's'}, about €{day.reduce((a, v) => a + (WORK[v.what]?.[2] ?? 0), 0)}</Text>}
        {!narrow && <Space />}<Button kind="quiet" icon="chevron-left" label="Day before" off={ahead < 1} onPress={() => setAhead(ahead - 1)} /><Button kind="quiet" icon="chevron-right" label="Day after" onPress={() => setAhead(ahead + 1)} />
        <Button kind="primary" icon="plus" label="Book" onPress={() => { const c = narrow ? chair : [0, 1, 2].sort((a, b) => (gap(a, 60) ?? 9999) - (gap(b, 60) ?? 9999))[0]; setForm({ chair: c, at: gap(c, 60) ?? FROM, name: '', what: 'Cut', note: '' }) }}>{narrow ? null : 'First free hour'}</Button>
      </Row>
      {narrow && <Tabs value={chair} onChange={setChair} options={WHO.map((w, i) => ({ value: i, label: w }))} />}
      <Row w="fill" gap={narrow ? 8 : 20} align="end">{hours}{narrow ? <Chair c={chair} /> : WHO.map((w, c) => <Chair key={w} c={c} />)}</Row>
      {form && (
        <Dialog title={form.id ? form.name : `With ${WHO[form.chair]}`} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="danger" onPress={() => { visits.remove(form.id); setForm(null) }}>Cancel visit</Button>}<Button kind="primary" off={!ok || !form.name.trim()} onPress={save}>{form.id ? 'Save' : 'Book'}</Button></>}>
          <Field label="Guest" value={form.name} onChange={v => setForm({ ...form, name: v })} />
          <Row w="fill" gap={6} wrap>{Object.entries(WORK).map(([k, [len, tone, price]]) => <Col key={k} pad={[12, 8]} gap={0} bg={form.what === k ? tone : 'raised'} radius={4} onPress={() => setForm({ ...form, what: k })} label={k}><Text weight={600} color={form.what === k && tone === 'colour' ? 'onAccent' : 'text'}>{k}</Text><Text size="sm" color={form.what === k && tone === 'colour' ? 'onAccent' : 'muted'}>{len} min, €{price}</Text></Col>)}</Row>
          <Row w="fill" gap={8}><Choice value={form.chair} options={WHO.map((w, i) => ({ value: i, label: w }))} onChange={v => setForm({ ...form, chair: v })} /><Space /><Button size="sm" icon="minus" label="Earlier" onPress={() => setForm({ ...form, at: Math.max(FROM, form.at - 15) })} /><Text weight={600} w={48} align="center">{hm(form.at)}</Text><Button size="sm" icon="plus" label="Later" onPress={() => setForm({ ...form, at: Math.min(TO - 30, form.at + 15) })} /></Row>
          <Field label="Note" value={form.note} onChange={v => setForm({ ...form, note: v })} />
          {!ok && <Text color="accent">{WHO[form.chair]} is taken then. Try {gap(form.chair, long(form)) ? hm(gap(form.chair, long(form))) : 'another day'}.</Text>}
        </Dialog>
      )}
    </Col>
  )
}
