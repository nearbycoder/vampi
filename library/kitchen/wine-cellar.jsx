export const page = { title: 'Cellar', icon: 'wine', about: 'What lies below, and when to open it', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f4f1f2', line: '#d9d3d5', text: '#141012', muted: '#746a6e', accent: '#6d0f2b', onAccent: '#ffffff', bad: '#a8321f' },
  fonts: { body: 'didone', title: 'didone' }, radius: { control: 0, card: 0 }, sizes: { md: 16, sm: 14, xs: 12 } } }
export const samples = { './wines': [
  { name: 'Barolo Rocca Nera', maker: 'Fratelli Ansaldi', region: 'Piedmont', year: 2013, from: 2023, to: 2038, left: 4, price: 78 }, { name: 'Barbaresco San Lupo', maker: 'Cascina Verri', region: 'Piedmont', year: 2017, from: 2025, to: 2036, left: 6, price: 52 },
  { name: 'Chablis Les Aubiers', maker: 'Domaine Marchais', region: 'Burgundy', year: 2020, from: 2023, to: 2030, left: 3, price: 46 }, { name: 'Gevrey-Chambertin', maker: 'Domaine Rosier-Blanc', region: 'Burgundy', year: 2019, from: 2026, to: 2037, left: 5, price: 69 },
  { name: 'Riesling Kabinett', maker: 'Weingut Altenau', region: 'Mosel', year: 2021, from: 2023, to: 2041, left: 8, price: 24 }, { name: 'Cedar Terrace red', maker: 'Domaine Nassif', region: 'Bekaa', year: 2001, from: 2009, to: 2025, left: 1, price: 58 },
  { name: 'Viña Alborán Reserva', maker: 'Bodegas Ortueta', region: 'Rioja', year: 2011, from: 2022, to: 2036, left: 6, price: 39 }, { name: 'Brunello di Montalcino', maker: 'Podere Falcino', region: 'Tuscany', year: 2020, from: 2028, to: 2042, left: 6, price: 61 }] }

const YEAR = +today().slice(0, 4), FIRST = 2020, LAST = 2045
const state = w => YEAR < w.from ? 'keep' : YEAR > w.to ? 'past' : w.to - YEAR <= 3 ? 'soon' : 'ready'
const WORD = { keep: w => `from ${w.from}`, ready: () => 'open now', soon: w => `drink by ${w.to}`, past: () => 'past its best' }

