export const page = { title: 'Great circle', icon: 'globe', about: 'A globe to turn, and the true distance of a trip', style: {
  dark: false, colors: { bg: '#e8e6e1', surface: '#f7f6f3', raised: '#dbd8d0', line: '#bdb9ae', text: '#161616', muted: '#66635b', accent: '#ff4d00', onAccent: '#ffffff', bad: '#c02a10' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 2, card: 2 } } }
// Where there is land, a dot for every 3 degrees: each row is 120 bits, from 78 north down.
const LAND = '0000192fc7fff80000002003800000 000018bcc07ff800000201fff41000 03c003cbf83fe0000c0037ffffff80 7800000051c07fff80300800000000 03ffffffbc1c0600effffffffffffe 07fffff8300c0003dfffffffffff5c 0083fff83a000022cfffffffffe040 0000fffe3f0000209fffffffff80c0 00007fffbf80005ffffffffffff080 00001ffffc00001ffffffffffff000 00001ffffc00001ffd7bffffffd000 00001ffff800005df877ffffff9000 00001fffe000007073fbfffff60000 00001fffe000007097fbfffffa2000 00000fffc000003e00fffffff0c000 000007ff8000007f98fffffff90000 000001f0800000fffef7fffff80000 000000f0000001fffff8fffff00000 00000060400001ffff7f1fdfc00000 00000072080001ffff3e0f1e800000 0000001e000003ffffbc0e1f080000 00000003000003fffff00607000000 000000011d0001fffff80601000000 000000003f0000fffff80000040000 000000003fe00043fff00008300000 000000003fe00001ffe00006e00000 000000007ff80001ffc00002688000 000000007ffe0000ff800002007000 000000007fff0000ff800000c03800 000000003fff0000ff800000000000 000000001ffe0000ffc80000019000 000000000ffe0000ff98000007d800 0000000007fe0000ff1000000ff800 0000000007fc00007f3000003ffc00 000000000ff000007e0000003ffe00 000000000ff000007e0000003ffe00 000000000fe000003c0000001ffe00 000000000fc0000020000000103c00 000000001f80000000000000001c02 000000001e00000000000000000002 000000000c00000000000000000004 000000001c00000000000000000008 000000001800000000000000000000 000000001800000000000000000000'.split(' ')
const R = Math.PI / 180, vec = (la, lo) => [Math.cos(la * R) * Math.cos(lo * R), Math.cos(la * R) * Math.sin(lo * R), Math.sin(la * R)],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], big = n => Math.round(n).toLocaleString('en-US')
const DOTS = LAND.flatMap((row, j) => [...row].flatMap((c, i) => [0, 1, 2, 3].filter(b => parseInt(c, 16) >> (3 - b) & 1).map(b => [76.5 - j * 3, i * 4 + b]))).filter(([la, i]) => la < 55 || (la < 68 ? i % 2 : i % 3) === 0).map(([la, i]) => vec(la, -178.5 + i * 3))
const CITY = `Lisbon 38.7 -9.1|London 51.5 -.1|Paris 48.9 2.4|Berlin 52.5 13.4|Rome 41.9 12.5|Oslo 59.9 10.8|Istanbul 41 29|Cairo 30 31.2|Nairobi -1.3 36.8|Cape Town -33.9 18.4|Lagos 6.5 3.4|Dakar 14.7 -17.4|Dubai 25.2 55.3|Mumbai 19.1 72.9|Bangkok 13.8 100.5|Singapore 1.4 103.8|Hong Kong 22.3 114.2|Tokyo 35.7 139.7|Seoul 37.6 127|Sydney -33.9 151.2|Auckland -36.8 174.8|Honolulu 21.3 -157.9|Los Angeles 34 -118.2|Vancouver 49.3 -123.1|Mexico City 19.4 -99.1|Chicago 41.9 -87.6|New York 40.7 -74|Reykjavik 64.1 -21.9|Bogota 4.7 -74.1|Lima -12 -77|Sao Paulo -23.6 -46.6|Buenos Aires -34.6 -58.4`.split('|').map(s => { const m = s.match(/^(.+) (\S+) (\S+)$/); return { name: m[1], la: +m[2], lo: +m[3] } })
export const samples = { './legs': ['Lisbon', 'New York', 'Los Angeles', 'Honolulu', 'Tokyo'].map((name, n) => ({ name, n })) }

