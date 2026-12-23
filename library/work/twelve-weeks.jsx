export const page = { title: 'Twelve Weeks', icon: 'activity', about: 'How every project stands, and how it got there' }
export const samples = { './projects': [['Harbour bridge', 'Ilse', '333322112333', 'Steel arrived'], ['Library roof', 'Kenji', '333333333322', 'Rain in the second hall'], ['Tram stop 14', 'Marta', '222233322211', 'No permit for the kerb'], ['School kitchen', 'Yusuf', '..1122223333', ''], ['Flood gate', 'Ilse', '333333333333', ''], ['Market lights', 'Noor', '...333322222', 'Cable is late'], ['Swimming pool', 'Kenji', '322111112223', 'New contractor since Monday']].map(([name, who, s, note], order) => ({ name, who, note, order, weeks: Object.fromEntries(s.split('').map((c, i) => [today(-7 * (11 - i) - ((new Date(Date.parse(today())).getUTCDay() + 6) % 7)), +c || 0]).filter(x => x[1])) })) }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), WORD = ['Not said', 'In trouble', 'At risk', 'On course'], TONE = ['line', 'bad', 'warn', 'good']

export default function TwelveWeeks() {
  const projects = useRecords('./projects').by('order'), small = screen.narrow
  const [sel, setSel] = useState(null), [name, setName] = useState(''), [sort, setSort] = useSaved('sort', 'worst')
  const n = small ? 8 : 12, back = (new Date(Date.parse(today())).getUTCDay() + 6) % 7, weeks = Array.from({ length: n }, (_, i) => today(-back - 7 * (n - 1 - i))), here = weeks.at(-1), before = weeks.at(-2)
  const level = (p, w) => p.weeks[w] ?? 0, list = sort === 'worst' ? [...projects].sort((a, b) => (level(a, here) || 9) - (level(b, here) || 9)) : projects
  const set = (p, w, v) => projects.put(p.id, { weeks: { ...p.weeks, [w]: v } }), worse = projects.filter(p => level(p, here) && level(p, here) < level(p, before)), quiet = projects.filter(p => !level(p, here))
  const add = () => { if (name.trim() && !projects.some(p => p.name === name.trim())) setSel(projects.add({ name: name.trim(), who: '', note: '', order: (projects.at(-1)?.order ?? 0) + 1, weeks: {} })); setName('') }
  // One line for each project: height is how it stands.
  const Track = ({ p }) => (
    <Draw w="fill" h={64}>{({ w }) => {
      const u = w / n, y = v => 54 - (v - 1) * 21, known = weeks.map((k, i) => ({ v: level(p, k), i })).filter(o => o.v)
      return <>
        {weeks.map((k, i) => <Line key={k} x1={u * (i + 0.5)} x2={u * (i + 0.5)} y1={8} y2={58} stroke="line" strokeW={1} />)}
        {known.slice(1).map((o, k) => { const a = known[k]; return <Path key={o.i} d={`M${u * (a.i + 0.5)} ${y(a.v)}C${u * (a.i + 1)} ${y(a.v)} ${u * o.i} ${y(o.v)} ${u * (o.i + 0.5)} ${y(o.v)}`} stroke={TONE[o.v]} strokeW={3} /> })}
        {known.map(o => <Circle key={o.i} cx={u * (o.i + 0.5)} cy={y(o.v)} r={o.i === n - 1 ? 7 : 3.5} fill={TONE[o.v]} />)}
      </>
    }}</Draw>
  )
  return (
    <Col w="fill" minH={screen.height} align="center" pad={small ? [14, 18] : [40, 36]}>
      <Col w="fill" maxW={1120} gap={small ? 12 : 18}>
        <Row w="fill" gap={12} align="end" wrap={small}>
          <Col grow gap={2} minW={small ? screen.width - 28 : 300}><Text size="title" font="title" weight={600} leading={1.15}>{worse.length ? `${worse.map(p => p.name).join(' and ')} got worse` : quiet.length ? `${quiet.length} not reported this week` : 'Nothing got worse this week'}</Text><Text color="muted">{[3, 2, 1].map(v => `${projects.filter(p => level(p, here) === v).length} ${WORD[v].toLowerCase()}`).join(', ')}</Text></Col>
          <Choice value={sort} options={[{ value: 'worst', label: 'Worst first' }, { value: 'own', label: 'My order' }]} onChange={setSort} />
        </Row>
        <Col gap={0}>
          <Row w="fill" h={28} gap={small ? 10 : 20}>{!small && <Col w={210} />}<Row grow>{weeks.map((w, i) => <Row key={w} grow justify="center">{(i % (small ? 2 : 3) === (small ? 1 : 2)) && <Text size="xs" color={w === here ? 'text' : 'muted'}>{+w.slice(8)} {MON[+w.slice(5, 7) - 1]}</Text>}</Row>)}</Row>{!small && <Col w={240} />}</Row>
          {list.map(p => {
            const on = sel === p.id, v = level(p, here)
            return (
              <Col key={p.id} w="fill" border="line" borders="t" gap={0} bg={on ? 'surface' : undefined}>
                <Row w="fill" gap={small ? 10 : 20} wrap={small} onPress={() => setSel(on ? null : p.id)} label={p.name}>
                  <Col w={small ? screen.width - 40 : 210} gap={1} pad={small ? [8, 10, 0, 8] : [10, 0]}><Row w="fill" gap={8}><Text weight={600} lines={1} grow={small}>{p.name}</Text>{small && <Text size="sm" color={v ? TONE[v] : 'muted'}>{WORD[v]}</Text>}</Row><Text size="sm" color="muted" lines={1}>{p.who}{small && p.note ? `. ${p.note}` : ''}</Text></Col>
                  <Col grow minW={small ? screen.width - 30 : 200}><Track p={p} /></Col>
                  {!small && <Col w={240} gap={1}><Text size="sm" weight={600} color={v ? TONE[v] : 'muted'}>{WORD[v]}</Text><Text size="sm" color="muted" lines={2}>{p.note}</Text></Col>}
                </Row>
                {on && <Row w="fill" gap={8} pad={[10, 4, 10, 14]} wrap enter="fade"><Text size="sm" color="muted">This week</Text>{[3, 2, 1].map(k => <Button key={k} size="sm" kind={v === k ? 'plain' : 'quiet'} onPress={() => set(p, here, k)}><Text color={TONE[k]}>{WORD[k]}</Text></Button>)}<Input grow w={small ? screen.width - 50 : undefined} placeholder="Why, in one line" value={p.note} onChange={note => projects.put(p.id, { note })} /><Input w={small ? 180 : 130} placeholder="Who leads" value={p.who} onChange={who => projects.put(p.id, { who })} /><Button kind="danger" icon="trash" label="Remove" onPress={() => { projects.remove(p.id); setSel(null) }} /></Row>}
              </Col>
            )
          })}
          <Row w="fill" h={52} border="line" borders="tb" pad={[10, 0]} gap={10}><Entry grow placeholder="Follow another project" value={name} onChange={setName} onEnter={add} /><Icon name="plus" size={16} color="muted" label="Add" onPress={add} /></Row>
        </Col>
      </Col>
    </Col>
  )
}