function Window({ w }) {
  const on = state(w)
  return (
    <Draw w="fill" h={26} label={`Drink ${w.from} to ${w.to}`}>{({ w: wide }) => {
      const x = y => Math.max(0, Math.min(1, (y - FIRST) / (LAST - FIRST))) * wide
      return <><Line x1={0} y1={13} x2={wide} y2={13} stroke="line" strokeW={1} /><Rect x={x(w.from)} y={10} w={Math.max(4, x(w.to) - x(w.from))} h={6} fill={on === 'keep' ? 'line' : 'accent'} /><Line x1={x(YEAR)} y1={3} x2={x(YEAR)} y2={23} stroke="text" strokeW={1} /></>
    }}</Draw>
  )
}
function Edit({ wines, w, onClose }) {
  const [d, setD] = useState(w ?? { name: '', maker: '', region: '', year: YEAR - 3, from: YEAR + 2, to: YEAR + 12, left: 6, price: 30 })
  const words = k => v => setD({ ...d, [k]: v }), num = k => v => setD({ ...d, [k]: parseInt(v) || 0 })
  const ok = d.name.trim() && d.region.trim()
  return (
    <Dialog title={w ? 'This wine' : 'Lay down a wine'} onClose={onClose} w={500} actions={<>{w && <Button kind="danger" onPress={() => { wines.remove(w.id); onClose() }}>Remove</Button>}<Button kind="primary" off={!ok} onPress={() => { w ? wines.put(w.id, d) : wines.add(d); onClose() }}>Save</Button></>}>
      <Input placeholder="Wine" value={d.name} onChange={words('name')} /><Input placeholder="Maker" value={d.maker} onChange={words('maker')} /><Input placeholder="Region" value={d.region} onChange={words('region')} />
      <Grid cols={screen.narrow ? 2 : 5} gap={10}>{[['year', 'Vintage'], ['from', 'Open from'], ['to', 'Until'], ['left', 'Bottles'], ['price', 'Each, €']].map(([k, l]) => <Field key={k} label={l} type="number" value={String(d[k])} onChange={num(k)} />)}</Grid>
    </Dialog>
  )
}
export default function Cellar() {
  const wines = useRecords('./wines'), small = screen.narrow
  const [show, setShow] = useSaved('show', 'all')
  const [edit, setEdit] = useState(null)
  const have = wines.filter(w => w.left > 0), bottles = have.reduce((a, w) => a + w.left, 0), worth = have.reduce((a, w) => a + w.left * w.price, 0)
  const fits = w => show === 'all' ? true : show === 'open' ? w.left > 0 && state(w) !== 'keep' : show === 'wait' ? w.left > 0 && state(w) === 'keep' : w.left < 1
  const all = wines.filter(fits), shown = all.slice(0, 200), regions = [...new Set(shown.map(w => w.region))].sort()
  return (
    <Col w="fill" align="center" pad={small ? [22, 30] : [56, 52]} gap={small ? 30 : 48}>
      {edit && <Edit wines={wines} w={wines.get(edit)} onClose={() => setEdit(null)} />}
      <Row w="fill" maxW={1080} align="end" gap={24} wrap={small}>
        <Text size={small ? 64 : 116} leading={0.86} weight={400} track={-3} grow={!small}>Cellar</Text>
        <Col w={small ? 'fill' : 'hug'} align={small ? 'start' : 'end'} gap={2}><Text size={24} italic>{bottles} {bottles === 1 ? 'bottle' : 'bottles'}</Text><Text color="muted">{have.length} wines, worth €{worth.toLocaleString('en')}</Text></Col>
      </Row>
      <Col w="fill" maxW={1080} gap={0}>
        <Row w="fill" gap={small ? 16 : 30} pad={[0, 12]} border="text" borders="tb">
          {[['all', 'All'], ['open', 'Ready'], ['wait', 'Keeping'], ['gone', 'Drunk']].map(([k, l]) => <Row key={k} minH={32} onPress={() => setShow(k)}><Text italic={show === k} size={18} color={show === k ? 'accent' : 'muted'}>{l}</Text></Row>)}
          <Space /><Row minH={32} gap={6} onPress={() => setEdit('new')} label="Lay down a wine"><Icon name="plus" size={16} color="accent" />{!small && <Text size={18} color="accent">Lay down</Text>}</Row>
        </Row>
        {all.length > 200 && <Text color="muted">The first 200 of {all.length}</Text>}
        {regions.map(r => (
          <Grid key={r} w="fill" cols={small ? 1 : [170, 'fill']} gap={small ? 4 : 24} pad={[0, small ? 22 : 24]} border="line" borders="b">
            <Text italic size={small ? 24 : 22} color="accent">{r}</Text>
            <Col gap={small ? 24 : 18}>{shown.filter(w => w.region === r).sort((a, b) => a.year - b.year).map(w => {
              const words = <Col grow gap={0} onPress={() => setEdit(w.id)} label={`Change ${w.name}`}><Text size={small ? 19 : 21} leading={1.25} color={w.left ? 'text' : 'muted'}>{w.name}</Text><Text size="sm" color="muted">{w.maker}, €{w.price}</Text></Col>
              const span = <Col w={small ? 'fill' : 210} grow={small} gap={0}><Window w={w} /><Text size="xs" italic color={state(w) === 'keep' ? 'muted' : 'accent'}>{WORD[state(w)](w)}</Text></Col>
              const count = <Row w={small ? 'hug' : 128} justify="end" gap={0}><Button kind="quiet" size="sm" icon="minus" label={`Drink one ${w.name}`} off={w.left < 1} onPress={() => wines.put(w.id, { left: w.left - 1 })} /><Text size={24} w={34} align="center">{w.left}</Text><Button kind="quiet" size="sm" icon="plus" label={`Add one ${w.name}`} onPress={() => wines.put(w.id, { left: w.left + 1 })} /></Row>
              return small ? <Col key={w.id} gap={4}><Row w="fill" gap={14} align="start"><Text size={19} w={48} color="muted">{w.year}</Text>{words}</Row><Row w="fill" gap={14} pad={[0, 0, 0, 62]}>{span}{count}</Row></Col>
                : <Row key={w.id} w="fill" gap={24}><Text size={21} w={54} color="muted">{w.year}</Text>{words}{span}{count}</Row>
            })}</Col>
          </Grid>))}
        {!shown.length && <Col pad={[0, 70]} align="center"><Text italic size={22} color="muted">{show === 'gone' ? 'Nothing emptied yet' : 'No wine here'}</Text></Col>}
      </Col>
    </Col>
  )
}
