export const page = { title: 'School terms', icon: 'graduation', about: 'The school year inked into a squared exercise book', style: {
  dark: false, colors: { bg: '#fbfaf4', surface: '#ffffff', raised: '#e9eef6', line: '#c4d3e6', text: '#1d2f6f', muted: '#5f6d92', accent: '#d2322d', onAccent: '#ffffff' },
  fonts: { body: 'hand', title: 'hand' }, sizes: { xs: 15, sm: 18, md: 21, lg: 26, xl: 34 }, radius: { control: 4, card: 4 } } }
const T = today(), S = +T.slice(0, 4) - (+T.slice(5, 7) < 8 ? 1 : 0), E = S + 1
export const samples = { './terms': [{ name: 'Autumn, first half', from: `${S}-09-03`, to: `${S}-10-23` }, { name: 'Autumn, second half', from: `${S}-11-02`, to: `${S}-12-18` }, { name: 'Spring, first half', from: `${E}-01-04`, to: `${E}-02-12` }, { name: 'Spring, second half', from: `${E}-02-22`, to: `${E}-03-25` }, { name: 'Summer, first half', from: `${E}-04-12`, to: `${E}-05-28` }, { name: 'Summer, second half', from: `${E}-06-07`, to: `${E}-07-21` }],
  './off': [{ id: `${S}-11-30`, what: 'Staff day' }, { id: `${E}-05-03`, what: 'Bank holiday' }, { id: `${E}-06-28`, what: 'Staff day' }] }

const DAY = 864e5, MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), iso = t => new Date(t).toISOString().slice(0, 10), nice = d => `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]}`, dow = t => (new Date(t).getUTCDay() + 6) % 7
const read = (t, y0) => { const m = t.trim().match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*(?:\s+(\d{4}))?$/), k = m && MONTHS.findIndex(x => x.toLowerCase() === m[2].toLowerCase()); if (!m || k < 0) return null; const d = new Date(Date.UTC(+(m[3] ?? (k > 7 ? y0 : y0 + 1)), k, +m[1])); return d.getUTCDate() === +m[1] ? iso(d.getTime()) : null }

