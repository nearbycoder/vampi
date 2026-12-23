export const page = { title: 'Quake desk', icon: 'activity', about: 'Mark the two waves on three drums and the circles cross where the earth shook. Made-up stations and quakes' }
// Places in kilometres on a map 400 by 300. The first wave runs at 6 km a second, the second at 3.5.
const ST = [['Vik', 70, 70], ['Hamar', 330, 95], ['Roan', 170, 250]], VP = 6, VS = 3.5, LAG = 1 / VS - 1 / VP, LONG = 90
const QUAKES = [[222, 128, 4.1], [120, 170, 3.2], [290, 210, 5.0], [96, 236, 3.7], [250, 48, 4.6]], rnd = n => { const x = Math.sin(n * 67.7 + 1.9) * 43758.5453; return x - Math.floor(x) }
const dist = (q, s) => Math.hypot(q[0] - s[1], q[1] - s[2]), P0 = 8 // the quake starts eight seconds into the strip
const truth = (q, i) => [P0 + dist(q, ST[i]) / VP, P0 + dist(q, ST[i]) / VS]
const wave = (no, i, t) => { const q = QUAKES[no], [p, s] = truth(q, i), amp = 10 ** (q[2] - 4) * 130 / dist(q, ST[i]), hum = (rnd(t * 13 + i * 7 + no) - 0.5) * 0.09, w = Math.sin(t * 6.1 + i) * 0.6 + Math.sin(t * 9.7 + i * 2) * 0.4 + (rnd(t * 31 + i) - 0.5) * 0.5; return hum + (t > p ? w * 0.3 * amp * Math.exp(-(t - p) / 9) : 0) + (t > s ? w * 0.95 * amp * Math.exp(-(t - s) / 13) : 0) }
const STRIP = QUAKES.map((_, no) => ST.map((_, i) => Array.from({ length: 720 }, (_, k) => wave(no, i, k / 8))))
const FIRST = [[[35.2, 54.4], [26.8, 40.4], [null, null]], ...QUAKES.slice(1).map(() => ST.map(() => [null, null]))]

