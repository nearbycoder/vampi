export const page = { title: 'Soles', icon: 'walk', about: 'How much run is left in each pair', style: {
  dark: false, colors: { bg: '#f6c9bd', surface: '#fbe3dc', raised: '#efb3a3', line: '#d88f7c', text: '#241014', muted: '#7a3f38', accent: '#241014', onAccent: '#f6c9bd' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { md: 15 }, radius: { control: 30, card: 0 } } }
export const samples = { './shoes': [{ name: 'Long run', since: '2026-04-12', km: 512, life: 700, tint: '#2f4bd8' }, { name: 'Track', since: '2026-08-02', km: 148, life: 400, tint: '#e4432d' }, { name: 'Trail', since: '2025-10-20', km: 688, life: 750, tint: '#2d6a4f' }, { name: 'Every day', since: '2026-10-05', km: 236, life: 800, tint: '#f0a202' }] }
const TINTS = ['#2f4bd8', '#e4432d', '#2d6a4f', '#f0a202', '#6c3fb5']
const SOLE = 'M50 4C78 4 92 30 90 62C88 88 78 104 78 128C78 150 86 164 82 190C78 214 66 226 50 226C34 226 24 212 22 190C20 166 28 150 26 128C24 104 10 92 10 60C10 28 26 4 50 4Z'
// How wide the sole is at a height, to keep the studs inside.
const SPAN = [[8, 34, 66], [30, 17, 84], [60, 13, 88], [90, 20, 83], [110, 28, 77], [128, 30, 74], [150, 29, 77], [175, 26, 80], [200, 30, 75], [220, 42, 60]]
const span = y => { const i = Math.max(1, SPAN.findIndex(s => s[0] >= y)), a = SPAN[i - 1], b = SPAN[i], t = (y - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] }
// Studs wear first at the heel's outer edge and under the ball of the foot.
const STUDS = Array.from({ length: 16 }, (_, r) => { const y = 16 + r * 13.2, [l, w] = span(y), n = Math.max(2, Math.round((w - l) / 14)); return Array.from({ length: n }, (_, i) => { const x = l + 6 + (w - l - 12) * (n < 2 ? 0.5 : i / (n - 1)), heel = Math.hypot(x - 72, y - 205) / 70, ball = Math.hypot(x - 48, y - 58) / 62; return { x, y, first: Math.min(heel, ball + 0.12) } }) }).flat().sort((a, b) => a.first - b.first)

function Sole({ shoe, w, on }) {
  const h = w * 2.3, k = w / 100, worn = Math.min(1, shoe.km / shoe.life), gone = Math.round(worn * STUDS.length), d = SOLE.replace(/[\d.]+/g, n => (+n * k).toFixed(1))
  return (
    <Draw w={w} h={h}>
      <Path d={d} fill={shoe.tint} stroke={on ? 'text' : undefined} strokeW={on ? 3 : 0} />
      <Path d={STUDS.slice(gone).map(s => `M${((s.x - 3) * k).toFixed(1)} ${(s.y * k + 2 * k).toFixed(1)}l${(3 * k).toFixed(1)} ${(-4 * k).toFixed(1)}l${(3 * k).toFixed(1)} ${(4 * k).toFixed(1)}`).join('')} stroke="#ffffff" strokeW={2.6 * k} />
      <Path d={STUDS.slice(0, gone).map(s => `M${((s.x - 2) * k).toFixed(1)} ${(s.y * k).toFixed(1)}h${(4 * k).toFixed(1)}`).join('')} stroke="#00000033" strokeW={1.6 * k} />
    </Draw>
  )
}

export default function Soles() {
  const shoes = useRecords('./shoes')
  const [sel, setSel] = useSaved('sel', 's1')
  const [km, setKm] = useState(8)
  const [sure, setSure] = useState(false)
  const small = screen.narrow, cur = shoes.get(sel) ?? shoes[0], left = cur ? Math.max(0, cur.life - cur.km) : 0, w = small ? 118 : Math.min(190, (screen.width - 160) / Math.max(4, shoes.length) - 50)
  const weeks = cur ? Math.max(1, (Date.parse(today()) - Date.parse(cur.since)) / 6048e5) : 1, pace = cur ? cur.km / weeks : 0, end = cur && pace > 0 && left > 0 ? new Date(Date.parse(today()) + left / pace * 6048e5).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : null
  const run = d => shoes.put(cur.id, { km: Math.max(0, Math.round((cur.km + d) * 10) / 10) })
  const add = () => { setSel(shoes.add({ name: 'New pair', since: today(), km: 0, life: 700, tint: TINTS[shoes.length % 5] })); setSure(false) }
  const Two = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} justify="between" gap={small ? 20 : 24} pad={[0, small ? 18 : 44]}>
      <Two w="fill" pad={[small ? 16 : 64, 0]} gap={small ? 4 : 30} align={small ? 'start' : 'end'}>
        <Text size={small ? 88 : 150} weight={600} leading={0.92} track={-5}>{left}</Text>
        <Col grow={!small} gap={0} pad={[0, small ? 0 : 12]}><Text size={small ? 20 : 26} weight={600}>km left in this pair</Text><Text color="muted">{!cur ? 'Add your first pair.' : left === 0 ? 'Worn out. Keep them for the garden.' : end ? `At ${Math.round(pace)} km a week, good until ${end}.` : 'Not run in yet.'}</Text></Col>
        <Button size="lg" kind="outline" icon="plus" off={shoes.length > 7} onPress={add}>New pair</Button>
      </Two>
      <Scroll dir="x" w="fill" gap={small ? 26 : 50} pad={[small ? 18 : 64, 0]} align="end">
        {shoes.map(s => (
          <Col key={s.id} w={w} align="center" gap={12} onPress={() => { setSel(s.id); setSure(false) }} label={`${s.name}, ${s.km} of ${s.life} km`} opacity={s.id === cur?.id ? 1 : 0.72} motion="smooth">
            <Sole shoe={s} w={w} on={s.id === cur?.id} />
            <Text weight={s.id === cur?.id ? 700 : 500} lines={1}>{s.name}</Text><Text size="sm" color="muted">{`${s.km} of ${s.life}`}</Text>
          </Col>
        ))}
      </Scroll>
      {cur && <Two w="fill" pad={[small ? 16 : 64, 0]} gap={small ? 14 : 18}>
        <Row gap={8} w={small ? 'fill' : 'hug'}><Button icon="minus" label="Shorter" onPress={() => setKm(Math.max(1, km - 1))} /><Text w={70} align="center" size="xl" weight={600}>{km} km</Text><Button icon="plus" label="Longer" onPress={() => setKm(Math.min(100, km + 1))} /><Button kind="primary" onPress={() => run(km)}>Ran it</Button><Button kind="quiet" icon="undo" label="Take that run off" onPress={() => run(-km)} /></Row>
        <Row grow={!small} w={small ? 'fill' : undefined} gap={8} justify={small ? 'start' : 'end'}><Input w={small ? 140 : 170} label="Name" value={cur.name} onChange={name => shoes.put(cur.id, { name })} /><Text color="muted">lasts</Text><Input w={76} type="number" label="Life in km" value={String(cur.life)} onChange={v => Number(v) > 0 && shoes.put(cur.id, { life: Math.min(9999, Math.round(Number(v)) || 1) })} /><Button kind="quiet" icon="trash" label={sure ? 'Yes, remove this pair' : 'Remove this pair'} onPress={() => { if (sure) { shoes.remove(cur.id); setSure(false) } else setSure(true) }}>{sure ? 'Sure?' : undefined}</Button></Row>
      </Two>}
    </Col>
  )
}
