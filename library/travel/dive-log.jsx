export const page = { title: 'Dive log', icon: 'wave', about: 'Draw the dive as it went, keep the numbers', style: {
  dark: true, colors: { bg: '#031a33', surface: '#07284a', raised: '#0d3a66', line: '#1f5a8c', text: '#eefaff', muted: '#a5cbe0', accent: '#ffe14d', onAccent: '#1b2a00', good: '#8af0c0', warn: '#ffd166', bad: '#ff9b85' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 22, card: 18 } } }
export const samples = { './dives': [['Kestrel Wall', -9, 200, 60, 12, [[0, 0], [4, 18], [12, 26], [20, 24], [27, 15], [36, 8], [42, 5], [46, 5], [48, 0]]], ['The barge', -8, 210, 80, 12, [[0, 0], [3, 17], [28, 18], [34, 10],
  [39, 5], [43, 5], [45, 0]]], ['Lantern Reef', -2, 205, 70, 12, [[0, 0], [5, 9], [18, 14], [34, 11], [48, 7], [56, 5], [60, 5], [62, 0]]]].map(([site, d, from, to, tank, pts]) => ({ site, day: today(d), from, to, tank, pts })) }
// Minutes without a stop at each depth, rounded to the safe side. For the log, not for diving by.
const LIMIT = [[10, 219], [12, 147], [14, 98], [16, 72], [18, 56], [20, 45], [22, 37], [25, 29], [30, 20], [35, 14], [40, 9]]
const START = [[0, 0], [3, 12], [20, 14], [32, 8], [37, 5], [40, 5], [42, 0]]

