export const page = { title: 'Chalkboard', icon: 'pen', about: 'Draw a play and run it', style: {
  colors: { bg: '#24372f', surface: '#2b4138', raised: '#365046', line: '#5d7a6d', text: '#f2f0e4', muted: '#b3c2b6', accent: '#f6d365', onAccent: '#22312a', bad: '#f0a08c' },
  fonts: { body: 'hand', title: 'hand' }, sizes: { xs: 17, sm: 20, md: 22, lg: 26, xl: 30 }, control: { h: 40, touch: 46, pad: 16 }, radius: { control: 6, card: 6 } } }
// A play is a list of steps; a step says where the five stand and who has the ball. The court is 100 wide and 94 deep.
const START = { ball: 0, at: [[50, 68], [14, 46], [86, 46], [34, 26], [66, 26]] }
export const samples = { './plays': [
  { name: 'Horns down', steps: [START, { ball: 0, at: [[36, 58], [10, 34], [90, 46], [46, 48], [66, 30]] }, { ball: 3, at: [[24, 48], [8, 18], [92, 34], [50, 18], [60, 40]] }] },
  { name: 'Give and go', steps: [START, { ball: 2, at: [[58, 58], [14, 46], [84, 44], [34, 26], [62, 30]] }, { ball: 0, at: [[56, 14], [22, 54], [84, 44], [28, 22], [72, 34]] }] },
] }

function Court({ w, h, step, before, onMove, onBall }) {
  const [held, setHeld] = useState(null)
  const X = v => v / 100 * w, Y = v => v / 94 * h, chalk = { stroke: '#f2f0e4', strokeW: 2.5, opacity: 0.6 }
  const near = e => step.at.map(([x, y], i) => [i, Math.hypot(X(x) - e.x, Y(y) - e.y)]).sort((a, b) => a[1] - b[1]).find(o => o[1] < 36)?.[0] ?? null
  const drag = e => {
    if (e.phase === 'start') return setHeld(near(e))
    if (held !== null) onMove(held, [Math.max(4, Math.min(96, e.x / w * 100)), Math.max(4, Math.min(90, e.y / h * 94))])
    if (e.phase === 'end') setHeld(null)
  }
  return (
    <Draw w={w} h={h} onDrag={drag} onPress={e => { const i = near(e); if (i !== null) onBall(i) }} label="Half court" cursor="grab">
      <Rect x={2} y={2} w={w - 4} h={h - 4} {...chalk} />
      <Rect x={X(34)} y={2} w={X(32)} h={Y(38)} {...chalk} />
      <Arc cx={X(50)} cy={Y(38)} r={X(12)} from={0} to={180} {...chalk} />
      <Path d={`M${X(6)} 2V${Y(28)}A${X(47.5)} ${X(47.5)} 0 0 0 ${X(94)} ${Y(28)}V2`} {...chalk} />
      <Line x1={X(44)} x2={X(56)} y1={Y(8)} y2={Y(8)} {...chalk} strokeW={4} /><Circle cx={X(50)} cy={Y(11)} r={X(2)} {...chalk} />
      <Arc cx={X(50)} cy={h - 2} r={X(12)} from={180} to={360} {...chalk} />
      {before && step.at.map(([x, y], i) => { const [a, b] = before.at[i], d = Math.hypot(X(x - a), Y(y - b)); if (d < 14) return null
        const t = Math.atan2(Y(y - b), X(x - a)), ex = X(x) - Math.cos(t) * 22, ey = Y(y) - Math.sin(t) * 22
        return <Fragment key={i}><Line x1={X(a)} y1={Y(b)} x2={ex} y2={ey} stroke="accent" strokeW={3} />
          <Poly points={[-2.6, 2.6].map(q => [ex + Math.cos(t + q) * 12, ey + Math.sin(t + q) * 12]).toSpliced(1, 0, [ex, ey])} stroke="accent" strokeW={3} /></Fragment> })}
      {before && before.ball !== step.ball && <Line x1={X(before.at[before.ball][0])} y1={Y(before.at[before.ball][1])} x2={X(step.at[step.ball][0])} y2={Y(step.at[step.ball][1])} stroke="#ffffff" strokeW={2.5} dash={[3, 9]} />}
      {step.at.map(([x, y], i) => <Fragment key={i}>
        <Circle cx={X(x)} cy={Y(y)} r={18} fill={i === step.ball ? 'accent' : 'bg'} stroke={i === step.ball ? 'accent' : 'text'} strokeW={3} motion="smooth" />
        <Label x={X(x)} y={Y(y)} anchor="center" base="middle" size={26} weight={700} color={i === step.ball ? 'bg' : 'text'}>{i + 1}</Label>
      </Fragment>)}
    </Draw>
  )
}

