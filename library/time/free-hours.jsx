export const page = { title: 'Free hours', icon: 'layers', about: 'Lay everyone’s free time over each other', style: {
  dark: false, colors: { bg: '#f7f4ec', surface: '#ffffff', raised: '#ebe6d8', line: '#d3ccba', text: '#22242e', muted: '#6d6a62', accent: '#22242e', onAccent: '#f7f4ec' },
  fonts: { body: 'grotesk', title: 'black' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 26 }, radius: { control: 0, card: 0 } } }
const INKS = ['#ff5c8a', '#1f9bd1', '#ffb800', '#3aa66b', '#8a5cd6', '#f0642f'], FROM = 8, HOURS = 14
const span = (...l) => l.flatMap(([d, a, b]) => Array.from({ length: b - a }, (_, i) => d * HOURS + a - FROM + i))
export const samples = { './people': [
  { name: 'Mirjam', ink: 0, free: span([0, 17, 22], [1, 12, 14], [1, 18, 22], [2, 17, 21], [3, 12, 14], [3, 18, 22], [5, 10, 18], [6, 9, 21]) },
  { name: 'Tomasz', ink: 1, free: span([0, 19, 22], [1, 17, 21], [2, 12, 13], [3, 17, 21], [4, 15, 22], [5, 13, 22], [6, 14, 20]) },
  { name: 'Adaeze', ink: 2, free: span([0, 9, 12], [1, 18, 22], [2, 18, 22], [3, 16, 20], [4, 18, 20], [5, 9, 16], [6, 15, 22]) }] }
const DAYS = 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split(' '), hour = i => FROM + (i % HOURS)

