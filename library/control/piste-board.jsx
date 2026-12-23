export const page = { title: 'Piste board', icon: 'mountain', about: 'A small ski mountain on one morning: open lifts and runs as wind and snow allow. A made-up place', style: {
  dark: false, colors: { bg: '#e6f0f7', surface: '#ffffff', raised: '#d3e3ee', line: '#b3cad9', text: '#0f2436', muted: '#486274', accent: '#e8450e', onAccent: '#1b0a00', good: '#1d7a45', warn: '#9a5b00', bad: '#c21d1d' },
  fonts: { body: 'sans', title: 'condensed' }, sizes: { sm: 13, md: 15, xl: 24 }, radius: { control: 6, card: 6 } } }
const INK = { blue: '#1766b5', red: '#c8202b', black: '#141414' }
// Lifts: name, bottom, top, most wind, people an hour. Runs: name, colour, points, metres down, steepness, the lift that brings you.
const LIFTS = [['Dorfbahn', [205, 520], [330, 335], 70, 2200], ['Sattel', [345, 345], [470, 205], 60, 1800], ['Hornlift', [560, 330], [612, 92], 45, 900], ['Waldlift', [760, 500], [640, 330], 75, 1200]]
const RUNS = [['Dorf', 'blue', [[322, 345], [260, 360], [235, 420], [170, 455], [185, 520]], 640, 1, 0], ['Lärchen', 'red', [[335, 345], [322, 410], [345, 455], [270, 490], [225, 525]], 620, 2, 0], ['Sattelwiese', 'blue', [[462, 215], [400, 240], [420, 285], [370, 310], [352, 338]], 420, 2, 1], ['Kar', 'red', [[478, 215], [490, 270], [540, 290], [555, 325]], 380, 3, 1], ['Horn direct', 'black', [[606, 104], [570, 160], [585, 220], [560, 260], [568, 322]], 610, 4, 2], ['Ostgrat', 'red', [[620, 104], [668, 170], [650, 240], [690, 285], [650, 326]], 590, 3, 2], ['Waldweg', 'blue', [[648, 335], [720, 350], [700, 410], [780, 440], [770, 498]], 460, 1, 3], ['Schneise', 'black', [[636, 338], [640, 400], [690, 450], [745, 500]], 450, 3, 3]]
const TAG = [2, 2, 3, 1, 3, 2, 3, 2], FLAG = ['', 'low', 'moderate', 'considerable', 'high', 'very high'], rnd = n => { const x = Math.sin(n * 71.3 + 2.2) * 43758.5453; return x - Math.floor(x) }
const TREES = Array.from({ length: 80 }, (_, i) => [20 + rnd(i) * 790, 415 + rnd(i + 300) * 145]).filter(([x, y]) => y > 530 - x * 0.7 && !RUNS.some(q => q[2].some(([a, b]) => Math.hypot(a - x, b - y) < 32))).map(([x, y]) => `M${x} ${y}l6 15h-12Z`).join('')
const curve = p => p.map(([x, y], i) => i === 0 ? `M${x} ${y}` : `Q${p[i - 1][0]} ${(p[i - 1][1] + y) / 2} ${(p[i - 1][0] + x) / 2} ${(p[i - 1][1] + y) / 2}T${x} ${y}`).join('')

