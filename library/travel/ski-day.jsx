export const page = { title: 'Ski day', icon: 'snow', about: 'Lifts up, runs down, metres counted', style: {
  dark: false, colors: { bg: '#e7f1f8', surface: '#ffffff', raised: '#d3e4f0', line: '#aac6da', text: '#10263a', muted: '#4c677d', accent: '#e3342f', onAccent: '#ffffff', good: '#1c7d4f', bad: '#b8261f' },
  fonts: { body: 'geo', title: 'condensed' }, radius: { control: 20, card: 16 } } }
// Places on the mountain: where, and how high.
const AT = { Village: [50, 92, 1180], Alm: [26, 62, 1560], Kessel: [66, 58, 1640], Ridge: [36, 26, 2140], Horn: [72, 14, 2410] }
const WAYS = [['A', 'Village', 'Alm', 'Alm gondola'], ['B', 'Village', 'Kessel', 'Kessel chair'], ['C', 'Alm', 'Ridge', 'Ridge chair'], ['D', 'Kessel', 'Horn', 'Horn cable car'], ['E', 'Alm', 'Kessel', 'Link drag'],
  ['1', 'Horn', 'Kessel', 'Horn face', 'black', 1.9, 13], ['2', 'Horn', 'Kessel', 'Sunny side', 'red', 2.8, 24], ['3', 'Horn', 'Ridge', 'High traverse', 'blue', 2.4, -9], ['4', 'Ridge', 'Alm', 'Larch run', 'red', 2.6, -15], ['5', 'Ridge', 'Alm', 'The gully', 'black', 1.8, 9], ['6', 'Alm', 'Village', 'Home meadow', 'blue', 2.9, -13], ['7', 'Kessel', 'Village', 'Mill track', 'blue', 3.3, 15], ['8', 'Kessel', 'Village', 'Forest cut', 'red', 2.1, -13], ['9', 'Ridge', 'Kessel', 'Bowl', 'red', 2.3, 5]]
  .map(([id, from, to, name, hue, km, bend]) => ({ id, from, to, name, hue, km: km ?? 0, bend: bend ?? 0, lift: !hue, fall: Math.abs(AT[from][2] - AT[to][2]) }))
const HUE = { black: '#141a20', red: '#dc2a26', blue: '#1769c4' },
  PALE = { black: '#c3cad0', red: '#f6c0bd', blue: '#bcd5f2' }
export const samples = { './rides': ['A', 'C', '4', 'C', '9', 'D', '2', 'D', '1'].map((way, n) => ({ way, day: today(), n })) }

