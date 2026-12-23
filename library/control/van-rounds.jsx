export const page = { title: 'Van rounds', icon: 'truck', about: 'Four vans, a street plan and the jobs of the day. Simulated driving', style: {
  dark: false, colors: { bg: '#fbf6e6', surface: '#ffffff', raised: '#efe7cd', line: '#cfc4a0', text: '#22261f', muted: '#676852', accent: '#22261f', onAccent: '#fbf6e6', good: '#2f7a4a', warn: '#a35a00', bad: '#c5311f' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 12, sm: 14, md: 16, lg: 18, xl: 24, title: 32, hero: 60 }, radius: { control: 3, card: 3 } } }
const COLS = 10, ROWS = 8, VANS = [['Mo', '#c5311f'], ['Ida', '#1f5fae'], ['Pavel', '#2f7a4a'], ['Rosa', '#8a3f9b']], rnd = n => { const x = Math.sin(n * 53.1 + 9) * 43758.5453; return x - Math.floor(x) }
// Streets cross at these corners, a little out of square, as a town is.
const at = (c, r) => [3 + c * 10.4 + 2.2 * Math.sin(r * 1.1 + c * 0.4) + (rnd(c * 9 + r) - 0.5) * 1.6, 3 + r * 9.6 + 1.8 * Math.sin(c * 0.9 + r * 0.3) + (rnd(c + r * 13) - 0.5) * 1.4], MAIN_R = 3, MAIN_C = 5
const NAMES = ['Mill Lane', 'Abbey Row', 'Dock Street', 'Fore Street', 'Tanner Row', 'Hill Rise', 'Bell Yard', 'Wharf Road'], j = (what, c, r, min, van) => ({ what, c, r, min, van })
export const samples = { './jobs': [j('Boiler, no heat', 8, 1, 45, 0), j('Leaking tap', 6, 6, 25, 0), j('New radiator', 1, 5, 60, 1), j('Blocked drain', 3, 1, 30, 1), j('Meter check', 2, 7, 15, 2), j('Shower swap', 8, 5, 50, 3), j('Burst pipe', 4, 4, 40, -1), j('Gas test', 9, 7, 20, -1), j('Fit a cooker', 1, 1, 35, -1), j('Low pressure', 7, 3, 25, -1)] }
const START = [[5, 3], [0, 3], [4, 6], [9, 3]], legs = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]), DRIVE = 3 // minutes to the next corner
const way = (a, b) => { const out = [a]; let [c, r] = a; while (c !== b[0]) { c += Math.sign(b[0] - c); out.push([c, r]) } while (r !== b[1]) { r += Math.sign(b[1] - r); out.push([c, r]) } return out }
const clock = m => `${String(9 + Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`

