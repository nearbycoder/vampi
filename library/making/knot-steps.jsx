export const page = { title: 'Knot steps', icon: 'link', about: 'Five knots, tied slowly, one tuck at a time', style: {
  dark: false, colors: { bg: '#f3d8c6', surface: '#fbece1', raised: '#e8c2aa', line: '#cf9f82', text: '#15263f', muted: '#5f5560', accent: '#15263f', onAccent: '#fbece1' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 24, card: 16 } } }
// Ropes are lines through points on a sheet 100 by 130. `over` says for each crossing, in the order the ropes are first
// drawn, whether that first pass lies on top (o) or below (u). `steps` are points reached by each rope, and what to do.
const KNOTS = [
  { name: 'Bowline', use: 'A loop that will not slip or jam. For mooring, and for hoisting things, not people.', over: 'ouuoouu', ropes: [[[50, -6], [50, 12], [50, 24], [54, 33], [62, 42], [76, 52], [74, 64], [58, 68], [38, 68], [24, 60], [24, 48], [38, 41], [51, 34], [62, 29], [78, 33], [88, 52], [90, 84], [78, 112], [50, 122], [22, 112], [14, 92], [24, 78], [37, 67], [39, 52], [39, 36], [40, 20], [50, 9], [60, 18], [63, 34], [63, 54], [62, 72], [60, 92]]],
    steps: [[[14], 'Make a small loop in the standing part. The working end lies on top.'], [[23], 'Leave as large a loop as you need and bring the end back.'], [[25.4], 'Up through the small loop from below.'], [[28], 'Round behind the standing part.'], [[31], 'Down through the small loop again. Hold the end and pull the standing part.']] },
  { name: 'Figure of eight', use: 'A stopper at the end of a sheet or a climbing rope. Easy to undo.', over: 'ouou', ropes: [[[50, 136], [49, 112], [45, 88], [50, 68], [68, 48], [70, 26], [52, 12], [31, 22], [31, 46], [50, 68], [70, 86], [70, 106], [48, 113], [26, 102], [15, 78], [14, 52], [30, 33], [52, 28], [68, 12], [84, -6]]],
    steps: [[[6], 'Lead the end up and over to the left.'], [[9.6], 'Bring it down across its own part, on top.'], [[13], 'Round behind the standing part.'], [[19], 'Back up and through the first loop. Pull both ends.']] },
  { name: 'Overhand', use: 'The first of all knots. Stops a thread; jams hard once loaded.', over: 'ouo', ropes: [[[-6, 74], [20, 74], [48, 70], [72, 54], [74, 30], [54, 18], [34, 30], [30, 54], [34, 86], [50, 98], [62, 84], [59, 62], [58, 44], [74, 34], [106, 22]]],
    steps: [[[6], 'Turn the end back towards you.'], [[8], 'Take it down behind its own part.'], [[14], 'Bring it up over its own part, then out beneath the loop. Pull.']] },
  { name: 'Reef knot', use: 'Ties a parcel, a bandage or a reefed sail. Never use it to join ropes that carry a load.', over: 'uouuou', ropes: [[[-6, 55], [22, 55], [38, 50], [56, 40], [72, 38], [83, 52], [83, 78], [72, 92], [56, 90], [38, 80], [22, 75], [-6, 75]], [[106, 55], [78, 55], [62, 50], [44, 40], [28, 38], [17, 52], [17, 78], [28, 92], [44, 90], [62, 80], [78, 75], [106, 75]]],
    steps: [[[11, 0], 'Fold one rope into a loop.'], [[11, 4], 'Lead the other in over its edge, and out beneath the top part.'], [[11, 6.4], 'Round over both parts of the first.'], [[11, 11], 'Under the lower part and out over the edge, beside itself. Each rope leaves the way it came.']] },
  { name: 'Sheet bend', use: 'Joins two ropes, best of all a thin one to a thick one.', over: 'ououuoo', ropes: [[[32, 136], [32, 100], [32, 70], [33, 38], [50, 20], [67, 38], [68, 70], [68, 100], [68, 136]], [[50, -6], [50, 14], [51, 34], [58, 48], [70, 52], [86, 62], [84, 80], [66, 84], [34, 84], [15, 76], [16, 60], [32, 52], [50, 44], [66, 38], [88, 32]]],
    steps: [[[8, 0], 'Fold the thicker rope back on itself.'], [[8, 3], 'Bring the thin one up through the fold.'], [[8, 9.5], 'Take it behind both parts.'], [[8, 14], 'Tuck it under itself, on top of the fold. Both short ends should lie on one side.']] },
]
// A smooth line through the points, eight pieces to each stretch.
const smooth = p => p.slice(0, -1).flatMap((b, i) => { const a = p[i - 1] ?? b, c = p[i + 1], d = p[i + 2] ?? c; return Array.from({ length: 8 }, (_, k) => { const t = k / 8, f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3); return [f(0), f(1)] }) }).concat([p.at(-1)])
const cross = (a, b, c, d) => { const x = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]); if (Math.abs(x) < 1e-9) return false; const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / x, s = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / x; return t >= 0 && t < 1 && s >= 0 && s < 1 }
const build = k => {
  const lines = k.ropes.map(smooth),
    all = lines.flatMap((l, r) => l.slice(0, -1).map((p, i) => ({ r, i, a: p, b: l[i + 1] }))), found = []
  all.forEach((s, i) => { for (let j = i + 4; j < all.length; j++) { const o = all[j]; if ((o.r !== s.r || o.i - s.i > 6) && cross(s.a, s.b, o.a, o.b)) found.push([s, o]) } })
  return { lines, tops: found.map(([s, o], i) => ({ s, o, top: (k.over[i] ?? 'o') === 'o' ? s : o })) }
}
const INKS = [['#15263f', '#5d7aa6'], ['#d5432a', '#f39a80']]

