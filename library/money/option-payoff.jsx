export const page = { title: 'Option Payoff', icon: 'activity', about: 'Drag the strikes and see where a trade wins' }
export const samples = { './legs': [{ side: 1, kind: 'put', strike: 92, cost: 1.9 }, { side: -1, kind: 'put', strike: 98, cost: 3.6 }, { side: -1, kind: 'call', strike: 106, cost: 3.4 }, { side: 1, kind: 'call', strike: 112, cost: 1.7 }] }
const PLANS = {
  'Iron condor': [[1, 'put', -8, 1.9], [-1, 'put', -2, 3.6], [-1, 'call', 6, 3.4], [1, 'call', 12, 1.7]], 'Straddle': [[1, 'call', 0, 4.8], [1, 'put', 0, 4.5]], 'Call spread': [[1, 'call', 0, 4.8], [-1, 'call', 8, 2.1]], 'Covered call': [[1, 'share', 0, 0], [-1, 'call', 5, 3.1]],
}
const fmt = n => (n < 0 ? '-' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US')
const worth = (l, p) => l.kind === 'share' ? l.side * (p - l.strike) : l.side * (Math.max(0, l.kind === 'call' ? p - l.strike : l.strike - p) - l.cost)

export default function OptionPayoff() {
  const legs = useRecords('./legs')
  const [spot, setSpot] = useSaved('spot', 100)
  const [lots, setLots] = useSaved('lots', 2)
  const [look, setLook] = useState(null)
  const [hold, setHold] = useState(null)
  const narrow = screen.narrow, k = lots * 100, lo = Math.max(0, Math.floor(spot * 0.76)), hi = Math.ceil(spot * 1.24), at = p => legs.reduce((a, l) => a + worth(l, p), 0) * k
  const N = 240, pts = Array.from({ length: N + 1 }, (_, i) => lo + (hi - lo) * i / N), vals = pts.map(at), far = [0, ...legs.map(l => l.strike), spot * 10].map(at)
  const best = Math.max(...vals), worst = Math.min(...vals), slope = legs.reduce((a, l) => a + (l.kind === 'put' ? 0 : l.side), 0), endless = slope > 0, ruin = slope < 0
  const even = pts.slice(1).flatMap((p, i) => vals[i] === 0 ? [pts[i]] : vals[i] * vals[i + 1] < 0 ? [pts[i] + (p - pts[i]) * vals[i] / (vals[i] - vals[i + 1])] : [])
  const top = Math.max(100, best) * 1.18, low = Math.min(-100, worst) * 1.18, H = narrow ? 330 : Math.max(330, screen.height - 400)
  const load = name => { legs.forEach(l => legs.remove(l.id)); PLANS[name].forEach(([side, kind, off, cost]) => legs.add({ side, kind, strike: Math.round(spot + off), cost })) }
  const drag = e => {
    const p = lo + Math.max(0, Math.min(1, e.x / e.w)) * (hi - lo)
    if (e.phase === 'move' && hold) return legs.put(hold, { strike: Math.round(p) })
    if (e.phase === 'end') return setHold(null)
    const near = [...legs].filter(l => l.kind !== 'share').sort((a, b) => Math.abs(a.strike - p) - Math.abs(b.strike - p))[0]
    if (near && Math.abs(near.strike - p) / (hi - lo) * e.w < 18 && e.y > e.h - 70) setHold(near.id); else setLook(+p.toFixed(1))
  }
  const seen = look ?? spot
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [0, 20] : [0, 34]} gap={narrow ? 16 : 24}>
      <Row w="fill" pad={[narrow ? 18 : 56, 0]} gap={narrow ? 18 : 48} align="end">
        <Col grow gap={2}><Text color="muted" lines={1}>At ${seen} on the last day</Text><Text size={narrow ? 48 : 84} weight={500} leading={1} track={-2} color={at(seen) >= 0 ? 'good' : 'bad'} lines={1}>{fmt(at(seen))}</Text></Col>
        {[['Most to win', endless ? 'No limit' : fmt(Math.max(best, ...far)), 'good'], ['Most to lose', ruin ? 'No limit' : fmt(Math.min(worst, ...far)), 'bad'], ...(narrow ? [] : [['Even at', even.length ? even.slice(0, 3).map(e => e.toFixed(1)).join(' and ') : 'never', 'text']])].map(([t, v, c]) => <Col key={t} gap={2}><Text size={narrow ? 12 : 14} color="muted" lines={1}>{t}</Text><Text size={narrow ? 17 : 26} weight={500} color={c} lines={1}>{v}</Text></Col>)}
      </Row>
      <Draw w="fill" h={H} label="Profit by price" onDrag={drag} onPress={e => drag({ ...e, phase: 'start' })} cursor="crosshair">
        {({ w, h }) => {
          const g = h - 66, X = p => (p - lo) / (hi - lo) * w, Y = v => g * (1 - (v - low) / (top - low)), zero = Y(0), line = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p).toFixed(1)} ${Y(vals[i]).toFixed(1)}`).join('')
          const side = (keep) => `M0 ${zero}` + pts.map((p, i) => `L${X(p).toFixed(1)} ${Y(keep(vals[i])).toFixed(1)}`).join('') + `L${w} ${zero}Z`
          return <>
            <Path d={side(v => Math.max(0, v))} fill="good" opacity={0.26} /><Path d={side(v => Math.min(0, v))} fill="bad" opacity={0.26} />
            <Line x1={0} x2={w} y1={zero} y2={zero} stroke="muted" strokeW={1} /><Path d={line} stroke="text" strokeW={2.5} />
            {even.slice(0, 4).map((e, i) => <Fragment key={i}><Circle cx={X(e)} cy={zero} r={4.5} fill="bg" stroke="text" strokeW={2} /><Label x={X(e) + (i % 2 ? 11 : -11)} y={zero - 12} anchor={i % 2 ? 'start' : 'end'} size={13} color="text">{e.toFixed(1)}</Label></Fragment>)}
            <Line x1={X(seen)} x2={X(seen)} y1={0} y2={g} stroke="accent" strokeW={1.5} /><Circle cx={X(seen)} cy={Y(at(seen))} r={6} fill="accent" stroke="text" strokeW={2} />
            <Line x1={0} x2={w} y1={g + 24} y2={g + 24} stroke="line" strokeW={2} />
            {Array.from({ length: 5 }, (_, i) => lo + (hi - lo) * i / 4).map((p, i) => <Label key={i} x={Math.max(narrow ? 18 : 56, Math.min(w - (narrow ? 18 : 56), X(p)))} y={h - 4} anchor={['start', 'center', 'center', 'center', 'end'][i]} size={12} color="muted">{Math.round(p)}</Label>)}
            {legs.filter(l => l.kind !== 'share').map(l => <Fragment key={l.id}><Line x1={X(l.strike)} x2={X(l.strike)} y1={Y(at(l.strike))} y2={g + 12} stroke="line" strokeW={1} dash={[3, 4]} /><Path d={`M${X(l.strike)} ${g + 10}l11 11v14h-22v-14Z`} fill={l.side > 0 ? 'good' : 'warn'} stroke={hold === l.id ? 'text' : undefined} strokeW={2} /><Label x={X(l.strike)} y={g + 32} anchor="center" size={11} weight={700} color="#111111">{l.kind[0].toUpperCase()}</Label></Fragment>)}
          </>
        }}
      </Draw>
      <Col w="fill" pad={[narrow ? 18 : 56, 0]} gap={14}>
        <Row w="fill" gap={8} wrap>
          {Object.keys(PLANS).map(p => <Button key={p} size="sm" onPress={() => load(p)}>{p}</Button>)}<Space />
          <Text color="muted">Price</Text><Input w={76} type="number" label="Price now" value={String(spot)} onChange={v => { setSpot(Math.max(1, parseFloat(v) || 1)); setLook(null) }} /><Text color="muted">Lots</Text><Stepper value={lots} min={1} max={50} onChange={setLots} />
        </Row>
        <Grid cols={narrow ? 1 : 2} gap={[narrow ? 0 : 40, 0]}>
          {legs.map(l => (
            <Row key={l.id} w="fill" minH={42} gap={8} border="line" borders="t">
              <Text w={42} weight={600} color={l.side > 0 ? 'good' : 'warn'} onPress={() => legs.put(l.id, { side: -l.side })}>{l.side > 0 ? 'Buy' : 'Sell'}</Text>
              <Text w={42} onPress={() => legs.put(l.id, { kind: l.kind === 'call' ? 'put' : l.kind === 'put' ? 'share' : 'call' })}>{l.kind}</Text>
              <Entry w={48} type="number" label="Strike" value={String(l.strike)} onChange={v => legs.put(l.id, { strike: parseFloat(v) || 0 })} />
              {l.kind !== 'share' && <><Text color="muted">for</Text><Entry w={48} type="number" label="Premium" value={String(l.cost)} onChange={v => legs.put(l.id, { cost: Math.max(0, parseFloat(v) || 0) })} /></>}
              <Space /><Text color="muted">{fmt(worth(l, seen) * k)}</Text><Button kind="quiet" size="sm" icon="minus" label="Remove leg" onPress={() => legs.remove(l.id)} />
            </Row>
          ))}
        </Grid>
        <Button icon="plus" kind="quiet" onPress={() => legs.add({ side: 1, kind: 'call', strike: Math.round(spot), cost: 3 })}>Add a leg</Button>
      </Col>
    </Col>
  )
}
