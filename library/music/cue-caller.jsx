export const page = { title: 'Cue caller', icon: 'flag', about: 'Call a show: stand by, go, and the time of every cue', style: {
  dark: true, colors: { bg: '#090909', surface: '#121212', raised: '#1d1c1a', line: '#33302b', text: '#f3ede2', muted: '#9d9486', accent: '#ffae1a', onAccent: '#1a1000', good: '#5fd07a', bad: '#ff5b4d' },
  fonts: { body: 'sans', title: 'mono' }, radius: { control: 4, card: 4 } } }
const DEPT = { LX: ['Lights', '#ffae1a'], SND: ['Sound', '#57b8ff'], FLY: ['Flys', '#c792ff'], FOLLOW: ['Followspot', '#7fe0b0'] }
export const samples = { './cues': [
  ['LX', 1, 'House to half', 'Front of house clearance'], ['SND', 1, 'Overture fades under', 'House lights at half'], ['LX', 2, 'House out, blue wash', 'End of overture'], ['FLY', 1, 'House curtain out', 'With LX 2, visual'], ['FOLLOW', 1, 'Pick up Ada, stage left', 'As she enters'],
  ['LX', 3, 'Morning state, 8 count', '"I have been up since four"'], ['SND', 2, 'Kettle, practical radio on', 'Ada touches the stove'], ['LX', 4, 'Window special up', '"Then open it yourself"'], ['SND', 3, 'Door slam, off right', 'Tomas exits'], ['FLY', 2, 'Kitchen wall out', 'Music, bar 12'], ['LX', 5, 'Snap blackout', '"No."'] ].map(([dept, no, what, on], at) => ({ dept, no, what, on, at })) }
