export const page = { title: 'Forgetting curves', icon: 'trending-down', about: 'How much of each topic is left, and when to go back', style: {
  dark: true, colors: { bg: '#07131c', surface: '#0d1e2a', raised: '#142a39', line: '#1f3a4b', text: '#e8f3f7', muted: '#7fa0b0', accent: '#58e0c0', onAccent: '#04241d', warn: '#ffc857', bad: '#ff7a6b' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 8, card: 14 } } }

// What is left falls as e^(-t/s). Each review in time makes s, the days a memory lasts, about twice as long.
const T = (name, ago, stays, times, ink) => ({ name, last: today(-ago), stays, times, ink })
export const samples = { './topics': [T('Cell division', 3, 9, 3, 0), T('Causes of the First World War', 6, 12, 2, 1), T('Quadratic formula', 1, 4, 1, 2), T('French past tense', 10, 38, 5, 3), T('Plate tectonics', 5, 6, 2, 4)] }
const INK = ['#58e0c0', '#ffc857', '#ff8a7a', '#8fb7ff', '#d59bff', '#9fdc5c']
const DAY = 864e5, FLOOR = 0.7
const at = d => { const [y, m, n] = d.split('-').map(Number); return Date.UTC(y, m - 1, n) }

export default function ForgettingCurves() {
  const topics = useRecords('./topics')
  const [pick, setPick] = useSaved('pick', null)
  const [name, setName] = useState('')
  const [look, setLook] = useState(null)
  const now_ = at(today()), left = (t, day = 0) => { const gone = (now_ - at(t.last)) / DAY + day; return gone < 0 ? 0 : Math.exp(-gone / t.stays) }
  const dueIn = t => Math.ceil(-Math.log(FLOOR) * t.stays - (now_ - at(t.last)) / DAY), list = [...topics].sort((a, b) => dueIn(a) - dueIn(b)), t = topics.get(pick) ?? list[0]
  const review = t => {
    const r = left(t), grow = r < 0.98 ? 1 + 1.3 * Math.min(1, (1 - r) / (1 - FLOOR)) * (r < 0.35 ? 0.4 : 1) : 1
    topics.put(t.id, { last: today(), stays: Math.max(2, Math.round(t.stays * grow * 10) / 10), times: t.times + 1 })
  }
  const add = () => { if (name.trim() && topics.length < 12) { setPick(topics.add({ name: name.trim(), last: today(), stays: 3, times: 1, ink: topics.length % INK.length })); setName('') } }
  const B = -10, F = 24, h = screen.narrow ? 330 : Math.max(380, screen.height - 340), when = d => d <= 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`
  const mean = topics.length ? topics.reduce((s, t) => s + left(t), 0) / topics.length : 0
  return (
    <Col w="fill" minH={screen.height} gap={screen.narrow ? 18 : 22} pad={screen.narrow ? [16, 20] : [44, 32]}>
      <Row w="fill" gap={24} align="end" wrap={screen.narrow}>
        <Col grow minW={230} gap={2}><Text size={screen.narrow ? 24 : 30} weight={600}>{t ? t.name : 'Nothing learned yet'}</Text>
          <Text color="muted">{t ? `Seen ${t.times === 1 ? 'once' : `${t.times} times`}. ${Math.round(left(t) * 100)}% is still there. Go back ${when(dueIn(t))}.` : 'Add the first topic below'}</Text></Col>
        {t && <Row gap={8}><Button kind="primary" icon="refresh" onPress={() => review(t)}>Reviewed today</Button><Button kind="quiet" icon="trash" label={`Remove ${t.name}`} onPress={() => { topics.remove(t.id); setPick(null) }} /></Row>}
      </Row>
      <Draw w="fill" h={h} label="What is left over time" onHover={e => setLook(e && e.x !== undefined ? e.x / e.w : null)} onPress={e => setLook(e.x / e.w)}>
        {({ w }) => {
          const x = d => (d - B) / (F - B) * w, y = r => 14 + (1 - r) * (h - 44), day = look === null ? null : B + look * (F - B)
          const curve = t => { const from = Math.max(B, -(now_ - at(t.last)) / DAY), p = []; for (let d = from; d <= F; d += 0.5) p.push([x(d), y(left(t, d))]); return p }
          return <>
            <Rect x={0} y={y(1)} w={w} h={y(FLOOR) - y(1)} fill="surface" /><Line x1={0} x2={w} y1={y(FLOOR)} y2={y(FLOOR)} stroke="muted" strokeW={1} dash={[2, 5]} />
              <Label x={w - 6} y={y(FLOOR) + 16} anchor="end" size={12} color="muted">below this it costs more to relearn</Label>
            {[0.5, 0].map(r => <Line key={r} x1={0} x2={w} y1={y(r)} y2={y(r)} stroke="line" strokeW={1} />)}
            {[-7, 0, 7, 14, 21].map(d => <Label key={d} x={x(d)} y={h - 8} anchor="center" size={12} weight={d ? 400 : 700} color={d ? 'muted' : 'text'}>{d === 0 ? 'Today' : d < 0 ? 'A week ago' : `${d / 7} ${d === 7 ? 'week' : 'weeks'}`}</Label>)}
            {t && (() => { const p = curve(t); return <Path d={'M' + p.map(q => q.map(n => n.toFixed(1)).join(' ')).join('L') + `L${w} ${y(0)}L${p[0][0].toFixed(1)} ${y(0)}Z`} fill={{ from: INK[t.ink % 6] + '55', to: INK[t.ink % 6] + '00' }} /> })()}
            {topics.map(k => { const p = curve(k), on = k.id === t?.id; return <Fragment key={k.id}><Line x1={p[0][0]} x2={p[0][0]} y1={y(0)} y2={p[0][1]} stroke={INK[k.ink % 6]} strokeW={1} opacity={0.4} />
              <Poly points={p} stroke={INK[k.ink % 6]} strokeW={on ? 4 : 1.8} opacity={on ? 1 : 0.75} onPress={() => setPick(k.id)} />
                <Circle cx={x(0)} cy={y(left(k))} r={on ? 7 : 4.5} fill={INK[k.ink % 6]} onPress={() => setPick(k.id)} /></Fragment> })}
            <Line x1={x(0)} x2={x(0)} y1={y(1)} y2={y(0)} stroke="text" strokeW={1} opacity={0.5} />
            {day !== null && day > 0.5 && t && <><Line x1={x(day)} x2={x(day)} y1={y(1)} y2={y(0)} stroke="muted" strokeW={1} />
              <Label x={x(day) + 8} y={y(left(t, day)) - 10} size={14} weight={700}>{`${Math.round(left(t, day) * 100)}% in ${Math.round(day)} days`}</Label></>}
          </>
        }}
      </Draw>
      <Grid minCol={screen.narrow ? 330 : 200} gap={screen.narrow ? 4 : 12}>
        <Input value={name} onChange={setName} onEnter={add} placeholder={topics.length < 12 ? 'Learned something today?' : 'Twelve is enough for one chart'} end={<Icon name="plus" label="Add it" onPress={add} />} />
        {list.map(k => { const d = dueIn(k), r = left(k), on = k.id === t?.id; return <Row key={k.id} w="fill" gap={12} pad={[12, 10]} radius={10} bg={on ? 'raised' : undefined} onPress={() => setPick(k.id)}>
          <Col w={4} h={34} radius={2} bg={INK[k.ink % 6]} />
          <Col grow gap={0}><Text lines={1} weight={600}>{k.name}</Text><Text size="sm" color={d <= 0 ? 'warn' : 'muted'}>{Math.round(r * 100)}%, {d <= 0 ? 'go back now' : when(d)}</Text></Col>
        </Row> })}
      </Grid>
      <Text size="sm" color="muted">{Math.round(mean * 100)}% of everything here is in your head right now, going by a simple model of forgetting.</Text>
    </Col>
  )
}
