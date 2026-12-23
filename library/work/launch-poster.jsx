export const page = { title: 'Launch Poster', icon: 'rocket', about: 'Days left, as large as the wall', style: {
  dark: false, colors: { bg: '#f2331b', surface: '#f2331b', raised: '#d92a14', line: '#140b08', text: '#140b08', muted: '#5a130a', accent: '#140b08', onAccent: '#fff4e2' },
  fonts: { body: 'grotesk', title: 'display' }, radius: { control: 0, card: 0 }, line: 2 } }
export const samples = {
  './launch': [{ id: 'one', name: 'Atlas opens', date: today(23) }],
  './jobs': [['Prices signed off', 'Priya', true], ['Film cut to thirty seconds', 'Tomas', true], ['Store pages in nine languages', 'Elena', true], ['Load test at ten times normal', 'Marcus', false], ['Letters to the first customers', 'Priya', false], ['Posters up in both stations', 'Wen', false], ['Support rota for launch week', 'Marcus', false], ['Press note under embargo', 'Elena', false]].map(([name, who, done]) => ({ name, who, done })),
}
const DAY = 864e5, MONTHS = 'January February March April May June July August September October November December'.split(' '), CREAM = '#fff4e2'

export default function LaunchPoster() {
  const l = useRecord('./launch', 'one') ?? { name: 'Untitled', date: today(30) }, launch = useRecords('./launch'), jobs = useRecords('./jobs')
  const [editing, setEditing] = useState(false), [name, setName] = useState('')
  const small = screen.narrow, left = Math.round((Date.parse(l.date) - Date.parse(today())) / DAY), n = String(Math.abs(left)), open = jobs.filter(j => !j.done)
  const move = d => launch.put('one', { ...l, date: new Date(Date.parse(l.date) + d * DAY).toISOString().slice(0, 10) })
  const add = () => { if (name.trim() && !jobs.some(j => j.name === name.trim())) jobs.add({ name: name.trim(), who: '', done: false }); setName('') }
  const big = small ? Math.min(300, 560 / n.length) : Math.min(screen.height * 0.82, screen.width * 0.98 / Math.max(2, n.length))
  return (
    <Col w="fill" minH={screen.height} pad={small ? [20, 18] : [40, 30]} gap={small ? 14 : 0}>
      <Row w="fill" align="start" gap={20}>
        <Text font="display" size={small ? 34 : 54} upper leading={1} grow onPress={() => setEditing(true)}>{l.name}</Text>
        <Col align="end" w="hug" onPress={() => setEditing(true)} label="Change the date">
          <Text size={small ? 16 : 22} weight={700} leading={1.1}>{+l.date.slice(8)} {MONTHS[+l.date.slice(5, 7) - 1]}</Text>
          <Text size={small ? 13 : 16} weight={500} color="muted">Change</Text>
        </Col>
      </Row>
      <Row w="fill" grow={!small} align="end" gap={small ? 0 : 40} wrap={small}>
        <Col grow minW={small ? screen.width - 40 : 200} gap={0}>
          <Text font="display" size={big} leading={small ? 1.05 : 1} track={-big * 0.02} color={CREAM} lines={1}>{n}</Text>
          <Text font="display" size={small ? 34 : 54} upper leading={1}>{left < 0 ? 'days since' : left === 1 ? 'day to go' : left === 0 ? 'days: it is today' : 'days to go'}</Text>
        </Col>
        <Col w={small ? 'fill' : 400} gap={0} pad={small ? [0, 22, 0, 0] : 0}>
          <Row w="fill" pad={[0, 0, 10, 0]} align="end"><Text size={20} weight={700} grow>{open.length ? `${open.length} still to do` : 'All of it is done'}</Text><Text size={16} weight={500}>{jobs.length - open.length} of {jobs.length}</Text></Row>
          {[...open, ...jobs.filter(j => j.done)].map(j => (
            <Row key={j.id} w="fill" minH={small ? 46 : 39} gap={10} border="line" borders="t" borderW={2}>
              <Row grow h="fill" gap={10} onPress={() => jobs.put(j.id, { done: !j.done })} label={j.name}>
                <Text size={17} weight={j.done ? 400 : 700} strike={j.done} color={j.done ? 'muted' : 'text'} lines={1} grow>{j.name}</Text>
                <Text size={14} color={j.done ? 'muted' : 'text'}>{j.who}</Text>
              </Row>
              {j.done && <Icon name="close" size={16} color="muted" label="Remove" onPress={() => jobs.remove(j.id)} />}
            </Row>
          ))}
          <Row w="fill" h={46} border="line" borders="tb" borderW={2} gap={8}><Entry grow size={17} placeholder="Add a job" value={name} onChange={setName} onEnter={add} /><Icon name="plus" label="Add" onPress={add} /></Row>
        </Col>
      </Row>
      {editing && (
        <Styled with={{ colors: { bg: CREAM, surface: CREAM, raised: '#f4dfc2', muted: '#6d4a3c' } }}>
          <Dialog title="The launch" onClose={() => setEditing(false)}>
            <Field label="What" value={l.name} onChange={name => launch.put('one', { ...l, name })} />
            <Text size={34} font="display">{+l.date.slice(8)} {MONTHS[+l.date.slice(5, 7) - 1]} {l.date.slice(0, 4)}</Text>
            <Row gap={8}>{[[-7, '7 days earlier'], [-1, '1 earlier'], [1, '1 later'], [7, '7 later']].map(([d, t]) => <Button key={d} grow size="sm" onPress={() => move(d)}>{small ? (d > 0 ? '+' : '') + d : t}</Button>)}</Row>
          </Dialog>
        </Styled>
      )}
    </Col>
  )
}
