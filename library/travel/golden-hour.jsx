export const page = { title: 'Golden hour', icon: 'sun', about: 'Sun up, sun down and the good light between', style: {
  dark: false, colors: { bg: '#ffe9cf', surface: '#fff7ec', raised: '#ffd9ad', line: '#e6b27c', text: '#3a1d12', muted: '#7d5138', accent: '#d9480f', onAccent: '#fff5e8', bad: '#a92a12' },
  fonts: { body: 'sans', title: 'didone' }, radius: { control: 18, card: 14 } } }
export const samples = { './places': [{ name: 'Lisbon', lat: 38.7, lon: -9.1, zone: 0 }, { name: 'Reykjavik', lat: 64.1, lon: -21.9, zone: 0 }, { name: 'Marrakech', lat: 31.6, lon: -8, zone: 1 }, { name: 'Queenstown', lat: -45, lon: 168.7, zone: 13 }] }
const RAD = Math.PI / 180, MONTHS = 'January February March April May June July August September October November December'.split(' ')
const hm = h => { if (h === null || isNaN(h)) return '–'; const m = Math.round(((h % 24) + 24) % 24 * 60) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` }
// Declination and the equation of time, good to a minute or two.
const sunOf = n => { const g = 2 * Math.PI * (n - 1) / 365.25; return { dec: .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g), eq: 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g)) } }
const SKY = [[-18, '#141b3f', '#2a2f5e'], [-6, '#3b3f7a', '#d0776a'], [0, '#7f7fb0', '#f3a064'], [6, '#f1b98a', '#ffd9a0'], [20, '#a9d6ea', '#e9f3ec'], [90, '#7cc0e8', '#dff0f3']]
const blend = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')

export default function Golden() {
  const places = useRecords('./places'), small = screen.narrow
  const [at, setAt] = useSaved('at', 's1')
  const [ahead, setAhead] = useState(0)
  const [hour, setHour] = useState(16.7)
  const [draft, setDraft] = useState(null)
  const p = places.get(at) ?? places[0] ?? { name: 'Greenwich', lat: 51.5, lon: 0, zone: 0 }, date = new Date(Date.parse(today(ahead))),
    n = Math.floor((date.getTime() - Date.UTC(date.getUTCFullYear(), 0, 1)) / 864e5) + 1, { dec, eq } = sunOf(n)
  const noon = 12 - p.lon / 15 - eq / 60 + p.zone, high = h => Math.asin(Math.sin(p.lat * RAD) * Math.sin(dec) + Math.cos(p.lat * RAD) * Math.cos(dec) * Math.cos((h - noon) * 15 * RAD)) / RAD
  const reach = a => { const c = (Math.sin(a * RAD) - Math.sin(p.lat * RAD) * Math.sin(dec)) / (Math.cos(p.lat * RAD) * Math.cos(dec)); return c > 1 || c < -1 ? null : Math.acos(c) / RAD / 15 }
  const up = reach(-.83), gold = reach(6), blue = reach(-6), len = up === null ? (high(noon) > 0 ? 24 : 0) : up * 2, alt = high(hour), W = screen.width, H = small ? 380 : Math.max(430, screen.height - 250), base = H * .72
  const x = h => (h - noon + 12) / 24 * W, y = a => base - a / 90 * (base - 40) * (a < 0 ? .8 : 1.15), from = noon - 12
  const i = Math.max(1, SKY.findIndex(s => s[0] >= alt)), [a0, t0, b0] = SKY[i - 1], [a1, t1, b1] = SKY[i], t = Math.max(0, Math.min(1, (alt - a0) / (a1 - a0))), night = alt < -3, ink = night ? '#fff3e0' : '#3a1d12'
  const curve = Array.from({ length: 97 }, (_, j) => [x(from + j / 4), y(high(from + j / 4))]), slide = e => setHour(from + Math.max(0, Math.min(1, e.x / e.w)) * 24)
  const say = alt > 30 ? 'High, hard light' : alt > 6 ? 'Clear daylight' : alt > -.83 ? 'Golden light' : alt > -6 ? 'Blue hour' : alt > -18 ? 'Dusk or dawn' : 'Full night'
  const rows = up === null ? [[len ? 'The sun does not set' : 'The sun does not rise', '']] : [['First light', blue === null ? '–' : hm(noon - blue)], ['Sunrise', hm(noon - up)], ['Gold until', gold === null ? 'all day' : hm(noon - gold)], ['Gold from', gold === null ? 'all day' : hm(noon + gold)], ['Sunset', hm(noon + up)], ['Last light', blue === null ? '–' : hm(noon + blue)]]
  const save = () => { const f = { name: draft.name.trim(), lat: Number(draft.lat), lon: Number(draft.lon), zone: Number(draft.zone) }; if (!f.name || [f.lat, f.lon, f.zone].some(isNaN) || Math.abs(f.lat) > 89) { app.notify('Give a name, latitude and longitude in degrees, and hours from Greenwich'); return } const id = draft.id ?? `p${now()}`; places.put(id, f); setAt(id); setDraft(null) }
  return (
    <Col w="fill" gap={0} minH={screen.height}>
      <Stack w="fill" h={H} clip>
        <Draw x={0} y={0} w={W} h={H} onDrag={slide} onPress={slide} label="The sun through the day" cursor="ew-resize">
          <Rect x={0} y={0} w={W} h={H} fill={{ from: blend(t0, t1, t), to: blend(b0, b1, t) }} />
          {up !== null && [-1, 1].map(s => { const a = noon + s * (gold ?? 0), b = noon + s * up; return <Rect key={s} x={Math.min(x(a), x(b))} y={0} w={Math.abs(x(b) - x(a))} h={base} fill="#ffb347" opacity={0.18} /> })}
          <Poly points={curve} stroke={ink} strokeW={2} dash={[2, 7]} />
          {alt > -4 && <Circle cx={x(hour)} cy={y(alt)} r={small ? 54 : 84} fill="#fff1c4" opacity={0.28} />}
            <Circle cx={x(hour)} cy={y(alt)} r={small ? 26 : 38} fill={alt < 8 ? '#ff7a2f' : '#fff3b8'} />
          <Path d={`M0 ${base}` + Array.from({ length: 13 }, (_, j) => `Q${(j + .5) * W / 13} ${base - 14 - (j * 37 % 23)} ${(j + 1) * W / 13} ${base - (j * 13 % 9)}`).join('') + `V${H}H0Z`} fill={night ? '#0e1128' : '#4a2417'} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map(j => { const h = Math.ceil(from / 3) * 3 + j * 3; return x(h) > 20 && x(h) < W - 20 && <Label key={j} x={x(h)} y={H - 16} anchor="center" size={13} color="#ffe2c2">{hm(h)}</Label> })}
        </Draw>
        <Col x={small ? 20 : 56} y={small ? 22 : 40} w={small ? W - 40 : 620} gap={2}><Text font="title" size={small ? 44 : 76} weight={500} leading={1} color={ink}>{say}</Text>
          <Text size={18} color={ink}>{hm(hour)} in {p.name} at UTC {p.zone < 0 ? '−' : '+'}{Math.abs(p.zone)}, sun {Math.round(Math.abs(alt))}° {alt < 0 ? 'below the horizon' : 'high'}</Text></Col>
      </Stack>
      <Col pad={small ? 20 : [56, 28]} gap={22}>
        <Grid cols={small ? 3 : up === null ? 2 : 7} gap={[14, 18]}>{rows.map(([a, b]) => <Col key={a} gap={0}><Text color="muted">{a}</Text>
          <Text size={small ? 26 : 32} font="title" weight={600} leading={1.2}>{b}</Text></Col>)}
            <Col gap={0}><Text color="muted">Day</Text>
          <Text size={small ? 26 : 32} font="title" weight={600} leading={1.2} lines={1}>{Math.floor(len + 1 / 120)}h{String(Math.round(len * 60) % 60).padStart(2, '0')}</Text></Col></Grid>
        <Row w="fill" wrap={small} gap={small ? 14 : 40}>
          <Col w={small ? 'fill' : 380} gap={4}><Text weight={600} size={16}>{date.getUTCDate()} {MONTHS[date.getUTCMonth()]}</Text>
            <Slider label="Days ahead" value={ahead} max={364} onChange={setAhead} /></Col>
          <Row grow wrap gap={8} minW={small ? W - 40 : 0}>{places.map(q => <Button key={q.id} kind={q === p ? 'primary' : 'plain'} onPress={() => q === p ? setDraft(q) : setAt(q.id)}>{q.name}</Button>)}
            <Button kind="quiet" icon="plus" label="Add a place" onPress={() => setDraft({ name: '', lat: '', lon: '', zone: 0 })} /></Row>
        </Row>
      </Col>
      {draft && <Dialog title={draft.id ? draft.name : 'A place'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { places.remove(draft.id); setDraft(null) }}>Remove</Button>}
        <Button kind="primary" onPress={save}>Save</Button></>}>
        <Field label="Name" value={draft.name} onChange={v => setDraft({ ...draft, name: v })} focus />
          <Row w="fill" gap={12}>{[['lat', 'Latitude'], ['lon', 'Longitude'], ['zone', 'Clock, UTC +']].map(([k, l]) => <Field key={k} grow label={l} value={String(draft[k])} onChange={v => setDraft({ ...draft, [k]: v })} />)}</Row></Dialog>}
    </Col>
  )
}