export default function Globe() {
  const legs = useRecords('./legs', { sort: 'n' }), small = screen.narrow
  const [turn, setTurn] = useState([-75, 32])
  const [grab, setGrab] = useState([0, 0])
  const [q, setQ] = useState('')
  const D = small ? screen.width - 20 : Math.min(screen.height - 40, screen.width - 440),
    r = D / 2 - 6, c = D / 2, [lo0, la0] = turn
  const see = ([x, y, z]) => { const a = lo0 * R, b = la0 * R, e = -x * Math.sin(a) + y * Math.cos(a),
    f = x * Math.cos(a) + y * Math.sin(a); return [c + r * e, c - r * (z * Math.cos(b) - f * Math.sin(b)), z * Math.sin(b) + f * Math.cos(b)] }
  const near = [], far = []
  for (const v of DOTS) { const [x, y, z] = see(v); (z > 0.32 ? near : z > 0.04 ? far : []).push(`M${x.toFixed(1)} ${y.toFixed(1)}h.01`) }
  const stops = legs.map(l => ({ ...CITY.find(k => k.name === l.name),
    id: l.id, n: l.n })).filter(s => s.name), path = [], kms = []
  stops.slice(1).forEach((b, i) => { const p = vec(stops[i].la, stops[i].lo), s = vec(b.la, b.lo),
    w = Math.acos(Math.max(-1, Math.min(1, dot(p, s)))); kms.push(w * 6371); let pen = false, d = ''
    for (let k = 0; k <= 40 && w > 0; k++) { const t = k / 40, u = Math.sin((1 - t) * w) / Math.sin(w), v = Math.sin(t * w) / Math.sin(w), [x, y, z] = see([0, 1, 2].map(j => p[j] * u + s[j] * v)); if (z > 0) { d += `${pen ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; pen = true } else pen = false } path.push(d) })
  const km = kms.reduce((a, b) => a + b, 0), hours = kms.reduce((a, b) => a + (b ? b / 850 + .6 : 0), 0),
    found = q ? CITY.filter(k => k.name.toLowerCase().startsWith(q.toLowerCase())).slice(0, 5) : []
  const drag = e => { if (e.phase === 'start') setGrab(turn); else setTurn([grab[0] - e.dx / r * 57, Math.max(-85, Math.min(85, grab[1] + e.dy / r * 57))]) }
  const go = n => { const k = CITY.find(x => x.name === n); setTurn([k.lo, k.la * .7]) },
    add = n => { if (legs.at(-1)?.name !== n) legs.add({ name: n, n: (legs.at(-1)?.n ?? 0) + 1 }); go(n); setQ('') }
  const tap = e => { const k = CITY.map(k => [see(vec(k.la, k.lo)), k.name]).filter(([v]) => v[2] > 0).map(([v, n]) => [Math.hypot(v[0] - e.x, v[1] - e.y), n]).sort((a, b) => a[0] - b[0])[0]; if (k && k[0] < 24) add(k[1]) }
  return (
    <Row w="fill" minH={screen.height} wrap={small} justify="center" align={small ? 'start' : 'center'} gap={small ? 16 : 40} pad={small ? 10 : 20}>
      <Draw w={D} h={D} onDrag={drag} onPress={tap} label="Globe. Drag to turn, press a city to fly there" cursor="grab">
        <Circle cx={c} cy={c} r={r} fill="surface" stroke="text" strokeW={1.5} />
        <Path d={far.join('')} stroke="text" strokeW={r / 130} opacity={0.45} />
          <Path d={near.join('')} stroke="text" strokeW={r / 74} />
        {CITY.map(k => { const [x, y, z] = see(vec(k.la, k.lo)); return z > .1 && !stops.some(s => s.name === k.name) && <Circle key={k.name} cx={x} cy={y} r={4} fill="surface" stroke="accent" strokeW={1.5} /> })}
        {path.map((d, i) => !!d && <Path key={i} d={d} stroke="accent" strokeW={3.5} />)}
        {stops.map(s => { const [x, y, z] = see(vec(s.la, s.lo)), wide = s.name.length * 9.6 + 12, left = Math.max(0, x + 11 + wide > D ? x - 11 - wide : x + 11); return z > 0 && <Fragment key={s.id}><Circle cx={x} cy={y} r={6} fill="accent" />
          <Rect x={left} y={y - 12} w={wide} h={24} fill="text" />
            <Label x={left + wide / 2} y={y + 5} anchor="center" size={14} weight={600} color="bg">{s.name}</Label></Fragment> })}
      </Draw>
      <Col w={small ? 'fill' : 350} gap={24} pad={small ? 10 : 0}>
        <Col gap={2}><Text size={small ? 60 : 68} weight={600} leading={0.95} track={-3}>{big(km)}</Text>
          <Text size={17} color="muted">kilometres, {(km / 40075).toFixed(2)} times round the Earth</Text>
            <Text size={17} color="muted">About {Math.round(hours)} hours in the air</Text></Col>
        <Col gap={0}>
          {stops.map((s, i) => <Row key={s.id} w="fill" minH={44} gap={12} border="text" borders="t" onPress={() => go(s.name)} label={`Turn to ${s.name}`} hover={{ bg: 'raised' }}><Text grow size={17} weight={600}>{s.name}</Text>
            <Text color="muted">{i ? `${big(kms[i - 1])} km` : 'Start'}</Text>
              <Icon name="close" size={16} color="muted" label={`Remove ${s.name}`} onPress={() => legs.remove(s.id)} /></Row>)}
          <Col w="fill" h={1} bg="text" />
        </Col>
        <Col gap={0}><Input icon="plus" placeholder="Fly on to a city" value={q} onChange={setQ} onEnter={() => found[0] && add(found[0].name)} />
          {found.map(k => <Row key={k.name} w="fill" h={40} pad={[12, 0]} bg="surface" hover={{ bg: 'raised' }} onPress={() => add(k.name)} label={k.name}><Text>{k.name}</Text></Row>)}{q && !found.length && <Text color="muted">Not on this globe</Text>}</Col>
      </Col>
    </Row>
  )
}
