export const page = { title: 'Ward Rota', icon: 'calendar', about: 'Two weeks of early, late and night, with the gaps shown', style: {
  dark: false, colors: { bg: '#eef3f8', surface: '#ffffff', raised: '#dfe8f1', line: '#c9d6e3', text: '#13263f', muted: '#5b6f88', accent: '#1d4f91', onAccent: '#ffffff', bad: '#c62f2f', warn: '#f2b632' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 6, card: 10 } } }
const NAMES = [['Amal', 'EE.LL.N NN..EEE'], ['Bridget', 'LLL.EE. .LLNN..'], ['Cosmin', 'NN..LLL E.EE.LL'], ['Dilys', '.EEEL.. LLL..NN'], ['Emeka', 'L.NNN.. EEE.LL.'], ['Fatou', 'EELL..E .EELL.E'], ['Goran', '..EE.NN N..LLEE']]
export const samples = { './staff': NAMES.map(([name, s]) => ({ name, plan: s.replace(' ', '').split('') })) }
const SHIFT = { E: ['Early', 7, 15, '#f2b632'], L: ['Late', 14, 22, '#3f87c9'], N: ['Night', 21, 31, '#13263f'] }, NEXT = { '.': 'E', E: 'L', L: 'N', N: '.' }, DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

export default function WardRota() {
  const staff = useRecords('./staff').by('name'), small = screen.narrow
  const [start, setStart] = useSaved('start', today(-((new Date(Date.parse(today())).getUTCDay() + 6) % 7))), [need, setNeed] = useSaved('need', { E: 2, L: 1, N: 1 }), [week, setWeek] = useState(0), [name, setName] = useState(''), [who, setWho] = useState(null)
  const day = d => new Date(Date.parse(start) + d * 864e5), range = small ? Array.from({ length: 7 }, (_, i) => week * 7 + i) : Array.from({ length: 14 }, (_, i) => i)
  const side = small ? 66 : 130, cw = Math.floor((Math.min(screen.width, 1240) - (small ? 20 : 88) - side) / range.length), rh = small ? 46 : 50
  const at = (p, d) => p.plan[d] ?? '.', count = (d, k) => staff.filter(p => at(p, d) === k).length
  // Eleven hours of rest between two shifts.
  const tired = (p, d) => { const a = SHIFT[at(p, d - 1)], b = SHIFT[at(p, d)]; return d > 0 && a && b && b[1] + 24 - a[2] < 11 }
  const hours = p => p.plan.reduce((n, k) => n + (SHIFT[k] ? SHIFT[k][2] - SHIFT[k][1] : 0), 0)
  const turn = (p, d) => { const plan = Array.from({ length: 14 }, (_, i) => at(p, i)); plan[d] = NEXT[plan[d]]; staff.put(p.id, { plan }) }
  const gaps = Array.from({ length: 14 }, (_, d) => ['E', 'L', 'N'].map(k => Math.max(0, need[k] - count(d, k)))).flat().reduce((a, b) => a + b, 0), short = staff.reduce((n, p) => n + p.plan.filter((_, d) => tired(p, d)).length, 0), one = staff.get(who)
  const add = () => { if (name.trim() && !staff.some(p => p.name === name.trim())) staff.add({ name: name.trim(), plan: Array(14).fill('.') }); setName('') }
  return (
    <Col w="fill" minH={screen.height} align="center" pad={small ? [10, 18] : [44, 36]} gap={small ? 14 : 22}>
      <Row w="fill" maxW={1152} gap={12} align="end" wrap={small}>
        <Col grow gap={2} minW={small ? screen.width - 24 : 200}><Text size={small ? 24 : 32} weight={700} leading={1.1} color={gaps ? 'bad' : 'text'}>{gaps ? `${gaps} ${gaps === 1 ? 'shift is' : 'shifts are'} not covered` : 'Every shift is covered'}</Text><Text color="muted">{short ? `${short} times somebody has less than eleven hours of rest` : 'Everybody has eleven hours of rest'}. Press a day to change it.</Text></Col>
        {small ? <Choice value={week} options={[{ value: 0, label: 'This week' }, { value: 1, label: 'Next week' }]} onChange={setWeek} /> : <Button onPress={() => { staff.forEach(p => staff.put(p.id, { plan: [...p.plan.slice(7), ...Array(7).fill('.')] })); setStart(day(7).toISOString().slice(0, 10)) }}>Move on a week</Button>}
      </Row>
      <Col w={side + cw * range.length} bg="surface" radius={10} clip gap={0}>
        <Row w="fill" h={52}>
          <Col w={side} />
          {range.map(d => { const t = day(d), now0 = t.toISOString().slice(0, 10) === today(), off = [0, 6].includes(t.getUTCDay()); return <Col key={d} w={cw} h="fill" align="center" justify="center" bg={now0 ? 'accent' : off ? 'raised' : undefined}><Text size={12} color={now0 ? 'onAccent' : 'muted'}>{DAYS[t.getUTCDay()]}</Text><Text size={17} weight={600} leading={1.1} color={now0 ? 'onAccent' : 'text'}>{t.getUTCDate()}</Text></Col> })}
        </Row>
        {staff.map(p => (
          <Row key={p.id} w="fill" h={rh} border="line" borders="t">
            <Row w={side} h="fill" pad={[small ? 8 : 14, 0]} onPress={() => setWho(p.id)} label={p.name}><Text grow size={small ? 13 : 15} weight={600} lines={1}>{p.name}</Text>{!small && <Text size={12} color="muted">{hours(p)} h</Text>}</Row>
            {range.map(d => {
              const k = at(p, d), s = SHIFT[k], bad = tired(p, d), off = [0, 6].includes(day(d).getUTCDay())
              return (
                <Stack key={d} w={cw} h={rh} bg={off ? '#eef3f8' : undefined} onPress={() => turn(p, d)} hover={{ bg: 'raised' }} label={`${p.name}, ${day(d).getUTCDate()}: ${s ? s[0] : 'off'}`} align="center" justify="center">
                  {s && <Col w={cw - 6} h={rh - 12} radius={5} bg={s[3]} align="center" justify="center" enter="fade" border={bad ? 'bad' : s[3]} borderW={3}><Text size={small ? 13 : 15} weight={700} color={k === 'E' ? '#13263f' : '#fff'}>{small || cw < 60 ? k : s[0]}</Text></Col>}
                </Stack>
              )
            })}
          </Row>
        ))}
        {['E', 'L', 'N'].map((k, i) => (
          <Row key={k} w="fill" h={34} border={i ? 'line' : 'text'} borders="t" borderW={i ? 1 : 2}>
            <Row w={side} pad={[small ? 8 : 14, 0]} gap={6} onPress={() => setNeed({ ...need, [k]: need[k] % 4 + 1 })} label={`${SHIFT[k][0]} needs ${need[k]}`}><Text size={13} color="muted" lines={1} grow>{SHIFT[k][0]}</Text><Text size={13} weight={600}>{need[k]}</Text></Row>
            {range.map(d => { const n = count(d, k), low = n < need[k]; return <Row key={d} w={cw} h="fill" justify="center" bg={low ? 'bad' : undefined}><Text size={14} weight={low ? 700 : 400} color={low ? '#fff' : 'muted'}>{n}</Text></Row> })}
          </Row>
        ))}
      </Col>
      <Row w={side + cw * range.length} gap={10} wrap={small}><Input w={small ? 220 : 260} placeholder="Add a colleague" value={name} onChange={setName} onEnter={add} /><Button icon="plus" onPress={add}>Add</Button><Space />{!small && <Text size={13} color="muted">Press Early, Late or Night at the foot to change how many it needs.</Text>}</Row>
      {one && <Dialog title={one.name} onClose={() => setWho(null)} actions={<><Button kind="danger" onPress={() => { staff.remove(one.id); setWho(null) }}>Remove from the rota</Button><Button onPress={() => { staff.put(one.id, { plan: Array(14).fill('.') }); setWho(null) }}>Empty both weeks</Button></>}><Text>{hours(one)} hours in two weeks, {one.plan.filter(k => k === 'N').length} nights, {one.plan.filter(k => k === '.').length} days off.</Text></Dialog>}
    </Col>
  )
}
