export const page = { title: 'Habit abacus', icon: 'sliders', about: 'So many times a week: slide a bead across for each', style: {
  dark: false, colors: { bg: '#f6efe3', surface: '#fffaf1', raised: '#ecdfc9', line: '#d6c3a3', text: '#2e2117', muted: '#7d6a55', accent: '#c4452b', onAccent: '#ffffff' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19, xl: 28 }, radius: { control: 12, card: 16 } } }
const INKS = [['#d14b30', '#a3341d'], ['#e3a22b', '#b57a14'], ['#3f8f74', '#2a6b55'], ['#3b6ea8', '#274f7e'], ['#8b5a94', '#67406f'], ['#4a3a2c', '#2b2018']]
const MON = (() => { const t = today(); return today(-((new Date(Date.parse(t)).getUTCDay() + 6) % 7)) })(), wk = k => new Date(Date.parse(MON) + k * 7 * 864e5).toISOString().slice(0, 10), past = l => Object.fromEntries(l.map((v, i) => [wk(i - l.length + 1), v]))
export const samples = { './wires': [{ name: 'Swim', goal: 2, ink: 0, weeks: past([2, 2, 1, 2, 0, 2, 2, 1]) }, { name: 'Cook from scratch', goal: 5, ink: 1, weeks: past([4, 5, 5, 3, 5, 6, 5, 3]) }, { name: 'Call someone', goal: 3, ink: 2, weeks: past([1, 3, 2, 3, 3, 1, 3, 2]) }, { name: 'Bed before eleven', goal: 6, ink: 3, weeks: past([3, 4, 6, 5, 2, 4, 6, 2]) }, { name: 'Draw', goal: 4, ink: 4, weeks: past([4, 4, 2, 1, 4, 4, 5, 0]) }] }

const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), plus = (d, k) => new Date(Date.parse(d) + k * 864e5).toISOString().slice(0, 10), nice = d => `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]}`

