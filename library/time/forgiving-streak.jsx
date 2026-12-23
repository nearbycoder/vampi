export const page = { title: 'Forgiving streak', icon: 'mountain', about: 'Seven days in a row earn a rest day, and a rest day saves the climb' }
const did = (from, ...miss) => Array.from({ length: from }, (_, i) => i).filter(i => i > 0 && !miss.includes(i)).map(i => today(-i))
export const samples = { './climbs': [{ name: 'German, ten minutes', days: did(78, 12, 25, 38, 39, 58, 59, 60) }, { name: 'Stretch', days: did(40, 3, 4, 5, 17, 24) }, { name: 'Write a page', days: did(66, 6, 20, 21, 43, 50) }] }

const SPAN = 84, MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), nice = d => `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]}`
// Walks from the first day to today. A kept day climbs one. Each seventh gives a rest day, of which three can be held.
// A missed day uses one and stays level; without one the climb begins again. Today is still open until it is over.
function walk(days) {
  const s = new Set(days), first = [...days].sort()[0], n0 = Date.parse(today()) / 864e5; if (!first) return { path: [], high: 0, rest: 0, top: 0 }
  const path = []; let high = 0, rest = 0, since = 0, top = 0
  for (let t = Date.parse(first) / 864e5; t <= n0; t++) {
    const day = new Date(t * 864e5).toISOString().slice(0, 10); let kind = 'kept'
    if (s.has(day)) { high++; since++; if (since === 7) { since = 0; if (rest < 3) rest++ } } else if (t === n0) kind = 'open'; else if (rest > 0) { rest--; kind = 'rest' } else { kind = high ? 'fall' : 'flat'; high = 0; since = 0 }
    top = Math.max(top, high); path.push({ day, high, kind })
  }
  return { path, high, rest, top, since }
}

