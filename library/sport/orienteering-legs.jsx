export const page = { title: 'Controls', icon: 'compass', about: 'Punch the controls, see where time went', style: {
  dark: false, colors: { bg: '#fffef8', surface: '#ffffff', raised: '#ece7d3', line: '#c9c2a6', text: '#231f20', muted: '#6d6757', accent: '#a626aa', onAccent: '#ffffff', bad: '#c2410c' },
  fonts: { body: 'sans', title: 'condensed' }, sizes: { sm: 13, md: 15 }, radius: { control: 2, card: 2 } } }
// Controls: place on the map in hundredths, the number on the flag, what it is, and what a good runner takes for the leg.
const COURSE = [[10, 82, 0, 'Start'], [22, 60, 31, 'Boulder, north side', 165], [16, 28, 45, 'Bend in the stream', 210], [38, 14, 38, 'Hill top', 150], [55, 36, 52, 'Edge of the marsh', 190], [44, 62, 33, 'Path crossing', 140], [70, 74, 47, 'Ruin', 205], [86, 48, 40, 'Pit', 170], [76, 18, 36, 'Fence corner', 185], [92, 12, 0, 'Finish', 75]]
const mm = s => `${Math.floor(Math.abs(s) / 60)}:${String(Math.round(Math.abs(s)) % 60).padStart(2, '0')}`
const blob = (cx, cy, r, seed, wob = 0.16) => { const p = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, q = r * (1 + wob * Math.sin(a * 3 + seed) + wob * 0.6 * Math.cos(a * 2 - seed)); return [cx + Math.cos(a) * q * 1.25, cy + Math.sin(a) * q] }); return p.map((q, i) => { const n = p[(i + 1) % 14], m = [(q[0] + n[0]) / 2, (q[1] + n[1]) / 2]; return `${i ? '' : `M${((p[13][0] + q[0]) / 2).toFixed(1)} ${((p[13][1] + q[1]) / 2).toFixed(1)}`}Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}` }).join('') + 'Z' }

function Map({ w, h, done, at, onAt }) {
  const X = v => v / 100 * w, Y = v => v / 100 * h, r = w < 420 ? 11 : 19, S = Math.min(w, h) / 100, ink = 'accent'
  // A number stands on the side of its control where no leg goes.
  const beside = i => {
    const [x, y] = COURSE[i], away = [COURSE[i - 1], COURSE[i + 1]].filter(Boolean).map(([a, b]) => { const dx = X(x) - X(a), dy = Y(y) - Y(b), l = Math.hypot(dx, dy); return [dx / l, dy / l] })
    let dx = away.reduce((n, v) => n + v[0], 0), dy = away.reduce((n, v) => n + v[1], 0), l = Math.hypot(dx, dy); if (l < 0.4) { dx = -away[0][1]; dy = away[0][0]; l = 1 }
    return [X(x) + dx / l * (r + 14), Y(y) + dy / l * (r + 14)]
  }
  return (
    <Draw w={w} h={h} label="Map. Tap a control" cursor="pointer" onPress={e => { const i = COURSE.findIndex(([x, y]) => Math.hypot(X(x) - e.x / e.w * w, Y(y) - e.y / e.h * h) < r * 1.7); if (i > 0) onAt(i) }}>
      <Rect x={0} y={0} w={w} h={h} fill="#fffdf2" />
      <Path d={blob(X(24), Y(80), 24 * S, 2)} fill="#ffd95e" /><Path d={blob(X(84), Y(66), 20 * S, 4)} fill="#ffd95e" /><Path d={blob(X(60), Y(90), 16 * S, 1)} fill="#ffe894" />
      <Path d={blob(X(14), Y(44), 14 * S, 5)} fill="#b5e2a4" /><Path d={blob(X(70), Y(52), 13 * S, 3)} fill="#8fd07c" /><Path d={blob(X(90), Y(28), 11 * S, 6)} fill="#b5e2a4" />
      {[24, 19, 14.5, 10, 5.5].map((q, i) => <Path key={i} d={blob(X(39), Y(17), q * S, 1.3)} stroke="#c07a3e" strokeW={i === 2 ? 2 : 1.1} />)}{[15, 10.5, 6].map((q, i) => <Path key={'b' + i} d={blob(X(73), Y(20), q * S, 3.7)} stroke="#c07a3e" strokeW={1.1} />)}{[17, 12].map((q, i) => <Path key={'c' + i} d={blob(X(40), Y(82), q * S, 0.4)} stroke="#c07a3e" strokeW={1.1} />)}
      <Path d={blob(X(60), Y(42), 7 * S, 2)} fill="#5bb7e6" stroke="#1c7fb5" strokeW={1} />
      <Path d={`M${X(4)} 0C${X(20)} ${Y(20)} ${X(8)} ${Y(34)} ${X(30)} ${Y(42)}S${X(48)} ${Y(38)} ${X(56)} ${Y(42)}`} stroke="#1c9ad6" strokeW={2} />
      <Path d={`M0 ${Y(70)}C${X(20)} ${Y(66)} ${X(34)} ${Y(70)} ${X(44)} ${Y(62)}S${X(80)} ${Y(56)} ${w} ${Y(84)}M${X(44)} ${Y(62)}C${X(42)} ${Y(80)} ${X(54)} ${Y(90)} ${X(50)} ${h}`} stroke="#231f20" strokeW={1.6} dash={[7, 4]} />
      {[[30, 52], [64, 66], [66, 68], [28, 30], [82, 36], [50, 20], [9, 14]].map(([x, y]) => <Circle key={x} cx={X(x)} cy={Y(y)} r={2.6} fill="#231f20" />)}
      {COURSE.map(([x, y], i) => { if (!i) return null; const [a, b] = COURSE[i - 1], t = Math.atan2(Y(y) - Y(b), X(x) - X(a)), c = Math.cos(t) * (r + 3), s = Math.sin(t) * (r + 3); return <Line key={i} x1={X(a) + c} y1={Y(b) + s} x2={X(x) - c} y2={Y(y) - s} stroke={ink} strokeW={i === at ? 4.5 : 2} opacity={i <= done || i === at ? 1 : 0.6} /> })}
      {COURSE.map(([x, y], i) => i === 0 ? <Poly key={i} closed points={[-90, 30, 150].map(a => [X(x) + r * 1.15 * Math.cos(a * Math.PI / 180), Y(y) + r * 1.15 * Math.sin(a * Math.PI / 180)])} stroke={ink} strokeW={2.5} />
        : <Fragment key={i}>{i <= done && <Circle cx={X(x)} cy={Y(y)} r={r} fill="#a626aa33" />}<Circle cx={X(x)} cy={Y(y)} r={r} stroke={ink} strokeW={i === at ? 4.5 : 2.5} />{i === COURSE.length - 1 ? <Circle cx={X(x)} cy={Y(y)} r={r * 0.68} stroke={ink} strokeW={2} /> : <Label x={beside(i)[0]} y={beside(i)[1]} anchor="center" base="middle" font="condensed" size={r > 12 ? 25 : 17} weight={700} color={ink}>{i}</Label>}</Fragment>)}
    </Draw>
  )
}

