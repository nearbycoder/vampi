export const page = { title: 'Ward 6', icon: 'bed', about: 'Who lies where, who needs watching, who can go home. Sample patients', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#eef5f2', raised: '#dcebe5', line: '#c3d6cf', text: '#14302b', muted: '#58726b', accent: '#1b5e8c', onAccent: '#ffffff', good: '#2a7a5a', warn: '#b86500', bad: '#c5283d' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 12, sm: 13, md: 15, lg: 17, xl: 22, title: 28, hero: 56 }, radius: { control: 8, card: 10 } } }
const p = (name, age, why, score, bed, day, home) => ({ name, age, why, score, bed, day, home: !!home })
export const samples = { './people': [p('R. Okafor', 71, 'Hip replaced', 1, 'A1', 3, 1), p('J. Lindqvist', 64, 'Pneumonia', 4, 'A2', 2), p('M. Haddad', 58, 'Gallbladder', 0, 'A4', 1, 1), p('S. Iyer', 80, 'Heart failure', 6, 'B1', 5), p('T. Brandt', 45, 'Observation', 2, 'B2', 1), p('A. Moreau', 77, 'Stroke, recovering', 3, 'B3', 9), p('C. Doyle', 69, 'Knee replaced', 1, 'B4', 2), p('L. Vargas', 52, 'Kidney stone', 2, 'C2', 1), p('E. Novak', 83, 'Fall, wrist', 1, 'C3', 4, 1), p('H. Tanaka', 61, 'Sepsis', 8, 'S1', 2), p('B. Osei', 38, 'Isolation', 3, 'S3', 3), p('P. Whitlock', 74, 'Chest pain', 5, '', 0), p('N. Ferrari', 66, 'Broken hip', 2, '', 0), p('K. Aydin', 29, 'Appendix', 1, '', 0)] }
const BAYS = ['A', 'B', 'C'].map(b => [1, 2, 3, 4].map(i => b + i)), SIDE = ['S1', 'S2', 'S3', 'S4'], ALL = [...BAYS.flat(), ...SIDE]
const tone = s => s >= 7 ? 'bad' : s >= 5 ? 'warn' : s >= 3 ? 'accent' : 'good', often = s => s >= 7 ? 'all the time' : s >= 5 ? 'every hour' : s >= 3 ? 'every 4 hours' : 'every 12 hours'

function Bed({ id, who, cleaning, on, aim, onPress, head }) {
  const n = screen.narrow, ink = who ? tone(who.score) : 'line'
  const pillow = <Row w="fill" justify="center"><Col w="50%" h={n ? 8 : 12} radius={4} bg={who ? 'surface' : 'raised'} border="line" /></Row>
  return (
    <Col w="fill" h={n ? 92 : 118} pad={n ? 6 : 8} gap={4} radius={10} bg={on ? 'accent' : cleaning ? 'surface' : 'bg'} border={on ? 'accent' : aim && !who && !cleaning ? 'accent' : 'line'} borderW={on || aim && !who && !cleaning ? 2.5 : 1.5}
      onPress={onPress} label={who ? `Bed ${id}, ${who.name}` : `Bed ${id}, ${cleaning ? 'being cleaned' : 'free'}`} motion="smooth" justify="between">
      {head && pillow}
      <Row w="fill" gap={5}><Text size="sm" weight={600} color={on ? 'onAccent' : 'muted'} grow>{id}</Text>{who && <Row w="hug" h={20} minW={20} justify="center" radius={10} bg={on ? 'bg' : ink}><Text size={12} weight={700} color={on ? 'text' : 'onAccent'}>{who.score}</Text></Row>}</Row>
      {who ? <Text size={n ? 11 : 14} weight={600} leading={1.2} lines={n ? 2 : 1} color={on ? 'onAccent' : 'text'}>{n ? who.name.split(' ')[1] : who.name}</Text> : <Text size={n ? 11 : 13} color="muted">{cleaning ? 'Cleaning' : 'Free'}</Text>}
      {!n && <Text size={12} lines={1} color={on ? 'onAccent' : who?.home ? 'good' : 'muted'}>{who ? who.home ? 'Can go home' : who.why : ''}</Text>}
      {!head && pillow}
    </Col>)
}

export default function Ward() {
  const n = screen.narrow, people = useRecords('./people')
  const [pick, setPick] = useState('s4')
  const [dirty, setDirty] = useState({ C1: 24 })
  const [name, setName] = useState('')
  useInterval(() => setDirty(d => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v - 1]).filter(e => e[1] > 0))), Object.keys(dirty).length ? 1000 : null)
  const at = bed => people.find(q => q.bed === bed), who = people.get(pick), waiting = people.filter(q => !q.bed), free = ALL.filter(b => !at(b) && !dirty[b]), worst = [...people].filter(q => q.bed).sort((a, b) => b.score - a.score)
  const press = bed => { const here = at(bed); if (here) { setPick(here.id === pick ? null : here.id); return } if (!who) { app.notify('Choose a patient first'); return } if (dirty[bed]) { app.notify(`${bed} is still being cleaned`); return } if (who.bed) setDirty({ ...dirty, [who.bed]: 20 }); people.put(who.id, { bed }) }
  const leave = () => { setDirty({ ...dirty, [who.bed]: 20 }); people.remove(who.id); setPick(null) }
  const bed = (id, head) => <Bed key={id} id={id} who={at(id)} cleaning={dirty[id]} on={who?.bed === id} aim={!!who} head={head} onPress={() => press(id)} />
  const admit = () => { if (!name.trim()) return; setPick(people.add(p(name.trim(), 60, 'New today', 1, '', 0))); setName('') }
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="stretch" gap={0}>
      <Col grow={!n} w={n ? '100%' : undefined} pad={n ? 12 : [36, 30]} gap={n ? 14 : 22} justify="center">
        <Row w="fill" gap={12} align="end"><Row grow gap={12} align="end"><Text size={n ? 48 : 64} weight={600} leading={0.9} track={-2}>{free.length}</Text><Text size="lg">{free.length === 1 ? 'bed free' : 'beds free'}{'\n'}<Text color="muted">{waiting.length} waiting downstairs</Text></Text></Row>
          <Row gap={n ? 10 : 18}>{[['good', '0–2'], ['accent', '3–4'], ['warn', '5–6'], ['bad', '7+']].map(([c, w]) => <Row key={w} gap={5}><Col w={10} h={10} radius={5} bg={c} /><Text size="sm" color="muted">{w}</Text></Row>)}</Row></Row>
        <Col w="fill" bg="surface" radius={14} pad={n ? 8 : 16} gap={n ? 8 : 14}>
          <Grid cols={n ? 1 : 3} gap={n ? 8 : 14}>
            {BAYS.map((b, i) => <Col key={i} gap={6} border={n ? 'line' : undefined} borders="b" pad={n ? [0, 0, 8, 0] : 0}>{n ? <Grid cols={4} gap={6}>{b.map(x => bed(x, true))}</Grid> : <Grid cols={2} gap={8}>{bed(b[0], true)}{bed(b[1], true)}{bed(b[2])}{bed(b[3])}</Grid>}</Col>)}
          </Grid>
          {!n && <Row w="fill" h={30} bg="bg" radius={6} pad={[14, 0]}><Text size="sm" color="muted" grow>Bay A</Text><Text size="sm" color="muted" grow align="center">Bay B, nurses' desk</Text><Text size="sm" color="muted" grow align="end">Bay C</Text></Row>}
          <Grid cols={4} gap={n ? 6 : 14}>{SIDE.map(x => bed(x, n))}</Grid>
        </Col>
      </Col>
      <Col w={n ? '100%' : 330} pad={n ? 14 : [26, 32]} gap={22} bg={n ? undefined : 'surface'} justify="center">
        {who ? (
          <Col w="fill" gap={8}>
            <Row w="fill" align="start"><Col grow gap={2}><Text size={26} weight={600} leading={1.15}>{who.name}</Text><Text color="muted">{who.age} years, {who.why.toLowerCase()}{who.day ? `, day ${who.day}` : ''}</Text></Col></Row>
            <Row w="fill" pad={[0, 6]}><Col grow gap={0}><Text>Watch score</Text><Text size="sm" color="muted">Looked at {often(who.score)}</Text></Col><Stepper value={who.score} min={0} max={14} onChange={score => people.put(who.id, { score })} /></Row>
            <Switch checked={who.home} onChange={home => people.put(who.id, { home })}>Can go home</Switch>
            {who.bed ? <Button kind="primary" wide icon="logout" off={!who.home} onPress={leave}>Send home, clean {who.bed}</Button> : <Text color="accent" weight={600}>Press a free bed to bring them up.</Text>}
          </Col>) : <Text color="muted">Press a patient, then a free bed to move them.</Text>}
        <Col w="fill" gap={0}><Text weight={600}>Waiting for a bed</Text>
          {waiting.map(q => <Row key={q.id} w="fill" minH={44} gap={10} border="line" borders="b" onPress={() => setPick(q.id)} label={q.name}><Row w={22} h={22} justify="center" radius={11} bg={tone(q.score)}><Text size={12} weight={700} color="onAccent">{q.score}</Text></Row><Text grow lines={1} weight={q.id === pick ? 700 : 400}>{q.name}</Text><Text size="sm" color="muted" lines={1}>{q.why}</Text></Row>)}
          <Row w="fill" gap={8} pad={[10, 0, 0, 0]}><Input grow placeholder="New patient" value={name} onChange={setName} onEnter={admit} /><Button icon="plus" label="Add patient" onPress={admit} /></Row></Col>
        <Col w="fill" gap={6}><Text weight={600}>Look in first on</Text>{worst.slice(0, 3).map((q, i) => <Row key={q.id} w="fill" gap={8} onPress={() => setPick(q.id)} label={`${q.name}, bed ${q.bed}`}><Text w={28} weight={600} color={tone(q.score)}>{q.bed}</Text><Text grow lines={1}>{q.name}</Text><Text color="muted">{often(q.score)}</Text></Row>)}</Col>
      </Col>
    </Row>
  )
}