export default function FreeHours() {
  const n = screen.narrow, people = useRecords('./people')
  const [who, setWho] = useState('s1')
  const [need, setNeed] = useSaved('need', 2)
  const [name, setName] = useState('')
  const [slot, setSlot] = useState(null)
  const stroke = useRef(null), me = people.get(who) ?? people[0], sets = people.map(p => new Set(p.free)), many = i => sets.filter(s => s.has(i)).length
  const T = 30, L = n ? 26 : 44, high = n ? 500 : screen.height - 150
  const cell = e => { const d = Math.max(0, Math.min(6, Math.floor((e.x - L) / ((e.w - L) / 7)))), h = Math.max(0, Math.min(HOURS - 1, Math.floor((e.y - T) / ((e.h - T) / HOURS)))); return d * HOURS + h }
  // The first cell touched decides whether the stroke gives time or takes it back.
  const drag = e => {
    if (!me) return; const i = cell(e); if (e.phase === 'start') { stroke.current = { on: !me.free.includes(i), last: null }; return } if (e.phase === 'end' || !stroke.current) { stroke.current = null; return }
    if (i === stroke.current.last) return; stroke.current.last = i; setSlot(null); const has = me.free.includes(i); if (has !== stroke.current.on) people.put(me.id, { free: has ? me.free.filter(x => x !== i) : [...me.free, i] })
  }
  const press = e => { if (!me) return; const i = cell(e); setSlot(null); people.put(me.id, { free: me.free.includes(i) ? me.free.filter(x => x !== i) : [...me.free, i] }) }
  const best = useMemo(() => { const l = []; for (let d = 0; d < 7; d++) for (let h = 0; h + need <= HOURS; h++) { const all = Array.from({ length: need }, (_, k) => d * HOURS + h + k), who = people.filter((p, k) => all.every(i => sets[k].has(i))); if (who.length > 1) l.push({ i: all[0], who }) }
    l.sort((a, b) => b.who.length - a.who.length || a.i - b.i); const out = []; for (const s of l) if (!out.some(o => Math.floor(o.i / HOURS) === Math.floor(s.i / HOURS) && Math.abs(o.i - s.i) < need)) out.push(s); return out.slice(0, 5) }, [JSON.stringify(people), need])
  const add = () => { if (name.trim() && people.length < 6) { const used = people.map(p => p.ink); setWho(people.add({ name: name.trim(), ink: INKS.findIndex((_, i) => !used.includes(i)), free: [] })) } setName('') }
  const runs = (free) => { const s = new Set(free), out = []; for (let i = 0; i < 7 * HOURS; i++) if (s.has(i) && (i % HOURS === 0 || !s.has(i - 1))) { let k = i + 1; while (k % HOURS && s.has(k)) k++; out.push([i, k - i]) } return out }
  const sheet = ({ w, h }) => { const u = (w - L) / 7, v = (h - T) / HOURS, x = i => L + Math.floor(i / HOURS) * u, y = i => T + (i % HOURS) * v; return (
    <>
      {Array.from({ length: HOURS }, (_, k) => <Fragment key={k}><Line x1={L} x2={w} y1={T + k * v} y2={T + k * v} stroke="line" strokeW={1} /><Label x={L - 8} y={T + k * v + 5} anchor="end" size={n ? 11 : 13} color="muted">{FROM + k}</Label></Fragment>)}
      {DAYS.map((d, k) => <Label key={d} x={L + k * u + 4} y={16} size={n ? 13 : 15} weight={700}>{n ? d.slice(0, 2) : d.slice(0, 3)}</Label>)}
      {people.map((p, k) => <Path key={p.id} d={runs(p.free).map(([i, long]) => `M${x(i) + 2 + k * 2} ${y(i) + 1 + k}h${u - 14}v${long * v - 5}h${14 - u}z`).join('') || 'M0 0'} fill={INKS[p.ink]} opacity={p.id === me?.id ? 0.72 : 0.5} />)}
      {people.length > 1 && Array.from({ length: 7 * HOURS }, (_, i) => many(i) === people.length && <Circle key={i} cx={x(i) + u / 2} cy={y(i) + v / 2} r={n ? 5 : 8} fill="#22242e" />)}
      {slot !== null && <Rect x={x(slot)} y={y(slot)} w={u - 3} h={v * need} stroke="#22242e" strokeW={4} />}
    </>) }
  const together = (
        <Col gap={0}>
          <Row w="fill" h={44} gap={8}><Text grow weight={700}>Together for</Text><Stepper value={need} min={1} max={6} onChange={v => { setNeed(v); setSlot(null) }} /><Text>h</Text></Row>
          {best.map(b => <Row key={b.i} w="fill" minH={44} gap={10} border="line" borders="t" onPress={() => setSlot(slot === b.i ? null : b.i)} label={`Show ${DAYS[Math.floor(b.i / HOURS)]} at ${hour(b.i)}`}><Text w={n ? 160 : 142} weight={slot === b.i ? 700 : 500}>{DAYS[Math.floor(b.i / HOURS)].slice(0, 3)} {hour(b.i)} to {hour(b.i) + need}</Text><Row gap={3} grow>{b.who.map(p => <Col key={p.id} w={12} h={12} bg={INKS[p.ink]} />)}</Row><Text size="sm" color="muted">{b.who.length === people.length ? 'everyone' : `not ${people.find(p => !b.who.includes(p)).name}`}</Text></Row>)}
          {!best.length && <Text color="muted">No {need} hour{need === 1 ? '' : 's'} that two of you share.</Text>}
        </Col>)
  const Side = n ? Col : Row
  return (
    <Side w="fill" minH={screen.height} pad={n ? 14 : [36, 32]} gap={n ? 18 : 48} align="start">
      <Col w={n ? '100%' : 300} gap={n ? 14 : 22}>
        <Text size={n ? 34 : 46} font="black" leading={1} track={-1}>Free{n ? ' ' : '\n'}hours</Text>
        <Col gap={0}>
          {people.map(p => <Row key={p.id} w="fill" h={n ? 46 : 48} gap={12} border="line" borders="b" onPress={() => setWho(p.id)} label={`Paint for ${p.name}`}><Col w={me?.id === p.id ? 40 : 18} h={18} bg={INKS[p.ink]} motion="spring" /><Text grow size="lg" weight={me?.id === p.id ? 700 : 400}>{p.name}</Text><Text color="muted">{p.free.length} h</Text>{me?.id === p.id && <Icon name="trash" size={16} color="muted" label={`Remove ${p.name}`} onPress={() => people.remove(p.id)} />}</Row>)}
          {people.length < 6 && <Row w="fill" h={48} gap={8}><Entry grow label="Another person" placeholder="Another person" value={name} onChange={setName} onEnter={add} /><Icon name="plus" size={18} label="Add" onPress={add} /></Row>}
        </Col>
        <Text size="sm" color="muted">{me ? `Drag over the week to paint when ${me.name} is free. Drag over paint to take it off.` : 'Add someone to begin.'}</Text>
        {!n && together}
      </Col>
      <Draw grow={!n} w={n ? 'fill' : undefined} h={n ? high : screen.height - 64} label="Week: drag to paint free hours" cursor="crosshair" onDrag={drag} onPress={press}>{sheet}</Draw>
      {n && together}
    </Side>
  )
}