const clock = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` }

export default function CueCaller() {
  const cues = useRecords('./cues', { sort: 'at' }), n = screen.narrow, Box = n ? Col : Row
  const [start, setStart] = useSaved('start', null)
  const [gone, setGone] = useSaved('gone', {})
  const [ready, setReady] = useState(false)
  const [form, setForm] = useState(null)
  const t = useNow(500), at = cues.findIndex(c => gone[c.id] === undefined), cue = cues[at], calls = cues.length - (at < 0 ? 0 : cues.length - at)
  const press = () => { if (!cue) return; if (!ready) { setReady(true); return } const from = start ?? now(); if (start === null) setStart(from); setGone({ ...gone, [cue.id]: now() - from }); setReady(false) }
  const back = () => { const last = cues.filter(c => gone[c.id] !== undefined).at(-1); if (ready) setReady(false); else if (last) setGone(Object.fromEntries(Object.entries(gone).filter(([k]) => k !== last.id))) }
  useKey('space', press); useKey('left', back)
  const keep = () => { if (!form.what?.trim()) return; const dept = form.dept ?? 'LX', after = form.after === undefined ? cues.length : form.after + 1; cues.slice(after).forEach(c => cues.put(c.id, { at: c.at + 1 })); cues.add({ dept, no: Math.max(0, ...cues.filter(c => c.dept === dept).map(c => c.no)) + 1, what: form.what.trim(), on: form.on ?? '', at: after ? cues[after - 1].at + 1 : 0 }); setForm(null) }
  const Name = ({ c, size }) => <Text font="title" size={size} weight={700} color={DEPT[c.dept][1]} lines={1}>{c.dept} {c.no}</Text>
  return (
    <Box w="fill" minH={screen.height} gap={0} align="stretch">
      <Col grow={!n} pad={n ? [18, 18] : [48, 36]} gap={n ? 16 : 24}>
        <Row w="fill" gap={12}><Text font="title" size={n ? 26 : 34} weight={600} grow>{clock(start === null ? 0 : t - start)}</Text><Text color="muted">{calls} of {cues.length} called</Text><Button kind="outline" size="sm" onPress={() => { setStart(null); setGone({}); setReady(false) }}>Reset the show</Button></Row>
        {cue ? <Col w="fill" grow={!n} gap={10} justify="center" pad={n ? [0, 14] : 0}>
          <Text size="lg" color={ready ? 'accent' : 'muted'} weight={600}>{ready ? 'Standing by' : 'Next'}</Text>
          <Name c={cue} size={n ? 60 : 132} />
          <Text size={n ? 24 : 40} weight={600} leading={1.15}>{cue.what}</Text>
          <Text size={n ? 17 : 22} color="muted">Go on: <Text color="text">{cue.on || 'your call'}</Text></Text>
        </Col> : <Col w="fill" grow={!n} justify="center" gap={8} pad={n ? [0, 40] : 0}><Text size={n ? 32 : 56} weight={600}>{cues.length ? 'That was the last cue.' : 'No cues yet.'}</Text><Text color="muted" size="lg">{cues.length ? `Ran ${clock(Math.max(0, ...Object.values(gone)))} from the first go.` : 'Add the first one to the book.'}</Text></Col>}
        <Row w="fill" gap={12} h={n ? 110 : 150}>
          <Col w={n ? 84 : 140} h="fill" radius="card" border="line" align="center" justify="center" gap={6} onPress={back} hover={{ bg: 'raised' }} label="Back"><Icon name="undo" size={24} color="muted" /><Text color="muted">Back</Text></Col>
          <Col grow h="fill" radius="card" bg={ready ? 'good' : 'raised'} border={ready ? 'good' : 'accent'} borderW={2} align="center" justify="center" opacity={cue ? 1 : 0.4} onPress={press} motion="smooth" label={ready ? 'Go' : 'Stand by'}><Text size={n ? 38 : 64} weight={700} color={ready ? '#06250e' : 'accent'} leading={1}>{ready ? 'GO' : 'Stand by'}</Text></Col>
        </Row>
      </Col>
      <Col w={n ? 'fill' : 440} bg="surface" gap={0} pad={n ? [18, 16] : [0, 0]}>
        <Row w="fill" h={64} pad={n ? 0 : [22, 0]}><Text grow weight={600}>Prompt book</Text><Button size="sm" icon="plus" onPress={() => setForm({})}>Add cue</Button></Row>
        <Scroll w="fill" h={n ? undefined : screen.height - 64} gap={0}>
          {cues.map((c, i) => { const done = gone[c.id], on = i === at; return (
            <Row key={c.id} w="fill" gap={12} minH={58} pad={n ? [0, 6] : [22, 6]} bg={on ? 'raised' : undefined} border="line" borders="t" opacity={done !== undefined ? 0.5 : 1}>
              <Col w={4} h={34} bg={on ? DEPT[c.dept][1] : 'line'} /><Stack w={n ? 78 : 88}><Text font="title" size={14} weight={700} color={DEPT[c.dept][1]} lines={1}>{c.dept} {c.no}</Text></Stack>
              <Col grow gap={0}><Text lines={1} weight={500}>{c.what}</Text><Text size="sm" color="muted" lines={1}>{c.on}</Text></Col>
              {done !== undefined ? <Text font="title" size={12} color="muted">{clock(done)}</Text> : <Menu items={[{ label: 'Insert a cue after', icon: 'plus', onPress: () => setForm({ after: i }) }, { label: 'Remove', icon: 'trash', danger: true, onPress: () => cues.remove(c.id) }]} />}
            </Row>) })}
        </Scroll>
      </Col>
      {form && <Dialog title={form.after === undefined ? 'New cue' : `After ${cues[form.after]?.dept} ${cues[form.after]?.no}`} onClose={() => setForm(null)} actions={<Button kind="primary" onPress={keep}>Write it in</Button>}>
        <Row w="fill" gap={6} wrap>{Object.entries(DEPT).map(([k, [name, ink]]) => <Button key={k} size="sm" kind={(form.dept ?? 'LX') === k ? 'plain' : 'quiet'} border={(form.dept ?? 'LX') === k ? ink : 'line'} onPress={() => setForm({ ...form, dept: k })}>{name}</Button>)}</Row>
        <Input focus placeholder="What happens" value={form.what ?? ''} onChange={what => setForm({ ...form, what })} onEnter={keep} /><Input placeholder="The word or action to go on" value={form.on ?? ''} onChange={on => setForm({ ...form, on })} onEnter={keep} />
      </Dialog>}
    </Box>
  )
}
