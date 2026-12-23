export const page = { title: 'Tour routing', icon: 'map', about: 'Order the cities, count the kilometres', style: {
  dark: false, colors: { bg: '#cfe0e6', surface: '#f7fafa', raised: '#e2ecef', line: '#9fbcc6', text: '#0f2733', muted: '#4c6873', accent: '#e23a1c', onAccent: '#ffffff', warn: '#a45a00' },
  fonts: { body: 'geo', title: 'condensed' }, sizes: { md: 15 }, radius: { control: 6, card: 0 } } }
const PLACES = Object.fromEntries('London 51.5 -0.1,Paris 48.9 2.4,Brussels 50.8 4.4,Amsterdam 52.4 4.9,Cologne 50.9 7,Hamburg 53.6 10,Berlin 52.5 13.4,Copenhagen 55.7 12.6,Gothenburg 57.7 12,Stockholm 59.3 18.1,Oslo 59.9 10.8,Warsaw 52.2 21,Krakow 50.1 19.9,Prague 50.1 14.4,Vienna 48.2 16.4,Budapest 47.5 19,Munich 48.1 11.6,Zurich 47.4 8.5,Milan 45.5 9.2,Rome 41.9 12.5,Bologna 44.5 11.3,Zagreb 45.8 16,Lyon 45.8 4.9,Marseille 43.3 5.4,Barcelona 41.4 2.2,Madrid 40.4 -3.7,Lisbon 38.7 -9.1,Bilbao 43.3 -2.9,Bordeaux 44.8 -0.6,Manchester 53.5 -2.2,Glasgow 55.9 -4.3,Dublin 53.3 -6.3,Bristol 51.5 -2.6,Leipzig 51.3 12.4,Gdansk 54.4 18.6,Porto 41.2 -8.6,Valencia 39.5 -0.4,Naples 40.9 14.3'.split(',').map(s => { const [c, a, o] = s.split(' '); return [c, [Number(a), Number(o)]] }))
export const samples = { './stops': [['Hamburg', 'Hafenkeller'], ['Berlin', 'Saal Nord'], ['Copenhagen', 'Pier 14'], ['Leipzig', 'Spinning Mill'], ['Prague', 'Cellar Nine'], ['Vienna', 'Gasworks'], ['Munich', 'Halle Süd'], ['Zurich', 'Under the Arches'], ['Lyon', 'La Péniche Bleue'], ['Paris', 'La Verrière']].map(([city, room], i) => ({ city, room, at: i, rest: city === 'Vienna' ? 1 : 0 })) }
const rad = d => d * Math.PI / 180
// Roads run about a quarter longer than the straight line.
const km = (a, b) => { const [p, q] = PLACES[a], [r, s] = PLACES[b], h = Math.sin(rad(r - p) / 2) ** 2 + Math.cos(rad(p)) * Math.cos(rad(r)) * Math.sin(rad(s - q) / 2) ** 2; return Math.round(12742 * Math.asin(Math.sqrt(h)) * 1.25 / 5) * 5 }
const length = l => l.reduce((a, c, i) => i ? a + km(l[i - 1], c) : 0, 0)
const shorter = l => { let best = [...l], again = true; while (again) { again = false; for (let i = 1; i < best.length - 1; i++) for (let j = i + 1; j < best.length; j++) { const t = [...best.slice(0, i), ...best.slice(i, j + 1).reverse(), ...best.slice(j + 1)]; if (length(t) < length(best)) { best = t; again = true } } } return best }
const say = d => { const x = new Date(d + 'T12:00:00Z'); return `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][x.getUTCDay()]} ${x.getUTCDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][x.getUTCMonth()]}` }

