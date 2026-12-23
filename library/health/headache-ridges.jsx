export const page = { title: 'Head log', icon: 'mountain', about: 'Each week a line, each headache a ridge', style: {
  dark: true, colors: { bg: '#0a0c12', surface: '#12151e', raised: '#1c202c', line: '#333a4a', text: '#f1ece0', muted: '#9a9ca3', accent: '#f1ece0', onAccent: '#0a0c12', bad: '#ff8d6b' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 12, sm: 14, md: 16, lg: 18 }, radius: { control: 0, card: 0 } } }

const NEAR = ['Short night', 'Screen day', 'Skipped a meal', 'Weather', 'Wine', 'Stress', 'Noise', 'Period']
const A = [[2, 14, 5, 6, 0], [6, 9, 3, 4, 1], [9, 16, 8, 7, 3], [15, 8, 4, 3, 1], [17, 19, 6, 5, 4], [23, 13, 7, 9, 0], [30, 10, 4, 5, 5], [31, 11, 5, 8, 5], [38, 15, 9, 10, 2], [44, 7, 3, 3, 1], [47, 18, 6, 6, 0], [52, 12, 5, 4, 3], [58, 9, 7, 12, 7], [66, 14, 4, 5, 6], [71, 16, 6, 7, 2], [79, 10, 8, 8, 0]]
export const samples = { './attacks': A.map(([ago, hour, level, hours, near]) => ({ day: today(-ago), hour, level, hours, near: [NEAR[near]] })) }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const short = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`
const daysAgo = d => Math.round((new Date(today() + 'T00:00:00Z') - new Date(d + 'T00:00:00Z')) / 864e5)

export default function HeadLog() {
  const attacks = useRecords('./attacks')
  const [since, setSince] = useSaved('since', null)
  const [id, setId] = useState(null)
  const t = useNow(30000), one = attacks.get(id), weeks = 12, narrow = screen.narrow, back = (new Date(today() + 'T12:00:00Z').getUTCDay() + 6) % 7
  // Hours since the first Monday shown.
  const place = a => (weeks * 7 - 7 + back - daysAgo(a.day)) * 24 + a.hour
  const month = attacks.filter(a => daysAgo(a.day) < 30), often = NEAR.map(n => [n, attacks.filter(a => a.near?.includes(n)).length]).sort((a, b) => b[1] - a[1]).filter(x => x[1]).slice(0, 4)
  const h = narrow ? 470 : 560, step = (h - 90) / (weeks - 1), y = w => 74 + w * step, tall = narrow ? 58 : 78
  const line = (w, wide) => { const own = attacks.filter(a => Math.floor(place(a) / 168) === w), n = narrow ? 90 : 170
    return Array.from({ length: n + 1 }, (_, i) => { const at = i / n * 168; let up = Math.abs(Math.sin(i * 2.7 + w * 5)) * 1.3; for (const a of own) { const mid = place(a) % 168 + a.hours / 2, far = (at - mid) / (3 + a.hours * 0.55); up += a.level / 10 * tall * Math.exp(-far * far) * (1 + 0.1 * Math.sin(i * 1.9)) } return `${i ? 'L' : 'M'}${(i / n * wide).toFixed(1)} ${(y(w) - up).toFixed(1)}` }).join('') }
  const press = e => { const near = attacks.map(a => { const p = place(a), w = Math.floor(p / 168); return [a.id, Math.hypot(((p % 168) + a.hours / 2) / 168 * (e.w - 52) - e.x, y(w) - a.level / 20 * tall - e.y)] }).filter(x => x[1] < 44).sort((a, b) => a[1] - b[1])[0]; setId(near ? near[0] : null) }
  const begin = () => setSince(now())
  const end = () => { const d = new Date(since); setId(attacks.add({ day: today(-Math.round((new Date(today() + 'T00:00:00') - new Date(since).setHours(0, 0, 0, 0)) / 864e5)), hour: d.getHours(), hours: Math.max(1, Math.round((now() - since) / 36e5)), level: 5, near: [] })); setSince(null) }
  const put = f => attacks.put(id, f), run = since ? Math.floor((t - since) / 6e4) : 0, Flow = narrow ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} gap={narrow ? 20 : 56} pad={narrow ? [16, 22] : [56, 40]} align={narrow ? 'start' : 'center'}>
      <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={6}>
        <Draw w="fill" h={h} onPress={press} label="Twelve weeks of headaches" cursor="pointer">
          {({ w }) => <>
            {Array.from({ length: weeks }, (_, i) => (
              <Fragment key={i}>
                <Path d={line(i, w - 52) + `L${w - 52} ${y(i) + 14}L0 ${y(i) + 14}Z`} fill="bg" />
                <Path d={line(i, w - 52)} stroke="text" strokeW={1.6} />
                <Label x={w} y={y(i)} anchor="end" size={12} color="muted">{short(today((i - weeks + 1) * 7 - back))}</Label>
              </Fragment>))}
            {one && (() => { const p = place(one), x = ((p % 168) + one.hours / 2) / 168 * (w - 52), k = y(Math.floor(p / 168)); return <><Circle cx={x} cy={k - one.level / 10 * tall - 10} r={4} fill="bad" /><Line x1={x} x2={x} y1={k - one.level / 10 * tall - 4} y2={k} stroke="bad" strokeW={1.6} /></> })()}
          </>}
        </Draw>
        <Row w="fill" gap={0} pad={[0, 52, 0, 0]}>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => <Text key={d} grow size="sm" color="muted">{d}</Text>)}</Row>
      </Col>
      <Col w={narrow ? 'fill' : 330} gap={20}>
        {one ? <>
          <Row w="fill" align="end"><Text grow size={36} weight={500} leading={1}>{short(one.day)}</Text><Text color="muted">from {String(one.hour).padStart(2, '0')}:00</Text></Row>
          <Col w="fill" gap={4}><Row w="fill"><Text grow color="muted">Strength</Text><Text weight={600}>{one.level} of 10</Text></Row><Slider label="Strength" min={1} max={10} value={one.level} color="bad" onChange={level => put({ level })} /></Col>
          <Col w="fill" gap={4}><Row w="fill"><Text grow color="muted">Lasted</Text><Text weight={600}>{one.hours} h</Text></Row><Slider label="Hours" min={1} max={48} value={one.hours} onChange={hours => put({ hours })} /></Col>
          <Col w="fill" gap={4}><Row w="fill"><Text grow color="muted">Began at</Text><Text weight={600}>{one.hour}:00</Text></Row><Slider label="Start hour" min={0} max={23} value={one.hour} onChange={hour => put({ hour })} /></Col>
          <Row w="fill" gap={6} wrap>{NEAR.map(n => { const has = one.near?.includes(n); return <Button key={n} size="sm" kind={has ? 'primary' : 'outline'} onPress={() => put({ near: has ? one.near.filter(x => x !== n) : [...(one.near ?? []), n] })}>{n}</Button> })}</Row>
          <Row gap={6}><Button onPress={() => setId(null)}>Done</Button><Button kind="quiet" icon="trash" onPress={() => { attacks.remove(id); setId(null) }}>Remove</Button></Row>
        </> : <>
          <Col gap={0}><Text size={narrow ? 84 : 120} weight={300} leading={0.9}>{since ? (run >= 60 ? `${Math.floor(run / 60)}h${String(run % 60).padStart(2, '0')}` : `${run}m`) : month.length}</Text><Text size="lg" color="muted">{since ? 'since it started' : 'in the last thirty days'}</Text></Col>
          {since ? <Row gap={6}><Button size="lg" kind="primary" onPress={end}>It has passed</Button><Button size="lg" kind="quiet" onPress={() => setSince(null)}>Discard</Button></Row> : <Button size="lg" kind="primary" onPress={begin}>One is starting</Button>}
          <Col w="fill" gap={0} border="line" borders="t">
            {often.map(([n, k]) => <Row key={n} w="fill" minH={38} border="line" borders="b"><Text grow>{n}</Text><Text color="muted">{k} {k === 1 ? 'time' : 'times'}</Text></Row>)}
          </Col>
          <Text size="sm" color="muted">Press a ridge to read or change it.</Text>
        </>}
      </Col>
    </Flow>
  )
}
