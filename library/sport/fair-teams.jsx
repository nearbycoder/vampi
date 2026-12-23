export const page = { title: 'Fair teams', icon: 'users', about: 'Split whoever turned up into even sides' }
export const samples = { './people': [['Nadia', 8, true], ['Greg', 4, true], ['Sofia', 9, false], ['Hamza', 6, true], ['Lena', 5, true], ['Marco', 7, true], ['Pip', 3, true], ['Yusuf', 8, true], ['Dana', 6, true], ['Colm', 5, true], ['Irene', 7, false], ['Teo', 6, true]].map(([name, skill, here]) => ({ name, skill, here, keep: null })) }

// Best first, always to the side that is behind; then swap pairs while that makes it more even.
const split = (l, n, seed) => {
  const teams = Array.from({ length: n }, () => []), sum = t => t.reduce((a, p) => a + p.skill, 0), max = Math.ceil(l.length / n)
  l.filter(p => p.keep !== null && p.keep < n).forEach(p => teams[p.keep].push(p))
  const jitter = p => ((p.id.charCodeAt(p.id.length - 1) * 13 + seed * 31) % 17) / 12
  l.filter(p => p.keep === null || p.keep >= n).sort((a, b) => b.skill + jitter(b) - a.skill - jitter(a)).forEach(p => { const open = teams.filter(t => t.length < max), to = (open.length ? open : teams).toSorted((a, b) => sum(a) - sum(b) || a.length - b.length)[0]; to.push(p) })
  for (let k = 0; k < 40; k++) {
    const s = teams.toSorted((a, b) => sum(a) - sum(b)), low = s[0], top = s.at(-1), gap = sum(top) - sum(low); if (gap < 2) break
    let best = null
    for (const a of top) for (const b of low) { if (a.keep !== null || b.keep !== null) continue; const g = Math.abs(gap - 2 * (a.skill - b.skill)); if (g < (best?.g ?? gap)) best = { a, b, g } }
    if (!best) break
    top[top.indexOf(best.a)] = best.b; low[low.indexOf(best.b)] = best.a
  }
  return teams.map(t => t.sort((a, b) => b.skill - a.skill))
}
const NAMES = ['Bibs', 'Skins', 'Stripes', 'Greens']

export default function FairTeams() {
  const people = useRecords('./people')
  const [n, setN] = useSaved('sides', 2)
  const [seed, setSeed] = useSaved('seed', 1)
  const [name, setName] = useState('')
  const [edit, setEdit] = useState(false)
  const { chart } = useStyle(), small = screen.narrow, here = people.filter(p => p.here), teams = split(here, n, seed), sums = teams.map(t => t.reduce((a, p) => a + p.skill, 0)), most = Math.max(...sums, 1), gap = Math.max(...sums) - Math.min(...sums), ink = i => ['accent', 'text', chart[1], chart[2]][i]
  const add = () => { if (!name.trim()) return; people.add({ name: name.trim(), skill: 5, here: true, keep: null }); setName('') }
  const chip = p => <Row key={p.id} h={40} pad={[14, 0]} gap={8} radius={20} bg={p.here ? 'raised' : undefined} border={p.here ? 'raised' : 'line'} borderW={1.5} onPress={() => people.put(p.id, { here: !p.here })} label={`${p.name} ${p.here ? 'is here' : 'is away'}`} motion="smooth"><Text weight={p.here ? 600 : 400} color={p.here ? 'text' : 'muted'}>{p.name}</Text></Row>
  const size = Math.min(small ? 30 : 48, (small ? 250 : 370) / Math.max(1, ...teams.map(t => t.length)) - (small ? 4 : 8))
  return (
    <Col w="fill" minH={screen.height} justify="between" gap={small ? 26 : 34} pad={small ? [16, 22] : [56, 44]}>
      <Row w="fill" gap={16} align="end" wrap={small}>
        <Col grow={!small} w={small ? '100%' : undefined} gap={2}><Text size={small ? 44 : 72} weight={700} leading={1} track={-2}>{gap === 0 ? 'Dead even' : `${gap} apart`}</Text><Text color="muted">{`${here.length} here, ${teams.map(t => t.length).join(' against ')}`}</Text></Col>
        <Choice value={n} options={[2, 3, 4].map(v => ({ value: v, label: `${v} sides` }))} onChange={setN} /><Button kind="primary" icon="shuffle" onPress={() => setSeed(seed + 1)}>Again</Button>
      </Row>
      <Grid cols={small ? Math.min(n, 2) : n} gap={small ? 16 : 40}>
        {teams.map((t, i) => (
          <Col key={i} gap={small ? 6 : 8}>
            <Row w="fill" align="baseline" gap={8}><Text grow size={small ? 18 : 24} weight={600}>{NAMES[i]}</Text><Text size={small ? 24 : 40} weight={700}>{sums[i]}</Text></Row>
            <Col w="fill" h={6} bg="raised"><Col w={`${Math.max(4, Math.round(sums[i] / most * 100))}%`} h={6} bg={ink(i)} motion="smooth" /></Col>
            {t.map(p => <Row key={p.id} w="fill" h={Math.max(small ? 38 : 40, size)} gap={10} border="line" borders="b" onPress={() => people.put(p.id, { keep: p.keep === i ? null : i })} label={`${p.keep === i ? 'Let go' : 'Hold'} ${p.name} in ${NAMES[i]}`} motion="spring">
              <Text grow size={small ? 17 : 22} lines={1}>{p.name}</Text>{p.keep === i && <Icon name="lock" size={14} color="muted" />}{!small && <Row gap={2}>{Array.from({ length: p.skill }, (_, k) => <Col key={k} w={4} h={14} bg={ink(i)} />)}</Row>}<Text w={16} align="end" color="muted">{p.skill}</Text></Row>)}
            {!t.length && <Text color="muted">Nobody yet</Text>}
          </Col>
        ))}
      </Grid>
      <Col gap={14} border="line" borders="t" pad={[0, 18]}>
        <Row w="fill"><Text grow weight={600}>{edit ? 'How good is everyone, of ten' : 'Who turned up'}</Text><Button size="sm" kind="quiet" icon={edit ? 'check' : 'sliders'} onPress={() => setEdit(!edit)}>{edit ? 'Done' : 'Rate players'}</Button></Row>
        {edit ? <Grid cols={small ? 1 : 3} gap={small ? 6 : [40, 6]}>{people.map(p => <Row key={p.id} w="fill" gap={8}><Text grow lines={1}>{p.name}</Text><Stepper value={p.skill} min={1} max={10} onChange={skill => people.put(p.id, { skill })} /><Button size="sm" kind="quiet" icon="trash" label={`Remove ${p.name}`} onPress={() => people.remove(p.id)} /></Row>)}</Grid>
          : <Row w="fill" wrap gap={8}>{people.map(chip)}<Input w={170} placeholder="Someone new" value={name} onChange={setName} onEnter={add} end={<Icon name="plus" size={16} label="Add player" onPress={add} />} /></Row>}
        {!edit && <Text size="sm" color="muted">Tap a player in a side to hold them there.</Text>}
      </Col>
    </Col>
  )
}