export default function TourRouting() {
  const stops = useRecords('./stops', { sort: 'at' }), n = screen.narrow, Box = n ? Col : Row
  const [start, setStart] = useSaved('start', '2027-03-04')
  const [open, setOpen] = useState(null)
  const route = stops.map(s => s.city), total = length(route), best = shorter(route), save = total - length(best)
  let day = 0; const dates = stops.map((s, i) => { if (i) day += 1 + (s.rest ?? 0); return new Date(Date.parse(start + 'T12:00:00Z') + day * 864e5).toISOString().slice(0, 10) })
  const put = l => l.forEach((id, i) => stops.put(id, { at: i }))
  const move = (i, d) => { const l = stops.map(s => s.id), j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; put(l) }
  const at = (city, w, h) => { const [a, o] = PLACES[city], s = Math.min(w / 22.5, h / 24.5); return [(o + 11) * 0.64 * s + (w - 22 * s) / 2, (61 - a) * s + (h - 23.5 * s) / 2] }
  const press = e => {
    const near = Object.keys(PLACES).map(c => { const [x, y] = at(c, e.w, e.h); return [Math.hypot(x - e.x, y - e.y), c] }).sort((a, b) => a[0] - b[0])[0]; if (near[0] > 40) return
    const had = stops.find(s => s.city === near[1]); setOpen(had ? had.id : stops.add({ city: near[1], room: '', rest: 0, at: stops.length ? stops.at(-1).at + 1 : 0 }))
  }
  return (
    <Box w="fill" minH={screen.height} gap={0} align="stretch">
      <Col grow={!n} w={n ? 'fill' : undefined} pad={n ? 0 : [20, 12]}>
        <Draw w="fill" h={n ? 390 : 776} cursor="pointer" label="Map of cities" onPress={press}>
          {({ w, h }) => <>
            {[40, 45, 50, 55, 60].map(a => { const y = (61 - a) * Math.min(w / 22.5, h / 24.5) + (h - 23.5 * Math.min(w / 22.5, h / 24.5)) / 2; return <Fragment key={a}><Line x1={0} x2={w} y1={y} y2={y} stroke="line" strokeW={0.8} dash={[1, 5]} /><Label x={w - 4} y={y - 4} size={11} anchor="end" color="muted">{a}° N</Label></Fragment> })}
            {route.length > 1 && <Path d={route.map((c, i) => `${i ? 'L' : 'M'}${at(c, w, h).map(v => v.toFixed(1)).join(' ')}`).join('')} stroke="accent" strokeW={n ? 2.5 : 4} />}
            {Object.keys(PLACES).map(c => { const [x, y] = at(c, w, h), i = route.indexOf(c), on = stops[i]?.id === open && i >= 0; return i < 0
              ? <Fragment key={c}><Circle cx={x} cy={y} r={3} fill="muted" />{!n && <Label x={x + 7} y={y + 4} size={12} color="muted">{c}</Label>}</Fragment>
              : <Fragment key={c}><Circle cx={x} cy={y} r={n ? 9 : 13} fill={on ? 'text' : 'accent'} stroke="bg" strokeW={2} /><Label x={x} y={y} size={n ? 11 : 13} weight={600} anchor="center" base="middle" color="onAccent">{i + 1}</Label>{!n && <Label x={x + 18} y={y + 5} size={15} weight={600}>{c}</Label>}</Fragment> })}
          </>}
        </Draw>
      </Col>
      <Col w={n ? 'fill' : 470} bg="surface" pad={n ? [16, 20] : [30, 32]} gap={16}>
        <Row w="fill" align="end" gap={16}>
          <Col grow gap={0}><Text font="condensed" size={n ? 52 : 68} weight={600} leading={0.95}>{total.toLocaleString('en-US')} km</Text><Text color="muted">{stops.length} show{stops.length === 1 ? '' : 's'} in {stops.length ? day + 1 : 0} {stops.length && !day ? 'day' : 'days'}, about {Math.round(total / 85)} h of driving</Text></Col>
        </Row>
        <Row w="fill" gap={8}>
          <Text color="muted">From</Text><Button size="sm" icon="chevron-left" label="A day earlier" onPress={() => setStart(new Date(Date.parse(start) - 864e5).toISOString().slice(0, 10))} /><Text weight={600} w={90} align="center">{say(start)}</Text><Button size="sm" icon="chevron-right" label="A day later" onPress={() => setStart(new Date(Date.parse(start) + 864e5).toISOString().slice(0, 10))} />
          <Space />
          {save > 0 && <Button size="sm" kind="primary" onPress={() => put(best.map(c => stops.find(s => s.city === c).id))}>Save {save} km</Button>}
        </Row>
        <Col w="fill" gap={0}>
          {stops.length === 0 && <Empty icon="map" title="No shows yet">Press a city on the map to start the route.</Empty>}
          {stops.map((s, i) => { const leg = i ? km(route[i - 1], s.city) : 0, hard = leg / (1 + (s.rest ?? 0)) > 500; return (
            <Col key={s.id} w="fill" border="line" borders="b" gap={0}>
              <Row w="fill" gap={12} h={n ? 50 : 46} onPress={() => setOpen(open === s.id ? null : s.id)} label={s.city}>
                <Text w={22} weight={600} color="accent">{i + 1}</Text><Text w={86} color="muted">{say(dates[i])}</Text>
                <Text grow lines={1} weight={600}>{s.city}  <Text weight={400} color="muted">{s.room}</Text></Text>
                <Text color={hard ? 'accent' : 'muted'} weight={hard ? 600 : 400}>{i ? `${leg} km` : ''}</Text>
              </Row>
              {open === s.id && <Row w="fill" gap={5} pad={[0, 0, 10, 0]} enter="fade"><Input grow placeholder="Venue" value={s.room} onChange={room => stops.put(s.id, { room })} />
                <Button onPress={() => stops.put(s.id, { rest: ((s.rest ?? 0) + 1) % 4 })} label="Days off before it">{s.rest ?? 0} off</Button><Button icon="chevron-up" label="Earlier" onPress={() => move(i, -1)} /><Button icon="chevron-down" label="Later" onPress={() => move(i, 1)} /><Button icon="trash" label="Remove stop" onPress={() => stops.remove(s.id)} /></Row>}
            </Col>) })}
        </Col>
        {stops.some((s, i) => i && km(route[i - 1], s.city) / (1 + (s.rest ?? 0)) > 500) && <Text size="sm" color="accent">Red legs are over 500 km a day. Put days off before them.</Text>}
      </Col>
    </Box>
  )
}
