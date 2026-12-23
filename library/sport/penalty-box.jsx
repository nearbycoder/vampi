export const page = { title: 'Penalty box', icon: 'clock', about: 'Who sits, and how many skaters are left', style: {
  dark: false, colors: { bg: '#dfeaf2', surface: '#ffffff', raised: '#cbdbe7', line: '#9fb8ca', text: '#0b1b2b', muted: '#48617a', accent: '#c8102e', onAccent: '#ffffff', good: '#0b5cad' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 15, md: 18, lg: 23 }, radius: { control: 6, card: 6 } } }
const WHY = ['Hooking', 'Tripping', 'Slashing', 'High stick', 'Interference', 'Too many men']
const mm = s => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`

function Rink({ w, h, men }) {
  const r = h * 0.26, x = v => v * w, blue = '#0b5cad', red = '#c8102e', places = [[0.45, 0.5], [0.4, 0.22], [0.4, 0.78], [0.24, 0.34], [0.24, 0.66]]
  return (
    <Draw w={w} h={h} label={`${men[0]} against ${men[1]}`}>
      <Rect x={3} y={3} w={w - 6} h={h - 6} r={r} fill="#ffffff" stroke="text" strokeW={5} />
      {[0.07, 0.93].map(v => <Line key={v} x1={x(v)} x2={x(v)} y1={h * 0.075} y2={h * 0.925} stroke={red} strokeW={2} />)}
      {[0.36, 0.64].map(v => <Line key={v} x1={x(v)} x2={x(v)} y1={6} y2={h - 6} stroke={blue} strokeW={w / 110} cap="butt" />)}
      <Line x1={w / 2} x2={w / 2} y1={6} y2={h - 6} stroke={red} strokeW={w / 110} cap="butt" />
      <Circle cx={w / 2} cy={h / 2} r={h * 0.15} stroke={blue} strokeW={2} />
      {[[0.17, 0.26], [0.17, 0.74], [0.83, 0.26], [0.83, 0.74]].map(([a, b], i) => <Circle key={i} cx={x(a)} cy={h * b} r={h * 0.15} stroke={red} strokeW={2} />)}
      {[0, 1].map(s => <Path key={s} d={`M${x(s ? 0.93 : 0.07)} ${h * 0.43}a${h * 0.07} ${h * 0.07} 0 0 ${s ? 0 : 1} 0 ${h * 0.14}Z`} fill="#0b5cad33" stroke={red} strokeW={1.5} />)}
      {[0, 1].map(s => <Fragment key={s}>
        <Rect x={x(s ? 0.905 : 0.095) - h * 0.028} y={h * 0.5 - h * 0.028} w={h * 0.056} h={h * 0.056} r={3} fill={s ? red : blue} />
        {places.map(([a, b], i) => { const here = i < men[s]; return <Circle key={i} cx={x(s ? 1 - a : a)} cy={here ? h * b : -20} r={h * 0.042} fill={s ? red : blue} motion="spring" /> })}
      </Fragment>)}
    </Draw>
  )
}

export default function PenaltyBox() {
  const [teams, setTeams] = useSaved('teams', ['Icehawks', 'Granite'])
  const [clock, setClock] = useSaved('clock', { left: 754, since: null })
  const [box, setBox] = useSaved('box', [{ id: 1, team: 0, no: 17, why: 'Hooking', from: 802, mins: 2 }, { id: 2, team: 1, no: 4, why: 'Slashing', from: 791, mins: 2 }, { id: 3, team: 1, no: 23, why: 'High stick', from: 770, mins: 2 }])
  const [goals, setGoals] = useSaved('goals', [2, 1])
  const [draft, setDraft] = useState(null)
  useNow(clock.since ? 200 : 60000)
  const small = screen.narrow, left = Math.max(0, clock.left - (clock.since ? (now() - clock.since) / 1000 : 0)), on = !!clock.since && left > 0
  // The clock of a period runs down. Ten minutes are the player's alone: somebody else may skate. A third man in the box waits until one of the first two comes out.
  const seats = [0, 1].flatMap(team => { const free = [null, null]; return box.filter(b => b.team === team).map(b => { if (b.mins === 10) return { ...b, start: b.from, end: b.from - 600 }; const k = free[0] === null ? 0 : free[1] === null ? 1 : free[0] >= free[1] ? 0 : 1, start = free[k] === null ? b.from : Math.min(b.from, free[k]); free[k] = start - b.mins * 60; return { ...b, start, end: free[k] } }) }).map(b => ({ ...b, rest: Math.min(b.mins * 60, Math.max(0, left - b.end)), waits: left > b.start && b.start < b.from }))
  const live = seats.filter(b => b.rest > 0), men = [0, 1].map(t => Math.max(3, 5 - live.filter(b => b.team === t && !b.waits && b.mins !== 10).length))
  const toggle = () => setClock(on ? { left, since: null } : { left: left || 1200, since: now() })
  useKey('space', toggle)
  const goal = t => { setGoals(goals.map((g, i) => (i === t ? g + 1 : g))); const o = live.filter(b => b.team !== t && b.mins === 2 && !b.waits).sort((a, b) => a.rest - b.rest)[0]; if (o && men[t] > men[1 - t]) setBox(box.filter(b => b.id !== o.id)) }
  const send = () => { setBox([...box.filter(b => live.some(l => l.id === b.id)), { ...draft, id: Math.max(0, ...box.map(b => b.id)) + 1, from: left }]); setDraft(null) }
  const W = small ? screen.width - 28 : 700, state = men[0] === men[1] ? `${men[0]} on ${men[1]}` : `${teams[men[0] > men[1] ? 0 : 1]} on the power play`
  const bench = t => (
    <Col key={t} grow={!small} gap={0} w={small ? 'fill' : undefined}>
      <Row w="fill" gap={10} h={small ? 60 : 72} border={t ? 'accent' : 'good'} borders="b" borderW={5}><Entry grow value={teams[t]} onChange={v => setTeams(teams.map((n, k) => (k === t ? v : n)))} label="Team" size={small ? 24 : 30} weight={700} /><Text size={small ? 44 : 58} weight={700}>{goals[t]}</Text><Button onPress={() => goal(t)} label={`Goal for ${teams[t]}`}>Goal</Button></Row>
      {live.filter(b => b.team === t).map(b => <Stack key={b.id} w="fill" h={58} bg="surface" clip border="bg" borders="b" borderW={3}>
        <Col x={0} y={0} h={58} w={Math.round(b.rest / (b.mins * 60) * (small ? W : 520))} bg={t ? 'accent/15' : 'good/15'} />
        <Row w="fill" h="fill" pad={[14, 0]} gap={12}><Text size={32} weight={700} w={44}>{b.no}</Text><Text grow lines={1}>{b.waits ? `${b.why}, waits` : b.why}</Text><Text size={30} weight={600}>{mm(Math.ceil(b.rest))}</Text><Button kind="quiet" size="sm" icon="close" label={`Let ${b.no} out`} onPress={() => setBox(box.filter(x => x.id !== b.id))} /></Row>
      </Stack>)}
      {!live.some(b => b.team === t) && <Text color="muted" w="fill" maxW={300}>Nobody in the box.</Text>}
      <Row w="fill" pad={[0, 10]}><Button icon="plus" kind="outline" onPress={() => setDraft({ team: t, no: 9, why: 'Tripping', mins: 2 })}>Send one off</Button></Row>
    </Col>
  )
  const Two = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" gap={small ? 16 : 24} pad={small ? [14, 18] : [60, 34]}>
      <Row w="fill" gap={14} align="end"><Text size={small ? 68 : 112} weight={700} leading={0.9} grow>{mm(Math.ceil(left))}</Text>
        <Button size="lg" kind="primary" icon={on ? 'pause' : 'play'} onPress={toggle}>{on ? 'Stop' : left ? 'Play' : 'Next period'}</Button><Button size="lg" kind="outline" onPress={() => { setClock({ left: 1200, since: null }); setBox([]) }}>20:00</Button></Row>
      <Rink w={W} h={W * 0.44} men={men} />
      <Text size="lg" weight={700}>{state}</Text>
      <Two w="fill" gap={small ? 14 : 40} align="start">{bench(0)}{bench(1)}</Two>
      {draft && <Dialog title={`Penalty for ${teams[draft.team]}`} onClose={() => setDraft(null)} actions={<Button kind="primary" onPress={send}>To the box</Button>}>
        <Row w="fill" gap={12}><Text grow>Number</Text><Stepper value={draft.no} min={1} max={99} onChange={no => setDraft({ ...draft, no })} /></Row>
        <Row w="fill" gap={12}><Text grow>Minutes</Text><Choice value={draft.mins} options={[2, 5, 10].map(v => ({ value: v, label: String(v) }))} onChange={mins => setDraft({ ...draft, mins })} /></Row>
        <Row w="fill" wrap gap={6}>{WHY.map(y => <Button key={y} size="sm" kind={y === draft.why ? 'primary' : 'outline'} onPress={() => setDraft({ ...draft, why: y })}>{y}</Button>)}</Row>
      </Dialog>}
    </Col>
  )
}
