export const page = { title: 'What do I need', icon: 'target', about: 'The mark in the final that gives the grade you want', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#f4f4f2', raised: '#e9e9e6', line: '#d6d6d1',
  text: '#0a0a0a', muted: '#6e6e69', accent: '#0a0a0a', onAccent: '#ffffff', good: '#00a35c', bad: '#ff3b1f' },
  fonts: { body: 'sans', title: 'black' }, radius: { control: 6, card: 0 }, sizes: { md: 15 } } }

export const samples = { './courses': [
  { name: 'Statistics', goal: 80, parts: [{ name: 'Problem sets', weight: 20, mark: 91 }, { name: 'Midterm', weight: 30, mark: 68 }, { name: 'Project', weight: 15, mark: 84 }, { name: 'Final exam', weight: 35, mark: null }] },
  { name: 'French II', goal: 70, parts: [{ name: 'Vocabulary tests', weight: 25, mark: 77 }, { name: 'Essay', weight: 25, mark: 62 }, { name: 'Oral', weight: 20, mark: null }, { name: 'Written final', weight: 30, mark: null }] },
  { name: 'Mechanics', goal: 90, parts: [{ name: 'Labs', weight: 30, mark: 72 }, { name: 'Midterm', weight: 30, mark: 74 }, { name: 'Final exam', weight: 40, mark: null }] }] }

