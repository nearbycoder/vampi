export const page = { title: 'Line Four', icon: 'hammer', about: 'A steelworks that runs while you are away', style: {
  dark: false, colors: { bg: '#e4e2dc', surface: '#f1efea', raised: '#d6d3cb', line: '#b9b5aa', text: '#1d1f21', muted: '#66655f', accent: '#ff5a1f', onAccent: '#1d0a02', good: '#2d7d46' },
  fonts: { body: 'condensed', title: 'black' }, radius: { control: 0, card: 0 } } }

// Each station takes what the one before made. Rates are pieces a second at level 1; the slowest station sets the pace.
const STATIONS = [
  { name: 'Mine', makes: 'ore', needs: 0, rate: 1.0, cost: 12, up: 1.15 },
  { name: 'Furnace', makes: 'iron', needs: 2, rate: 0.5, cost: 20, up: 1.16 },
  { name: 'Mill', makes: 'plate', needs: 2, rate: 0.25, cost: 34, up: 1.17 },
  { name: 'Dock', makes: 'sold', needs: 1, rate: 0.3, cost: 28, up: 1.16 },
]
const ORDERS = ['Bridge at Leith', 'Harbour cranes', 'Night ferry', 'Rail to the north', 'Opera roof', 'Ice breaker', 'Dam gates', 'Telescope dome', 'City ring line', 'Sea wall']
const first = () => ({ at: now(), money: 40, level: [1, 1, 1, 1], stock: [6, 0, 0], order: 0, sent: 0, total: 0, heat: 0 })
const rate = (w, i) => STATIONS[i].rate * w.level[i] * 2 ** [10, 25, 50, 100, 150, 200].filter(m => w.level[i] >= m).length * (i === 1 && w.heat > 0 ? 3 : 1)
const price = w => 9 * 1.35 ** w.order, size = k => Math.round(20 * 2.6 ** k), prize = k => Math.round(120 * 3.6 ** k), cost = (w, i, l = w.level[i]) => Math.ceil(STATIONS[i].cost * STATIONS[i].up ** (l - 1) * (l > 1 ? 1 : 0.8))
const say = v => (v < 1000 ? String(Math.floor(v)) : v < 1e6 ? (v / 1e3).toFixed(v < 1e4 ? 2 : 1) + 'k' : v < 1e9 ? (v / 1e6).toFixed(2) + 'M' : v < 1e12 ? (v / 1e9).toFixed(2) + 'B' : (v / 1e12).toFixed(2) + 'T')
const room = (w, i) => 40 + w.level[i] * 20

function run(w, s) {
  w.stock = [...w.stock]; w.heat = Math.max(0, w.heat - s)
  w.stock[0] = Math.min(room(w, 0), w.stock[0] + rate(w, 0) * s)
  for (const i of [1, 2]) { const k = Math.max(0, Math.min(rate(w, i) * s, w.stock[i - 1] / STATIONS[i].needs, room(w, i) - w.stock[i])); w.stock[i - 1] -= k * STATIONS[i].needs; w.stock[i] += k }
  const k = Math.min(rate(w, 3) * s, w.stock[2]); w.stock[2] -= k; w.money += k * price(w); w.sent += k; w.total += k
  if (w.sent >= size(w.order)) { w.sent -= size(w.order); w.money += prize(w.order); w.order += 1; w.news = { t: now(), order: w.order - 1 } }
}
// Catches up with the clock: a short step while the page is open, up to eight hours after a pause.
function wake(o) {
  const w = { ...o, news: o.news }, gone = Math.max(0, Math.min(8 * 3600, (now() - w.at) / 1000)), n = Math.min(300, Math.ceil(gone / 0.25)), had = w.money
  for (let i = 0; i < n; i++) run(w, gone / n)
  if (gone > 120) w.away = { min: Math.round(gone / 60), made: w.money - had }
  w.at = now(); return w
}

