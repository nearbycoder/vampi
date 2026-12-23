export const page = { title: 'Breath table', icon: 'wave', about: 'Eight holds, a little less rest each time', style: {
  colors: { bg: '#02131f', surface: '#062235', raised: '#0b3350', line: '#1c5478', text: '#e6f6ff', muted: '#8fb9d1', accent: '#5fd4ff', onAccent: '#02202f' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { md: 16 }, radius: { control: 24, card: 12 } } }
const mm = s => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`

export default function BreathTable() {
  const [best, setBest] = useSaved('best', 150)
  const [kind, setKind] = useSaved('kind', 'Less rest')
  const [run, setRun] = useState({ i: 0, hold: false, since: null })
  const [log, setLog] = useSaved('log', ['2026-12-21', '2026-12-19', '2026-12-18', '2026-12-15'])
  useNow(run.since ? 100 : 60000)
  const half = Math.round(best / 2 / 5) * 5, table = Array.from({ length: 8 }, (_, i) => (kind === 'Less rest' ? { rest: Math.max(15, 120 - i * 15), hold: half } : { rest: 120, hold: Math.min(Math.round(best * 0.8 / 5) * 5, half - 15 + i * 10) }))
  const small = screen.narrow, step = table[Math.min(7, run.i)], gone = run.since ? (now() - run.since) / 1000 : 0, whole = run.hold ? step.hold : step.rest, left = Math.max(0, whole - gone), on = !!run.since, over = run.i > 7
  useEffect(() => {
    if (!on || left > 0) return
    if (!run.hold) setRun({ ...run, hold: true, since: now() })
    else if (run.i === 7) { setRun({ i: 8, hold: false, since: null }); setLog([today(), ...log.filter(d => d !== today())].slice(0, 60)) } else setRun({ i: run.i + 1, hold: false, since: now() })
  }, [on && left <= 0])
  const press = () => setRun(on ? { i: 0, hold: false, since: null } : { i: 0, hold: false, since: now() })
  useKey('space', press)
  // The table is one long dive: rests at the surface, holds as deep as they are long.
  const total = table.reduce((a, t) => a + t.rest + t.hold, 0), deepest = Math.max(...table.map(t => t.hold)), H = small ? 330 : 410, top = 44
  const spans = table.reduce((l, t) => { const at = l.length ? l.at(-1).end : 0; return [...l, { ...t, at, down: at + t.rest, end: at + t.rest + t.hold }] }, [])
  const sofar = over ? total : on ? (run.hold ? spans[run.i].down : spans[run.i].at) + Math.min(whole, gone) : 0
  const depth = t => { const s = spans.find(x => t <= x.end) ?? spans[7]; if (t <= s.down) return 0; const p = (t - s.down) / s.hold; return Math.min(1, Math.sin(p * Math.PI) ** 0.5) * s.hold / deepest }
  const dive = (
    <Draw w="fill" h={H} label="The table as a dive">{({ w }) => {
      const X = t => t / total * w, Y = d => top + d * (H - top - 56), line = (a, b) => { const n = Math.max(2, Math.ceil((b - a) / total * 220)); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n).map((t, i) => `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(depth(t)).toFixed(1)}`).join('') }
      return <>
        <Rect x={0} y={top} w={w} h={H - top} fill={{ from: '#0f6d99', via: '#07405f', to: '#02131f' }} />
        {spans.map((s, i) => <Fragment key={i}><Label x={X((s.down + s.end) / 2)} y={Y(s.hold / deepest) + 24} anchor="center" size={small ? 12 : 15} weight={600} color={i === run.i && on ? 'accent' : 'text'}>{small ? mm(s.hold) : `hold ${mm(s.hold)}`}</Label>
          {(!small || i % 2 === 0) && <Label x={X((s.at + s.down) / 2)} y={top - 14} anchor="center" size={small ? 12 : 14} color={i === run.i && on && !run.hold ? 'accent' : 'muted'}>{mm(s.rest)}</Label>}</Fragment>)}
        <Path d={line(0, total)} stroke="#e6f6ff" strokeW={2} opacity={0.45} />
        {sofar > 0 && <Path d={line(0, sofar)} stroke="accent" strokeW={4} />}
        <Circle cx={Math.max(9, Math.min(w - 9, X(sofar)))} cy={Y(depth(sofar))} r={9} fill="#ffffff" stroke="accent" strokeW={4} />
      </>
    }}</Draw>
  )
  const days = Array.from({ length: 14 }, (_, i) => today(i - 13)), done = days.filter(d => log.includes(d)).length
  const Two = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} justify="between" gap={small ? 14 : 0} pad={[small ? 20 : 44, 0, 0, 0]}>
      <Two w="fill" pad={[small ? 18 : 56, 0]} gap={small ? 12 : 40} align={small ? 'start' : 'end'}>
        <Col grow={!small} gap={4}>
          <Text size="lg" color={run.hold ? 'accent' : 'muted'}>{over ? 'All eight done' : on ? `${run.hold ? 'Hold' : 'Breathe slowly'}, ${run.i + 1} of 8` : `${mm(total)} in all, holds of ${table[0].hold === table[7].hold ? mm(half) : `${mm(table[0].hold)} to ${mm(table[7].hold)}`}`}</Text>
          <Text size={small ? 118 : 200} weight={300} leading={1} track={-6}>{mm(on ? Math.ceil(left) : over ? 0 : table[0].rest)}</Text>
        </Col>
        <Col gap={14} align={small ? 'start' : 'end'} w={small ? 'fill' : 'hug'}>
          <Choice value={kind} options={['Less rest', 'Longer holds']} onChange={k => { setKind(k); setRun({ i: 0, hold: false, since: null }) }} />
          <Row gap={8}><Text color="muted">Longest hold</Text><Button size="sm" icon="minus" label="Shorter best" onPress={() => setBest(Math.max(60, best - 5))} /><Text w={44} align="center" weight={600}>{mm(best)}</Text><Button size="sm" icon="plus" label="Longer best" onPress={() => setBest(Math.min(480, best + 5))} /></Row>
          <Button size="lg" kind="primary" icon={on ? 'stop' : 'play'} onPress={press}>{on ? 'Come up' : over ? 'Once more' : 'Begin'}</Button>
        </Col>
      </Two>
      <Col gap={0}>
        {dive}
        <Row w="fill" pad={[small ? 18 : 56, small ? 16 : 20]} gap={12} wrap={small}><Row gap={6}>{days.map(d => <Col key={d} w={small ? 12 : 14} h={small ? 12 : 14} radius={7} bg={log.includes(d) ? 'accent' : 'raised'} />)}</Row><Text color="muted" size="sm">{`${done} of the last 14 days`}</Text><Text grow color="muted" size="sm" align={small ? 'start' : 'end'}>Dry land only, sitting or lying down.</Text></Row>
      </Col>
    </Col>
  )
}