export default function HabitAbacus() {
  const n = screen.narrow, wires = useRecords('./wires'), t = today(), this_ = plus(t, -((new Date(Date.parse(t)).getUTCDay() + 6) % 7))
  const [week, setWeek] = useState(this_)
  const [edit, setEdit] = useState(null)
  const [name, setName] = useState('')
  const turn = k => { const to = plus(week, k * 7); if (to <= this_) setWeek(to) }, left = 6 - (Date.parse(t) - Date.parse(this_)) / 864e5
  const inner = n ? screen.width - 28 - 24 : Math.min(screen.width - 470, 820) - 40, bead = n ? 30 : 46, high = n ? 50 : Math.min(76, (screen.height - 250) / Math.max(5, wires.length) - 20)
  const met = wires.filter(w => (w.weeks[week] ?? 0) >= w.goal).length, sum = wires.reduce((a, w) => a + Math.min(w.goal, w.weeks[week] ?? 0), 0), all = wires.reduce((a, w) => a + w.goal, 0)
  const set = (w, v) => wires.put(w.id, { weeks: { ...w.weeks, [week]: Math.max(0, Math.min(7, v)) } }), add = () => { if (name.trim() && wires.length < 7) setEdit(wires.add({ name: name.trim(), goal: 3, ink: wires.length % INKS.length, weeks: {} })); setName('') }
  // Beads slid over stand at the left. A bead more than the goal is a lighter one.
  const Wire = ({ w }) => { const v = w.weeks[week] ?? 0, count = Math.max(w.goal, v), [ink, edge] = INKS[w.ink] ?? INKS[0], shut = inner - count * (bead + 2), full = v >= w.goal; return (
    <Stack w={inner} h={high} label={`${w.name}, ${v} of ${w.goal}`}>
      <Col x={0} y={high / 2 - 3} w={inner} h={6} radius={3} bg={{ from: '#8d8a84', via: '#dcd9d2', to: '#8d8a84', angle: 180 }} />
      {full && <Text x={v * (bead + 2) + 12} y={high / 2 - (n ? 23 : 28)} size={n ? 12 : 14} weight={700} color={edge}>{v > w.goal ? `${v - w.goal} more than planned` : 'All across'}</Text>}
      {Array.from({ length: count }, (_, i) => { const over = i < v; return <Col key={i} x={over ? i * (bead + 2) : shut + i * (bead + 2)} y={0} w={bead} h={high} radius={bead / 2} bg={{ from: ink, via: ink, to: edge, angle: 90 }} opacity={i >= w.goal ? 0.6 : 1} shadow={{ y: 3, blur: 6, color: '#2e211744' }} motion="spring" onPress={() => set(w, over ? i : i + 1)} label={`${w.name}: ${over ? 'take back' : 'slide'} bead ${i + 1}`} /> })}
    </Stack>) }
  const past8 = Array.from({ length: 8 }, (_, i) => plus(week, (i - 7) * 7))
  const weeks = w => <Row gap={n ? 3 : 4} align="end" h={26}>{past8.map(k => { const v = w.weeks[k] ?? 0; return <Col key={k} w={n ? 7 : 11} h={4 + Math.min(1.2, v / w.goal) * 18} radius={2} bg={v >= w.goal ? INKS[w.ink][0] : 'line'} label={`${nice(k)}: ${v}`} /> })}</Row>
  const rail = <Col w={n ? 12 : 20} h="fill" bg={{ from: '#a87444', via: '#c99560', to: '#8d5d34', angle: 90 }} radius={4} />
  return (
    <Col w="fill" minH={screen.height} pad={n ? [14, 18] : [56, 36]} gap={n ? 16 : 26} justify={n ? 'start' : 'between'}>
      <Row w="fill" gap={8}><Col grow gap={0}><Text size={n ? 28 : 38} weight={700} leading={1.15}>{sum} of {all} beads</Text><Text color="muted">{week === this_ ? `${left ? `${left} ${left === 1 ? 'day' : 'days'} left this week` : 'Last day of the week'}` : `Week of ${nice(week)}`}, {met} {met === 1 ? 'habit' : 'habits'} met</Text></Col>
        <Button kind="outline" icon="arrow-left" label="Week before" onPress={() => turn(-1)} /><Button kind="outline" icon="arrow-right" label="Week after" off={week === this_} onPress={() => turn(1)} /></Row>
      <Row w={n ? 'fill' : undefined} gap={n ? 0 : 36} align="stretch">
        <Row gap={0} align="stretch" w={inner + (n ? 24 : 40)}>{rail}
          <Col w={inner} gap={n ? 14 : 20} pad={[0, n ? 16 : 20]} bg="#e9d9bd" border="#8d5d34" borders="tb" borderW={n ? 10 : 16}>
            {wires.map(w => <Col key={w.id} gap={n ? 6 : 0}>{n && <Row w={inner} pad={[10, 0]} gap={8}><Text grow weight={700} lines={1} onPress={() => setEdit(edit === w.id ? null : w.id)}>{w.name}</Text><Text size="sm" color="muted">{w.weeks[week] ?? 0} of {w.goal}</Text>{weeks(w)}</Row>}<Wire w={w} /></Col>)}
            {!wires.length && <Text align="center" w={inner} color="muted">An empty frame. Add a wire below.</Text>}
          </Col>{rail}</Row>
        {!n && <Col grow gap={20} pad={[0, 36]}>{wires.map(w => <Row key={w.id} w="fill" h={high} gap={14} onPress={() => setEdit(edit === w.id ? null : w.id)} label={`Change ${w.name}`}><Col grow gap={0}><Text size="lg" weight={700} lines={1}>{w.name}</Text><Text size="sm" color="muted">{w.weeks[week] ?? 0} of {w.goal}</Text></Col>{weeks(w)}</Row>)}</Col>}
      </Row>
      <Row w="fill" gap={12} wrap minH={44}>
        {wires.get(edit) ? <><Input w={n ? '100%' : 260} label="Name" value={wires.get(edit).name} onChange={v => wires.put(edit, { name: v })} /><Row gap={8}><Text color="muted">A week</Text><Stepper value={wires.get(edit).goal} min={1} max={7} onChange={goal => wires.put(edit, { goal })} /></Row><Row gap={6}>{INKS.map(([c], i) => <Col key={c} w={28} h={28} radius={14} bg={c} border={wires.get(edit).ink === i ? 'text' : c} borderW={3} label={`Colour ${i + 1}`} onPress={() => wires.put(edit, { ink: i })} />)}</Row><Button kind="quiet" icon="trash" label="Remove wire" onPress={() => { wires.remove(edit); setEdit(null) }} /><Button onPress={() => setEdit(null)}>Done</Button></>
          : wires.length < 7 && <Input w={n ? '100%' : 300} placeholder="Another wire" value={name} onChange={setName} onEnter={add} end={<Icon name="plus" size={18} label="Add a wire" onPress={add} />} />}
      </Row>
    </Col>
  )
}
