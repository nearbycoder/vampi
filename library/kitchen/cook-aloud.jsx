export const page = { title: 'Read across the kitchen', icon: 'volume', about: 'One step at a time, in letters you can see from the sink', style: {
  dark: true, colors: { bg: '#1238d6', surface: '#1238d6', raised: '#2b50ea', line: '#7f97f7', text: '#ffffff', muted: '#cdd6ff', accent: '#ffffff', onAccent: '#1238d6' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 10, card: 0 }, sizes: { md: 17, sm: 15 } } }
export const samples = { './cooks': [
  { id: 'curry', name: 'Chickpea curry', words: 'Chop two onions. Not too fine.\nHeat 3 spoons of oil. Fry the onions until brown at the edges. [10]\nAdd garlic, ginger and the spices. Keep stirring. [1]\nTip in the tomatoes. Cook until the oil shows. [8]\nAdd the chickpeas and a cup of water. Lid half on. [15]\nSalt, lemon, coriander. Taste it.' },
  { id: 'omelette', name: 'A plain omelette', words: 'Beat 3 eggs with salt. Stop while you can still see white.\nFoam a spoon of butter in a hot pan.\nEggs in. Drag the edges to the middle. [1]\nFold in three. Out onto a warm plate.' }] }
const INKS = ['#1238d6', '#c42a1c', '#0b6b4a', '#7a1f6e', '#9a4a00', '#0a5a78'], read = t => t.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const m = l.match(/^(.*?)\s*\[([\d.]+)\]$/); return m ? { text: m[1], mins: +m[2] } : { text: l } })
const clock = x => { const s = Math.ceil(x); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }

export default function Aloud() {
  const cooks = useRecords('./cooks'), small = screen.narrow
  const [at, setAt] = useSaved('at', 'curry')
  const [n, setN] = useSaved('n', 0)
  const [edit, setEdit] = useState(null)
  const [runs, setRuns] = useSaved('runs', [])
  const time = useNow(500), c = cooks.get(at) ?? cooks[0], steps = c ? read(c.words) : [], i = Math.min(n, steps.length), s = steps[i], ink = INKS[i % INKS.length]
  const go = k => setN(Math.max(0, Math.min(steps.length, k))), run = runs.find(r => r.key === c?.id + i), ring = runs.filter(r => r.ends <= time)
  const toggle = () => run ? setRuns(runs.filter(r => r !== run)) : s?.mins && setRuns([...runs, { key: c.id + i, step: i + 1, ends: now() + s.mins * 60000 }])
  useKey('right', () => go(i + 1)); useKey('space', () => go(i + 1)); useKey('left', () => go(i - 1))
  const pick = id => { setAt(id); setN(0); setRuns([]) }, pad = small ? 20 : 56, len = s ? s.text.length : 10
  const size = small ? (len > 70 ? 42 : len > 45 ? 50 : 60) : (len > 70 ? 84 : len > 45 ? 100 : 124)
  if (edit) return (
    <Col w="fill" minH={screen.height} pad={pad} gap={16} align="center"><Col w="fill" maxW={760} gap={16} grow>
      <Entry label="Name" placeholder="What is it called" size={small ? 32 : 48} weight={700} value={edit.name} onChange={name => setEdit({ ...edit, name })} />
      <Text color="muted">A step to a line. Minutes in square brackets start a clock.</Text>
      <Input lines={small ? 14 : 15} label="Steps" placeholder={'Boil the water.\nPasta in. Stir once. [9]'} value={edit.words} onChange={words => setEdit({ ...edit, words })} />
      <Row w="fill" gap={8}><Button size="lg" kind="primary" off={!edit.name.trim() || !read(edit.words).length} onPress={() => { const v = { name: edit.name.trim(), words: edit.words }; edit.id ? cooks.put(edit.id, v) : pick(cooks.add(v)); setEdit(null) }}>Save</Button><Button size="lg" kind="quiet" color="text" onPress={() => setEdit(null)}>Leave it</Button><Space />{edit.id && <Button size="lg" kind="quiet" color="text" icon="trash" onPress={() => { cooks.remove(edit.id); setEdit(null) }}>Delete</Button>}</Row>
    </Col></Col>)
  return (
    <Col w="fill" minH={screen.height} bg={ink} motion="smooth" gap={0}>
      <Row w="fill" pad={[pad, small ? 14 : 26]} gap={12}>
        {c && <Select w={small ? 200 : 260} value={c.id} options={cooks.map(x => ({ value: x.id, label: x.name }))} onChange={pick} />}<Space />
        {c && <Button kind="quiet" color="text" icon="edit" label="Edit the steps" onPress={() => setEdit(c)} />}<Button kind="quiet" color="text" icon="plus" label="Another recipe" onPress={() => setEdit({ name: '', words: '' })} />
      </Row>
      <Row w="fill" pad={[pad, 0]} gap={small ? 4 : 8}>{steps.map((_, k) => <Col key={k} grow h={26} justify="center" onPress={() => go(k)} label={`Step ${k + 1}`}><Col w="fill" h={6} radius={3} bg={k <= i ? 'text' : '#ffffff40'}><Text> </Text></Col></Col>)}</Row>
      <Col w="fill" grow pad={[pad, small ? 26 : 30]} justify="center" onPress={() => go(i + 1)} label="Next step">
        {!c ? <Text size={small ? 48 : 90} weight={700} leading={1.02}>Write a recipe to read from.</Text> : s ? <Text size={size} weight={700} leading={1.04} track={small ? -1.5 : -3.5}>{s.text}</Text> : <Text size={small ? 76 : 180} weight={700} leading={0.98} track={-4}>Sit down and eat.</Text>}
      </Col>
      {ring.length > 0 && <Row w="fill" bg="#ffffff" pad={[pad, 14]} gap={14} enter="rise"><Icon name="bell" size={26} color={ink} /><Text size={small ? 22 : 30} weight={700} color={ink} grow>Step {ring[0].step} is up</Text><Row h={44} pad={[20, 0]} radius="control" bg={ink} onPress={() => setRuns(runs.filter(r => r !== ring[0]))}><Text weight={600} color="#ffffff">Heard</Text></Row></Row>}
      <Row w="fill" pad={[pad, small ? 14 : 26]} gap={small ? 10 : 16} align="center">
        <Row w={small ? 64 : 96} h={small ? 64 : 96} radius={48} border="text" borderW={2} justify="center" opacity={i ? 1 : 0.35} onPress={() => go(i - 1)} label="Step before"><Icon name="arrow-left" size={small ? 26 : 36} /></Row>
        {s?.mins ? <Row h={small ? 64 : 96} pad={[small ? 20 : 34, 0]} gap={12} radius={48} bg={run ? '#ffffff' : '#ffffff26'} onPress={toggle} label={run ? 'Stop this clock' : 'Start this clock'}><Icon name="timer" size={small ? 22 : 32} color={run ? ink : 'text'} /><Text size={small ? 30 : 52} weight={700} color={run ? ink : 'text'}>{run ? clock(Math.max(0, (run.ends - time) / 1000)) : `${s.mins} min`}</Text></Row> : null}
        {!small && runs.filter(r => r !== run && r.ends > time).map(r => <Row key={r.key} h={52} gap={8} pad={[18, 0]} radius={26} bg="#ffffff26"><Text>Step {r.step}</Text><Text weight={700} size={20}>{clock((r.ends - time) / 1000)}</Text></Row>)}
        <Space /><Text size={small ? 17 : 24} color="text" weight={600}>{steps.length ? `${Math.min(i + 1, steps.length)} of ${steps.length}` : ''}</Text>
        <Row w={small ? 64 : 96} h={small ? 64 : 96} radius={48} bg="#ffffff" justify="center" opacity={s ? 1 : 0.35} onPress={() => go(i + 1)} label="Next step"><Icon name="arrow-right" size={small ? 26 : 36} color={ink} /></Row>
      </Row>
    </Col>
  )
}
