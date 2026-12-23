export const page = { title: 'Epoch ruler', icon: 'ruler', about: 'Seconds since 1970, on a ruler you can pull', style: {
  dark: true, colors: { bg: '#16191a', surface: '#1f2425', raised: '#2b3233', line: '#3c4546', text: '#e8eeec', muted: '#93a19e', accent: '#d8f34e', onAccent: '#1a1f05', bad: '#ff8f6b' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 13, sm: 14, md: 16, lg: 19, xl: 26, title: 34, hero: 96 }, radius: { control: 2, card: 2 } } }
export const samples = { './marks': [{ name: 'Certificate ends', s: 1769904000 + 31536000 }, { name: 'Freeze begins', s: 1797757200 }, { name: 'Outage opened', s: 1797943980 }, { name: 'Signed 32 bits run out', s: 2147483647 }] }
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], two = v => String(v).padStart(2, '0')
const SPANS = [['Hour', 3600], ['Day', 86400], ['Month', 2592000], ['Year', 31536000], ['Decade', 315360000]], STEPS = [60, 300, 900, 3600, 10800, 21600, 86400, 604800, 2592000, 7776000, 31536000, 157680000, 315360000]
const ok = s => isFinite(s) && Math.abs(s) <= 8.64e12
// Any number is taken for seconds, thousandths, millionths or billionths by its length; the rest is read as a date.
function read(w) {
  const t = w.trim(), v = Number(t); if (!t) return null
  if (/^-?\d+(\.\d+)?$/.test(t)) { const a = Math.abs(v), by = a < 1e11 ? 1 : a < 1e14 ? 1e3 : a < 1e17 ? 1e6 : 1e9; return ok(v / by) ? { s: v / by, as: { 1: 'read as seconds', 1e3: 'read as milliseconds', 1e6: 'read as microseconds', 1e9: 'read as nanoseconds' }[by] } : null }
  if (/^0x[\da-f]+$/i.test(t)) return ok(v) ? { s: v, as: 'read as hex seconds' } : null
  const d = /^\d{4}-\d\d?(-\d\d?)?/.test(t) || /[a-z]/i.test(t) && /\d{4}/.test(t) ? new Date(t.replace(' ', t.includes('T') ? ' ' : /^\d{4}-/.test(t) ? 'T' : ' ')).getTime() : NaN
  return isNaN(d) ? null : { s: d / 1000, as: 'read as a date' }
}
function far(s) { const a = Math.abs(s), w = a < 60 ? `${Math.floor(a)} s` : a < 3600 ? `${Math.floor(a / 60)} min ${Math.floor(a % 60)} s` : a < 86400 ? `${Math.floor(a / 3600)} h ${Math.floor(a % 3600 / 60)} min` : a < 63072000 ? `${Math.floor(a / 86400)} d ${Math.floor(a % 86400 / 3600)} h` : `${(a / 31557600).toFixed(1)} years`; return s < 0 ? `${w} ago` : `in ${w}` }
function week(d) { const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())), k = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - k); const y = t.getUTCFullYear(); return `${y}-W${two(Math.ceil(((t.getTime() - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7))}-${k}` }