export default function QuakeDesk() {
  const n = screen.narrow, look = useStyle()
  const [no, setNo] = useState(0)
  const [picks, setPicks] = useSaved('picks', FIRST)
  const [drag, setDrag] = useState(null)
  const [show, setShow] = useState(false)
  const q = QUAKES[no], mine = picks[no], far = mine.map(([p, s]) => p !== null && s !== null && s > p ? (s - p) / LAG : null), ready = far.every(v => v !== null)
  const set = (i, k, t) => setPicks(picks.map((a, x) => x === no ? a.map((b, y) => y === i ? b.map((c, z) => z === k ? t : c) : b) : a))
  // The place that lies best on all three circles, by a search that narrows.
  const place = useMemo(() => { if (!ready) return null; let best = [200, 150], d = 200; const miss = (x, y) => ST.reduce((a, s, i) => a + (Math.hypot(x - s[1], y - s[2]) - far[i]) ** 2, 0); while (d > 0.5) { let m = [miss(best[0], best[1]), best]; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const p = [best[0] + a * d / 4, best[1] + b * d / 4], v = miss(p[0], p[1]); if (v < m[0]) m = [v, p] } best = m[1]; d *= 0.6 } return [...best, Math.sqrt(miss(best[0], best[1]) / 3)] }, [ready, far.join()])
  const size = place ? 4 + Math.log10(Math.max(0.01, Math.max(...STRIP[no][0].map(Math.abs)) * far[0] / 130)) : null, off = place ? Math.hypot(place[0] - q[0], place[1] - q[1]) : null
  const next = mine.findIndex(p => p.includes(null)), say = !ready ? next < 0 ? `At ${ST[far.indexOf(null)][0]}, S must come after P.` : `Mark the ${mine[next][0] === null ? 'first' : 'second'} wave at ${ST[next][0]}.` : place[2] > 25 ? 'The circles do not agree. Move a mark.' : `Magnitude ${size.toFixed(1)}, within ${Math.max(2, Math.round(place[2]))} km.`
  const touch = i => e => {
    const t = Math.max(0, Math.min(LONG, Math.round(e.x / e.w * LONG * 5) / 5)), [p, s] = mine[i]
    if (e.phase === 'move' || e.phase === 'end') { if (drag) set(i, drag.k, t); if (e.phase === 'end') setDrag(null); return }
    const k = p === null ? 0 : s === null ? 1 : Math.abs(t - p) < Math.abs(t - s) ? 0 : 1; if (e.phase === 'start') setDrag({ k }); set(i, k, t)
  }
  const drum = i => ({ w, h }) => {
    const c = h / 2, X = t => t / LONG * w, d = STRIP[no][i], [p, s] = mine[i], path = Array.from({ length: 720 }, (_, k) => `${k ? 'L' : 'M'}${(k / 720 * w).toFixed(1)} ${(c - Math.max(-1, Math.min(1, d[k])) * (c - 4)).toFixed(1)}`).join('')
    return (<><Rect x={0} y={0} w={w} h={h} r={look.radius.control} fill="surface" />{Array.from({ length: 8 }, (_, k) => <Line key={k} x1={X(k * 10 + 10)} x2={X(k * 10 + 10)} y1={0} y2={h} stroke="line" strokeW={1} />)}
      {p !== null && s !== null && <Rect x={X(Math.min(p, s))} y={0} w={Math.abs(X(s) - X(p))} h={h} fill="accent" opacity={0.14} />}<Path d={path} stroke="text" strokeW={1.1} />
      {mine[i].map((t, k) => t === null ? null : <Fragment key={k}><Line x1={X(t)} x2={X(t)} y1={0} y2={h} stroke="accent" strokeW={2} /><Rect x={X(t) - (k ? 0 : 20)} y={0} w={20} h={20} fill="accent" /><Label x={X(t) + (k ? 10 : -10)} y={10.5} anchor="center" base="middle" size={13} weight={700} color="onAccent">{k ? 'S' : 'P'}</Label></Fragment>)}</>)
  }
  const map = ({ w, h }) => { const k = w / 400, C = n ? 10 : 7; return (<><Rect x={0} y={0} w={w} h={h} r={look.radius.card} fill="surface" /><Path d={`M${30 * k} 0C${60 * k} ${40 * k} ${10 * k} ${90 * k} ${44 * k} ${140 * k}S${90 * k} ${230 * k} ${60 * k} ${300 * k}M${400 * k} ${160 * k}C${350 * k} ${180 * k} ${372 * k} ${230 * k} ${330 * k} ${300 * k}`} stroke="muted" strokeW={1.5} />{Array.from({ length: 7 }, (_, i) => <Line key={i} x1={(i + 1) * 50 * k} x2={(i + 1) * 50 * k} y1={0} y2={h} stroke="line" strokeW={0.7} />)}{Array.from({ length: 5 }, (_, i) => <Line key={i} x1={0} x2={w} y1={(i + 1) * 50 * k} y2={(i + 1) * 50 * k} stroke="line" strokeW={0.7} />)}
      {ST.map((s, i) => far[i] !== null && <Circle key={i} cx={s[1] * k} cy={s[2] * k} r={far[i] * k} stroke="accent" strokeW={2} motion="smooth" />)}{ST.map(s => <Fragment key={s[0]}><Path d={`M${s[1] * k} ${s[2] * k - C}l${C} ${C * 1.7}h${-2 * C}Z`} fill="text" /><Label x={s[1] * k + C + 5} y={s[2] * k + 5} size={13} weight={600} color="text">{s[0]}</Label></Fragment>)}
      {place && <><Circle cx={place[0] * k} cy={place[1] * k} r={7} fill="bad" motion="smooth" /><Circle cx={place[0] * k} cy={place[1] * k} r={14} stroke="bad" strokeW={2} motion="smooth" /></>}{show && <Path d={`M${q[0] * k - 9} ${q[1] * k}h18M${q[0] * k} ${q[1] * k - 9}v18`} stroke="good" strokeW={3} />}
      <Line x1={w - 100 * k - 12} x2={w - 12} y1={h - 12} y2={h - 12} stroke="text" strokeW={2} /><Label x={w - 12} y={h - 19} anchor="end" size={12} color="muted">100 km</Label></>) }
  return (
    <Col w="fill" minH={screen.height} pad={n ? [12, 18] : [40, 30]} gap={n ? 16 : 24} justify="center">
      <Row w="fill" wrap={n} gap={n ? 10 : 30} align="end"><Text grow minW={n ? 340 : 0} size={n ? 28 : 44} weight={600} leading={1.1} track={-0.8}>{say}</Text><Row gap={8}><Button kind="quiet" icon="refresh" onPress={() => { setPicks(picks.map((a, i) => i === no ? a.map(() => [null, null]) : a)); setShow(false) }}>Clear marks</Button><Button icon="arrow-right" onPress={() => { setNo((no + 1) % 5); setShow(false) }}>Next quake</Button></Row></Row>
      <Row w="fill" wrap={n} gap={n ? 18 : 32} align="start">
        <Col grow gap={n ? 12 : 16} minW={n ? 340 : 0}>{ST.map((s, i) => <Col key={s[0]} w="fill" gap={6}><Row w="fill" gap={10}><Text weight={600} grow>{s[0]}</Text><Text size="sm" color={far[i] === null ? 'muted' : 'text'}>{far[i] === null ? mine[i][0] === null ? 'press where the line first moves' : 'press where it moves much more' : `${(mine[i][1] - mine[i][0]).toFixed(1)} s apart, ${Math.round(far[i])} km away`}</Text></Row><Draw w="fill" h={n ? 92 : 132} label={`Drum at ${s[0]}. Press or drag to mark the waves`} cursor="crosshair" onPress={touch(i)} onDrag={touch(i)}>{drum(i)}</Draw></Col>)}<Text size="sm" color="muted">Ninety seconds, a line every ten. P is the first, quick wave, S the second, strong one.</Text></Col>
        <Col w={n ? '100%' : 480} gap={12}><Draw w="fill" h={n ? 274 : 360} label="Map with the circles">{map}</Draw>
          <Row w="fill" gap={12}><Button off={!ready} icon="eye" onPress={() => setShow(!show)}>{show ? 'Hide the answer' : 'Compare'}</Button><Text grow color="muted" leading={1.4}>{show && place ? `The bulletin puts it ${Math.round(off)} km from your mark, at magnitude ${q[2].toFixed(1)}.` : 'The gap between the two waves is the distance: about 8.4 km for each second.'}</Text></Row></Col>
      </Row>
    </Col>
  )
}