export default function KnotSteps() {
  const n = screen.narrow, [name, setName] = useSaved('knot', 'Bowline'),
    [step, setStep] = useState(4),
    [run, setRun] = useState(false),
    [known, setKnown] = useSaved('known', []), knot = KNOTS.find(k => k.name === name) ?? KNOTS[0], it = useMemo(() => build(knot), [knot.name]),
    at = Math.min(step, knot.steps.length - 1)
  useInterval(() => { if (at >= knot.steps.length - 1) setRun(false); else setStep(at + 1) }, run ? 1700 : null)
  useKey('right', () => setStep(Math.min(knot.steps.length - 1, at + 1))); useKey('left', () => setStep(Math.max(0, at - 1)))
  const H = n ? 440 : screen.height, W = n ? screen.width : Math.round(screen.width * .55),
    k = Math.min(W / 112, H / 134), ox = (W - 100 * k) / 2,
    oy = (H - 130 * k) / 2, upto = knot.steps[at][0].map(v => Math.round(v * 8)), P = p => [ox + p[0] * k, oy + p[1] * k], fat = 6.6 * k
  const Rope = ({ pts, r, cap }) => <><Poly points={pts} stroke="bg" strokeW={fat + 7} cap="butt" /><Poly points={pts} stroke={INKS[r][0]} strokeW={fat} cap={cap} />
    <Poly points={pts} stroke={INKS[r][1]} strokeW={fat * .3} dash={[fat * .16, fat * .5]} cap="butt" /></>
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="stretch">
      <Draw w={W} h={H} label={`${knot.name}, step ${at + 1}. Tap for the next`} cursor="pointer" onPress={() => setStep(at + 1 >= knot.steps.length ? 0 : at + 1)}>
        {it.lines.map((l, r) => { const pts = l.slice(0, upto[r] + 1).map(P); return pts.length > 1 && <Fragment key={r}><Rope pts={pts} r={r} cap="butt" />{upto[r] < l.length - 1 || !(pts.at(-1)[0] < 0 || pts.at(-1)[0] > W || pts.at(-1)[1] < 0) ? <Circle cx={pts.at(-1)[0]} cy={pts.at(-1)[1]} r={fat * .62} fill="surface" stroke={INKS[r][0]} strokeW={3} /> : null}</Fragment> })}
        {it.tops.filter(c => c.s.i < upto[c.s.r] && c.o.i < upto[c.o.r]).map((c, i) => { const l = it.lines[c.top.r], a = Math.max(0, c.top.i - 3), b = Math.min(upto[c.top.r], c.top.i + 4); return <Rope key={i} r={c.top.r} pts={l.slice(a, b + 1).map(P)} cap="butt" /> })}
      </Draw>
      <Col grow minW={n ? screen.width : 0} bg="surface" pad={n ? [20, 22] : [48, 44]} gap={n ? 18 : 28} justify="between">
        <Row w="fill" wrap gap={n ? 14 : 20}>{KNOTS.map(q => <Row key={q.name} gap={6} h={32} onPress={() => { setName(q.name); setStep(0); setRun(true) }} label={q.name}><Text size={17} weight={q === knot ? 600 : 400} color={q === knot ? 'text' : 'muted'} underline={q === knot}>{q.name}</Text>{known.includes(q.name) && <Icon name="check" size={14} />}</Row>)}</Row>
        <Col gap={12}><Text size={n ? 44 : 68} weight={600} leading={1} track={-2}>{knot.name}</Text><Text size={18} color="muted" leading={1.45}>{knot.use}</Text></Col>
        <Col gap={0}>{knot.steps.map((s, i) => <Row key={i} w="fill" gap={16} minH={n ? 50 : 58} pad={[0, 8]} border="line" borders="t" align="start" opacity={i > at ? .45 : 1} onPress={() => { setStep(i); setRun(false) }} label={`Step ${i + 1}`}><Text w={26} size={24} weight={600} leading={1.1}>{i + 1}</Text>
          <Text grow size={i === at ? 18 : 16} weight={i === at ? 600 : 400} leading={1.4}>{s[1]}</Text></Row>)}</Col>
        <Row w="fill" gap={10} wrap><Button kind="primary" size="lg" icon={run ? 'pause' : 'play'} onPress={() => { if (!run && at === knot.steps.length - 1) setStep(0); setRun(!run) }}>{run ? 'Wait' : 'Tie it'}</Button>
          <Button size="lg" icon="chevron-left" label="Step back" off={!at} onPress={() => setStep(at - 1)} />
          <Button size="lg" icon="chevron-right" label="Next step" off={at === knot.steps.length - 1} onPress={() => setStep(at + 1)} /><Space />
          <Check checked={known.includes(knot.name)} onChange={v => setKnown(v ? [...known, knot.name] : known.filter(x => x !== knot.name))}>I can tie it blind</Check></Row>
      </Col>
    </Row>
  )
}