export default function Controls() {
  const [splits, setSplits] = useSaved('splits', [178, 206, 239, 201, 144])
  const [since, setSince] = useSaved('since', null)
  const [at, setAt] = useState(3)
  useNow(since ? 1000 : 60000)
  const small = screen.narrow, done = splits.length, last = COURSE.length - 1, over = done === last, sum = splits.reduce((a, b) => a + b, 0), leg = since ? Math.floor((now() - since) / 1000) : 0
  const lost = splits.map((s, i) => s - COURSE[i + 1][4]), worst = lost.length ? lost.indexOf(Math.max(...lost)) + 1 : 0, total = lost.reduce((a, b) => a + Math.max(0, b), 0)
  const punch = () => { if (over) return; if (!since) return setSince(now()); setSplits([...splits, Math.max(1, leg)]); setAt(done + 1); setSince(done + 1 === last ? null : now()) }
  useKey('space', punch)
  const change = d => setSplits(splits.map((s, i) => (i === at - 1 ? Math.max(5, s + d) : s)))
  const W = small ? screen.width : 700, H = small ? 330 : screen.height
  const side = (
    <Col grow={!small} minH={small ? undefined : H} pad={small ? 16 : [36, 34]} gap={small ? 14 : 20} justify="between">
      <Row w="fill" align="end" gap={12}><Col grow gap={0}><Text font="title" size={small ? 72 : 104} weight={700} leading={0.9}>{mm(sum + leg)}</Text><Text color="muted">{over ? `All in. ${mm(total)} lost in all.` : since ? `Looking for ${done + 1}` : `${done} of ${last} punched`}</Text></Col>
        {splits.length > 0 && <Button kind="quiet" icon="refresh" label="Clear and run again" onPress={() => { setSplits([]); setSince(null); setAt(1) }} />}</Row>
      <Button wide size="lg" kind="primary" off={over} onPress={punch}>{over ? 'Finished' : since ? (done + 1 === last ? 'Finish' : `Punch ${done + 1}, flag ${COURSE[done + 1][2]}`) : done ? 'Carry on' : 'Start'}</Button>
      <Col gap={0}>
        {COURSE.slice(1).map(([, , flag, what, good], k) => { const i = k + 1, s = splits[k], d = s === undefined ? null : s - good, on = i === at; return (
          <Row key={i} w="fill" h={small ? 46 : 44} gap={10} pad={[8, 0]} border="line" borders="t" bg={on ? 'raised' : undefined} onPress={() => setAt(i)} label={`Leg ${i}, ${what}`}>
            <Text font="title" size={22} weight={700} color="accent" w={22}>{i === last ? 'F' : i}</Text><Text w={26} size="sm" color="muted">{flag || ''}</Text><Text grow lines={1}>{what}</Text>
            <Text w={42} align="end" weight={600}>{s === undefined ? '' : mm(s)}</Text><Text w={50} align="end" size="sm" color={d > 20 ? 'bad' : 'muted'}>{d === null ? mm(good) : `${d < 0 ? '−' : '+'}${mm(d)}`}</Text>
          </Row>) })}
      </Col>
      {splits[at - 1] !== undefined ? <Row w="fill" gap={8}><Text grow color="muted">{at === worst && lost[at - 1] > 20 ? 'Most of your time went here.' : `Correct leg ${at}`}</Text><Button size="sm" onPress={() => change(-5)}>−5 s</Button><Button size="sm" onPress={() => change(5)}>+5 s</Button></Row>
        : <Text color="muted">The last column is what a good runner needs.</Text>}
    </Col>
  )
  const map = <Map w={W} h={H} done={done} at={at} onAt={setAt} />
  return small ? <Col gap={0}>{map}{side}</Col> : <Row w="fill" align="start" gap={0}>{map}{side}</Row>
}