export default function PisteBoard() {
  const n = screen.narrow
  const [lifts, setLifts] = useSaved('lifts', [true, true, false, true]), [runs, setRuns] = useSaved('runs', [true, true, true, false, false, false, true, false])
  const [risk, setRisk] = useSaved('risk', 3)
  const [sel, setSel] = useState({ kind: 'run', i: 3 })
  const [t, setT] = useState(0)
  useInterval(() => setT(t + 1), 2000)
  const wind = LIFTS.map((_, i) => Math.round([18, 34, 52, 22][i] + Math.sin(t / 9 + i) * 8 + rnd(t + i) * 5))
  const stop = i => wind[i] > LIFTS[i][3], up = i => lifts[i] && !stop(i), safe = k => RUNS[k][4] + risk <= 6, open = k => runs[k] && safe(k), reach = i => up(i) && (i !== 1 || up(0)) && (i !== 2 || up(1) && open(3))
  const kmOpen = RUNS.reduce((a, q, k) => a + (open(k) && reach(q[5]) ? q[3] * 4.4 : 0), 0) / 1000, all = RUNS.reduce((a, q) => a + q[3] * 4.4, 0) / 1000, r = RUNS[sel.i], l = LIFTS[sel.i]
  const windy = LIFTS.findIndex((_, i) => lifts[i] && stop(i)), odd = RUNS.findIndex((q, k) => open(k) && !reach(q[5]))
  const say = windy >= 0 ? `Too much wind on ${LIFTS[windy][0]}.` : odd >= 0 ? `${RUNS[odd][0]} is open, but nobody can get there.` : `${kmOpen.toFixed(1)} of ${all.toFixed(1)} kilometres are open.`
  const flipRun = k => { if (!runs[k] && !safe(k)) app.notify(`Too steep for risk ${risk}.`); else setRuns(runs.map((v, i) => i === k ? !v : v)) }, flipLift = i => { if (!lifts[i] && stop(i)) app.notify(`${wind[i]} km/h of wind. ${LIFTS[i][0]} stops at ${LIFTS[i][3]}.`); else setLifts(lifts.map((v, k) => k === i ? !v : v)) }
  const chosen = (kind, i) => sel.kind === kind && sel.i === i, R = n ? 22 : 14, F = n ? 27 : 16
  return (
    <Row w="fill" minH={screen.height} wrap={n} align={n ? 'start' : 'stretch'} gap={0}>
      <Col grow={!n} w={n ? '100%' : undefined} justify="end">
        <Draw w="fill" h={n ? 272 : 566} view={[830, 580]} label="The mountain. Press a lift or a run">
          <Path d="M0 580V545L170 470L250 390L330 318L400 255L470 188L520 210L560 150L612 74L668 150L700 205L760 290L830 370V580Z" fill="#ffffff" /><Path d="M612 74L560 150L520 210L545 250L560 330L600 260L590 190L618 140Z" fill="#c4d8e6" /><Path d="M470 188L400 255L330 318L372 330L430 292L452 250Z" fill="#d7e6f0" /><Path d="M668 150L700 205L760 290L740 330L700 270L672 215Z" fill="#d7e6f0" />
          <Path d={TREES} fill="#3d6b57" opacity={0.75} />
          {RUNS.map((q, k) => <Path key={q[0]} d={curve(q[2])} stroke={INK[q[1]]} strokeW={chosen('run', k) ? 9 : 5.5} opacity={open(k) ? 1 : 0.4} dash={open(k) ? undefined : [3, 11]} cap="round" onPress={() => setSel({ kind: 'run', i: k })} />)}
          {LIFTS.map(([name, a, b], i) => <Fragment key={name}><Line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={up(i) ? 'text' : 'muted'} strokeW={chosen('lift', i) ? 5 : 2.5} dash={up(i) ? undefined : [6, 6]} />{up(i) && [0, 1, 2, 3].map(k => { const p = ((t * 0.06 + k / 4) % 1); return <Rect key={k} x={a[0] + (b[0] - a[0]) * p - 4} y={a[1] + (b[1] - a[1]) * p} w={8} h={8} r={2} fill="text" /> })}
            {[a, b].map((p, k) => <Rect key={k} x={p[0] - 7} y={p[1] - 7} w={14} h={14} fill="text" />)}<Rect x={(a[0] + b[0]) / 2 - R} y={(a[1] + b[1]) / 2 - R} w={R * 2} h={R * 2} r={4} fill={up(i) ? 'text' : '#ffffff'} stroke={chosen('lift', i) ? 'accent' : 'text'} strokeW={chosen('lift', i) ? 5 : 2.5} onPress={() => setSel({ kind: 'lift', i })} /><Label x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2 + 1} anchor="center" base="middle" size={F} weight={700} color={up(i) ? '#ffffff' : 'text'}>{'ABCD'[i]}</Label></Fragment>)}
          {RUNS.map((q, k) => { const [x, y] = q[2][TAG[k]], on = chosen('run', k), ink = INK[q[1]]; return <Fragment key={k}><Circle cx={x} cy={y} r={R} fill={open(k) ? ink : '#ffffff'} stroke={on ? 'accent' : ink} strokeW={on ? 5 : 2.5} /><Label x={x} y={y + 1} anchor="center" base="middle" size={F} weight={700} color={open(k) ? '#ffffff' : ink}>{k + 1}</Label><Circle cx={x} cy={y} r={28} fill="#ffffff" opacity={0.01} onPress={() => setSel({ kind: 'run', i: k })} /></Fragment> })}
        </Draw>
      </Col>
      <Col w={n ? '100%' : 390} bg="surface" pad={n ? [14, 18] : [28, 28]} gap={n ? 16 : 18} justify="center">
        <Text font="condensed" size={n ? 32 : 42} weight={700} leading={1.06}>{say}</Text>
        <Row w="fill" gap={0}>{['Village 38 cm', 'Saddle 64 cm', 'Peak 92 cm'].map((q, i) => <Text key={q} grow color="muted" align={['start', 'center', 'end'][i]}>{q}</Text>)}</Row>
        <Col w="fill" gap={10} pad={[14, 0, 14, 0]} border="text" borders="tb" borderW={2}>
          {sel.kind === 'run' ? <><Row w="fill" gap={10}><Col w={14} h={14} radius={7} bg={INK[r[1]]} /><Text grow size="xl" weight={700}>{sel.i + 1}, {r[0]}</Text><Text color={open(sel.i) ? 'good' : 'bad'} weight={600}>{open(sel.i) ? 'open' : 'closed'}</Text></Row><Text color="muted">{r[1][0].toUpperCase() + r[1].slice(1)} run, {r[3]} m down. {safe(sel.i) ? 'Safe at today’s risk.' : `Not safe at risk ${risk}.`}</Text><Button wide kind={open(sel.i) ? undefined : 'primary'} onPress={() => flipRun(sel.i)}>{runs[sel.i] ? 'Close the run' : 'Open the run'}</Button></>
            : <><Row w="fill" gap={10}><Text grow size="xl" weight={700}>{'ABCD'[sel.i]}, {l[0]}</Text><Text color={up(sel.i) ? 'good' : 'bad'} weight={600}>{up(sel.i) ? 'runs' : 'stands'}</Text></Row><Text color="muted">{wind[sel.i]} km/h of wind at the top, it may run to {l[3]}. {l[4]} people an hour.</Text><Button wide kind={lifts[sel.i] ? undefined : 'primary'} onPress={() => flipLift(sel.i)}>{lifts[sel.i] ? 'Stop the lift' : 'Start the lift'}</Button></>}
        </Col>
        <Col w="fill" gap={8}><Row w="fill"><Text grow weight={600}>Avalanches</Text><Text color="muted">{FLAG[risk]}</Text></Row><Row w="fill" gap={3}>{[1, 2, 3, 4, 5].map(k => <Row key={k} grow h={n ? 44 : 38} justify="center" bg={k === risk ? 'text' : ['#cfe3a1', '#ffe45c', '#ffb23e', '#f2662b', '#c21d1d'][k - 1]} onPress={() => setRisk(k)} label={`Risk ${k}`}><Text weight={700} color={k === risk || k === 5 ? '#ffffff' : 'text'}>{k}</Text></Row>)}</Row></Col>
        <Col w="fill" gap={8}><Text weight={600}>Wind at the lifts <Text color="muted" weight={400}>km/h, with the limit</Text></Text>{LIFTS.map((q, i) => <Row key={q[0]} w="fill" gap={10} onPress={() => setSel({ kind: 'lift', i })}><Text w={80}>{q[0]}</Text><Draw grow h={16}>{({ w, h }) => <><Rect x={0} y={4} w={w} h={8} fill="raised" /><Rect x={0} y={4} w={Math.min(w, wind[i] / 90 * w)} h={8} fill={stop(i) ? 'bad' : 'text'} motion="smooth" /><Rect x={q[3] / 90 * w - 1.5} y={0} w={3} h={h} fill="bad" /></>}</Draw><Text w={24} align="end" weight={600}>{wind[i]}</Text></Row>)}</Col>
      </Col>
    </Row>
  )
}