export default function Chalkboard() {
  const plays = useRecords('./plays')
  const [id, setId] = useSaved('play', 's1')
  const [at, setAt] = useState(1)
  const [run, setRun] = useState(false)
  const play = plays.get(id) ?? plays[0], steps = play?.steps ?? [START], n = Math.min(at, steps.length - 1), step = steps[n]
  useInterval(() => (n + 1 < steps.length ? setAt(n + 1) : setRun(false)), run ? 1100 : null)
  useKey('right', () => setAt(Math.min(steps.length - 1, n + 1))); useKey('left', () => setAt(Math.max(0, n - 1)))
  const save = s => play && plays.put(play.id, { steps: s })
  const change = c => save(steps.map((s, i) => (i === n ? { ...s, ...c } : s)))
  const open = p => { setId(p); setAt(0); setRun(false) }
  const small = screen.narrow, w = small ? screen.width - 32 : Math.min(740, Math.round((screen.height - 80) / 0.92)), h = Math.round(w * 0.92)
  return (
    <Col w="fill" minH={screen.height} pad={small ? 16 : 40} justify="center">
      <Grid cols={small ? 1 : [w, 'fill']} gap={small ? 22 : 56}>
        <Court w={w} h={h} step={step} before={n > 0 && !run ? steps[n - 1] : null} onBall={ball => change({ ball })} onMove={(i, p) => change({ at: step.at.map((q, k) => (k === i ? p : q)) })} />
        <Col gap={22}>
          {play && <Entry value={play.name} onChange={name => plays.put(play.id, { name })} label="Name of the play" size={small ? 44 : 58} weight={700} h={64} />}
          <Row w="fill" gap={8} wrap>
            {steps.map((_, i) => <Stack key={i} w={46} h={46} radius={23} border={i === n ? 'accent' : 'line'} borderW={i === n ? 3 : 2} align="center" justify="center" onPress={() => { setRun(false); setAt(i) }} label={`Step ${i + 1}`}><Text weight={700} color={i === n ? 'accent' : 'text'}>{i + 1}</Text></Stack>)}
            <Button kind="quiet" icon="plus" onPress={() => { save([...steps.slice(0, n + 1), step, ...steps.slice(n + 1)]); setAt(n + 1) }}>Step</Button>
          </Row>
          <Row gap={8}><Button kind="primary" icon={run ? 'stop' : 'play'} onPress={() => { if (!run) setAt(0); setRun(!run) }}>{run ? 'Stop' : 'Run it'}</Button>
            <Button kind="quiet" off={steps.length < 2} onPress={() => { save(steps.filter((_, i) => i !== n)); setAt(Math.max(0, n - 1)) }}>Wipe step</Button></Row>
          <Text color="muted">Drag a player to move them. Tap one to hand over the ball.</Text>
          <Col gap={0}>
            {plays.map(p => <Row key={p.id} w="fill" h={48} gap={10} border="line" borders="t"><Text grow size={26} weight={p.id === play?.id ? 700 : 400} color={p.id === play?.id ? 'accent' : 'text'} onPress={() => open(p.id)}>{p.name || 'No name'}</Text><Button kind="quiet" size="sm" icon="trash" label={`Remove ${p.name}`} onPress={() => plays.remove(p.id)} /></Row>)}
            <Row w="fill" border="line" borders="t" pad={[0, 8]}><Button kind="outline" icon="plus" onPress={() => open(plays.add({ name: 'New play', steps: [START] }))}>New play</Button></Row>
          </Col>
        </Col>
      </Grid>
    </Col>
  )
}