export default function SchoolTerms() {
  const n = screen.narrow, terms = useRecords('./terms', { sort: 'from' }), off = useRecords('./off'), t = today()
  const [pick, setPick] = useState(t)
  const [draft, setDraft] = useState(null)
  const [why, setWhy] = useState('')
  const first = terms[0]?.from ?? t, y0 = +first.slice(0, 4), a = Date.parse(first) - dow(Date.parse(first)) * DAY, weeks = Math.min(53, Math.max(40, Math.ceil((Date.parse(terms.at(-1)?.to ?? t) - a) / DAY / 7) + 1))
  const termOf = d => terms.find(x => x.from <= d && d <= x.to), days = useMemo(() => { const s = new Set(); for (const x of terms) for (let k = Date.parse(x.from); k <= Date.parse(x.to); k += DAY) s.add(iso(k)); return s }, [JSON.stringify(terms)])
  const school = d => days.has(d) && dow(Date.parse(d)) < 5 && !off.get(d)
  const count = (p, q) => { let c = 0; for (let k = Date.parse(p); k <= Date.parse(q); k += DAY) if (school(iso(k))) c++; return c }
  const now1 = termOf(t), next = terms.find(x => x.from > t), last = terms.at(-1), whole = [...days].filter(school).length, left = last && last.to >= t ? count(t < first ? first : t, last.to) : 0
  // A square of the paper is a day. Weeks go across a wide page and down a narrow one.
  const u = n ? 22 : Math.floor(Math.min(22, (screen.width - 170) / weeks)), ox = n ? 66 : 96, oy = n ? 30 : 52, W = n ? screen.width : screen.width, H = n ? oy + weeks * u + 10 : oy + 7 * u + 34
  const at = (w, d) => n ? [ox + d * u, oy + w * u] : [ox + w * u, oy + d * u]
  const press = e => { const i = Math.floor((e.x - ox) / u), j = Math.floor((e.y - oy) / u), [w, d] = n ? [j, i] : [i, j]; if (w >= 0 && w < weeks && d >= 0 && d < 7) { setPick(iso(a + (w * 7 + d) * DAY)); setWhy('') } }
  const marks = l => l.map(([x, y]) => `M${x + 3} ${y + u - 4}L${x + u - 4} ${y + 3}M${x + 3} ${y + u * 0.55}L${x + u * 0.55} ${y + 3}M${x + u * 0.45} ${y + u - 4}L${x + u - 4} ${y + u * 0.42}`).join('') || 'M0 0'
  const cells = Array.from({ length: weeks * 7 }, (_, i) => ({ d: iso(a + i * DAY), p: at(Math.floor(i / 7), i % 7) })), past = cells.filter(c => school(c.d) && c.d < t).map(c => c.p), ahead = cells.filter(c => school(c.d) && c.d >= t).map(c => c.p), free = cells.filter(c => off.get(c.d) && termOf(c.d)).map(c => c.p), sel = cells.find(c => c.d === pick)?.p, here = cells.find(c => c.d === t)?.p
  const months = cells.filter(c => c.d.slice(8) === '01').map(c => [MONTHS[+c.d.slice(5, 7) - 1], Math.floor((Date.parse(c.d) - a) / DAY / 7)])
  const sheet = <>
    <Path d={marks(past)} stroke="#8fa0cc" strokeW={1.6} /><Path d={marks(ahead)} stroke="text" strokeW={2} />
    {free.map(([x, y]) => <Circle key={`${x} ${y}`} cx={x + u / 2} cy={y + u / 2} r={u * 0.32} stroke="accent" strokeW={2} />)}
    {months.map(([k, w]) => <Label key={k} x={n ? 26 : ox + w * u} y={n ? oy + w * u + 16 : oy - 14} size={n ? 20 : 24} weight={600}>{k}</Label>)}
    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((k, d) => n ? <Label key={k} x={ox + d * u + u / 2} y={20} anchor="center" size={16} color="muted">{k[0]}</Label> : <Label key={k} x={ox - 12} y={oy + d * u + 17} anchor="end" size={18} color="muted">{k}</Label>)}
    {here && <Path d={`M${here[0] - 3} ${here[1] - 2}Q${here[0] + u / 2} ${here[1] - 9} ${here[0] + u + 3} ${here[1] + 1}Q${here[0] + u + 8} ${here[1] + u} ${here[0] + u / 2} ${here[1] + u + 5}Q${here[0] - 9} ${here[1] + u + 3} ${here[0] - 3} ${here[1] - 4}`} stroke="accent" strokeW={2.4} />}
    {sel && pick !== t && <Rect x={sel[0]} y={sel[1]} w={u} h={u} stroke="text" strokeW={3} />}</>
  const paper = <Draw x={0} y={0} w={screen.width} h={n ? 2200 : screen.height}>{({ w, h }) => <><Path d={Array.from({ length: Math.ceil(w / u) }, (_, i) => `M${(ox % u) + i * u} 0V${h}`).join('') + Array.from({ length: Math.ceil(h / u) }, (_, i) => `M0 ${i * u + (oy % u) + 0}H${w}`).join('')} stroke="line" strokeW={1} opacity={0.75} /><Line x1={n ? 18 : 40} x2={n ? 18 : 40} y1={0} y2={h} stroke="#e58a86" strokeW={2} /></>}</Draw>
  const headline = now1 ? `${count(t, now1.to)} school days to go` : next ? `School begins in ${Math.round((Date.parse(next.from) - Date.parse(t)) / DAY)} days` : 'School is out', day = termOf(pick), gone = off.get(pick), week5 = dow(Date.parse(pick)) < 5
  const ok = draft && read(draft.from, y0) && read(draft.to, y0) && read(draft.from, y0) <= read(draft.to, y0) && draft.name.trim(), save = () => { if (!ok) return; const r = { name: draft.name.trim(), from: read(draft.from, y0), to: read(draft.to, y0) }; draft.id ? terms.put(draft.id, r) : terms.add(r); setDraft(null) }
  return (
    <Stack w="fill" minH={screen.height}>{paper}
      <Col w="fill" gap={n ? 14 : 20} pad={[n ? 18 : 30, 0, 30, 0]}>
        <Col gap={0} pad={[0, 20, 0, n ? 30 : 96]}><Text size={n ? 39 : 78} weight={700} leading={1}>{headline}</Text><Text size={n ? 23 : 30} color="muted">{now1 ? `${now1.name} ends on ${nice(now1.to)}` : next ? `${next.name}, ${nice(next.from)}` : 'Write in next year’s terms'}. {left} of {whole} days left this year.</Text></Col>
        <Draw w={W} h={H} label="School year: press a day" cursor="pointer" onPress={press}>{sheet}</Draw>
        <Row w="fill" pad={[0, 20, 0, n ? 30 : 96]} gap={n ? 18 : 48} align="start" wrap={n}>
          <Col w={n ? '100%' : 340} gap={8}><Text size="lg" weight={700}>{nice(pick)}: {gone && day ? gone.what : !week5 ? 'weekend' : day ? 'a school day' : 'holiday'}</Text>
            {day && week5 && (gone ? <Button onPress={() => off.remove(pick)}>It is a school day after all</Button> : <Input h={44} placeholder="No school that day because…" value={why} onChange={setWhy} onEnter={() => { off.put(pick, { what: why.trim() || 'Day off' }); setWhy('') }} end={<Icon name="plus" size={18} label="Mark day off" onPress={() => { off.put(pick, { what: why.trim() || 'Day off' }); setWhy('') }} />} />)}</Col>
          <Grid grow={!n} w={n ? '100%' : undefined} cols={n ? 1 : 2} gap={[36, 0]}>{terms.map(x => <Row key={x.id} w="fill" h={40} gap={10} onPress={() => setDraft({ id: x.id, name: x.name, from: nice(x.from), to: nice(x.to) })} label={`Change ${x.name}`}><Text grow lines={1} weight={x.id === now1?.id ? 700 : 400}>{x.name}</Text><Text color="muted">{nice(x.from)} to {nice(x.to)}</Text><Text w={32} align="end" weight={700}>{count(x.from, x.to)}</Text></Row>)}
            <Row w="fill" h={40} gap={8} onPress={() => setDraft({ name: '', from: '', to: '' })} label="Another term"><Icon name="plus" size={18} color="accent" /><Text color="accent">Another term</Text></Row></Grid>
        </Row>
      </Col>
      {draft && <Dialog title={draft.id ? 'Change the term' : 'Another term'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { terms.remove(draft.id); setDraft(null) }}>Remove</Button>}<Button kind="primary" off={!ok} onPress={save}>Keep</Button></>}><Input h={44} placeholder="Name of the term" value={draft.name} onChange={name => setDraft({ ...draft, name })} /><Row w="fill" gap={8}><Input h={44} grow placeholder="4 Jan" label="First day" value={draft.from} onChange={from => setDraft({ ...draft, from })} /><Input h={44} grow placeholder="12 Feb" label="Last day" value={draft.to} onChange={to => setDraft({ ...draft, to })} onEnter={save} /></Row></Dialog>}
    </Stack>
  )
}