export default function Dives() {
  const dives = useRecords('./dives', { sort: 'day' }), small = screen.narrow
  const [on, setOn] = useState(null)
  const [held, setHeld] = useState(null)
  const d = dives.get(on) ?? dives.at(-1), pts = d?.pts ?? START, W = screen.width,
    H = small ? 430 : Math.max(480, screen.height - 184), sky = small ? 96 : 116
  const long = pts.at(-1)[0], deep = Math.max(...pts.map(p => p[1])),
    T = Math.max(60, Math.ceil((long + 8) / 10) * 10),
    M = Math.max(30, Math.ceil((deep + 6) / 10) * 10), x = t => t / T * W, y = m => sky + m / M * (H - sky - 20)
  const area = pts.slice(1).reduce((a, p, i) => a + (p[0] - pts[i][0]) * (p[1] + pts[i][1]) / 2, 0),
    mean = area / Math.max(1, long), air = d ? (d.from - d.to) * d.tank / Math.max(1, long) / (1 + mean / 10) : 0
  const bottom = pts.findLast(p => p[1] > deep * .6)?.[0] ?? 0,
    limit = deep > 40 ? 0 : LIMIT.find(l => l[0] >= deep)[1],
    fast = pts.slice(1).map((p, i) => ({ i, rate: (pts[i][1] - p[1]) / Math.max(.1, p[0] - pts[i][0]) })).filter(r => r.rate > 9), rest = pts.slice(1).some((p, i) => p[1] >= 3 && p[1] <= 6 && pts[i][1] >= 3 && pts[i][1] <= 6 && p[0] - pts[i][0] >= 3)
  const notes = [bottom > limit ? ['bad', `Past the ${limit} minute limit for ${deep} m`] : ['good', `${limit - bottom} minutes inside the limit for ${deep} m`], fast.length ? ['bad', `Came up at ${Math.round(Math.max(...fast.map(f => f.rate)))} m a minute`] : ['good', 'Slow way up'], rest ? ['good', 'Stopped at 5 m'] : ['warn', 'No stop of 3 minutes near 5 m']]
  const near = e => { let best = null; pts.forEach((p, i) => { const far = Math.hypot(x(p[0]) - e.x, y(p[1]) - e.y); if (i && far < (best?.far ?? 34)) best = { i, far } }); return best?.i ?? null }
  const put = p => dives.put(d.id, { pts: p })
  // A point can move between its neighbours; the last one stays at the surface.
  const drag = e => { if (!d) return; const i = e.phase === 'start' ? near(e) : held; if (e.phase === 'start') setHeld(i); if (i === null) return; const end = i === pts.length - 1, t = Math.round(Math.max(pts[i - 1][0] + 1, Math.min(end ? 180 : pts[i + 1][0] - 1, e.x / W * T))),
    m = end ? 0 : Math.round(Math.max(1, Math.min(60, (e.y - sky) / (H - sky - 20) * M))); put(pts.map((p, k) => k === i ? [t, m] : p)); if (e.phase === 'end') setHeld(null) }
  const tap = e => { if (!d) return; const i = near(e), t = Math.round(e.x / W * T); if (i !== null) { if (i < pts.length - 1 && pts.length > 4) put(pts.filter((_, k) => k !== i)); return } if (e.y > sky + 6 && t > 0 && t < long && !pts.some(p => p[0] === t)) put([...pts, [t, Math.max(1, Math.round((e.y - sky) / (H - sky - 20) * M))]].sort((a, b) => a[0] - b[0])) }
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p[0])} ${y(p[1])}`).join(''),
    set = k => v => dives.put(d.id, { [k]: v })
  const fact = (v, t) => <Col gap={0}><Text size={small ? 30 : 44} weight={600} leading={1.05} track={-1}>{v}</Text><Text color="muted">{t}</Text></Col>
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Stack w="fill" h={H} bg="#bfeaf2" clip>
        <Col x={0} y={sky} w={W} h={H - sky} bg={{ from: '#1fa3c4', via: '#0b5a94', to: '#031a33' }} />
        <Draw x={0} y={0} w={W} h={H} onDrag={drag} onPress={tap} label="Depth through the dive. Drag a point, press the water to add one, press a point to take it out" cursor="crosshair">
          {Array.from({ length: M / 10 }, (_, i) => (i + 1) * 10).map(m => <Fragment key={m}><Line x1={0} x2={W} y1={y(m)} y2={y(m)} stroke="#ffffff" strokeW={1} opacity={0.18} />
            <Label x={W - 12} y={y(m) - 6} anchor="end" size={13} color="#ffffff">{m} m</Label></Fragment>)}
          {Array.from({ length: Math.floor(T / 10) - 1 }, (_, i) => (i + 1) * 10).filter(t => !small || t % 20 === 0).map(t => <Label key={t} x={x(t)} y={H - 10} anchor="center" size={13} color="muted">{t} min</Label>)}
          {d && <><Path d={`${line}Z`} fill="#ffffff" opacity={0.12} />
            <Path d={line} stroke="accent" strokeW={small ? 3.5 : 5} cap="round" />
              {fast.map(f => <Line key={f.i} x1={x(pts[f.i][0])} y1={y(pts[f.i][1])} x2={x(pts[f.i + 1][0])} y2={y(pts[f.i + 1][1])} stroke="bad" strokeW={small ? 5 : 8} />)}
            {pts.map((p, i) => i > 0 && <Circle key={i} cx={x(p[0])} cy={y(p[1])} r={held === i ? 13 : small ? 7 : 9} fill={held === i ? 'accent' : '#0b3f6e'} stroke="accent" strokeW={3} />)}</>}
        </Draw>
        <Row x={small ? 20 : 44} y={small ? 14 : 24} w={W - (small ? 40 : 88)} align="center" gap={16}>{d ? <Col grow gap={0}><Entry w="fill" label="Dive site" placeholder="Where was it?" size={small ? 30 : 46} weight={600} color="#062a4d" value={d.site} onChange={set('site')} />
          <Text color="#1b4a6b" size={16}>{d.day}</Text></Col> : <Text grow size={small ? 28 : 40} weight={600} color="#062a4d">No dives yet</Text>}
            <Button size="lg" icon="plus" kind="primary" onPress={() => setOn(dives.add({ site: '', day: today(), from: 200, to: 80, tank: 12, pts: START }))}>{small ? 'Dive' : 'New dive'}</Button></Row>
      </Stack>
      <Col w="fill" grow pad={small ? 20 : [44, 22]} gap={20}>
        {d && <Row w="fill" wrap={small} align="start" gap={small ? 22 : 44}>{fact(`${deep} m`, 'deepest')}{fact(`${long} min`, 'under water')}{fact(`${air.toFixed(1)} l`, 'air a minute')}
          <Col gap={3} grow={!small} w={small ? W - 40 : undefined}>{notes.map(([c, t]) => <Row key={t} gap={8}><Icon name={c === 'good' ? 'check' : 'alert'} size={16} color={c} /><Text color={c}>{t}</Text></Row>)}</Col>
          <Row gap={10}>{[['from', 'Bar in', 80], ['to', 'Bar out', 80], ['tank', 'Litres', 74]].map(([k, l, w]) => <Field key={k} w={w} label={l} type="number" value={String(d[k])} onChange={v => set(k)(Math.max(0, Number(v) || 0))} />)}</Row></Row>}
        <Row w="fill" wrap gap={10}>{dives.toReversed().map(q => <Row key={q.id} h={46} gap={10} pad={[14, 0]} radius={23} bg={q === d ? 'raised' : 'surface'} border={q === d ? 'accent' : 'line'} onPress={() => setOn(q.id)} label={`Open ${q.site || 'dive'}`}><Draw w={44} h={22}><Path d={q.pts.map((p, i) => `${i ? 'L' : 'M'}${2 + p[0] / q.pts.at(-1)[0] * 40} ${2 + p[1] / 40 * 20}`).join('')} stroke="accent" strokeW={2} /></Draw>
          <Text weight={600}>{q.site || 'No name yet'}</Text></Row>)}{d && <Button kind="quiet" icon="trash" label="Delete this dive" onPress={() => { dives.remove(d.id); setOn(null) }} />}
            <Text color="muted">A log for afterwards. It is no dive computer.</Text></Row>
      </Col>
    </Col>
  )
}
