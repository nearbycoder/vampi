export const page = { title: 'Visit rota', icon: 'heart', about: 'Somebody looks in on an older neighbour, morning, noon and evening', style: {
  dark: false, colors: { bg: '#fffdf8', surface: '#ffffff', raised: '#f2eee4', line: '#d8d1c1', text: '#1c2b45', muted: '#5b667a', accent: '#1c2b45', onAccent: '#ffffff', bad: '#b0341f' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 22, card: 14 }, sizes: { md: 16, sm: 14 } } }
const PARTS = [{ key: 'am', name: 'Morning', bg: '#ffdf94', ink: '#4a3000', job: 'Tablets, curtains, tea' }, { key: 'noon', name: 'Noon', bg: '#a8dcef', ink: '#0b3a4c', job: 'A warm lunch' }, { key: 'pm', name: 'Evening', bg: '#2b4676', ink: '#f5efdc', job: 'Lock the back door' }]
const FILL = 'MSA MJS M-A LJ- MSA -S- ESA'.split(' '), WHO = { M: 'Marisol', S: 'Stellan', A: 'Abeni', J: 'Jakub', L: 'Linh', E: 'Eamon' }
export const samples = { './helpers': Object.values(WHO).map((name, at) => ({ name, at })),
  './visits': [...FILL.flatMap((d, i) => [...d].map((c, j) => ({ id: `${today(i)}.${PARTS[j].key}`, who: WHO[c] ?? '', note: '', done: false }))), { id: today(-1) + '.pm', who: 'Abeni', note: 'She ate well. The hall lamp is broken, Jakub has a bulb.', done: true }, { id: today(-1) + '.noon', who: 'Stellan', note: 'Asked for the large-print book again.', done: true }] }
const DAYS = 'Sun Mon Tue Wed Thu Fri Sat'.split(' '), FULL = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ')

