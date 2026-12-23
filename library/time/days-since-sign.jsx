export const page = { title: 'Days since', icon: 'shield', about: 'The sign by the works gate, for things at home', style: {
  dark: false, colors: { bg: '#d8dbd6', surface: '#ffffff', raised: '#eceeea', line: '#a7ada3', text: '#16201a', muted: '#59635b', accent: '#00704a', onAccent: '#ffffff' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 13, sm: 15, md: 18, lg: 22, xl: 28 }, radius: { control: 4, card: 10 } } }
export const samples = { './signs': [
  { place: 'This kitchen', what: 'a broken glass', from: today(-47), past: [31, 12, 63, 20] }, { place: 'This household', what: 'losing the keys', from: today(-9), past: [14, 26, 5, 40] }, { place: 'The two of us', what: 'an argument about parking', from: today(-122), past: [18, 71] }, { place: 'Nils', what: 'a missed bus', from: today(-3), past: [8, 11, 21, 6, 2] }] }

const MONTHS = 'January February March April May June July August September October November December'.split(' '), nice = d => `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`
const since = s => Math.max(0, Math.round((Date.parse(today()) - Date.parse(s.from)) / 864e5))

export default function DaysSince() {
  const n = screen.narrow, signs = useRecords('./signs')
  const [open, setOpen] = useSaved('open', 's1')
  const [sure, setSure] = useState(false)
  const [draft, setDraft] = useState(null)
  const s = signs.get(open) ?? signs[0], days = s ? since(s) : 0, record = s ? Math.max(0, ...s.past) : 0, beat = days > record
  const reset = () => { if (!sure) { setSure(true); return } signs.put(s.id, { from: today(), past: [...s.past, days] }); setSure(false) }, undo = () => { const back = s.past.at(-1); signs.put(s.id, { from: new Date(Date.parse(s.from) - back * 864e5).toISOString().slice(0, 10), past: s.past.slice(0, -1) }) }
  const keep = () => { if (!draft?.what.trim()) return; setOpen(signs.add({ place: draft.place.trim() || 'This house', what: draft.what.trim(), from: today(-Math.min(30000, parseInt(draft.ago) || 0)), past: [] })); setDraft(null) }
  const W = n ? screen.width - 24 : Math.min(860, screen.width - 400), plate = n ? 86 : Math.min(190, W * 0.22), digits = String(days).padStart(3, '0').split('')
  const bolt = (x, y) => <Stack key={`${x}${y}`} x={x} y={y} w={14} h={14} radius={7} bg={{ from: '#f3f4f1', to: '#8e948b', angle: 140 }} border="#7b8178" align="center" justify="center"><Col w={8} h={1.5} bg="#60665d" /></Stack>
  const tall = n ? 404 : 588, big = s && (
    <Stack w={W} h={tall} radius={n ? 12 : 16} bg="surface" shadow={{ y: 10, blur: 26, color: '#00000038' }}>
      <Col x={0} y={0} w={W} h={tall} radius={n ? 12 : 16} border="#00704a" borderW={n ? 5 : 8} />
      <Col x={0} y={0} w={W} h={n ? 84 : 122} radius={[n ? 12 : 16, n ? 12 : 16, 0, 0]} bg="#00704a" align="center" justify="center" pad={[36, 0]}><Text size={n ? 30 : 56} weight={700} upper track={n ? 0.5 : 1} color="#ffffff" lines={1}>{s.place}</Text></Col>
      {[[14, 14], [W - 28, 14], [14, tall - 28], [W - 28, tall - 28]].map(([x, y]) => bolt(x, y))}
      <Col x={0} y={n ? 84 : 122} w={W} h={tall - (n ? 84 : 122)} align="center" justify="between" pad={[n ? 18 : 40, n ? 16 : 26]}>
        <Text size={n ? 19 : 30} weight={600} upper>has now gone</Text>
        <Row w="hug" gap={n ? 8 : 16}>{digits.map((d, i) => <Stack key={i} w={plate} h={plate * 1.28} radius={6} bg="#16201a" align="center" justify="center" border="#16201a"><Text size={plate * 1.24} weight={700} leading={1} color="#ffd21f">{d}</Text><Col x={0} y={plate * 0.64 - 1} w={plate} h={2} bg="#000000" /></Stack>)}</Row>
        <Text size={n ? 25 : 42} weight={700} upper align="center" leading={1.1}>{days === 1 ? 'day' : 'days'} without {s.what}</Text>
        <Row w="fill" justify="center" gap={8}><Text size={n ? 16 : 22} weight={600} color={beat ? 'accent' : 'muted'}>{!s.past.length ? 'No record yet' : beat ? `A new record. The old one was ${record} days` : `The record to beat is ${record} days`}</Text></Row>
      </Col>
    </Stack>)
  const all = s ? [...s.past, days] : [], most = Math.max(1, ...all), Side = n ? Col : Row
  return (
    <Side w="fill" minH={screen.height} align={n ? 'stretch' : 'center'} justify={n ? 'start' : 'center'} gap={n ? 20 : 44} pad={n ? 12 : 36}>
      {big ?? <Empty icon="shield" title="No signs yet">Put one up for something you would like to see less of.</Empty>}
      <Col w={n ? '100%' : 270} gap={20}>
        {s && <Col gap={8}><Button size="lg" wide kind={sure ? 'danger' : 'primary'} onPress={reset}>{sure ? 'Yes, back to nought' : 'It happened again'}</Button>{sure ? <Button wide kind="quiet" onPress={() => setSure(false)}>No, leave it</Button> : <Text color="muted" size="sm">Since {nice(s.from)}</Text>}</Col>}
        {s && <Col gap={8}><Text weight={600}>The runs so far</Text><Row gap={4} align="end" h={78}>{all.slice(-9).map((v, i, l) => <Col key={i} align="center" gap={3}><Text size="xs" color="muted">{v}</Text><Col w={22} h={Math.max(3, v / most * 54)} bg={i === l.length - 1 ? 'accent' : 'line'} /></Col>)}</Row>{days === 0 && s.past.length > 0 && <Text size="sm" underline onPress={undo}>It did not happen after all</Text>}</Col>}
        <Col gap={0}>
          {signs.map(x => <Row key={x.id} w="fill" minH={48} gap={10} border="line" borders="t" onPress={() => { setOpen(x.id); setSure(false) }} label={`${x.place}, ${x.what}`}><Text w={42} size="xl" weight={700} color={x.id === s?.id ? 'accent' : 'text'}>{since(x)}</Text><Text grow lines={1} weight={x.id === s?.id ? 700 : 400}>{x.what}</Text>{x.id === s?.id && <Icon name="trash" size={16} color="muted" label="Take it down" onPress={() => signs.remove(x.id)} />}</Row>)}
          {draft ? <Col gap={8} pad={[12, 0, 0, 0]} border="line" borders="t"><Input placeholder="This kitchen" label="Whose sign" value={draft.place} onChange={place => setDraft({ ...draft, place })} /><Input placeholder="a burnt pan" label="Without what" value={draft.what} onChange={what => setDraft({ ...draft, what })} onEnter={keep} /><Input type="number" placeholder="Days already" value={draft.ago} onChange={ago => setDraft({ ...draft, ago })} onEnter={keep} /><Row gap={8}><Button kind="primary" off={!draft.what.trim()} onPress={keep}>Put it up</Button><Button kind="quiet" onPress={() => setDraft(null)}>Never mind</Button></Row></Col>
            : <Row w="fill" h={48} gap={10} border="line" borders="t" onPress={() => setDraft({ place: '', what: '', ago: '' })} label="Another sign"><Icon name="plus" size={18} /><Text weight={600}>Another sign</Text></Row>}
        </Col>
      </Col>
    </Side>
  )
}