function Machine({ i, on, t, hot }) {
  const a = on ? t : 0, turn = (x, y, r, k) => `M${x - Math.cos(a * k) * r} ${y - Math.sin(a * k) * r}L${x + Math.cos(a * k) * r} ${y + Math.sin(a * k) * r}M${x - Math.sin(a * k) * r} ${y + Math.cos(a * k) * r}L${x + Math.sin(a * k) * r} ${y - Math.cos(a * k) * r}`
  if (i === 0) return <><Path d="M52 96L74 26H88L110 96M62 64H100M68 44H94M56 82L100 64M106 82L62 64" stroke="text" strokeW={5} /><Circle cx={81} cy={24} r={13} fill="bg" stroke="text" strokeW={5} /><Path d={turn(81, 24, 11, 1.6)} stroke="text" strokeW={2.5} /><Path d={`M81 37V${70 + Math.sin(a * 1.6) * 16}`} stroke="text" strokeW={2} /><Rect x={74} y={68 + Math.sin(a * 1.6) * 16} w={14} h={13} fill="accent" /></>
  if (i === 1) return <><Path d="M50 96V58L62 30H98L110 58V96Z" fill="text" /><Rect x={70} y={6} w={20} h={26} fill="text" /><Path d="M66 96V74a14 14 0 0 1 28 0V96Z" fill={hot ? '#ffd23f' : 'accent'} /><Path d={`M72 96q${4 + Math.sin(a * 5) * 3} -16 8 -22q${2 + Math.cos(a * 4) * 3} 10 8 22z`} fill={hot ? '#fff3c4' : '#ffb38f'} /><Path d="M58 52H102" stroke="bg" strokeW={3} /></>
  if (i === 2) return <><Rect x={46} y={22} w={68} h={10} fill="text" /><Path d="M54 32V96M106 32V96" stroke="text" strokeW={9} cap="butt" />{[48, 80].map(y => <Fragment key={y}><Circle cx={80} cy={y} r={15} fill="surface" stroke="text" strokeW={5} /><Path d={turn(80, y, 9, y === 48 ? 3 : -3)} stroke="text" strokeW={2.5} /></Fragment>)}<Rect x={40} y={62} w={80} h={5} fill="accent" /></>
  return <><Path d="M60 96V18H122M60 34L78 18M52 96H70" stroke="text" strokeW={7} cap="butt" /><Path d={`M${100 + Math.sin(a) * 10} 20V${48 + Math.sin(a * 2) * 8}`} stroke="text" strokeW={2} /><Path d={[0, 7, 14].map(y => `M${84 + Math.sin(a) * 10} ${50 + Math.sin(a * 2) * 8 + y}h32`).join('')} stroke="accent" strokeW={5} cap="butt" /></>
}