export default function EpochRuler() {
  const n = screen.narrow, marks = useRecords('./marks')
  const [at, setAt] = useState(null)
  const [span, setSpan] = useSaved('span', 2592000)
  const [words, setWords] = useState('')
  const [from, setFrom] = useState(0)
  const [name, setName] = useState('')
  const live = Math.floor(useNow(1000) / 1000), s = at ?? live, d = new Date(s * 1000), got = read(words), W = n ? 390 : 1200, zone = -d.getTimezoneOffset()
  const go = v => ok(v) && setAt(Math.round(v)), typed = v => { setWords(v); const r = read(v); if (r) go(r.s) }
  const start = Date.UTC(d.getUTCFullYear(), 0, 1), loc = new Date((s + zone * 60) * 1000), iso = x => { try { return x.toISOString() } catch { return '' } }
  const facts = [['ISO 8601', iso(d).replace('.000', '')], ['Here', `${iso(loc).slice(0, 19).replace('T', ' ')} ${zone < 0 ? '-' : '+'}${two(Math.floor(Math.abs(zone) / 60))}:${two(Math.abs(zone) % 60)}`], ['Milliseconds', String(s * 1000)], ['Hex', s < 0 ? `-0x${(-s).toString(16)}` : `0x${s.toString(16)}`], ['Week', week(d)], ['Day of the year', String(Math.floor((d.getTime() - start) / 864e5) + 1)], ['Days since 1970', String(Math.floor(s / 86400))], ['32 bits, signed', s > 2147483647 || s < -2147483648 ? 'does not fit' : `${(Math.max(0, s) / 21474836.47).toFixed(1)} % used`]]
  const says = (v, st) => { const x = new Date(v * 1000); return st < 86400 ? `${two(x.getUTCHours())}:${two(x.getUTCMinutes())}` : st < 2592000 ? `${x.getUTCDate()} ${MON[x.getUTCMonth()]}` : st < 31536000 ? `${MON[x.getUTCMonth()]} ${x.getUTCFullYear()}` : x.getUTCFullYear() }
  // The lines of the ruler. Months and years start on their real first day.
  const ticks = st => { const a = s - span / 2, out = []; if (st < 2592000) { for (let v = Math.ceil(a / st) * st; v < a + span; v += st) out.push(v); return out }
    const by = Math.round(st / 2592000), x = new Date(a * 1000); let k = Math.floor((x.getUTCFullYear() * 12 + x.getUTCMonth()) / (by >= 12 ? Math.round(by / 12.17) * 12 : by)); const m = by >= 12 ? Math.round(by / 12.17) * 12 : by
    for (let i = 0; i < 60; i++, k++) { const v = Date.UTC(Math.floor(k * m / 12), k * m % 12, 1) / 1000; if (v > a + span) break; if (v >= a) out.push(v) } return out }
  const RH = n ? 200 : 226
  return (
    <Col w="fill" minH={screen.height} gap={0} justify="between">
      <Row w="fill" pad={n ? [16, 16] : [40, 28]} gap={16} align="start" wrap={n}>
        <Col grow gap={0} minW={n ? 340 : 0}><Text size={n ? 62 : 132} weight={600} leading={0.95} track={-1} lines={1} color={at === null ? 'text' : 'accent'}>{s}</Text><Text size={n ? 'lg' : 'xl'} color="muted">{DAY[d.getUTCDay()]} {d.getUTCDate()} {MON[d.getUTCMonth()]} {d.getUTCFullYear()}, {two(d.getUTCHours())}:{two(d.getUTCMinutes())}:{two(d.getUTCSeconds())} UTC, {at === null ? 'now' : far(s - live)}</Text></Col>
        <Col w={n ? '100%' : 300} gap={8}><Input label="Time" placeholder="A number or a date" value={words} onChange={typed} /><Text size="sm" color={words && !got ? 'bad' : 'muted'}>{words ? got?.as ?? 'Not a time yet. Try 2027-03-01 14:00' : 'Seconds, milliseconds, 0x… or 2027-03-01 14:00'}</Text>
          <Row gap={8}><Button size="sm" kind={at === null ? 'primary' : 'outline'} onPress={() => { setAt(null); setWords('') }}>Now</Button><Button size="sm" icon="copy" kind="outline" onPress={() => app.copy(String(s))}>Copy</Button></Row></Col>
      </Row>
      <Draw w="fill" h={RH} bg="surface" label="Ruler: pull it to move through time" cursor="move" onDrag={e => { if (e.phase === 'start') { setFrom(s); return } go(from - e.dx / e.w * span) }}>{({ w }) => {
        const X = v => w / 2 + (v - s) / span * w, big = STEPS.find(q => q / span * w > (n ? 74 : 96)) ?? 315360000, small = STEPS.findLast(q => q < big && q / span * w > 7) ?? big
        return (<>
          <Path d={ticks(small).map(v => `M${X(v).toFixed(1)} 0v18`).join('')} stroke="muted" strokeW={1} cap="butt" /><Path d={ticks(big).map(v => `M${X(v).toFixed(1)} 0v40`).join('')} stroke="text" strokeW={2} cap="butt" />
          {ticks(big).filter(v => X(v) + 14 + String(says(v, big)).length * (n ? 8 : 10) < w).map(v => <Label key={v} x={X(v) + 7} y={38} size={n ? 14 : 17} color="text">{says(v, big)}</Label>)}
          {marks.map((m, i) => { const x = X(m.s), y = 78 + i % 5 * 27, end = x > w - 170; return Math.abs(x - w / 2) < w / 2 && <Fragment key={m.id}><Line x1={x} y1={0} x2={x} y2={y + 6} stroke="accent" strokeW={1} opacity={0.7} /><Circle cx={x} cy={y} r={4.5} fill="accent" /><Label x={x + (end ? -10 : 10)} y={y} anchor={end ? 'end' : 'start'} base="middle" size={14}>{m.name}</Label></Fragment> })}
          {at !== null && Math.abs(X(live) - w / 2) < w / 2 && <><Line x1={X(live)} y1={0} x2={X(live)} y2={RH} stroke="muted" dash={[3, 5]} /><Label x={X(live) + 6} y={RH - 10} size={13} color="muted">now</Label></>}
          <Path d={`M${w / 2 - 9} ${RH}L${w / 2} ${RH - 14}L${w / 2 + 9} ${RH}Z`} fill="bad" /><Line x1={w / 2} y1={0} x2={w / 2} y2={RH - 10} stroke="bad" strokeW={2} />
        </>) }}</Draw>
      <Col w="fill" pad={n ? [16, 16] : [40, 24]} gap={n ? 16 : 24}>
        <Row w="fill" gap={8} wrap><Text color="muted">The ruler shows a</Text>{SPANS.map(([k, v]) => <Button key={k} size="sm" kind={v === span ? 'primary' : 'quiet'} onPress={() => setSpan(v)}>{k}</Button>)}</Row>
        <Row w="fill" gap={n ? 18 : 48} align="start" wrap={n}>
          <Grid w={n ? '100%' : undefined} grow={!n} cols={n ? 2 : 4} gap={[20, 14]}>{facts.map(([k, v]) => <Col key={k} gap={1} label={`Copy ${k}`} onPress={() => app.copy(v)}><Text size="sm" color="muted">{k}</Text><Text size={n ? 'md' : 'lg'} weight={500}>{v}</Text></Col>)}</Grid>
          <Col w={n ? '100%' : 340} gap={0}>{marks.map(m => <Row key={m.id} w="fill" minH={n ? 42 : 30} gap={8} border="line" borders="b"><Row grow gap={8} label={m.name} onPress={() => { setAt(m.s); setWords('') }}><Text grow lines={1}>{m.name}</Text><Text size="sm" color="muted">{m.s}</Text></Row><Icon name="close" size={14} color="muted" label={`Remove ${m.name}`} onPress={() => marks.remove(m.id)} /></Row>)}
            <Entry w="fill" h={36} label="Mark this moment" placeholder="Name this moment to mark it" value={name} onChange={setName} onEnter={() => { if (name.trim()) { marks.add({ name: name.trim(), s }); setName('') } }} /></Col>
        </Row>
      </Col>
    </Col>
  )
}
