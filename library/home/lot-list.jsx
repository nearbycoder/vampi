export const page = { title: 'Lot list', icon: 'home', about: 'Everything worth insuring, as a sale catalogue', style: {
  dark: false, colors: { bg: '#fcfbf8', surface: '#ffffff', raised: '#f0ede5', line: '#1a1a1a', text: '#1a1a1a', muted: '#6a665d', accent: '#8c1c13', onAccent: '#ffffff', bad: '#a8321f' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 0, card: 0 }, sizes: { sm: 14, md: 16, lg: 19 } } }
const lot = (name, room, paid, year, keeps, note, proof) => ({ name, room, paid, year, keeps, note, proof })
export const samples = { './lots': [
  lot('Upright piano, walnut', 'Living room', 4200, 2011, 'holds', 'Serial 148 220, restrung 2019', true), lot('Road bicycle, steel', 'Hall', 1850, 2021, 'wears', 'Frame no. on the bottom bracket', true), lot('Laptop, 14 inch', 'Study', 2100, 2024, 'fades', 'Bought for work, own money', true),
  lot('Grandmother’s ring', 'Bedroom', 1600, 1998, 'grows', 'Sapphire, two small diamonds', false), lot('Oak dining table, eight chairs', 'Kitchen', 3100, 2016, 'wears', '', true), lot('Camera and three lenses', 'Study', 2750, 2020, 'fades', '35, 50 and 85 mm', false), lot('Washing machine', 'Cellar', 780, 2022, 'fades', '', true), lot('Etching, harbour at dusk', 'Living room', 650, 2008, 'grows', 'Numbered 14 of 60, signed', false)] }
// What a year does to the value: the way insurers count, roughly.
const KEEPS = { fades: ['Loses value fast', 0.8], wears: ['Wears slowly', 0.93], holds: ['Keeps its value', 1], grows: ['Gains value', 1.03] }
const YEAR = +today().slice(0, 4), worth = l => Math.round(l.paid * Math.max(0.1, KEEPS[l.keeps][1] ** Math.max(0, YEAR - l.year)) / 10) * 10
const money = n => '€' + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ' ')

function Lot({ l, no, onPress }) {
  return (
    <Row w="fill" gap={screen.narrow ? 14 : 22} align="start" pad={[0, 18]} border="line" borders="t" onPress={onPress} label={`Lot ${no}, ${l.name}`}>
      <Text font="didone" size={screen.narrow ? 32 : 44} leading={1} w={screen.narrow ? 42 : 62}>{no}</Text>
      <Col grow gap={3}>
        <Text size="lg" weight={600} leading={1.2}>{l.name}</Text>
        <Text italic color="muted">{l.room}, {l.year}{l.note ? `. ${l.note}` : ''}</Text>
        {!l.proof && <Text size="sm" color="accent">No receipt or photograph</Text>}
      </Col>
      <Col align="end" gap={2}><Text size="lg">{money(worth(l))}</Text><Text size="sm" color="muted">paid {money(l.paid)}</Text></Col>
    </Row>
  )
}