export default function Rota() {
  const visits = useRecords('./visits'), helpers = useRecords('./helpers', { sort: 'at' }), small = screen.narrow
  const [her, setHer] = useSaved('her', 'Mrs Halloran')
  const [on, setOn] = useState(`${today()}.am`)
  const [name, setName] = useState('')
  const days = [0, 1, 2, 3, 4, 5, 6].map(n => today(n)), wd = d => new Date(d + 'T12:00:00Z').getUTCDay(), get = (d, p) => visits.get(`${d}.${p.key}`), all = days.flatMap(d => PARTS.map(p => ({ d, p, v: get(d, p) }))), gaps = all.filter(x => !x.v?.who)
  const [sd, sp] = on.split('.'), part = PARTS.find(p => p.key === sp) ?? PARTS[0], sel = visits.get(on) ?? { who: '', note: '', done: false }, put = f => visits.put(on, { who: sel.who, note: sel.note, done: sel.done, ...f })
  const rank = v => v.id.slice(0, 10) + { am: 0, noon: 1, pm: 2 }[v.id.slice(11)], last = [...visits].filter(v => v.note && rank(v) < sd + { am: 0, noon: 1, pm: 2 }[sp]).sort((a, b) => (rank(a) < rank(b) ? 1 : -1))[0]
  const load = h => all.filter(x => x.v?.who === h.name).length, say = d => (d === today() ? 'Today' : d === today(1) ? 'Tomorrow' : d === today(-1) ? 'Yesterday' : FULL[wd(d)]), low = d => say(d).replace(/^(Tod|Tom|Y)/, x => x.toLowerCase())
  const add = () => { const n = name.trim(); if (!n || helpers.some(h => h.name === n)) return; helpers.add({ name: n, at: (helpers.at(-1)?.at ?? 0) + 1 }); setName('') }
  const cell = (d, p, w, h) => { const v = get(d, p), id = `${d}.${p.key}`, me = id === on; return (
    <Stack key={id} w={w} h={h} align="center" justify="center" onPress={() => setOn(id)} label={`${say(d)}, ${p.name}: ${v?.who || 'nobody yet'}`}>
      <Row w={w - (small ? 8 : 14)} h={small ? 40 : 46} radius={23} justify="center" gap={5} bg={v?.who ? (me ? p.ink : p.key === 'pm' ? '#3f5e94' : '#ffffff') : undefined} border={me ? p.ink : v?.who ? (p.key === 'pm' ? '#3f5e94' : '#ffffff') : p.ink} borderW={me ? 3 : v?.who ? 1 : 1.5} opacity={!v?.who && !me ? .75 : 1}>{v?.done && <Icon name="check" size={14} stroke={3} color={me ? p.bg : p.ink} />}<Text size={small ? 14 : 15} weight={v?.who ? 700 : 500} color={me && v?.who ? p.bg : p.ink} lines={1}>{v?.who || 'Open'}</Text></Row></Stack>) }
  const lab = small ? 52 : 190, cw = small ? (screen.width - lab) / 3 : (screen.width - lab - 24) / 7, ch = small ? 52 : 116
  const table = small ? (
    <Row gap={0}><Col w={lab} gap={0} pad={[40, 0, 0, 0]}>{days.map((d, i) => <Col key={d} w="fill" h={ch} justify="center" align="center" gap={0}><Text size={14} weight={i ? 500 : 800}>{DAYS[wd(d)]}</Text><Text size={12} color="muted">{Number(d.slice(8))}</Text></Col>)}</Col>
      {PARTS.map(p => <Col key={p.key} w={cw} gap={0} bg={p.bg}><Row w="fill" h={40} justify="center"><Text weight={800} color={p.ink}>{p.name}</Text></Row>{days.map(d => cell(d, p, cw, ch))}</Col>)}</Row>) : (
    <Col w="fill" gap={0}><Row w="fill" h={40} gap={0} pad={[0, 0, 0, lab]}>{days.map((d, i) => <Row key={d} w={cw} justify="center" gap={5}><Text weight={i ? 600 : 800}>{i ? DAYS[wd(d)] : 'Today'}</Text><Text color="muted">{Number(d.slice(8))}</Text></Row>)}</Row>
      {PARTS.map(p => <Row key={p.key} w="fill" h={ch} gap={0} bg={p.bg}><Col w={lab} pad={[0, 0, 0, 40]} gap={0}><Text size={24} weight={800} color={p.ink}>{p.name}</Text><Text size={13} color={p.ink}>{p.job}</Text></Col>{days.map(d => cell(d, p, cw, ch))}</Row>)}</Col>)
  const Frame = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Col w="fill" pad={small ? [16, 18] : [40, 30]} gap={2}><Entry w="fill" value={her} onChange={setHer} label="Who is visited" placeholder="Who is visited" size={small ? 30 : 46} weight={800} /><Text size={small ? 16 : 18} color={gaps.length ? 'bad' : 'muted'}>{gaps.length ? `${gaps.length} ${gaps.length === 1 ? 'visit is' : 'visits are'} still open, the first ${low(gaps[0].d)} at ${gaps[0].p.name.toLowerCase().replace('morning', 'breakfast').replace('evening', 'supper')}` : 'Somebody comes every time this week'}</Text></Col>
      {table}
      <Frame w="fill" align="start" gap={small ? 18 : 48} pad={small ? [16, 18] : [40, 26]}>
        <Col w={small ? 'fill' : undefined} grow={!small} gap={12}><Text size={20} weight={800}>{say(sd)}, {part.name.toLowerCase()}</Text>
          <Row gap={6} wrap>{helpers.map(h => <Row key={h.id} h={small ? 44 : 38} gap={7} pad={[14, 0]} radius={22} bg={sel.who === h.name ? 'accent' : 'raised'} onPress={() => put({ who: sel.who === h.name ? '' : h.name })} label={h.name}><Text weight={600} color={sel.who === h.name ? 'onAccent' : 'text'}>{h.name}</Text><Text size={13} color={sel.who === h.name ? 'onAccent' : 'muted'}>{load(h)}</Text></Row>)}<Input w={150} icon="plus" placeholder="Helper" value={name} onChange={setName} onEnter={add} /></Row></Col>
        <Col w={small ? 'fill' : 430} gap={10}>{last && <Text color="muted" leading={1.45}><Text weight={700} color="text">{last.who}, {low(last.id.slice(0, 10))}:</Text> {last.note}</Text>}
          <Input w="fill" lines={2} placeholder="What the next one should know" value={sel.note} onChange={note => put({ note })} /><Check checked={sel.done} onChange={done => put({ done })}>{sel.who || 'Somebody'} was there</Check></Col>
      </Frame>
    </Col>)
}
