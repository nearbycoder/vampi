export const page = { title: 'Signal box', icon: 'train', about: 'Set the roads through a small junction. Simulated trains', style: {
  dark: true, colors: { bg: '#1f3a34', surface: '#17302a', raised: '#2b4c44', line: '#4c6f66', text: '#f3efe0', muted: '#a9c0b6', accent: '#f3efe0', onAccent: '#17302a', good: '#8fe0a0', warn: '#f2c14e', bad: '#ff7a62' },
  fonts: { body: 'slab', title: 'slab' }, sizes: { xs: 12, sm: 14, md: 16, lg: 18, xl: 22, title: 28, hero: 48 }, radius: { control: 3, card: 3 } } }

// Two lines come in on each side of four platforms. A road joins a line to a platform; two on one side may not cross.
const NAMES = ['Hallow Bridge', 'Stoke Wold', 'Marrick', 'Easterby', 'Thorn Lane', 'Ferry Road', 'Colne', 'Askham']
const rnd = n => { const x = Math.sin(n * 91.7 + 3) * 43758.5453; return x - Math.floor(x) }
const train = (i, due) => ({ id: i, code: `${1 + Math.floor(rnd(i) * 2)}${'ABCKS'[Math.floor(rnd(i + 50) * 5)]}${String(10 + Math.floor(rnd(i + 90) * 80))}`, side: rnd(i + 7) < 0.5 ? 'W' : 'E', line: Math.floor(rnd(i + 31) * 2), out: Math.floor(rnd(i + 64) * 2), to: NAMES[Math.floor(rnd(i + 12) * 8)], due, at: 'far', p: 0 })
const START = { t: 0, next: 6, done: 0, late: 0, roads: [], trains: [{ ...train(1, 0), side: 'W', line: 0, at: 'plat', plat: 1, wait: 0 }, { ...train(2, 5), side: 'E', line: 1, at: 'plat', plat: 2, wait: 12 }, { ...train(3, 0), side: 'W', line: 1, at: 'line' }, { ...train(4, 18), side: 'E', line: 0 }, { ...train(5, 40), side: 'W', line: 0 }] }
const cross = (a, b) => a.side === b.side && (a.plat === b.plat || a.line === b.line || (a.line - b.line) * (a.plat - b.plat) < 0)
const other = s => s === 'W' ? 'E' : 'W'
const step = s => {
  const t = s.t + 1; let { done, late, next } = s, roads = [...s.roads]; const out = [], using = (q, r) => roads.some(x => x.side === r.side && x.line === r.line && x.plat === r.plat)
  for (const q0 of s.trains) {
    const q = { ...q0 }
    if (q.at === 'far' && t >= q.due && !s.trains.some(o => o.id !== q.id && o.side === q.side && o.line === q.line && (o.at === 'line' || o.at === 'in'))) q.at = 'line'
    else if (q.at === 'line') { const r = roads.find(r => r.side === q.side && r.line === q.line && !s.trains.some(o => o.plat === r.plat && ['plat', 'in', 'out'].includes(o.at))); if (r) { q.at = 'in'; q.plat = r.plat; q.p = 0 } else if (t > q.due + 12) late++ }
    else if (q.at === 'in') { q.p += 0.13; if (q.p >= 1) { q.at = 'plat'; q.wait = 14; roads = roads.filter(r => !(r.side === q.side && r.plat === q.plat)) } }
    else if (q.at === 'plat') { q.wait = Math.max(0, q.wait - 1); const r = { side: other(q.side), line: q.out, plat: q.plat }; if (!q.wait && using(q, r)) { q.at = 'out'; q.p = 0 } else if (!q.wait) late++ }
    else if (q.at === 'out') { q.p += 0.13; if (q.p >= 1) { done++; roads = roads.filter(r => !(r.side === other(q.side) && r.plat === q.plat)); continue } }
    out.push(q)
  }
  if (out.length < 6) { out.push(train(next, t + 12 + Math.floor(rnd(next + 5) * 18))); next++ }
  return { t, next, done, late, roads, trains: out }
}

