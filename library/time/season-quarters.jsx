export const page = { title: 'Season quarters', icon: 'sun', about: 'The true four quarters of the year and what each is for', style: {
  dark: false, colors: { bg: '#f6f3ea', surface: '#ffffff', raised: '#e9e4d6', line: '#17171733', text: '#171717', muted: '#4b4a46', accent: '#171717', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 14, md: 17, lg: 20, xl: 30 }, radius: { control: 0, card: 0 } } }
export const samples = { './things': [{ q: 3, what: 'Swim in the sea once, for a minute', done: false }, { q: 3, what: 'Mend the blue coat', done: true }, { q: 3, what: 'Oranges, marmalade', done: false }, { q: 3, what: 'Stay up for the Ursids', done: false }, { q: 0, what: 'Bluebells at Hardcastle', done: false }, { q: 0, what: 'Sow the tomatoes', done: false }, { q: 1, what: 'Sleep outside', done: false }, { q: 1, what: 'Cherries, a whole kilo', done: false }, { q: 1, what: 'Night train', done: false }, { q: 2, what: 'Blackberry jam', done: true }, { q: 2, what: 'Walk the old railway', done: false }] }

const MONTHS = 'January February March April May June July August September October November December'.split(' '), cosd = d => Math.cos(d * Math.PI / 180)
// Meeus: the mean moment of each equinox and solstice, then the pull of the moon and planets.
const MEAN = [[2451623.80984, 365242.37404, 0.05169, -0.00411], [2451716.56767, 365241.62603, 0.00325, 0.00888], [2451810.21715, 365242.01767, -0.11575, 0.00337], [2451900.05952, 365242.74049, -0.06223, -0.00823]]
const PULL = [[485, 324.96, 1934.136], [203, 337.23, 32964.467], [199, 342.08, 20.186], [182, 27.85, 445267.112], [156, 73.14, 45036.886], [136, 171.52, 22518.443], [77, 222.54, 65928.934], [74, 296.72, 3034.906], [70, 243.58, 9037.513], [58, 119.81, 33718.147], [52, 297.17, 150.678], [50, 21.02, 2281.226]]
const turn = (y, q) => { const k = (y - 2000) / 1000, j = MEAN[q].reduce((a, c, i) => a + c * k ** i, 0), T = (j - 2451545) / 36525, w = 35999.373 * T - 2.47; return (j + 0.00001 * PULL.reduce((a, [c, b, r]) => a + c * cosd(b + r * T), 0) / (1 + 0.0334 * cosd(w) + 0.0007 * cosd(2 * w)) - 2440587.5) * 864e5 - 69000 }
const FIELD = [['#b9d94a', '#17301a', '#f7f0d2'], ['#ffc928', '#4a1c00', '#ff5a36'], ['#c8552b', '#fff0dc', '#f3b53f'], ['#bcd6e6', '#12284a', '#fffdf5']], NAMES = ['Spring', 'Summer', 'Autumn', 'Winter'], TURNS = ['March equinox', 'June solstice', 'September equinox', 'December solstice']

