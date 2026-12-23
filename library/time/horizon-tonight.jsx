export const page = { title: 'Horizon tonight', icon: 'moon', about: 'When the sun goes, when the moon comes, and how long it is truly dark', style: {
  dark: true, colors: { bg: '#0b0a1c', surface: '#17142f', raised: '#241e42', line: '#3d355f', text: '#f8e9cf', muted: '#b3a3bd', accent: '#ffb35c', onAccent: '#1b1024' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 13, md: 15, lg: 19, xl: 28 }, radius: { control: 20, card: 4 } } }
export const samples = { './watch': [{ at: 17.5, what: 'Jupiter, low in the east' }, { at: 21, what: 'Orion clear of the roofs' }, { at: 29.25, what: 'Walk up for the sunrise' }] }

const R = Math.PI / 180, sin = d => Math.sin(d * R), cos = d => Math.cos(d * R), D0 = Date.UTC(2000, 0, 1, 12)
// Sun and moon, good to a minute or two of rising.
const height = (t, lat, lon, moon) => {
  const d = (t - D0) / 864e5; let L, B = 0
  if (moon) { const M = 134.963 + 13.064993 * d, F = 93.272 + 13.22935 * d, E = 297.85 + 12.190749 * d, S = 357.529 + 0.98560028 * d; L = 218.316 + 13.176396 * d + 6.289 * sin(M) + 1.274 * sin(2 * E - M) + 0.658 * sin(2 * E) + 0.214 * sin(2 * M) - 0.186 * sin(S) - 0.114 * sin(2 * F); B = 5.128 * sin(F) + 0.281 * sin(M + F) + 0.278 * sin(M - F) + 0.173 * sin(2 * E - F) } else { const g = 357.529 + 0.98560028 * d; L = 280.459 + 0.98564736 * d + 1.915 * sin(g) + 0.02 * sin(2 * g) }
  const e = 23.439, ra = Math.atan2(sin(L) * cos(e) - Math.tan(B * R) * sin(e), cos(L)) / R, dec = Math.asin(sin(B) * cos(e) + cos(B) * sin(e) * sin(L)) / R, H = 280.46062 + 360.98564737 * d + lon - ra, a = Math.asin(sin(lat) * sin(dec) + cos(lat) * cos(dec) * cos(H)) / R
  return a - (moon ? 0.95 * cos(a) : 0)
}
const phase = t => (((t - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530589) % 1 + 1) % 1, show = h => { const m = Math.round(h * 60) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` }
const read = t => { const m = t.trim().match(/^(\d{1,2})(?:[:.](\d{2}))?\s+(.+)$/); return m && +m[1] < 24 && +(m[2] ?? 0) < 60 ? { at: (+m[1] < 12 ? 24 : 0) + +m[1] + +(m[2] ?? 0) / 60, what: m[3].trim() } : null }

export default function Horizon() {
  const n = screen.narrow, watch = useRecords('./watch', { sort: 'at' }), t = useNow(30000), D = new Date(t), hour = D.getHours() + D.getMinutes() / 60, utc = D.getUTCHours() + D.getUTCMinutes() / 60, zone = ((hour - utc + 36) % 24) - 12
  const [place, setPlace] = useSaved('place', { lat: 51.5, lon: Math.round(zone) * 15 })
  const [typed, setTyped] = useState('')
  const [words, setWords] = useState('')
  const [look, setLook] = useState(null)
  // Noon to noon on the person's own clock; until eight it is still last night.
  const noon = t - (hour - 12) * 36e5 - (hour < 8 ? 864e5 : 0), at = h => noon + (h - 12) * 36e5, { lat, lon } = place
  const { sun, moon } = useMemo(() => ({ sun: Array.from({ length: 145 }, (_, i) => height(at(12 + i / 6), lat, lon, false)), moon: Array.from({ length: 145 }, (_, i) => height(at(12 + i / 6), lat, lon, true)) }), [today(), lat, lon, hour < 8])
  const cross = (a, lim, up) => { for (let i = 1; i < 145; i++) if (up ? a[i - 1] < lim && a[i] >= lim : a[i - 1] >= lim && a[i] < lim) return 12 + (i - 1 + (lim - a[i - 1]) / (a[i] - a[i - 1])) / 6; return null }
  const set = cross(sun, -0.83, false), rise = cross(sun, -0.83, true), dusk = cross(sun, -18, false), dawn = cross(sun, -18, true), mUp = cross(moon, -0.1, true), mDown = cross(moon, -0.1, false), p = phase(at(24)), lit = Math.round((1 - Math.cos(p * 2 * Math.PI)) * 50)
  const name = 'New moon,Waxing crescent,First quarter,Waxing gibbous,Full moon,Waning gibbous,Last quarter,Waning crescent'.split(',')[Math.round(p * 8) % 8]
  const nowH = 12 + (t - noon) / 36e5, h0 = look ?? (nowH < 12 ? 21 : Math.min(36, nowH)), k = Math.min(143, Math.floor((h0 - 12) * 6)), mid = (a, f = (h0 - 12) * 6 - k) => a[k] * (1 - f) + a[k + 1] * f
  // Hours that are fully dark and also without the moon.
  let free = 0; for (let i = 0; i < 144; i++) if (sun[i] < -18 && moon[i] < 0) free += 1 / 6
  const W = screen.width, H = n ? 380 : screen.height - 270, line = H * 0.62, px = h => (h - 12) / 24 * W, y = a => line - a * (H * 0.0088), drawn = a => `M${a.map((v, i) => `${(i / 144 * W).toFixed(1)} ${y(v).toFixed(1)}`).join('L')}`
  const move = e => setLook(Math.max(12, Math.min(36, 12 + e.x / W * 24))), item = read(words), add = () => { if (item) { watch.add(item); setWords('') } }
  const go = () => { const m = typed.match(/^\s*(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)\s*$/); if (m && Math.abs(+m[1]) <= 66 && Math.abs(+m[2]) <= 180) { setPlace({ lat: +m[1], lon: +m[2] }); setTyped('') } else if (typed.trim()) app.notify('Two numbers: north, then east. Up to 66 north or south.') }
  const mx = px(h0), my = y(mid(moon)), sy = y(mid(sun)), r = n ? 17 : 26, bulge = Math.cos(p * 2 * Math.PI) * r, moonD = `M${mx} ${my - r}A${r} ${r} 0 0 ${p < 0.5 ? 1 : 0} ${mx} ${my + r}A${Math.abs(bulge).toFixed(2)} ${r} 0 0 ${(p < 0.5) === (bulge > 0) ? 0 : 1} ${mx} ${my - r}Z`
  const marks = [[set, 'Sunset'], [rise, 'Sunrise'], [mUp, 'Moonrise'], [mDown, 'Moonset']], sky = <>
    <Rect x={0} y={0} w={W} h={line} fill={{ from: '#0b0a1c', via: '#3a2458', to: '#c4576a', angle: 180 }} />
    {[[0, 1], [0.012, 0.75], [0.028, 0.5], [0.05, 0.3]].map(([o, a]) => <Rect key={o} x={0} y={line - H * (0.012 + o)} w={W} h={H * 0.012} fill="#ffb35c" opacity={a * 0.8} />)}
    <Path d={Array.from({ length: 90 }, (_, i) => { const x = (i * i * 37.7 + i * 91) % W, q = (i * i * 13.3 + i * 47) % (line * 0.62); return `M${x} ${q}h0.1` }).join('')} stroke="#f8e9cf" strokeW={1.8} cap="round" opacity={0.75} />
    {dusk && dawn && <Rect x={px(dusk)} y={0} w={px(dawn) - px(dusk)} h={line} fill="#0b0a1c" opacity={0.42} />}
    <Path d={drawn(sun)} stroke="#ffb35c" strokeW={2} /><Path d={drawn(moon)} stroke="#f8e9cf" strokeW={2} dash={[2, 6]} />
    <Circle cx={mx} cy={sy} r={r} fill="#ffb35c" /><Circle cx={mx} cy={my} r={r} fill="#4a3f6b" /><Path d={moonD} fill="#fff6e2" />
    <Rect x={0} y={line} w={W} h={H - line} fill="#120e26" opacity={0.86} /><Path d={[0, 1, 2, 3, 4, 5, 6].map(i => `M0 ${line + i * i * (H - line) / 40}H${W}`).join('')} stroke="#ffb35c" strokeW={1.5} opacity={0.5} />
    <Line x1={mx} x2={mx} y1={0} y2={H - 30} stroke="text" strokeW={1} opacity={0.5} />
    {[12, 15, 18, 21, 24, 27, 30, 33].map(h => (!n || h % 6 === 0) && <Label key={h} x={px(h) + (h === 12 ? 10 : 0)} y={H - 10} anchor={h === 12 ? 'start' : 'center'} size={13} color="muted">{show(h)}</Label>)}
    {marks.map(([h, w], i) => h && <Fragment key={w}><Circle cx={px(h)} cy={line} r={4} fill={i < 2 ? '#ffb35c' : '#f8e9cf'} />{!n && <Label x={Math.min(W - 60, Math.max(60, px(h)))} y={line + (i < 2 ? 26 : 48)} anchor="center" size={14} weight={600}>{w} {show(h)}</Label>}</Fragment>)}</>
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" pad={n ? [18, 18] : [44, 26]} gap={n ? 12 : 30} wrap={n}><Col grow minW={n ? 330 : undefined} gap={2}><Text size={n ? 27 : 38} weight={600} leading={1.15}>{free < 0.2 ? (dusk ? 'Moonlight all night' : 'No real night') : `${Math.floor(free)} h ${Math.round(free % 1 * 60)} of dark without a moon`}</Text><Text color="muted">{name}, {lit}% lit. {dusk && dawn ? `Fully dark from ${show(dusk)} to ${show(dawn)}` : 'Twilight lasts all night'}.</Text></Col><Input w={n ? '100%' : 270} label="Your place" icon="pin" placeholder={`${Math.abs(lat)}° ${lat < 0 ? 'S' : 'N'}, ${Math.abs(lon)}° ${lon < 0 ? 'W' : 'E'}`} value={typed} onChange={setTyped} onEnter={go} /></Row>
      <Draw w={W} h={H} label="The night from noon to noon: drag along it" cursor="ew-resize" onPress={move} onDrag={move}>{sky}</Draw>
      <Row w="fill" pad={n ? [18, 16] : [44, 20]} gap={n ? 16 : 48} align="start" wrap={n}>
        <Col w={n ? '100%' : 250} gap={2}><Row gap={12} align="baseline"><Text size={34} weight={600}>{show(h0)}</Text>{look !== null && <Text color="accent" underline onPress={() => setLook(null)}>Now</Text>}</Row><Text color="muted">Moon {mid(moon) > 0 ? `${Math.round(mid(moon))}° up` : 'down'}, sun {mid(sun) > -0.8 ? 'up' : `${Math.abs(Math.round(mid(sun)))}° under`}</Text></Col>
        {n && <Grid w="100%" cols={2} gap={[24, 6]}>{marks.map(([h, w]) => <Row key={w} w="fill"><Text grow color="muted">{w}</Text><Text weight={600}>{h ? show(h) : 'None'}</Text></Row>)}</Grid>}
        <Col grow minW={n ? 330 : undefined} gap={0}>{watch.map(x => <Row key={x.id} w="fill" minH={34} gap={14}><Text w={50} weight={600} color="accent" onPress={() => setLook(x.at)} label={`Look at ${show(x.at)}`}>{show(x.at)}</Text><Text grow>{x.what}</Text><Icon name="close" size={15} color="muted" label={`Remove ${x.what}`} onPress={() => watch.remove(x.id)} /></Row>)}</Col>
        <Input w={n ? '100%' : 300} h={44} label="Watch for" placeholder="22:15 The Pleiades" value={words} onChange={setWords} onEnter={add} end={<Icon name="plus" size={18} label="Add" color={item ? 'accent' : 'muted'} onPress={add} />} />
      </Row>
    </Col>
  )
}
