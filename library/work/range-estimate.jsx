export const page = { title: 'Range Estimate', icon: 'chart', about: 'Three guesses for each part, one honest date', style: {
  dark: false, colors: { bg: '#f7faf3', surface: '#ffffff', raised: '#e6eedd', line: '#cfddc3', text: '#17301f', muted: '#5c7562', accent: '#1f7a4d', onAccent: '#ffffff', warn: '#d97706' },
  fonts: { body: 'mono', title: 'grotesk' }, sizes: { xs: 11, sm: 12, md: 13, lg: 16 }, radius: { control: 3, card: 4 } } }
export const samples = { './parts': [{ name: 'Take down the old wall', lo: 1, mid: 2, hi: 4 }, { name: 'Pipes and wiring', lo: 3, mid: 5, hi: 14 }, { name: 'Plaster', lo: 2, mid: 3, hi: 5 }, { name: 'Tiles', lo: 3, mid: 4, hi: 9 }, { name: 'Kitchen fitted', lo: 2, mid: 4, hi: 12 }] }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
// How likely it is to be done by z deviations past the middle.
const upTo = z => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p }
const workday = n => { let t = Date.parse(today()), k = 0; while (k < n) { t += 864e5; const w = new Date(t).getUTCDay(); if (w && w < 6) k++ } const d = new Date(t); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}` }

export default function RangeEstimate() {
  const parts = useRecords('./parts'), small = screen.narrow
  const [sure, setSure] = useSaved('sure', 0.85), [held, setHeld] = useState(null), [name, setName] = useState('')
  const live = parts.map(p => held?.id === p.id ? { ...p, ...held.v } : p), mean = live.reduce((n, p) => n + (p.lo + 4 * p.mid + p.hi) / 6, 0), sd = Math.sqrt(live.reduce((n, p) => n + ((p.hi - p.lo) / 6) ** 2, 0)) || 0.5
  const W = Math.min(screen.width - (small ? 28 : 112), 1160), from = Math.max(0, mean - 4 * sd), to = mean + 4.4 * sd, X = v => (v - from) / (to - from) * W, H = small ? 210 : 280, dens = v => Math.exp(-(((v - mean) / sd) ** 2) / 2), Y = v => H - 34 - dens(v) * (H - 64)
  let z = -3; while (upTo(z) < sure && z < 3) z += 0.02; const by = mean + z * sd, days = Math.ceil(by), step = Math.max(1, Math.ceil((to - from) / (small ? 6 : 12))), sum = live.reduce((n, p) => n + p.mid, 0)
  const curve = (a, b) => Array.from({ length: 61 }, (_, i) => { const v = a + (b - a) * i / 60; return `${i ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(v).toFixed(1)}` }).join('')
  const pick = e => setSure(Math.max(0.05, Math.min(0.99, Math.round(upTo((from + e.x / e.w * (to - from) - mean) / sd) * 100) / 100)))
  const most = Math.max(10, ...parts.map(p => p.hi)) * 1.2, side = small ? 0 : 270, bw = W - side - (small ? 0 : 60), rh = small ? 72 : 50, PX = v => 12 + v / most * (bw - 24)
  const drag = (p, e) => {
    const v = Math.max(0.5, Math.round((e.x - 12) / (bw - 24) * most * 2) / 2)
    if (e.phase === 'start') { const k = ['lo', 'mid', 'hi'].sort((a, b) => Math.abs(PX(p[a]) - e.x) - Math.abs(PX(p[b]) - e.x))[0]; setHeld({ id: p.id, k, v: { lo: p.lo, mid: p.mid, hi: p.hi } }) }
    else if (held && e.phase === 'move') { const g = { ...held.v }; g[held.k] = held.k === 'lo' ? Math.min(v, g.mid) : held.k === 'hi' ? Math.max(v, g.mid) : Math.max(g.lo, Math.min(g.hi, v)); setHeld({ ...held, v: g }) }
    else if (held) { parts.put(held.id, held.v); setHeld(null) }
  }
  const add = () => { if (name.trim() && !parts.some(p => p.name === name.trim())) parts.add({ name: name.trim(), lo: 1, mid: 2, hi: 5 }); setName('') }
  return (
    <Col w="fill" minH={screen.height} align="center" pad={small ? [14, 20] : [56, 38]} gap={small ? 16 : 20}>
      <Row w={W} align="end" gap={20} wrap={small}>
        <Col grow gap={6} minW={small ? W : 400}><Text font="grotesk" size={small ? 34 : 50} weight={600} leading={1} track={-1}>{parts.length ? `By ${workday(days)}` : 'Nothing to estimate'}</Text><Text size={14} color="muted">{parts.length ? `${days} working days, and you will be right ${Math.round(sure * 100)} times in a hundred` : 'Add the first part below.'}</Text></Col>
        <Text size={14} color="warn" maxW={small ? undefined : 320}>{parts.length ? `The likely guesses add up to ${sum}. That date holds only ${Math.round(upTo((sum - mean) / sd) * 100)} times in a hundred.` : ''}</Text>
      </Row>
      <Draw w={W} h={H} onPress={pick} onDrag={pick} cursor="pointer" label="How sure">
        {Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => Math.ceil(from) + i * step).filter(v => v < to).map(v => <Fragment key={v}><Line x1={X(v)} x2={X(v)} y1={0} y2={H - 28} stroke="line" strokeW={1} /><Label x={Math.max(8, X(v))} y={H - 10} anchor="center" size={12} color="muted">{v}</Label></Fragment>)}
        {[0.25, 0.5, 0.75].map(f => <Line key={f} x1={0} x2={W} y1={(H - 28) * f} y2={(H - 28) * f} stroke="line" strokeW={1} />)}
        <Path d={`${curve(from, by)}L${X(by)} ${H - 30}L${X(from)} ${H - 30}Z`} fill="accent" opacity={0.85} /><Path d={curve(from, to)} stroke="text" strokeW={2.5} />
        <Line x1={X(sum)} x2={X(sum)} y1={Y(sum)} y2={H - 30} stroke="warn" strokeW={2.5} dash={[4, 5]} /><Line x1={X(by)} x2={X(by)} y1={14} y2={H - 30} stroke="text" strokeW={2.5} /><Circle cx={X(by)} cy={14} r={8} fill="text" />
        <Label x={X(by) + (X(by) > W - 80 ? -16 : 16)} y={14} anchor={X(by) > W - 80 ? 'end' : 'start'} base="middle" size={16} weight={700} color="text">{`${Math.round(sure * 100)}%`}</Label>
      </Draw>
      <Col w={W} gap={0}>
        {live.map(p => (
          <Row key={p.id} w="fill" h={rh} border="line" borders="t" wrap={small} gap={0}>
            <Row w={small ? W : side} h={small ? 28 : undefined} gap={6}><Entry grow size={14} label="Name" value={p.name} onChange={name => parts.put(p.id, { name })} />{small && <Text size={12} color="muted">{p.lo} {p.mid} {p.hi}</Text>}<Icon name="close" size={14} color="muted" label={`Remove ${p.name}`} onPress={() => parts.remove(p.id)} />{!small && <Col w={14} />}</Row>
            <Draw w={bw} h={40} onDrag={e => drag(p, e)} cursor="pointer" label={`Best, likely and worst for ${p.name}`}>
              <Line x1={PX(0)} x2={PX(most)} y1={20} y2={20} stroke="line" strokeW={1} /><Poly closed points={[[PX(p.lo), 20], [PX(p.mid), 8], [PX(p.hi), 20], [PX(p.mid), 32]]} fill="accent" opacity={0.3} />
              {['lo', 'hi'].map(k => <Circle key={k} cx={PX(p[k])} cy={20} r={6} fill="bg" stroke="accent" strokeW={2.5} />)}<Circle cx={PX(p.mid)} cy={20} r={8} fill="accent" />
            </Draw>
            {!small && <Text w={60} align="right" color="muted" size={12}>{p.lo}/{p.mid}/{p.hi}</Text>}
          </Row>
        ))}
        <Row w="fill" h={50} border="line" borders="tb" gap={10}><Entry grow size={14} placeholder="Another part of the work" value={name} onChange={setName} onEnter={add} /><Icon name="plus" size={17} label="Add" onPress={add} /></Row>
      </Col>
      <Text w={W} size={12} color="muted">Drag the three points of a part: at best, most likely, at worst, in days.</Text>
    </Col>
  )
}