export default function SeasonQuarters() {
  const n = screen.narrow, things = useRecords('./things'), t = useNow(60000), y = new Date(t).getFullYear()
  const [south, setSouth] = useSaved('south', false)
  const [open, setOpen] = useState(null)
  const [what, setWhat] = useState('')
  const turns = useMemo(() => [-1, 0, 1].flatMap(k => [0, 1, 2, 3].map(q => ({ q, t: turn(y + k, q) }))), [y])
  const here = turns.reduce((a, x, i) => x.t <= t ? i : a, 0), four = [0, 1, 2, 3].map(k => ({ ...turns[here + k], end: turns[here + k + 1].t })), sel = open ?? 0
  const season = q => south ? (q + 2) % 4 : q, when = ms => { const d = new Date(ms); return { day: `${d.getDate()} ${MONTHS[d.getMonth()]}`, time: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` } }
  const add = q => { if (what.trim()) { things.add({ q, what: what.trim(), done: false }); setWhat('') } }
  const H = screen.height, slim = 150
  const field = (f, i) => {
    const q = season(f.q), [bg, ink, disc] = FIELD[q], big = i === sel, list = things.where({ q }), a = when(f.t), days = Math.round((f.end - f.t) / 864e5), gone = Math.floor((t - f.t) / 864e5), left = Math.ceil((f.end - t) / 864e5), W = big ? (n ? screen.width : screen.width - slim * 3) : (n ? screen.width : slim), h = n ? (big ? undefined : 92) : H
    // The disc stands as high as the sun does at noon that season, and sinks as far as the season has gone.
    const r = n ? 42 : 150, up = [0.5, 0.3, 0.52, 0.74][q]
    return (
      <Stack key={f.q} w={W} h={h} minH={n && big ? H - 276 : undefined} bg={bg} color={ink} clip motion="smooth" onPress={big ? undefined : () => { setOpen(i); setWhat('') }} label={big ? undefined : `Open ${NAMES[q]}`}>
        <Draw x={0} y={0} w={W} h={n ? (big ? 200 : 92) : H}>{big ? <Circle cx={n ? W - 62 : W - r - 50} cy={n ? 64 : H * up} r={r} fill={disc} motion="smooth" /> : <Circle cx={n ? W - 60 : W / 2} cy={n ? 46 : H * up} r={n ? 26 : 42} fill={disc} />}{big && i === 0 && <Rect x={0} y={0} w={n ? W * gone / days : 10} h={n ? 8 : H * gone / days} fill={ink} />}</Draw>
        {big ? <Col w="fill" h={n ? undefined : H} pad={n ? [20, 26, 22, 20] : [40, 48, 40, 48]} gap={n ? 16 : 22} color={ink}>
          <Col gap={2}><Text size={n ? 52 : 116} weight={700} leading={1} track={n ? -1 : -4} color={ink}>{NAMES[q]}</Text><Text size={n ? 17 : 21} color={ink}>{i === 0 ? `${left} days left of ${days}` : `Begins in ${Math.ceil((f.t - t) / 864e5)} days, lasts ${days}`}</Text><Text color={ink}>{TURNS[f.q]}, {a.day} at {a.time}</Text></Col>
          <Space />
          <Col w={n ? '100%' : 340} gap={0}>{list.map(x => <Row key={x.id} w="fill" minH={42} gap={12} border={ink + '55'} borders="t"><Row grow gap={12} onPress={() => things.put(x.id, { done: !x.done })} label={`${x.done ? 'Not done' : 'Done'}: ${x.what}`}><Col w={16} h={16} radius={8} border={ink} borderW={2} bg={x.done ? ink : bg} /><Text grow color={ink} strike={x.done} opacity={x.done ? 0.7 : 1}>{x.what}</Text></Row><Icon name="close" size={15} color={ink} label={`Remove ${x.what}`} onPress={() => things.remove(x.id)} /></Row>)}
            <Row w="fill" h={48} gap={12} border={ink} borders="tb" borderW={2}><Entry grow size={17} color={ink} label={`Another thing for ${NAMES[q]}`} placeholder={`Only in ${NAMES[q].toLowerCase()}`} value={what} onChange={setWhat} onEnter={() => add(q)} /><Icon name="plus" size={19} color={ink} label="Add" onPress={() => add(q)} /></Row></Col>
          <Text size="sm" underline color={ink} onPress={() => setSouth(!south)}>{south ? 'Southern half of the world' : 'Northern half of the world'}</Text>
        </Col> : n ? <Col w="fill" h={92} pad={[20, 0]} justify="center" gap={0}><Text size={26} weight={700} color={ink} leading={1.15}>{NAMES[q]}</Text><Text size="sm" color={ink}>{a.day}</Text></Col>
          : <Col w={slim} h={H} pad={[18, 40]} justify="between" gap={0}><Text size={25} weight={700} color={ink}>{NAMES[q]}</Text><Col gap={0}><Text weight={600} color={ink}>{a.day}</Text><Text size="sm" color={ink}>{list.length} {list.length === 1 ? 'thing' : 'things'}</Text></Col></Col>}
      </Stack>)
  }
  const Side = n ? Col : Row
  return <Side w="fill" minH={H} gap={0} align="stretch">{four.map(field)}</Side>
}