export default function LineFour() {
  const [saved, setSaved] = useSaved('works', null)
  const [w, setW] = useState(() => wake(saved ?? first()))
  const [t, setT] = useState(0), small = screen.narrow
  useInterval(() => { setW(wake); setT(v => v + 0.1) }, 100)
  useInterval(() => setSaved(w), 4000)
  const buy = i => setW(o => { const n = wake(o), c = cost(n, i); if (n.money < c) return n; n.money -= c; n.level = n.level.with(i, n.level[i] + 1); return n })
  const stoke = () => setW(o => ({ ...wake(o), heat: Math.min(20, o.heat + 4) }))
  ;['1', '2', '3', '4'].forEach((k, i) => useKey(k, () => buy(i))); useKey('space', stoke)
  const flow = [rate(w, 0) / 4, rate(w, 1) / 2, rate(w, 2), rate(w, 3)], slow = flow.indexOf(Math.min(...flow)), working = [w.stock[0] < room(w, 0), w.stock[0] > 0.5 && w.stock[1] < room(w, 1), w.stock[1] > 0.5 && w.stock[2] < room(w, 2), w.stock[2] > 0.05]
  const earn = Math.min(...flow) * price(w), fresh = w.news && now() - w.news.t < 6000
  const Buy = ({ i }) => { const c = cost(w, i), can = w.money >= c; return <Row w="fill" h={46} pad={[14, 0]} justify="between" bg={can ? 'text' : 'raised'} onPress={() => buy(i)} label={`Improve ${STATIONS[i].name}`}><Text size={17} color={can ? 'bg' : 'muted'}>Improve</Text><Text size={19} weight={600} color={can ? 'bg' : 'muted'}>{say(c)}</Text></Row> }
  const facts = i => `Level ${w.level[i]}, ${rate(w, i) < 10 ? rate(w, i).toFixed(2) : say(rate(w, i))} ${STATIONS[i].makes === 'sold' ? 'shipped' : STATIONS[i].makes} a second`
  const Pile = ({ i }) => <Col gap={5} w="fill"><Row w="fill" justify="between"><Text size={15} color="muted">{['Ore', 'Iron', 'Plate'][i]}</Text><Text size={15}>{`${Math.floor(w.stock[i])} of ${room(w, i)}`}</Text></Row><Row w="fill" h={6} bg="raised"><Col w={`${Math.min(100, w.stock[i] / room(w, i) * 100)}%`} h={6} bg={w.stock[i] > room(w, i) * 0.95 ? 'accent' : 'text'} /></Row></Col>
  const order = <Col gap={7} w={small ? 'fill' : 400}><Row w="fill" justify="between" align="end"><Text size={small ? 17 : 20} weight={600} lines={1}>{ORDERS[w.order % 10]}</Text><Text size={16} color="muted">{`${say(w.sent)} of ${say(size(w.order))} plates`}</Text></Row><Row w="fill" h={14} border="text" borderW={2}><Col h={10} w={`${w.sent / size(w.order) * 100}%`} bg="accent" /></Row><Text size={15} color="muted">{fresh ? `${ORDERS[w.news.order % 10]} is finished. Plates now sell for ${say(price(w))}` : `Pays ${say(prize(w.order))} when it is finished, and a better price after it`}</Text></Col>
  const head = <Col gap={0}><Text size={small ? 58 : 104} font="black" leading={0.95}>{say(w.money)}</Text><Text size={small ? 15 : 18} color="muted">{w.away && t < 12 && w.away.made > 1 ? `The line made ${say(w.away.made)} in the ${w.away.min} minutes you were away` : `About ${say(earn)} a second. ${STATIONS[slow].name} is the slowest`}</Text></Col>
  const fire = <Button kind="primary" icon="flame" onPress={stoke}>{w.heat > 0 ? `Stoked for ${Math.ceil(w.heat)} s` : 'Stoke the furnace'}</Button>
  if (small) return (
    <Col w="fill" minH={screen.height} pad={16} gap={12} justify="between">
      {head}{order}
      {STATIONS.map((q, i) => <Row key={i} w="fill" gap={12} borders="t" border="text" borderW={2} pad={[0, 8]} align="center"><Draw w={92} h={74} view={[124, 100]}><Machine i={i} on={working[i]} t={t} hot={w.heat > 0} /></Draw><Col grow gap={6}><Text size={18} weight={600}>{q.name}<Text size={15} weight={400} color={i === slow ? '#b8380a' : 'muted'}>{`  ${i === slow ? 'slowest, ' : ''}level ${w.level[i]}`}</Text></Text>{i < 3 ? <Pile i={i} /> : <Text size={15} color="muted">{`Sells at ${say(price(w))}`}</Text>}</Col><Row w={92} h={46} justify="center" bg={w.money >= cost(w, i) ? 'text' : 'raised'} onPress={() => buy(i)} label={`Improve ${q.name}`}><Text size={19} weight={600} color={w.money >= cost(w, i) ? 'bg' : 'muted'}>{say(cost(w, i))}</Text></Row></Row>)}
      {fire}
    </Col>
  )
  const full = screen.width - 68, q = full / 1132, items = (k, on) => Array.from({ length: 5 }, (_, i) => `M${283 * k + 142 + ((i * 56 + (on ? t * 46 : 0)) % 283)} 186h${k === 2 ? 24 : 12}`).join('')
  return (
    <Col w="fill" minH={screen.height} pad={[34, 30]} justify="between">
      <Row w="fill" justify="between" align="start">{head}{order}</Row>
      <Col w="fill" gap={26}>
        <Stack w={full} h={214 * q}>
          <Draw x={0} y={0} w={full} h={214 * q} view={[1132, 214]}>
            {[0, 1, 2].map(k => <Path key={k} d={items(k, working[k + 1])} stroke={k ? 'accent' : 'text'} strokeW={k === 0 ? 11 : 8} cap="butt" />)}
            <Path d="M0 195H1132" stroke="text" strokeW={5} cap="butt" /><Path d={Array.from({ length: 41 }, (_, i) => `M${i * 28 + 6} 205h.01`).join('')} stroke="text" strokeW={9} />
          </Draw>
          {STATIONS.map((_, i) => <Draw key={i} x={(283 * i + 8) * q} y={0} w={236 * q} h={193 * q} view={[122, 100]}><Machine i={i} on={working[i]} t={t} hot={w.heat > 0} /></Draw>)}
        </Stack>
        <Grid w="fill" cols={4} gap={36}>{STATIONS.map((q, i) => <Col key={i} gap={12} justify="between"><Col gap={2}><Text size={26} weight={600}>{q.name}</Text><Text size={16} color={i === slow ? '#b8380a' : 'muted'}>{facts(i)}</Text></Col>{i < 3 ? <Pile i={i} /> : <Text size={16}>{`Each plate brings ${say(price(w))}`}</Text>}<Buy i={i} /></Col>)}</Grid>
      </Col>
      <Row w="fill" justify="between">{fire}<Text size={16} color="muted">Keys 1 to 4 improve a station, space stokes. Rates double at levels 10, 25, 50 and 100.</Text></Row>
    </Col>
  )
}