export default function SignalBox() {
  const n = screen.narrow
  const [s, setS] = useState(START)
  const [run, setRun] = useState(true)
  const [from, setFrom] = useState(null)
  useInterval(() => setS(step), run ? 700 : null)
  const busy = r => s.trains.some(q => q.plat === r.plat && (q.at === 'in' && q.side === r.side || q.at === 'out' && other(q.side) === r.side))
  const pressLine = (side, line) => { const had = s.roads.find(r => r.side === side && r.line === line); if (had) { if (busy(had)) app.notify('A train is on this road'); else setS(q => ({ ...q, roads: q.roads.filter(r => r !== had) })); setFrom(null) } else setFrom(from?.side === side && from.line === line ? null : { side, line }) }
  const pressPlat = plat => { if (!from) { app.notify('Press the end of a line first, then a platform'); return } const r = { ...from, plat }; if (s.roads.some(o => cross(o, r))) app.notify('Another road is in the way'); else setS(q => ({ ...q, roads: [...q.roads, r] })); setFrom(null) }
  const panel = ({ w, h }) => {
    const pl = [0.14, 0.38, 0.62, 0.86].map(v => v * h), ln = [0.3, 0.7].map(v => v * h), a = n ? 34 : 120, b = n ? w * 0.3 : w * 0.34, mx = (side, x) => side === 'W' ? x : w - x
    const pts = r => [[0, ln[r.line]], [a, ln[r.line]], [b, pl[r.plat]], [w / 2, pl[r.plat]]].map(([x, y]) => [mx(r.side, x), y])
    const d = r => pts(r).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')
    const on = (r, p) => { const q = pts(r).slice(0, 4), len = q.slice(1).map((c, i) => Math.hypot(c[0] - q[i][0], c[1] - q[i][1])), sum = len.reduce((x, y) => x + y, 0); let k = p * sum, i = 0; while (i < 2 && k > len[i]) k -= len[i++]; const f = Math.min(1, k / len[i]); return [q[i][0] + (q[i + 1][0] - q[i][0]) * f, q[i][1] + (q[i + 1][1] - q[i][1]) * f] }
    const body = (x, y, q) => { const L = n ? 44 : 92; return <Fragment key={q.id}><Rect x={Math.max(1, Math.min(w - L - 1, x - L / 2))} y={y - 11} w={L} h={22} r={3} fill={q.at === 'plat' && !q.wait || q.at === 'line' ? 'warn' : 'bad'} motion="smooth" /><Label x={Math.max(1, Math.min(w - L - 1, x - L / 2)) + L / 2} y={y} anchor="center" base="middle" size={n ? 13 : 15} weight={700} color="#1b1208">{q.code}</Label></Fragment> }
    return (<>
      {pl.map((y, i) => <Fragment key={i}><Rect x={b + 14} y={y + (i % 2 ? -34 : 17)} w={w - 2 * b - 28} h={17} fill="raised" /><Label x={w / 2} y={y + (i % 2 ? -25.5 : 25.5)} anchor="center" base="middle" size={13} color="text">Platform {i + 1}</Label></Fragment>)}
      {['W', 'E'].flatMap(side => [0, 1].flatMap(line => [0, 1, 2, 3].map(plat => <Path key={side + line + plat} d={d({ side, line, plat })} stroke="#5f857a" strokeW={3} />)))}
      {s.roads.map(r => <Path key={r.side + r.line} d={d(r)} stroke="text" strokeW={7} />)}
      {pl.map((y, i) => <Circle key={i} cx={w / 2} cy={y} r={n ? 13 : 15} fill={from ? 'text' : 'surface'} stroke="text" strokeW={2} onPress={() => pressPlat(i)} />)}
      {pl.map((y, i) => <Label key={i} x={w / 2} y={y} anchor="center" base="middle" size={15} weight={700} color={from ? 'onAccent' : 'text'}>{i + 1}</Label>)}
      {s.trains.map(q => q.at === 'line' ? body(mx(q.side, n ? 26 : 60), ln[q.line], q) : q.at === 'plat' ? body(w / 2 + (q.side === 'W' ? -1 : 1) * (n ? 40 : 78), pl[q.plat], q) : q.at === 'in' ? body(...on(q, q.p), q) : q.at === 'out' ? body(...on({ side: other(q.side), line: q.out, plat: q.plat }, 1 - q.p), q) : null)}
      {['W', 'E'].flatMap(side => [0, 1].map(line => { const x = mx(side, n ? 15 : 22), y = ln[line] + (line ? 1 : -1) * 34, hot = from?.side === side && from.line === line || s.roads.some(r => r.side === side && r.line === line); return <Fragment key={side + line}><Circle cx={x} cy={y} r={14} fill={hot ? 'good' : 'surface'} stroke="text" strokeW={2} onPress={() => pressLine(side, line)} /><Label x={x} y={y} anchor="center" base="middle" size={12} weight={700} color={hot ? '#17302a' : 'text'}>{side}{line + 1}</Label></Fragment> }))}
    </>)
  }
  const say = q => q.at === 'far' ? `from ${q.side}${q.line + 1} in ${Math.max(0, q.due - s.t)} s` : q.at === 'line' ? `waits at ${q.side}${q.line + 1}` : q.at === 'in' ? `runs into platform ${q.plat + 1}` : q.at === 'plat' ? (q.wait ? `at platform ${q.plat + 1}, ${q.wait} s more` : `ready: platform ${q.plat + 1} to ${other(q.side)}${q.out + 1}`) : 'leaves'
  return (
    <Col w="fill" minH={screen.height} pad={n ? 12 : [40, 32]} gap={n ? 16 : 24} justify="center">
      <Row w="fill" gap={12} wrap={n}><Text grow minW={220} size={n ? 20 : 24} leading={1.3}>{from ? `From ${from.side}${from.line + 1} to which platform?` : 'Press a line end, then a platform. Press a lit end to free it.'}</Text><Row gap={8}><Button kind="outline" icon={run ? 'pause' : 'play'} onPress={() => setRun(!run)}>{run ? 'Pause' : 'Run'}</Button><Button kind="outline" onPress={() => { setS(START); setFrom(null); setRun(true) }}>New shift</Button></Row></Row>
      <Col w="fill" bg="surface" border="line" borderW={2} pad={n ? 6 : 18} radius={4}><Draw w="fill" h={n ? 330 : 400} label="Track diagram">{panel}</Draw></Col>
      <Row w="fill" gap={n ? 16 : 48} wrap={n} align="start">
        <Col grow minW={300} gap={0}>{[...s.trains].sort((x, y) => 'plat line in out far'.indexOf(x.at) - 'plat line in out far'.indexOf(y.at)).map(q => { const ask = q.at === 'line' || q.at === 'plat' && !q.wait; return <Row key={q.id} w="fill" minH={32} gap={14} border="line" borders="b"><Text w={52} weight={700} color={ask ? 'warn' : 'text'}>{q.code}</Text><Text grow lines={1}>{q.to}</Text><Text color={ask ? 'warn' : 'muted'} lines={1}>{say(q)}</Text></Row> })}</Col>
        <Row gap={36} w={n ? '100%' : 'hug'}>{[['Sent on', s.done], ['Minutes lost', Math.round(s.late / 6)]].map(([k, v]) => <Col key={k} gap={0} w="hug"><Text size={48} weight={600} leading={1}>{v}</Text><Text color="muted">{k}</Text></Col>)}</Row>
      </Row>
    </Col>
  )
}
