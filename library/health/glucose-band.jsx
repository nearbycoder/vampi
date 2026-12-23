export const page = { title: 'Glucose band', icon: 'activity', about: 'Two weeks of readings laid over one day' }

const WHEN = ['Before a meal', 'After a meal', 'Bedtime', 'Other']
const wave = m => 6.1 + 2.4 * Math.exp(-(((m - 540) / 70) ** 2)) + 2 * Math.exp(-(((m - 840) / 80) ** 2)) + 2.6 * Math.exp(-(((m - 1210) / 90) ** 2))
export const samples = { './readings': Array.from({ length: 14 }, (_, d) => [430, 555, 735, 850, 1090, 1220, 1360].filter((_, k) => (d * 3 + k) % 4 || !d).filter(m => d || m < 570).map((m, k) => { const at = m + (d * 17 + k * 11) % 50 - 25; return { day: today(-d), at, v: Math.round((wave(at) + Math.sin(d * 5 + k * 3) * 1.3) * 10) / 10, when: [0, 1, 0, 1, 0, 1, 2][k] } })).flat() }
const clock = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

export default function GlucoseBand() {
  const readings = useRecords('./readings')
  const [band, setBand] = useSaved('band', [4, 8])
  const [mg, setMg] = useSaved('mg', false)
  const [value, setValue] = useState(6.4)
  const [when, setWhen] = useState(0)
  const [id, setId] = useState(null)
  const [setup, setSetup] = useState(false)
  const s = useStyle(), narrow = screen.narrow, d = new Date(now()), minute = d.getUTCHours() * 60 + d.getUTCMinutes(), list = readings.filter(r => r.day > today(-14)), one = readings.get(id)
  const show = v => mg ? String(Math.round(v * 18)) : v.toFixed(1), unit = mg ? 'mg/dl' : 'mmol/l', inside = list.filter(r => r.v >= band[0] && r.v <= band[1]).length, share = list.length ? Math.round(inside / list.length * 100) : 0
  const H = narrow ? 320 : Math.min(470, screen.height - 330), y = v => 12 + (H - 44) * (1 - (Math.max(2, Math.min(15, v)) - 2) / 13)
  // For each half hour the middle and the outer fifths of what was read within an hour and a half.
  const curve = useMemo(() => Array.from({ length: 37 }, (_, i) => 360 + i * 30).map(t => { const near = list.filter(r => Math.abs(r.at - t) < 90).map(r => r.v).sort((a, b) => a - b), q = p => near[Math.min(near.length - 1, Math.floor(p * near.length))]; return near.length > 2 ? [t, q(0.15), q(0.5), q(0.85)] : null }).filter(Boolean), [list.length, id, one?.v])
  const press = e => { const w = e.w - 40, near = list.map(r => [r.id, Math.hypot(40 + (r.at - 300) / 1140 * w - e.x, y(r.v) - e.y)]).sort((a, b) => a[1] - b[1])[0]; setId(near && near[1] < 24 ? near[0] : null) }
  const tone = v => (v < band[0] ? 'warn' : v > band[1] ? 'accent' : 'text')
  const Flow = narrow ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 22] : [56, 40]} gap={narrow ? 20 : 28} justify="between">
      <Row w="fill" align="end" gap={14}>
        <Text size={narrow ? 72 : 112} weight={600} leading={0.9} track={-4}>{share}<Text size={narrow ? 30 : 44} color="muted">%</Text></Text>
        <Col grow gap={2} pad={[0, 0, 6, 0]}><Text weight={600} size="lg">inside your band</Text><Text color="muted">{show(band[0])} to {show(band[1])} {unit}, {list.length} readings in 14 days</Text></Col>
        <Button kind="outline" icon="settings" label="Band and unit" onPress={() => setSetup(true)} />
      </Row>
      <Draw w="fill" h={H} onPress={press} label="Readings by time of day" cursor="pointer">
        {({ w }) => { const x = m => 40 + (m - 300) / 1140 * (w - 40), pts = k => curve.map(c => `${x(c[0]).toFixed(1)} ${y(c[k]).toFixed(1)}`); return <>
          <Rect x={40} y={y(band[1])} w={w - 40} h={y(band[0]) - y(band[1])} fill="good/15" />
          {[2, 4, 6, 8, 10, 12, 14].map(v => <Fragment key={v}><Line x1={40} x2={w} y1={y(v)} y2={y(v)} stroke="line" strokeW={0.7} /><Label x={30} y={y(v)} anchor="end" base="middle" size={11} color="muted">{show(v)}</Label></Fragment>)}
          {curve.length > 1 && <><Path d={`M${pts(3).join('L')}L${pts(1).reverse().join('L')}Z`} fill="text/12" /><Path d={`M${pts(2).join('L')}`} stroke="text" strokeW={2.5} /></>}
          {list.map(r => <Circle key={r.id} cx={x(r.at)} cy={y(r.v)} r={r.id === id ? 8 : 4} fill={tone(r.v)} stroke={r.id === id ? 'text' : r.day === today() ? 'bg' : undefined} strokeW={2} opacity={r.day === today() || r.id === id ? 1 : 0.6} motion="smooth" />)}
          <Line x1={x(minute)} x2={x(minute)} y1={12} y2={H - 32} stroke="muted" strokeW={1} dash={[2, 5]} />
          {[360, 540, 720, 900, 1080, 1260].map(m => <Label key={m} x={x(m)} y={H - 10} anchor="center" size={11} color="muted">{clock(m)}</Label>)}
        </> }}
      </Draw>
      {one ? (
        <Row w="fill" gap={14} border="line" borders="t" pad={[0, 16]} wrap>
          <Text size={40} weight={600} leading={1} color={tone(one.v)}>{show(one.v)}</Text><Col grow minW={150}><Text weight={500}>{WHEN[one.when]}</Text><Text color="muted" size="sm">{one.day === today() ? 'Today' : one.day.split('-').reverse().slice(0, 2).join('.')} at {clock(one.at)}</Text></Col>
          <Button kind="quiet" icon="trash" onPress={() => { readings.remove(id); setId(null) }}>Remove</Button><Button onPress={() => setId(null)}>Done</Button>
        </Row>
      ) : (
        <Flow w="fill" gap={narrow ? 14 : 28} border="line" borders="t" pad={[0, 16]}>
          <Row gap={10} w={narrow ? 'fill' : 150} align="baseline"><Text size={40} weight={600} leading={1} color={tone(value)}>{show(value)}</Text><Text size="sm" color="muted">{unit}</Text></Row>
          <Col grow={!narrow} w={narrow ? 'fill' : undefined}><Slider label="Reading" min={2} max={20} step={0.1} value={value} color={tone(value)} onChange={setValue} /></Col>
          <Select w={narrow ? screen.width - 32 : 170} label="When" value={when} options={WHEN.map((label, v) => ({ value: v, label }))} onChange={setWhen} />
          <Button kind="primary" h={narrow ? 48 : s.control.h + 2} w={narrow ? 'fill' : undefined} onPress={() => setId(readings.add({ day: today(), at: minute, v: value, when }))}>Add reading</Button>
        </Flow>)}
      {setup && <Dialog title="Band and unit" onClose={() => setSetup(false)} actions={<Button kind="primary" onPress={() => setSetup(false)}>Done</Button>}>
        <Text color="muted">Use the numbers you agreed with your clinic.</Text>
        {['From', 'To'].map((t, i) => <Col key={t} w="fill" gap={4}><Row w="fill"><Text grow>{t}</Text><Text weight={600}>{show(band[i])} {unit}</Text></Row><Slider label={t} min={3} max={14} step={0.1} value={band[i]} onChange={v => setBand(i ? [Math.min(band[0], v - 0.5), v] : [v, Math.max(band[1], v + 0.5)])} /></Col>)}
        <Row w="fill"><Text grow>Unit</Text><Choice value={mg} options={[{ value: false, label: 'mmol/l' }, { value: true, label: 'mg/dl' }]} onChange={setMg} /></Row>
      </Dialog>}
    </Col>
  )
}