export default function WhatDoINeed() {
  const courses = useRecords('./courses')
  const [id, setId] = useSaved('course', null)
  const [at, setAt] = useState(null)
  const c = courses.get(id) ?? courses[0], parts = c?.parts ?? [], all = parts.reduce((s, p) => s + p.weight, 0) || 1
  const have = parts.reduce((s, p) => s + (p.mark == null ? 0 : p.mark * p.weight), 0) / all,
    open = parts.filter(p => p.mark == null), free = open.reduce((s, p) => s + p.weight, 0) / all
  const need = free ? (c.goal - have) / free : null, most = have + free * 100, safe = need !== null && need <= 0, no = need !== null && need > 100
  const put = (i, x) => courses.put(c.id, { parts: parts.map((p, k) => k === i ? { ...p, ...x } : p) })
  const big = need === null ? Math.round(have) : safe ? 0 : Math.ceil(need), ink = need === null ? (have >= c?.goal ? 'good' : 'bad') : no ? 'bad' : safe ? 'good' : '#ffffff'
  const add = () => { setId(courses.add({ name: 'New course', goal: 75, parts: [{ name: 'Coursework', weight: 50, mark: null }, { name: 'Exam', weight: 50, mark: null }] })); setAt(null) }
  const Box = screen.narrow ? Col : Row, w = screen.narrow ? screen.width : Math.round(screen.width * 0.52)
  if (!c) return <Col w="fill" minH={screen.height} align="center" justify="center" gap={14}><Text size="xl" weight={600}>No courses</Text>
    <Button kind="primary" onPress={add}>Add one</Button></Col>
  return (
    <Box w="fill" minH={screen.height} gap={0} align="stretch">
      <Col w={w} bg="#0a0a0a" justify="between" gap={20} pad={screen.narrow ? [16, 20] : [44, 36]} minH={screen.narrow ? 400 : screen.height}>
        <Row gap={18} wrap>{courses.map(x => <Text key={x.id} weight={600} color={x.id === c.id ? '#ffffff' : '#8b8b86'} onPress={() => { setId(x.id); setAt(null) }}>{x.name}</Text>)}{courses.length < 8 && <Icon name="plus" size={18} color="#8b8b86" label="Add a course" onPress={add} />}</Row>
        <Col gap={0}>
          <Text font="black" size={screen.narrow ? (big > 99 ? 130 : 170) : big > 99 ? 230 : 320} leading={0.9} track={-10} color={ink}>{big}</Text>
          <Text size={screen.narrow ? 20 : 28} weight={600} leading={1.25} color="#ffffff" maxW={480}>{need === null ? have >= c.goal ? `Final result. You wanted ${c.goal}, and you have it.` : `Final result. You wanted ${c.goal}.` : no ? `Out of 100, which cannot be done. The best you can still reach is ${most.toFixed(1)}.` : safe ? `You have ${c.goal} already, whatever comes.` : `out of 100 in ${open.map(p => p.name.toLowerCase()).join(' and ')} makes ${c.goal} overall.`}</Text>
        </Col>
        <Draw w="fill" h={70} label="Marks so far">{({ w }) => { let x = 0; return <>
          {parts.map((p, i) => { const wide = p.weight / all * w, from = x, got = p.mark ?? Math.max(0, Math.min(100, need ?? 0)); x += wide; return <Fragment key={i}><Rect x={from} y={0} w={wide - 3} h={44} fill="#2a2a28" />
            <Rect x={from} y={44 - got * 0.44} w={wide - 3} h={got * 0.44} fill={p.mark == null ? (no ? 'bad' : '#ffffff') : '#8b8b86'} opacity={p.mark == null ? 0.95 : 1} motion="smooth" />
              <Label x={from} y={64} size={12} color="#a9a9a4">{wide > 62 ? p.name.slice(0, Math.floor(wide / 7)) : ''}</Label></Fragment> })}
        </> }}</Draw>
      </Col>
      <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} justify="center" gap={22} pad={screen.narrow ? [16, 24] : [52, 36]}>
        <Row w="fill" gap={10}><Entry grow value={c.name} onChange={name => courses.put(c.id, { name })} size={26} weight={600} label="Course" />
          <Button kind="quiet" icon="trash" label="Remove this course" onPress={() => { courses.remove(c.id); setId(null) }} /></Row>
        <Col w="fill" gap={6}><Row w="fill"><Text grow color="muted">I want</Text>
          <Text size="xl" weight={700}>{c.goal}</Text></Row>
          <Slider value={c.goal} min={40} max={100} onChange={goal => courses.put(c.id, { goal })} label="Goal" /></Col>
        <Col w="fill" gap={0}>
          {parts.map((p, i) => <Col key={i} w="fill" gap={8} pad={[0, 12]} border="line" borders="t">
            <Row w="fill" gap={10} minH={36}>
              <Entry grow value={p.name} onChange={name => put(i, { name })} weight={500} size="lg" label="Part" />
              <Text color="muted" size="sm" onPress={() => setAt(at === i ? null : i)}>{Math.round(p.weight / all * 100)}% of the course</Text>
              <Entry w={74} h={36} pad={[8, 0]} radius={6} bg="surface" type="number" align="end" weight={700} size="lg" value={p.mark == null ? '' : String(p.mark)} placeholder="open" onChange={v => put(i, { mark: v === '' ? null : Math.max(0, Math.min(100, Number(v) || 0)) })} label={`Mark in ${p.name}`} />
            </Row>
            {at === i && <Row w="fill" gap={12} enter="fade"><Col grow><Slider value={p.weight} min={5} max={100} step={5} onChange={weight => put(i, { weight })} label="Weight" /></Col>
              <Button size="sm" kind="quiet" icon="trash" label={`Remove ${p.name}`} onPress={() => { courses.put(c.id, { parts: parts.filter((_, k) => k !== i) }); setAt(null) }} /></Row>}
          </Col>)}
          <Row w="fill" border="line" borders="t" pad={[0, 10]}><Button kind="quiet" icon="plus" off={parts.length > 7} onPress={() => courses.put(c.id, { parts: [...parts, { name: 'New part', weight: 10, mark: null }] })}>Add a part</Button></Row>
        </Col>
        <Text size="sm" color="muted">Leave a mark open when it is still to come. Tap a share to change it; shares are always scaled to a hundred.</Text>
      </Col>
    </Box>
  )
}
