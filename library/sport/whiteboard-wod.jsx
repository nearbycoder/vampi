export const page = { title: 'On the board', icon: 'pen', about: 'Today’s workout in marker, rounds in tallies', style: {
  dark: false, colors: { bg: '#d9dde0', surface: '#fdfdfd', raised: '#eceff1', line: '#c3cacf', text: '#1c2b5a', muted: '#5c6785', accent: '#d42a2a', onAccent: '#ffffff', good: '#14803c', bad: '#a8321f' },
  fonts: { body: 'hand', title: 'hand' }, sizes: { xs: 17, sm: 20, md: 23, lg: 28, xl: 34 }, control: { h: 42, touch: 46, pad: 16 }, radius: { control: 21, card: 6 } } }
export const samples = { './boards': [
  { name: 'Grey Tuesday', kind: 'rounds', mins: 20, goal: 5, moves: [{ n: 10, what: 'pull-ups' }, { n: 20, what: 'push-ups' }, { n: 30, what: 'air squats' }, { n: 400, what: 'm run' }], results: [{ day: '2026-12-08', text: '5 rounds in 19:42' }] },
  { name: 'Twelve on the clock', kind: 'time', mins: 12, goal: 5, moves: [{ n: 8, what: 'thrusters, 40 kg' }, { n: 8, what: 'burpees over the bar' }, { n: 12, what: 'kettlebell swings' }], results: [{ day: '2026-12-15', text: '7 rounds in 12:00' }, { day: '2026-11-17', text: '6 rounds in 12:00' }] },
] }
const mm = s => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`

// Four strokes and one across, a little uneven, as by hand.
function Tally({ n, h = 64 }) {
  const bunches = Array.from({ length: Math.ceil(n / 5) }, (_, i) => Math.min(5, n - i * 5))
  return (
    <Row wrap gap={22} w="fill" minH={h}>
      {bunches.map((c, b) => <Draw key={b} w={h * 1.1} h={h}>{Array.from({ length: Math.min(4, c) }, (_, i) => { const x = 8 + i * h * 0.25, s = ((b * 5 + i) * 7) % 5 - 2; return <Path key={i} d={`M${x + s} 5Q${x - s * 1.4} ${h / 2} ${x + s * 0.5 + 2} ${h - 5}`} stroke="accent" strokeW={5} /> })}{c === 5 && <Path d={`M1 ${h * 0.72}Q${h * 0.5} ${h * 0.5} ${h * 1.02} ${h * 0.22}`} stroke="accent" strokeW={5} />}</Draw>)}
      {!n && <Text color="muted" size="lg">A tap on the board for every round.</Text>}
    </Row>
  )
}

export default function OnTheBoard() {
  const boards = useRecords('./boards')
  const [id, setId] = useSaved('board', 's1')
  const [run, setRun] = useState({ since: null, gone: 0, rounds: 0 })
  const [edit, setEdit] = useState(false)
  useNow(run.since ? 200 : 60000)
  const small = screen.narrow, b = boards.get(id) ?? boards[0], gone = run.gone + (run.since ? (now() - run.since) / 1000 : 0), amrap = b?.kind === 'time', cap = (b?.mins ?? 0) * 60, on = !!run.since, end = b && run.rounds + gone > 0 && (amrap ? gone >= cap : run.rounds >= b.goal || gone >= cap)
  const put = c => boards.put(b.id, c), move = (i, c) => put({ moves: b.moves.map((m, k) => (k === i ? { ...m, ...c } : m)) }), reset = () => setRun({ since: null, gone: 0, rounds: 0 })
  useEffect(() => { if (on && end) setRun({ ...run, gone: Math.min(gone, cap), since: null }) }, [on && end])
  const round = () => { if (!on) return end ? null : setRun({ ...run, since: now() }); setRun({ ...run, rounds: run.rounds + 1 }) }
  useKey('space', round)
  const keep = () => { put({ results: [{ day: today(), text: `${run.rounds} ${run.rounds === 1 ? 'round' : 'rounds'} in ${mm(Math.min(cap, gone))}` }, ...b.results].slice(0, 20) }); reset() }
  const open = x => { setId(x); setEdit(false); reset() }
  if (!b) return <Col w="fill" minH={screen.height} align="center" justify="center"><Empty icon="pen" title="The board is clean" action={<Button kind="primary" onPress={() => open(boards.add({ name: 'New workout', kind: 'rounds', mins: 20, goal: 5, moves: [{ n: 10, what: 'burpees' }], results: [] }))}>Write one</Button>} /></Col>
  const Two = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={small ? 10 : 30}>
      <Col w="fill" grow bg="surface" border="#aeb7bd" borderW={small ? 5 : 9} radius={8} pad={small ? [14, 16] : [48, 30]} gap={small ? 18 : 24} justify="between" shadow={{ y: 12, blur: 30, color: '#4b586333' }}>
        <Row w="fill" gap={12} align="center"><Entry grow value={b.name} onChange={name => put({ name })} label="Name of the workout" size={small ? 38 : 64} weight={700} h={small ? 50 : 76} color="accent" /><Button kind="quiet" icon={edit ? 'check' : 'edit'} onPress={() => setEdit(!edit)}>{edit ? 'Done' : 'Change'}</Button></Row>
        <Two w="fill" gap={small ? 18 : 60} align="start">
          <Col grow={!small} gap={small ? 4 : 8}>
            <Text size="xl" underline>{amrap ? `As many rounds as you can in ${b.mins} minutes` : `${b.goal} rounds for time, stop at ${b.mins} minutes`}</Text>
            {b.moves.map((m, i) => edit
              ? <Row key={i} w="fill" gap={8}><Input w={86} type="number" label="How many" value={String(m.n)} onChange={v => move(i, { n: Math.max(0, Number(v) || 0) })} /><Input grow label="What" value={m.what} onChange={what => move(i, { what })} /><Button kind="quiet" icon="trash" label={`Remove ${m.what}`} onPress={() => put({ moves: b.moves.filter((_, k) => k !== i) })} /></Row>
              : <Row key={i} w="fill" gap={16} align="baseline"><Text size={small ? 40 : 56} weight={700} w={small ? 66 : 96} align="end" leading={1.15} color="good">{m.n}</Text><Text size={small ? 32 : 44} weight={500} leading={1.15}>{m.what}</Text></Row>)}
            {edit && <Row w="fill" gap={8} wrap><Button icon="plus" off={b.moves.length > 6} onPress={() => put({ moves: [...b.moves, { n: 10, what: 'sit-ups' }] })}>Move</Button><Button onPress={() => { put({ kind: amrap ? 'rounds' : 'time' }); reset() }}>{amrap ? 'Make it for time' : 'Make it for rounds'}</Button><Stepper value={b.mins} min={1} max={60} onChange={mins => put({ mins })} />{!amrap && <Stepper value={b.goal} min={1} max={30} onChange={goal => put({ goal })} />}<Button kind="danger" onPress={() => { boards.remove(b.id); setEdit(false) }}>Remove board</Button></Row>}
          </Col>
          <Col w={small ? 'fill' : 330} gap={12}>
            <Text size={small ? 84 : 116} weight={700} leading={0.95}>{mm(amrap ? Math.max(0, cap - gone) : Math.min(cap, gone))}</Text>
            <Row gap={8}>{end ? <Button kind="primary" onPress={keep}>Write it down</Button> : <Button kind="primary" icon={on ? 'pause' : 'play'} onPress={() => setRun(on ? { ...run, gone, since: null } : { ...run, since: now() })}>{on ? 'Rest' : gone ? 'Go on' : 'Three, two, one, go'}</Button>}{gone > 0 && <Button kind="quiet" onPress={reset}>Wipe</Button>}</Row>
            {b.results.slice(0, 3).map((r, i) => <Text key={i} color="muted">{`${r.day.slice(8)}/${r.day.slice(5, 7)}, ${r.text}`}</Text>)}
          </Col>
        </Two>
        <Col gap={8} onPress={round} label="One round done" pad={[0, 10]} border="line" borders="t" borderW={2}><Row w="fill"><Text grow size="lg">{end ? 'Time. Put it down.' : `Rounds${run.rounds ? `, ${run.rounds}` : ''}`}</Text></Row><Tally n={Math.min(60, run.rounds)} h={small ? 48 : 64} /></Col>
        <Row w="fill" gap={8} wrap>{boards.map(x => <Button key={x.id} kind={x.id === b.id ? 'outline' : 'quiet'} onPress={() => open(x.id)}>{x.name || 'No name'}</Button>)}<Button kind="quiet" icon="plus" off={boards.length > 11} onPress={() => open(boards.add({ name: 'New workout', kind: 'rounds', mins: 20, goal: 5, moves: [{ n: 10, what: 'burpees' }], results: [] }))}>New</Button></Row>
      </Col>
    </Col>
  )
}