export default function VanRounds() {
  const n = screen.narrow, jobs = useRecords('./jobs')
  const [pick, setPick] = useState('s7')
  const [vans, setVans] = useState(START.map((p, i) => ({ p, step: 0, work: i === 2 ? 6 : 0 })))
  const [t, setT] = useState(41)
  const [run, setRun] = useState(true)
  const [what, setWhat] = useState('')
  const mine = v => jobs.filter(q => q.van === v), free = mine(-1), who = jobs.get(pick)
  useInterval(() => {
    setT(t + 1); setVans(vans.map((v, i) => { const q = mine(i)[0]; if (!q) return v; const here = v.p[0] === q.c && v.p[1] === q.r
      if (here) { if (v.work + 1 >= q.min) { jobs.remove(q.id); return { ...v, work: 0, step: 0 } } return { ...v, work: v.work + 1 } }
      return v.step + 1 >= DRIVE ? { ...v, p: way(v.p, [q.c, q.r])[1], step: 0, work: 0 } : { ...v, step: v.step + 1 } }))
  }, run ? 700 : null)
  const plan = i => { let m = 0, p = vans[i].p; return mine(i).map((q, k) => { m += legs(p, [q.c, q.r]) * DRIVE; const come = m; m += q.min - (k ? 0 : vans[i].work); p = [q.c, q.r]; return { q, come, done: m } }) }
  const extra = i => { const l = plan(i), end = mine(i).at(-1), p = end ? [end.c, end.r] : vans[i].p; return (l.at(-1)?.done ?? 0) + legs(p, [who.c, who.r]) * DRIVE }
  const give = i => { jobs.remove(who.id); setPick(jobs.add({ what: who.what, c: who.c, r: who.r, min: who.min, van: i })) }
  const add = () => { if (!what.trim()) return; setPick(jobs.add(j(what.trim(), Math.floor(rnd(t) * COLS), Math.floor(rnd(t + 7) * ROWS), 30, -1))); setWhat('') }
  const best = who ? VANS.map((_, i) => [extra(i), i]).sort((a, b) => a[0] - b[0])[0][1] : -1
  const d = l => l.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(''), streets = [...Array.from({ length: ROWS }, (_, r) => ({ id: 'r' + r, big: r === MAIN_R, l: Array.from({ length: COLS }, (_, c) => at(c, r)) })), ...Array.from({ length: COLS }, (_, c) => ({ id: 'c' + c, big: c === MAIN_C, l: Array.from({ length: ROWS }, (_, r) => at(c, r)) }))]
  const W = n ? screen.width - 24 : Math.min(780, screen.width - 430), H = Math.round(W * 0.76)
  const pin = (x, y, r, ink, words, on, id) => <Fragment key={id}><Circle cx={x} cy={y} r={r + (on ? 0.7 : 0.3)} fill={on ? '#22261f' : '#ffffff'} /><Circle cx={x} cy={y} r={r} fill={ink} /><Label x={x} y={y + 0.05} anchor="center" base="middle" size={r * 1.35} weight={700} color="#ffffff">{words}</Label></Fragment>
  return (
    <Row w="fill" minH={screen.height} wrap={n} justify="center" align={n ? 'start' : 'center'} gap={n ? 16 : 36} pad={n ? 12 : [32, 24]}>
      <Col w={W} gap={8}>
        <Draw w={W} h={H} view={[100, 76]} bg="#f3ead0" label="Street plan. Press a job" onPress={e => { const q = [...jobs].map(q => [Math.hypot(at(q.c, q.r)[0] - e.x, at(q.c, q.r)[1] - e.y), q.id]).sort((a, b) => a[0] - b[0])[0]; if (q && q[0] < 5) setPick(q[1]) }}>
          <Path d={d([at(6, 0), at(8, 0), at(8, 2), at(6, 2)]) + 'Z'} fill="#cfe0b4" /><Path d={d([at(1, 5), at(3, 5), at(3, 6), at(1, 6)]) + 'Z'} fill="#cfe0b4" />{['Castle', 'Park'].map((w, i) => <Label key={w} x={(at(6, 0)[0] + at(7, 1)[0]) / 2} y={at(6, 0)[1] + 5 + i * 2.6} anchor="center" size={2.2} italic color="#4b6b35">{w}</Label>)}
          <Path d="M-2 43Q12 38 22 45T44 58T70 58T102 50" stroke="#a9cfe0" strokeW={5.5} />
          {streets.map(s => <Path key={s.id} d={d(s.l)} stroke="#b9ab80" strokeW={s.big ? 3.3 : 2.1} />)}{streets.map(s => !s.big && <Path key={s.id} d={d(s.l)} stroke="#ffffff" strokeW={1.6} />)}{streets.map(s => s.big && <Path key={s.id} d={d(s.l)} stroke="#f6c94c" strokeW={2.7} />)}
          {!n && NAMES.map((w, r) => <Label key={w} x={at([0, 2, 4, 7, 3, 2, 5, 7][r], r)[0] + 1.6} y={at([0, 2, 4, 7, 3, 2, 5, 7][r], r)[1] + 0.75} size={1.7} color="#5d5a45">{w}</Label>)}
          {VANS.map(([name, ink], i) => { const l = mine(i).reduce((a, q) => [...a, ...way(a.at(-1), [q.c, q.r]).slice(1)], [vans[i].p]); return l.length > 1 && <Path key={name} d={d(l.map(p => at(...p)).map(([x, y]) => [x + (i - 1.5) * 0.35, y + (i - 1.5) * 0.35]))} stroke={ink} strokeW={0.9} opacity={0.85} /> })}
          {jobs.map(q => { const [x, y] = at(q.c, q.r); return pin(x, y, n ? 2.4 : 1.7, q.van < 0 ? '#22261f' : VANS[q.van][1], q.van < 0 ? '?' : mine(q.van).findIndex(o => o.id === q.id) + 1, q.id === pick, q.id) })}
          {vans.map((v, i) => { const q = mine(i)[0], a = at(...v.p), b = q ? at(...(way(v.p, [q.c, q.r])[1] ?? v.p)) : a, f = v.step / DRIVE, x = Math.max(3.4, Math.min(96.6, a[0] + (b[0] - a[0]) * f)), y = a[1] + (b[1] - a[1]) * f; return <Fragment key={i}><Rect x={x - 2.9} y={y - 3.8} w={5.8} h={3.6} r={0.7} fill={VANS[i][1]} stroke="#ffffff" strokeW={0.5} motion="smooth" /><Label x={x} y={y - 1.9} anchor="center" base="middle" size={2.3} weight={700} color="#ffffff">{VANS[i][0].slice(0, 3)}</Label></Fragment> })}
        </Draw>
      </Col>
      <Col w={n ? '100%' : 350} gap={18}>
        <Row w="fill" align="end"><Text size={56} weight={600} leading={0.95} grow>{clock(t)}</Text><Button icon={run ? 'pause' : 'play'} label={run ? 'Pause' : 'Run'} onPress={() => setRun(!run)} /></Row>
        {who ? <Col w="fill" gap={8} bg="surface" border="line" pad={14}><Row w="fill"><Text grow size="xl" weight={600}>{who.what}</Text><Text color="muted">{who.min} min</Text></Row><Text color="muted">{NAMES[who.r]}, corner {'ABCDEFGHIJ'[who.c]}{who.r + 1}</Text>
          {who.van < 0 ? <Grid cols={2} gap={6}>{VANS.map(([name, ink], i) => <Row key={name} minH={44} pad={[10, 0]} gap={8} border={i === best ? ink : 'line'} borderW={i === best ? 2.5 : 1} radius={3} onPress={() => give(i)} label={`Give it to ${name}`}><Col w={10} h={10} radius={5} bg={ink} /><Text grow weight={600}>{name}</Text><Text size="sm" color="muted">{clock(t + extra(i))}</Text></Row>)}</Grid>
            : <Row gap={8}><Button kind="outline" onPress={() => jobs.put(who.id, { van: -1 })}>Take it from {VANS[who.van][0]}</Button><Button kind="quiet" icon="trash" label="Delete the job" onPress={() => { jobs.remove(who.id); setPick(null) }} /></Row>}</Col> : <Text color="muted">Press a job on the plan to give it to a van.</Text>}
        <Col w="fill" gap={10}>{VANS.map(([name, ink], i) => { const l = plan(i); return <Row key={name} w="fill" gap={10} align="start"><Col w={12} h={12} radius={6} bg={ink} /><Col grow gap={0}><Row w="fill"><Text grow weight={600}>{name}</Text><Text size="sm" color="muted">{l.length ? `free at ${clock(t + l.at(-1).done)}` : 'free now'}</Text></Row>{l.map(({ q, come }) => <Row key={q.id} w="fill" minH={n ? 32 : 0} onPress={() => setPick(q.id)} label={q.what}><Text grow lines={1} size="sm">{q.what}</Text><Text size="sm" color="muted">{come ? clock(t + come) : 'there'}</Text></Row>)}</Col></Row> })}</Col>
        <Row w="fill" gap={8}><Input grow placeholder={`Another job (${free.length} open)`} value={what} onChange={setWhat} onEnter={add} /><Button h={n ? 44 : 36} onPress={add}>Add</Button></Row>
      </Col>
    </Row>
  )
}
