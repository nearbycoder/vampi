export const page = { title: 'Spot size', icon: 'search', about: 'The same mark, measured month by month', style: {
  dark: false, colors: { bg: '#eccfb8', surface: '#f6e2d1', raised: '#dfb99c', line: '#c4977a', text: '#3a1f12', muted: '#7d5038', accent: '#6b2f17', onAccent: '#fbeee3', bad: '#a8321f' },
  fonts: { body: 'sans', title: 'didone' }, sizes: { sm: 13, md: 15, lg: 18 }, radius: { control: 24, card: 20 } } }

const EDGE = ['Even edge', 'Uneven edge'], TONE = ['One colour', 'Several colours'], FEEL = ['Quiet', 'Itches', 'Bled']
const M = (ago, w, h, edge = 0, tone = 0) => ({ day: today(-ago), w, h, edge, tone, feel: 0 })
export const samples = { './spots': [{ id: 'a', name: 'Left shoulder', order: 1 }, { id: 'b', name: 'Below the right knee', order: 2 }, { id: 'c', name: 'Lower back', order: 3 }],
  './sizes': [...[M(214, 4, 3.5), M(151, 4, 3.5), M(92, 4.5, 4), M(33, 5, 4, 1)].map(m => ({ ...m, spot: 'a' })), ...[M(210, 3, 3), M(95, 3, 3)].map(m => ({ ...m, spot: 'b' })), ...[M(120, 6, 5, 0, 1), M(34, 6, 5, 0, 1)].map(m => ({ ...m, spot: 'c' }))] }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const short = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`, since = d => Math.round((new Date(today() + 'T12:00:00Z') - new Date(d + 'T12:00:00Z')) / 864e5)
// An outline that wobbles more when the edge is uneven, and always the same way.
const blob = (c, rx, ry, rough) => Array.from({ length: 48 }, (_, i) => { const a = i / 48 * 2 * Math.PI, k = 1 + (rough ? 0.09 : 0.015) * (Math.sin(a * 3 + 1) + 0.7 * Math.sin(a * 7)); return [c + Math.cos(a) * rx * k, c + Math.sin(a) * ry * k] })

export default function SpotSize() {
  const spots = useRecords('./spots').by('order'), sizes = useRecords('./sizes')
  const [id, setId] = useSaved('open', 'a')
  const [now1, setNow1] = useState(null)
  const [name, setName] = useState(null)
  const spot = spots.get(id) ?? spots[0], list = spot ? sizes.where({ spot: spot.id }).by('day') : [], last = list.at(-1), first = list[0], cur = now1 ?? { w: last?.w ?? 4, h: last?.h ?? 4, edge: last?.edge ?? 0, tone: last?.tone ?? 0, feel: 0 }
  const narrow = screen.narrow, S = narrow ? screen.width - 32 : Math.min(660, screen.height - 90), c = S / 2, mm = S / 22, Flow = narrow ? Col : Row
  const drag = e => { const x = Math.abs(e.x - c) / mm * 2, y = Math.abs(e.y - c) / mm * 2, fit = v => Math.max(0.5, Math.min(20, Math.round(v * 2) / 2)); setNow1({ ...cur, ...(x > y * 1.8 ? { w: fit(x) } : y > x * 1.8 ? { h: fit(y) } : { w: fit(Math.hypot(e.x - c, e.y - c) / mm * 2), h: fit(Math.hypot(e.x - c, e.y - c) / mm * 2 * cur.h / cur.w) }) }) }
  const save = () => { const had = list.find(m => m.day === today()); if (had) sizes.put(had.id, cur); else sizes.add({ ...cur, day: today(), spot: spot.id }); setNow1(null) }
  const add = () => { if (name?.trim()) { setId(spots.add({ name: name.trim(), order: (spots.at(-1)?.order ?? 0) + 1 })); setNow1(null) } setName(null) }
  const pick = (k, words) => (
    <Row gap={6} wrap>
      {words.map((w, i) => <Button key={w} size="sm" kind={cur[k] === i ? 'primary' : 'outline'} onPress={() => setNow1({ ...cur, [k]: i })}>{w}</Button>)}
    </Row>)
  const by = k => (first && last ? last[k] - first[k] : 0), grew = Math.abs(by('w')) >= Math.abs(by('h')) ? by('w') : by('h'), seen = last ? since(last.day) : 0
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={narrow ? 18 : 70} pad={narrow ? [16, 18] : [48, 36]}>
      <Stack w={S} h={S} radius={S} bg={{ from: '#f8e6d7', to: '#e3bfa4', angle: 150 }} border="surface" borderW={8} clip shadow={{ y: 12, blur: 34, color: '#7d503855' }}>
        <Draw x={-8} y={-8} w={S} h={S} onDrag={drag} onPress={drag} label="Size of the spot, drag the edge" cursor="pointer">
          {Array.from({ length: 21 }, (_, i) => i - 10).map(v => <Fragment key={v}><Line x1={c + v * mm} x2={c + v * mm} y1={S - (v % 5 ? 44 : 56)} y2={S - 30} stroke="text" strokeW={v % 5 ? 0.8 : 1.6} opacity={Math.abs(v) > 7 ? 0 : 1} />{v % 5 === 0 && Math.abs(v) < 8 && <Label x={c + v * mm} y={S - 64} anchor="center" size={12} color="muted">{Math.abs(v)}</Label>}</Fragment>)}
          <Poly closed points={blob(c, cur.w * mm / 2, cur.h * mm / 2, cur.edge)} fill={cur.tone ? { from: '#3f1c10', via: '#8a4526', to: '#5b2412', angle: 60 } : { from: '#7a3a20', to: '#5c2915', angle: 160 }} />
          {list.slice(-5).map((m, i, l) => <Poly key={m.id} closed points={blob(c, m.w * mm / 2, m.h * mm / 2, m.edge)} stroke={i === l.length - 1 ? 'bg' : 'accent'} strokeW={1.6} dash={[4, 5]} opacity={0.5 + i / l.length / 2} />)}
          <Line x1={c - cur.w * mm / 2} x2={c + cur.w * mm / 2} y1={c - cur.h * mm / 2 - 18} y2={c - cur.h * mm / 2 - 18} stroke="text" strokeW={1.6} />
          {[-1, 1].map(s => <Line key={s} x1={c + s * cur.w * mm / 2} x2={c + s * cur.w * mm / 2} y1={c - cur.h * mm / 2 - 25} y2={c - cur.h * mm / 2 - 11} stroke="text" strokeW={1.6} />)}
          <Label x={c} y={c - cur.h * mm / 2 - 30} anchor="center" size={narrow ? 18 : 24} font="didone" weight={600} color="text">{`${cur.w} × ${cur.h} mm`}</Label>
        </Draw>
      </Stack>
      <Col w={narrow ? 'fill' : 390} gap={narrow ? 14 : 20}>
        <Row gap={6} wrap>{spots.map(s => <Button key={s.id} kind={s.id === spot?.id ? 'primary' : 'outline'} onPress={() => { setId(s.id); setNow1(null) }}>{s.name}</Button>)}{name === null ? <Button kind="quiet" icon="plus" label="Add a spot" onPress={() => setName('')} /> : <Input w={190} focus placeholder="Where is it?" value={name} onChange={setName} onEnter={add} />}</Row>
        {spot ? <>
          <Col gap={4}><Text font="title" size={narrow ? 28 : 40} leading={1.1} weight={600}>{!last ? 'First measurement' : grew ? `${Math.abs(grew)} mm ${grew > 0 ? 'larger' : 'smaller'} since ${short(first.day)}` : 'Same size as at the start'}</Text><Text color="muted">{last ? `Last looked at ${seen > 1 ? `${seen} days ago` : seen ? 'yesterday' : 'today'}. Drag the edge to today's size.` : 'Hold a ruler beside it and drag the edge until it matches.'}</Text></Col>
          {pick('edge', EDGE)}{pick('tone', TONE)}{pick('feel', FEEL)}
          <Row gap={8}>
            <Button size="lg" kind="primary" onPress={save}>Keep today's size</Button>
            <Menu items={[last && { label: 'Remove the last size', icon: 'undo', onPress: () => sizes.remove(last.id) }, { label: 'Remove this spot', icon: 'trash', danger: true, onPress: () => { sizes.where({ spot: spot.id }).forEach(m => sizes.remove(m.id)); spots.remove(spot.id) } }]} />
          </Row>
          <Row w="fill" gap={6} align="end">
            {list.slice(-6).map(m => (
              <Col key={m.id} grow gap={6} align="center">
                <Col w={m.w * 7} h={m.h * 7} radius={40} bg="accent" />
                <Text size={12} color="muted">{short(m.day)}</Text>
              </Col>))}
          </Row>
        </> : <Empty icon="search" title="No spot yet">Name the first one after the place it is in.</Empty>}
      </Col>
    </Flow>
  )
}