export default function ForgivingStreak() {
  const n = screen.narrow, climbs = useRecords('./climbs'), { chart } = useStyle()
  const [open, setOpen] = useSaved('open', 's1')
  const [name, setName] = useState('')
  const [at, setAt] = useState(null)
  const me = climbs.get(open) ?? climbs[0], w = useMemo(() => walk(me?.days ?? []), [JSON.stringify(me?.days)]), done = me?.days.includes(today()), show = w.path.slice(-SPAN), sel = at === null ? null : show[at]
  const tick = d => me && climbs.put(me.id, { days: me.days.includes(d) ? me.days.filter(x => x !== d) : [...me.days, d] }), add = () => { if (name.trim()) setOpen(climbs.add({ name: name.trim(), days: [] })); setName(''); setAt(null) }
  const ridge = ({ w: W, h }) => {
    const u = W / SPAN, base = h - 26, tall = Math.max(10, ...show.map(p => p.high)), y = v => base - v / tall * (base - 44), x0 = (SPAN - show.length) * u
    const pts = show.map((p, i) => [x0 + i * u, y(p.high)]), line = pts.map(([x, q], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${q.toFixed(1)}h${u.toFixed(2)}`).join('')
    const peak = show.reduce((a, p, i) => p.high >= show[a].high ? i : a, 0)
    return (
      <>
        <Line x1={0} x2={W} y1={base} y2={base} stroke="line" strokeW={1} />
        {show.length > 0 && <><Path d={`${line}V${base}H${x0}Z`} fill={{ from: 'accent/35', to: 'accent/0', angle: 180 }} /><Path d={line} stroke="accent" strokeW={n ? 2 : 3} cap="butt" /></>}
        {show.map((p, i) => p.kind === 'rest' ? <Circle key={p.day} cx={pts[i][0] + u / 2} cy={pts[i][1] - 9} r={n ? 3 : 4.5} stroke="text" strokeW={1.8} /> : p.kind === 'fall' && <Label key={p.day} x={pts[i][0] + 8} y={y(show[i - 1]?.high ?? 0) + 14} size={12} color="muted">{nice(p.day)}</Label>)}
        {show.length > 0 && at === null && <Label x={Math.min(W - 40, pts[peak][0])} y={pts[peak][1] - 20} size={n ? 13 : 15} weight={600} anchor="center">{peak === show.length - 1 ? '' : show[peak].high}</Label>}
        {show.map((p, i) => i % 7 === (show.length - 1) % 7 && (!n || i % 14 === (show.length - 1) % 14) && <Label key={p.day} x={Math.min(W - 2, pts[i][0] + u / 2)} y={h - 5} anchor={i === show.length - 1 ? 'end' : 'center'} size={12} color="muted">{i === show.length - 1 ? 'Today' : nice(p.day)}</Label>)}
        {sel && <><Line x1={pts[at][0] + u / 2} x2={pts[at][0] + u / 2} y1={20} y2={base} stroke="text" strokeW={1} dash={[2, 4]} /><Circle cx={pts[at][0] + u / 2} cy={pts[at][1]} r={6} fill="text" /></>}
      </>)
  }
  const point = e => { if (!show.length) return; const i = Math.floor(e.x / e.w * SPAN) - (SPAN - show.length); setAt(i < 0 ? null : Math.min(show.length - 1, i)) }, words = { kept: 'kept', rest: 'a rest day was used', fall: 'the climb began again', open: 'still open', flat: 'not kept' }
  const Side = n ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={n ? [16, 20] : [64, 44]} gap={n ? 22 : 28} justify="between">
      <Side w="fill" gap={n ? 18 : 40} align={n ? 'start' : 'end'}>
        <Col grow={!n} w={n ? '100%' : undefined} gap={0}><Text size={n ? 20 : 24} color="muted" lines={1}>{me?.name ?? 'Nothing yet'}</Text><Row gap={n ? 12 : 20} align="baseline"><Text size={n ? 120 : 190} weight={700} leading={0.95} track={-6}>{w.high}</Text><Text size={n ? 18 : 24} weight={500}>days up</Text></Row></Col>
        <Col w={n ? '100%' : 330} gap={14}>
          <Row w="fill" gap={8}>{[0, 1, 2].map(i => <Stack key={i} w={38} h={38} radius={19} border={i < w.rest ? 'accent' : 'line'} borderW={2} align="center" justify="center" label={i < w.rest ? 'A rest day in hand' : 'No rest day'}>{i < w.rest && <Icon name="moon" size={18} color="accent" />}</Stack>)}<Text grow size="sm" color="muted" >{w.rest ? `${w.rest} rest ${w.rest === 1 ? 'day' : 'days'} in hand` : 'No rest day in hand'}. {w.rest < 3 ? `${7 - (w.since ?? 0)} more to earn one.` : 'Three is the most you can hold.'}</Text></Row>
          {me && <Button size="lg" wide kind={done ? 'plain' : 'primary'} icon={done ? 'check' : undefined} onPress={() => tick(today())}>{done ? 'Kept today' : 'Keep today'}</Button>}
        </Col>
      </Side>
      <Col w="fill" gap={8}>
        <Draw w="fill" h={n ? 220 : Math.min(330, screen.height - 440)} label="Climb: press a day" cursor="pointer" onPress={point} onDrag={point}>{ridge}</Draw>
        <Row w="fill" h={40} gap={12}>{sel ? <><Text grow>{nice(sel.day)}: {words[sel.kind]}, {sel.high} up</Text><Button size="sm" onPress={() => tick(sel.day)}>{me.days.includes(sel.day) ? 'I missed it' : 'I did keep it'}</Button><Button size="sm" kind="quiet" icon="close" label="Let go" onPress={() => setAt(null)} /></> : <Text color="muted" size="sm">Rings are rest days. Highest so far: {w.top}. Press a day to correct it.</Text>}</Row>
      </Col>
      <Row w="fill" gap={8} wrap>
        {climbs.map(c => { const q = walk(c.days), on = me?.id === c.id; return <Row key={c.id} h={44} pad={[14, 0]} gap={10} radius="control" border={on ? 'accent' : 'line'} borderW={on ? 2 : 1} onPress={() => { setOpen(c.id); setAt(null) }} label={c.name}><Text weight={500}>{c.name}</Text><Text weight={700} color={on ? 'accent' : 'muted'}>{q.high}</Text>{on && <Icon name="close" size={14} color="muted" label={`Remove ${c.name}`} onPress={() => climbs.remove(c.id)} />}</Row> })}
        <Input w={n ? '100%' : 230} h={44} placeholder="Another thing to keep up" value={name} onChange={setName} onEnter={add} end={<Icon name="plus" size={17} label="Add" onPress={add} />} />
      </Row>
    </Col>
  )
}
