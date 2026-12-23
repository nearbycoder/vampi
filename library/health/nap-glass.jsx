export const page = { title: 'Nap glass', icon: 'hourglass', about: 'Turn the glass and lie down', style: {
  dark: true, colors: { bg: '#12262b', surface: '#193238', raised: '#224046', line: '#345860', text: '#f3e3c6', muted: '#9db3ad', accent: '#e6b56f', onAccent: '#22170a' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { sm: 14, md: 16, lg: 19 }, radius: { control: 99, card: 14 } } }

const N = [[1, 812, 20, 3], [2, 790, 24, 2], [4, 845, 48, 1], [6, 800, 18, 3], [8, 905, 30, 2], [11, 780, 21, 3], [13, 830, 92, 2]], WOKE = ['Heavy', 'Slow', 'Fine', 'Fresh']
export const samples = { './naps': N.map(([ago, at, min, woke]) => ({ day: today(-ago), at, min, woke })) }
const two = n => String(n).padStart(2, '0'), clock = m => `${two(Math.floor(m / 60) % 24)}:${two(Math.floor(m) % 60)}`

// Two bulbs with a narrow neck. Sand sinks in the upper one with a dip and piles up in the lower one.
function Glass({ w, h, share, running, tick }) {
  const c = w / 2, top = 34, end = h - 34, mid = h / 2, R = w * 0.36, neck = 5
  const wide = y => { const k = Math.abs(y - mid) / (mid - top); return neck + (R - neck) * Math.pow(Math.sin(Math.min(1, k * 1.06) * Math.PI / 2), 0.85) * (k > 0.9 ? 1 - (k - 0.9) * 1.2 : 1) }
  const wall = (a, b, side, inset = 0) => Array.from({ length: 31 }, (_, i) => { const y = a + (b - a) * i / 30; return [c + side * Math.max(1, wide(y) - inset), y] })
  const upper = mid - (mid - top - 26) * Math.pow(1 - share, 0.55), lower = end - (mid - 60) * Math.pow(share, 0.6), dip = share > 0 && share < 1 ? 16 : 3
  return <>
    <Poly closed points={[...wall(top, end, 1), ...wall(end, top, -1)]} fill="#ffffff0d" />
    {share < 1 && <Poly closed points={[...wall(upper, mid, 1, 6), ...wall(mid, upper, -1, 6), [c - wide(upper) * 0.4, upper + dip * 0.5], [c, upper + dip], [c + wide(upper) * 0.4, upper + dip * 0.5]]} fill={{ from: '#f0c889', to: '#c98f4a', angle: 180 }} />}
    {share > 0.002 && <Poly closed points={[...wall(Math.min(end - 4, lower + 34), end - 3, 1, 6), ...wall(end - 3, Math.min(end - 4, lower + 34), -1, 6), [c - 26, lower + 8], [c, lower], [c + 26, lower + 8]]} fill={{ from: '#f0c889', to: '#b97f3d', angle: 180 }} />}
    {running && share < 1 && <Line x1={c} x2={c} y1={mid - 6} y2={lower + 4} stroke="#f0c889" strokeW={3} dash={[5, 4 + tick % 2 * 2]} />}
    <Poly points={wall(top, end, 1)} stroke="text" strokeW={2.4} /><Poly points={wall(top, end, -1)} stroke="text" strokeW={2.4} />
    <Path d={`M${c - R * 0.78} ${top + 34}C${c - R * 0.9} ${top + 74} ${c - R * 0.7} ${mid - 74} ${c - R * 0.42} ${mid - 52}`} stroke="#ffffff" strokeW={4} opacity={0.35} />
    {[top - 16, end].map(y => <Rect key={y} x={c - R - 22} y={y} w={R * 2 + 44} h={16} r={5} fill="accent" />)}
    {[-1, 1].map(s => <Rect key={s} x={c + s * (R + 12) - 3} y={top} w={6} h={end - top} fill="accent" opacity={0.55} />)}
  </>
}

export default function NapGlass() {
  const naps = useRecords('./naps')
  const [plan, setPlan] = useSaved('plan', 20)
  const [start, setStart] = useSaved('start', null)
  const [asked, setAsked] = useState(null)
  const [tick, setTick] = useState(0)
  useInterval(() => setTick(tick + 1), start ? 500 : null)
  const narrow = screen.narrow, t = now(), sec = start ? (t - start) / 1000 : 0, share = Math.min(1, sec / (plan * 60)), over = start && share >= 1, d = new Date(t), minute = d.getUTCHours() * 60 + d.getUTCMinutes()
  useEffect(() => { if (over) app.notify('The sand has run through') }, [!!over])
  const left = Math.max(0, Math.ceil(plan * 60 - sec)), turn = () => { if (start) { if (sec > 60) setAsked({ min: Math.round(sec / 60), at: Math.max(0, minute - Math.round(sec / 60)) }); setStart(null) } else { setAsked(null); setStart(now()) } }
  useKey('space', turn)
  const list = naps.by('-day'), good = [0, 1, 2, 3].map(w => { const l = naps.where({ woke: w }); return l.length ? Math.round(l.reduce((a, n) => a + n.min, 0) / l.length) : null })
  const h = narrow ? 380 : Math.min(660, screen.height - 90), w = narrow ? 260 : 400, Flow = narrow ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={narrow ? 18 : 100} pad={narrow ? [16, 22] : [40, 36]}>
      <Draw w={w} h={h} onPress={turn} label={start ? 'Lift the glass' : 'Turn the glass'} cursor="pointer"><Glass w={w} h={h} share={start ? share : 0} running={!!start} tick={tick} /></Draw>
      <Col w={narrow ? 'fill' : 420} gap={narrow ? 18 : 30} align={narrow ? 'center' : 'start'}>
        <Col gap={2} align={narrow ? 'center' : 'start'}>
          <Text size={narrow ? 74 : 116} leading={0.95} weight={300}>{over ? `+${Math.floor(sec / 60 - plan)}` : start ? `${Math.floor(left / 60)}:${two(left % 60)}` : `${plan}`}</Text>
          <Text size="lg" italic color="muted">{over ? 'minutes past the glass' : start ? `up again at ${clock(minute + left / 60)}` : `minutes, up at ${clock(minute + plan)}`}</Text>
        </Col>
        {asked ? <Col gap={10} align={narrow ? 'center' : 'start'}><Text size="lg">{asked.min} minutes. How did you wake?</Text><Row w="hug" gap={8}>{WOKE.map((n, woke) => <Button key={n} onPress={() => { naps.add({ day: today(), at: asked.at, min: asked.min, woke }); setAsked(null) }}>{n}</Button>)}</Row></Col>
          : start ? <Button size="lg" onPress={turn}>I am up</Button>
          : <Col gap={14} align={narrow ? 'center' : 'start'}><Row w="hug" gap={8} wrap>{[10, 20, 30, 60, 90].map(m => <Button key={m} kind={plan === m ? 'primary' : 'outline'} onPress={() => setPlan(m)}>{m}</Button>)}</Row><Button size="lg" kind="primary" icon="refresh" onPress={turn}>Turn the glass</Button></Col>}
        <Col w="fill" gap={12} border="line" borders="t" pad={[0, 18]}>
          <Row w="fill" gap={8}>{WOKE.map((n, i) => <Col key={n} grow><Text size={26}>{good[i] ?? '–'}</Text><Text size="sm" color="muted">{n.toLowerCase()}</Text></Col>)}</Row>
          <Text size="sm" color="muted">Average minutes, by how you woke</Text>
          <Draw w="fill" h={96} label="Naps by time and length">{({ w: W }) => <>
            <Line x1={0} x2={W} y1={76} y2={76} stroke="line" strokeW={1} />{[12, 14, 16, 18].map(k => <Label key={k} x={(k * 60 - 660) / 480 * W} y={92} anchor="center" size={12} color="muted">{`${k}:00`}</Label>)}
            {list.slice(0, 20).map((n, i) => { const x = Math.max(4, Math.min(W - 8, (n.at - 660) / 480 * W)), H = Math.min(70, 6 + n.min * 0.7); return <Rect key={n.id} x={x} y={76 - H} w={7} h={H} r={3} fill={n.woke > 1 ? 'accent' : 'muted'} opacity={1 - i * 0.035} /> })}</>}</Draw>
          {list[0] && <Row w="fill"><Text grow size="sm" color="muted">Last: {list[0].min} minutes at {clock(list[0].at)}, {WOKE[list[0].woke].toLowerCase()}</Text><Button size="sm" kind="quiet" icon="trash" label="Remove the last nap" onPress={() => naps.remove(list[0].id)} /></Row>}
        </Col>
      </Col>
    </Flow>
  )
}