export default function LotList() {
  const lots = useRecords('./lots')
  const [room, setRoom] = useState('')
  const [cover, setCover] = useSaved('cover', 15000)
  const [form, setForm] = useState(null)
  const rooms = [...new Set(lots.map(l => l.room))].sort(), shown = lots.filter(l => !room || l.room === room), sum = lots.reduce((a, l) => a + worth(l), 0), bare = lots.filter(l => !l.proof), here = shown.reduce((a, l) => a + worth(l), 0)
  const set = (k, v) => setForm({ ...form, [k]: v }), save = () => {
    const { id, ...l } = form, clean = { ...l, name: l.name.trim(), room: l.room.trim() || 'Somewhere', paid: Math.max(0, +l.paid || 0), year: Math.min(YEAR, Math.max(1700, Math.round(+l.year) || YEAR)) }
    if (!clean.name) return
    if (id) lots.put(id, clean); else lots.add(clean)
    setForm(null)
  }
  const half = Math.ceil(shown.length / 2), sides = screen.narrow ? [shown] : [shown.slice(0, half), shown.slice(half)]
  return (
    <Col w="fill" align="center" pad={screen.narrow ? [18, 28] : [60, 52]}>
      <Col w="fill" maxW={1120} gap={screen.narrow ? 24 : 36}>
        <Row w="fill" align="end" gap={30}>
          <Col grow gap={0}>
            <Text font="didone" size={screen.narrow ? 58 : 124} leading={1.2} track={-2} color={sum > cover ? 'accent' : 'text'}>{money(sum)}</Text>
            <Text size={screen.narrow ? 16 : 21}>{lots.length} lot{lots.length === 1 ? '' : 's'} in this house. {sum > cover ? `The policy covers ${money(cover)}, which leaves ${money(sum - cover)} uninsured.` : `The policy covers ${money(cover)}, so all of it is insured.`}</Text>
          </Col>
          {!screen.narrow && <Button size="lg" kind="primary" onPress={() => setForm({ name: '', room, paid: '', year: YEAR, keeps: 'wears', note: '', proof: false })}>Add a lot</Button>}
        </Row>
        <Row w="fill" gap={screen.narrow ? 14 : 22} wrap>
          {['', ...rooms].map(r => <Text key={r} underline={r === room} weight={r === room ? 600 : 400} color={r === room ? 'text' : 'muted'} onPress={() => setRoom(r)}>{r || 'The whole house'}</Text>)}
          {!screen.narrow && <Space />}
          {room !== '' && <Text italic>{money(here)} in here</Text>}
        </Row>
        {screen.narrow && <Button wide size="lg" kind="primary" onPress={() => setForm({ name: '', room, paid: '', year: YEAR, keeps: 'wears', note: '', proof: false })}>Add a lot</Button>}
        <Grid cols={screen.narrow ? 1 : 2} gap={[56, 0]}>
          {sides.map((side, i) => <Col key={i} gap={0}>{side.map(l => <Lot key={l.id} l={l} no={lots.findIndex(x => x.id === l.id) + 1} onPress={() => setForm({ ...l, paid: String(l.paid), year: String(l.year) })} />)}</Col>)}
        </Grid>
        {!lots.length && <Text size={26} italic color="muted">An empty catalogue. Start with whatever you would grab first.</Text>}
        <Row w="fill" gap={20} wrap border="line" borders="t" pad={[0, 18]}>
          <Text grow minW={260}>{bare.length ? `Find proof for ${bare.length === 1 ? 'one lot' : `${bare.length} lot${bare.length === 1 ? '' : 's'}`}: ${bare.map(l => l.name.split(',')[0]).join(', ')}.` : 'Every lot has a receipt or a photograph.'}</Text>
          <Row gap={12}><Text>Policy covers</Text><Stepper value={cover} min={1000} step={1000} onChange={setCover} /></Row>
        </Row>
      </Col>
      {form && (
        <Dialog w={480} title={form.id ? `Lot ${lots.findIndex(x => x.id === form.id) + 1}` : 'A new lot'} onClose={() => setForm(null)} actions={<>
          {form.id && <Button kind="danger" onPress={() => { lots.remove(form.id); setForm(null) }}>Strike it out</Button>}<Space /><Button kind="primary" onPress={save}>Save</Button></>}>
          <Field label="What it is" value={form.name} onChange={v => set('name', v)} placeholder="Wall clock, brass" />
          <Row w="fill" gap={12}><Field grow label="Room" value={form.room} onChange={v => set('room', v)} placeholder="Hall" /><Field w={96} label="Bought in" type="number" value={String(form.year)} onChange={v => set('year', v)} /><Field w={104} label="Paid, €" type="number" value={form.paid} onChange={v => set('paid', v)} /></Row>
          <Field label="Marks and numbers" value={form.note} onChange={v => set('note', v)} placeholder="Serial number, signature" />
          <Row w="fill" gap={12}><Select value={form.keeps} options={Object.entries(KEEPS).map(([value, [label]]) => ({ value, label }))} onChange={v => set('keeps', v)} /><Space /><Row gap={10} onPress={() => set('proof', !form.proof)} label="Proof"><Stack w={20} h={20} border="line" borderW={1.5} align="center" justify="center">{form.proof && <Icon name="check" size={15} />}</Stack><Text>Receipt or photo kept</Text></Row></Row>
        </Dialog>
      )}
    </Col>
  )
}