export default function Ski() {
  const rides = useRecords('./rides', { where: { day: today() }, sort: 'n' }),
    all = useRecords('./rides'), small = screen.narrow
  const [on, setOn] = useState(null)
  const wide = small ? screen.width : Math.min(screen.width - 330, screen.height * 1.25),
    high = small ? 500 : screen.height, last = WAYS.find(w => w.id === rides.at(-1)?.way), here = last ? last.to : 'Village'
  const xy = n => [AT[n][0] / 100 * wide, AT[n][1] / 100 * high],
    mid = w => { const [a, b] = xy(w.from), [c, d] = xy(w.to), k = w.bend / 100 * wide * 1.5; return [(a + c) / 2 + k, (b + d) / 2] },
    spot = w => { const [a, b] = xy(w.from), [c, d] = xy(w.to), [m, n] = mid(w); return [a / 4 + m / 2 + c / 4, b / 4 + n / 2 + d / 4] }
  const done = rides.map(r => WAYS.find(w => w.id === r.way)).filter(Boolean), runs = done.filter(w => !w.lift),
    fall = runs.reduce((a, w) => a + Math.max(0, w.fall), 0), km = runs.reduce((a, w) => a + w.km, 0),
    days = Object.entries(all.reduce((o, r) => { const w = WAYS.find(q => q.id === r.way); return w && !w.lift ? { ...o, [r.day]: (o[r.day] ?? 0) + w.fall } : o }, {})).sort((a, b) => b[1] - a[1])
  const go = w => { if (w.from === here) { rides.add({ way: w.id, day: today(), n: (rides.at(-1)?.n ?? 0) + 1 }); setOn(null) } else setOn(w.id) },
    open = WAYS.filter(w => w.from === here), look = WAYS.find(w => w.id === on), p = small ? 1 : 1.25
  const face = `M0 ${high}V${high * .62}L${wide * .16} ${high * .4}L${xy('Ridge')[0]} ${xy('Ridge')[1] - 26}L${wide * .5} ${high * .28}L${xy('Horn')[0]} ${xy('Horn')[1] - 40}L${wide * .86} ${high * .3}L${wide} ${high * .44}V${high}Z`
  const Tag = ({ w }) => { const [x, y] = spot(w), can = w.from === here, r = (small ? 13 : 15); return <Stack x={x - r - 6} y={y - r - 6} w={r * 2 + 12} h={r * 2 + 12} align="center" justify="center" onPress={() => go(w)} label={`${w.lift ? 'Lift' : 'Run'} ${w.id}, ${w.name}, from ${w.from} to ${w.to}`}><Stack w={r * 2} h={r * 2} radius={w.lift ? 5 : r} bg={w.lift ? 'surface' : can ? HUE[w.hue] : PALE[w.hue]} border={!w.lift ? '#ffffff' : can ? 'text' : 'line'} borderW={2} align="center" justify="center" motion="smooth"><Text weight={700} size={small ? 14 : 16} leading={1} color={w.lift || !can ? 'text' : '#ffffff'}>{w.id}</Text></Stack></Stack> }
  return (
    <Row w="fill" minH={screen.height} wrap={small} align={small ? 'start' : 'stretch'}>
      <Stack w={small ? wide : screen.width - 330} h={high} clip bg={{ from: '#9cc4e2', to: '#dcecf6' }}>
        <Stack x={small ? 0 : (screen.width - 330 - wide) / 2} y={0} w={wide} h={high}>
          <Draw x={0} y={0} w={wide} h={high} clip={false}>
            <Path d={`M${-wide * .3} ${high}V${high * .5}L${wide * .08} ${high * .3}L${wide * .3} ${high * .42}L${wide * .52} ${high * .2}L${wide * .95} ${high * .36}L${wide * 1.3} ${high * .24}V${high}Z`} fill="#c3dbea" />
              <Path d={`M${-wide * .3} ${high}V${high * .7}L0 ${high * .62}` + face.slice(face.indexOf('L')).replace(/V[\d.]+Z$/, '') + `L${wide * 1.3} ${high * .6}V${high}Z`} fill="#ffffff" />
            <Path d={`M${xy('Horn')[0]} ${xy('Horn')[1] - 40}L${wide * .86} ${high * .3}L${wide} ${high * .44}L${wide * .8} ${high * .4}L${wide * .77} ${high * .24}Z`} fill="#dbe9f3" />
              <Path d={`M${xy('Ridge')[0]} ${xy('Ridge')[1] - 26}L${wide * .5} ${high * .28}L${wide * .46} ${high * .42}L${wide * .41} ${high * .3}Z`} fill="#dbe9f3" />
            {Array.from({ length: 46 }, (_, i) => { const x = (i * 37 % 100) / 100 * wide * 1.1 - wide * .05, y = high * (.66 + (i * 23 % 30) / 100); return <Path key={i} d={`M${x} ${y}l6 14h-12Z`} fill="#8fb3a4" opacity={0.55} /> })}
            {WAYS.map(w => { const [a, b] = xy(w.from), [c, d] = xy(w.to), [m, n] = mid(w), can = w.from === here, hot = can || w.id === on, times = done.filter(q => q === w).length; return w.lift ? <Fragment key={w.id}><Line x1={a} y1={b} x2={c} y2={d} stroke="text" strokeW={hot ? 2.5 : 1.5} opacity={hot ? 1 : 0.45} />
              {[.2, .4, .6, .8].map(t => <Rect key={t} x={a + (c - a) * t - 3} y={b + (d - b) * t} w={6} h={7} fill="text" opacity={hot ? 1 : 0.45} />)}</Fragment> : <Path key={w.id} d={`M${a} ${b}Q${m} ${n} ${c} ${d}`} stroke={HUE[w.hue]} strokeW={(3 + times * 1.6) * p} opacity={hot || times ? 0.95 : 0.4} motion="smooth" /> })}
            {Object.keys(AT).map(n => { const [x, y] = xy(n), me = n === here; return <Fragment key={n}>{me && <Circle cx={x} cy={y} r={20} fill="accent" opacity={0.25} />}
              <Circle cx={x} cy={y} r={me ? 10 : 6} fill={me ? 'accent' : 'surface'} stroke="text" strokeW={2.5} motion="spring" />
              <Label x={x + (AT[n][1] > 50 && AT[n][1] < 70 ? -16 : 0)} y={y + (n === 'Village' ? 30 : n === 'Alm' ? 5 : n === 'Kessel' ? 24 : -20)} anchor={n === 'Alm' || n === 'Kessel' ? 'end' : 'center'} size={14} weight={700}>{n}</Label></Fragment> })}
          </Draw>
          {WAYS.map(w => <Tag key={w.id} w={w} />)}
        </Stack>
      </Stack>
      <Col w={small ? screen.width : 330} bg="surface" pad={small ? 20 : 28} gap={20}>
        <Col gap={0}><Text font="title" size={small ? 76 : 92} weight={600} leading={0.95} track={-2}>{fall.toLocaleString('en-US')}</Text>
          <Text size={16} color="muted">metres down in {runs.length} runs, {km.toFixed(1)} km</Text></Col>
        <Col gap={6}><Text weight={700} size={16}>{look ? `${look.name} starts at ${look.from}` : `You stand at ${here}. Next?`}</Text>
          {open.map(w => <Row key={w.id} w="fill" h={46} gap={12} pad={[10, 0]} radius={12} bg="raised" onPress={() => go(w)} label={`Take ${w.name}`} hover={{ bg: 'line' }}><Stack w={26} h={26} radius={w.lift ? 5 : 13} bg={w.lift ? 'surface' : HUE[w.hue]} align="center" justify="center"><Text weight={700} size={14} color={w.lift ? 'text' : '#ffffff'}>{w.id}</Text></Stack>
          <Text weight={600} grow lines={1}>{w.name}</Text>
            <Text color="muted">{w.lift ? 'up' : `${Math.max(0, w.fall)} m`}</Text></Row>)}</Col>
        <Row wrap gap={5}>{done.map((w, i) => <Stack key={i} w={26} h={26} radius={w.lift ? 5 : 13} bg={w.lift ? 'bg' : HUE[w.hue]} border={w.lift ? 'line' : HUE[w.hue]} align="center" justify="center" tip={w.name}><Text size={12} weight={700} color={w.lift ? 'muted' : '#ffffff'}>{w.id}</Text></Stack>)}</Row>
        <Row gap={8}><Button icon="undo" off={!rides.length} onPress={() => rides.remove(rides.at(-1).id)}>Take back</Button>
          <Button kind="quiet" off={!rides.length} label="Clear today" onPress={() => rides.forEach(r => rides.remove(r.id))}>Clear today</Button></Row>
        {days.length > 0 && <Text color="muted">Best day: {days[0][1].toLocaleString('en-US')} m on {days[0][0]}</Text>}
      </Col>
    </Row>
  )
}
