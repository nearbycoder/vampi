export const page = { title: 'Haul-out', icon: 'anchor', about: 'Every job on the boat, and what must be done before she floats', style: {
  dark: false, colors: { bg: '#e8f0f2', surface: '#ffffff', raised: '#d2e1e6', line: '#a9c2cb', text: '#0f2c3a', muted: '#4c6874', accent: '#c4322a', onAccent: '#ffffff', good: '#23765a' },
  fonts: { body: 'geo', title: 'didone' }, radius: { control: 22, card: 12 } } }
// Places are on a drawing 1000 long and 330 high. The water would stand at 205; what lies lower must be done ashore.
const WATER = 205
const J = (what, x, y, h, done) => ({ what, x, y, h, done: !!done })
export const samples = { './jobs': [J('Rudder bearing, some play', 812, 252, 5), J('Two coats of antifouling', 330, 232, 7), J('New anode on the shaft', 716, 243, .5), J('Log impeller through-hull', 296, 216, 1.5), J('Keel bolts, check for weeping', 505, 236, 2, true), J('Polish the topsides', 210, 170, 6), J('Rebed port window', 452, 104, 3), J('Stanchion base leaks', 660, 134, 2), J('Service the windlass', 118, 130, 3), J('Masthead light', 402, 22, 1), J('Winch, tailing jaws slip', 742, 118, 1.5, true)] }

export default function HaulOut() {
  const n = screen.narrow, jobs = useRecords('./jobs'),
    [name, setName] = useSaved('boat', 'Marigold'),
    [launch, setLaunch] = useSaved('launch', today(24)), [aDay, setADay] = useSaved('hours', 2), [on, setOn] = useState(null),
    [draft, setDraft] = useState(null)
  const low = jobs.filter(j => j.y > WATER), high = jobs.filter(j => j.y <= WATER),
    sum = l => l.filter(j => !j.done).reduce((s, j) => s + j.h, 0),
    left = Math.max(0, Math.round((Date.parse(launch) - Date.parse(today())) / 864e5)), wet = sum(low), days = Math.ceil(wet / aDay), spare = left - days
  // Paint goes on last, since every other job would spoil it.
  const order = l => [...l].sort((a, b) => a.done - b.done || /antifoul|paint/i.test(a.what) - /antifoul|paint/i.test(b.what) || b.h - a.h)
  const W = n ? 720 : screen.width, u = W / 1040, H = 360 * u, X = v => (v + 20) * u,
    Y = v => (v + 6) * u
  const tap = e => { const x = e.x / u - 20, y = e.y / u - 6, hit = jobs.find(j => Math.hypot(j.x - x, j.y - y) < 19); if (hit) setOn(hit.id); else setDraft({ what: '', x: Math.round(x), y: Math.round(y), h: 2 }) }
  const save = () => { if (draft.what.trim()) { setOn(jobs.add({ what: draft.what.trim(), x: draft.x, y: draft.y, h: draft.h, done: false })); setDraft(null) } }
  const p = (a, b) => `${X(a).toFixed(1)} ${Y(b).toFixed(1)}`
  const List = ({ title, l, ink, say }) => <Col grow minW={280} gap={0}>
    <Row w="fill" gap={10} align="end" pad={[0, 0, 8, 0]} border={ink} borders="b" borderW={3}><Text size={20} weight={600} grow>{title}</Text><Text color="muted">{say}</Text></Row>
    {order(l).map(j => <Row key={j.id} w="fill" minH={n ? 50 : 44} gap={12} border="line" borders="b" bg={on === j.id ? 'raised' : undefined} pad={[8, 0]}>
      <Stack w={24} h={24} radius={12} bg={j.done ? ink : undefined} border={ink} borderW={2} align="center" justify="center" onPress={() => jobs.put(j.id, { done: !j.done })} label={`${j.what}: ${j.done ? 'not done after all' : 'done'}`}>{j.done && <Icon name="check" size={14} color="#ffffff" stroke={3} />}</Stack>
      <Text grow size={16} strike={j.done} color={j.done ? 'muted' : 'text'} onPress={() => setOn(j.id)}>{j.what}</Text><Text color="muted">{j.h} h</Text>
        <Icon name="close" size={14} color="muted" label={`Remove ${j.what}`} onPress={() => jobs.remove(j.id)} /></Row>)}
    {!l.length && <Row h={50}><Text color="muted">Nothing here. Tap the boat to add a job.</Text></Row>}</Col>
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" wrap={n} align="end" gap={n ? 10 : 30} pad={n ? [16, 18, 4, 16] : [32, 48, 0, 48]}>
        <Col grow minW={n ? screen.width - 32 : 260} gap={2}><Entry label="Name of the boat" value={name} onChange={setName} size={19} h={30} color="muted" />
          <Text font="didone" weight={700} size={n ? 38 : 56} leading={1} color={spare < 0 ? 'accent' : 'text'}>{!wet ? 'Ready to float' : spare < 0 ? `${-spare} days too few` : `${spare} days in hand`}</Text>
          <Text color="muted" size={16}>{wet} hours to do below the waterline, {left} days to the launch.</Text></Col>
        <Col gap={8} w={n ? 'fill' : 330} minW={n ? screen.width - 32 : 330}><Row w="fill"><Text grow>Launch</Text>
          <Entry type="date" label="Launch" w={140} value={launch} onChange={d => !isNaN(Date.parse(d)) && setLaunch(d)} /></Row><Row w="fill"><Text grow>Hours you give it a day</Text>
          <Stepper value={aDay} min={.5} max={10} step={.5} onChange={setADay} /></Row></Col>
      </Row>
      <Scroll dir="x" w="fill">
        <Draw w={W} h={H} label="The boat. Tap where a job is" onPress={tap} cursor="pointer">
          <Rect x={0} y={Y(WATER)} w={W} h={H - Y(WATER)} fill="#cfe1e8" /><Line x1={0} y1={Y(WATER)} x2={W} y2={Y(WATER)} stroke="#7fa9ba" strokeW={1.5} dash={[10, 8]} />
          <Path d={`M${p(404, -8)}L${p(404, 110)}M${p(404, 20)}L${p(76, 146)}M${p(404, 20)}L${p(912, 144)}M${p(410, 96)}L${p(700, 90)}`} stroke="text" strokeW={2} />
          <Path d={`M${p(300, 142)}C${p(330, 108)} ${p(380, 96)} ${p(440, 92)}L${p(610, 92)}C${p(640, 96)} ${p(652, 118)} ${p(662, 138)}Z`} fill="#ffffff" stroke="text" strokeW={2} />
            <Path d={`M${p(420, 104)}h${70 * u}l${8 * u} ${18 * u}h${-88 * u}ZM${p(520, 104)}h${66 * u}l${14 * u} ${18 * u}h${-80 * u}Z`} fill="#123a4c" />
          <Path d={`M${p(560, 236)}L${p(600, 300)}L${p(432, 300)}L${p(440, 236)}Z`} fill="#24566b" stroke="text" strokeW={2} />
            <Path d={`M${p(790, 206)}L${p(838, 206)}L${p(832, 290)}L${p(800, 290)}Z`} fill="#24566b" stroke="text" strokeW={2} />
          <Path d={`M${p(58, 134)}C${p(300, 152)} ${p(640, 154)} ${p(930, 140)}L${p(900, 206)}C${p(700, 262)} ${p(320, 268)} ${p(134, 206)}C${p(100, 180)} ${p(74, 154)} ${p(58, 134)}Z`} fill="#ffffff" stroke="text" strokeW={2.5} />
          <Path d={`M${p(900, 206)}C${p(700, 262)} ${p(320, 268)} ${p(134, 206)}Z`} fill="#a63a2c" />
            <Path d={`M${p(74, 152)}C${p(300, 166)} ${p(640, 168)} ${p(924, 153)}`} stroke="#123a4c" strokeW={5 * u} />
          <Path d={[[250, 246], [480, 300], [690, 243]].map(([a, b]) => `M${p(a, b)}V${H}M${p(a - 26, 346)}h${52 * u}`).join('')} stroke="#7c6a52" strokeW={7 * u} cap="butt" />
          <Path d={[640, 780, 905].map(a => `M${p(a, a > 900 ? 142 : 146)}v${-32 * u}`).join('') + `M${p(640, 114)}L${p(905, 110)}`} stroke="text" strokeW={1.5} />
          {jobs.map(j => <Fragment key={j.id}><Circle cx={X(j.x)} cy={Y(j.y)} r={(on === j.id ? 18 : 13) * Math.max(.8, u)} fill={j.done ? '#23765a' : j.y > WATER ? '#ffd23f' : '#ffffff'} stroke="text" strokeW={on === j.id ? 4 : 2} />{!j.done && <Label x={X(j.x)} y={Y(j.y) + .5} anchor="center" base="middle" size={12} weight={700} color="text">{Math.round(j.h) || '½'}</Label>}</Fragment>)}
        </Draw>
      </Scroll>
      <Row w="fill" wrap={n} align="start" gap={n ? 24 : 56} pad={n ? [16, 18] : [48, 26]}><List title="Before she floats" l={low} ink="accent" say={`${wet} h`} />
        <List title="Can wait for the water" l={high} ink="muted" say={`${sum(high)} h`} /></Row>
      {draft && <Dialog title={draft.y > WATER ? 'A job below the waterline' : 'A job above the waterline'} onClose={() => setDraft(null)} actions={<Button kind="primary" off={!draft.what.trim()} onPress={save}>Put it on the list</Button>}><Field label="What" focus value={draft.what} onChange={what => setDraft({ ...draft, what })} onEnter={save} />
        <Row w="fill"><Text grow>Hours</Text><Stepper value={draft.h} min={.5} max={40} step={.5} onChange={h => setDraft({ ...draft, h })} /></Row></Dialog>}
    </Col>
  )
}
