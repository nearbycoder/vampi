export const page = { title: 'Birthday candles', icon: 'cake', about: 'One candle for everybody, as tall as they are old, the next one first', style: {
  dark: false, colors: { bg: '#ffd640', surface: '#fff3c4', raised: '#f7c41c', line: '#b88a06', text: '#2a170a', muted: '#694c14', accent: '#2a170a', onAccent: '#ffe486', bad: '#a8210f' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 20, card: 18 }, sizes: { md: 16, sm: 14 } } }
const Y0 = Number(today().slice(0, 4)), soon = (n, age) => `${Y0 - age}${today(n).slice(4)}`
export const samples = { './people': [['Zuri', soon(3, 8), 'A magnifying glass. She has the insects already.'], ['Great-uncle Benedek', soon(11, 91), 'Telephone before nine, he goes to market'], ['Hye-jin', soon(29, 34), ''], ['Mateus', soon(58, 41), 'Not another mug'], ['Noor', soon(77, 16), 'Concert tickets, together with Ali'],
  ['Ingeborg', soon(120, 68), 'Peonies'], ['Ali', soon(131, 19), ''], ['Kofi', soon(170, 52), 'Good knife for the kitchen'], ['Saoirse', soon(205, 27), ''], ['Little Tomáš', soon(246, 2), 'Wooden train, the blue one'], ['Wanjiru', soon(290, 45), 'Seeds for the balcony'], ['Papa', soon(333, 73), 'Ask him about the boat']].map(([name, born, note]) => ({ name, born, note, wished: 0 })) }
const M = 'January February March April May June July August September October November December'.split(' '), D = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ')
const day = s => Math.round(Date.parse(s) / 864e5), good = b => /^\d{4}-\d\d-\d\d$/.test(b) && !Number.isNaN(day(b))
// The 29th of February is kept on the 1st of March in a year without one: Date does that by itself.
const next = b => { const [y, m, d] = b.split('-').map(Number), at = yr => Math.round(Date.UTC(yr, m - 1, d) / 864e5), T = day(today()), yr = at(Y0) >= T ? Y0 : Y0 + 1; return { in: at(yr) - T, age: yr - y, day: D[new Date(at(yr) * 864e5).getUTCDay()], text: `${d} ${M[m - 1]}`, year: yr } }
const WAX = ['#f2503b', '#fffaf0', '#1f7a72', '#f58fa9', '#24458f']

export default function Candles() {
  const small = screen.narrow, rows = useRecords('./people'), people = rows.filter(p => good(p.born)).map(p => ({ ...p, n: next(p.born) })).sort((a, b) => a.n.in - b.n.in || a.name.localeCompare(b.name))
  const [on, setOn] = useState(null)
  const [draft, setDraft] = useState(null)
  const p = people.find(x => x.id === on) ?? people[0], step = Math.max(small ? 74 : 88, screen.width / Math.max(1, people.length)), H = small ? 360 : 430, oldest = Math.max(60, ...people.map(x => x.n.age)), done = x => x.wished === x.n.year
  const save = () => { if (!draft.name.trim() || !good(draft.born) || day(draft.born) > day(today())) { app.notify('A name, and the day they were born'); return } const { id, name, born, note } = draft; if (id) rows.put(id, { name: name.trim(), born, note }); else setOn(rows.add({ name: name.trim(), born, note, wished: 0 })); setDraft(null) }
  const when = n => (n.in === 0 ? 'today' : n.in === 1 ? 'tomorrow' : n.in < 7 ? `on ${n.day}` : `on ${n.text}`)
  const month = people.filter(x => x.n.in < 31).length, big = small ? 42 : 76
  return (
    <Col w="fill" minH={screen.height} gap={0} pad={small ? [18, 0, 0, 0] : [40, 0, 0, 0]}>
      <Col w="fill" gap={small ? 10 : 12} pad={[small ? 16 : 56, 0]}>
        {p ? <><Text size={big} weight={800} leading={1.04} track={-big * .02}>{p.name} turns {p.n.age} {when(p.n)}</Text>
          <Text size={small ? 16 : 19} color="muted" leading={1.4}>{p.note || (p.n.in < 7 ? 'No present in mind yet.' : `In ${p.n.in} days. No present in mind yet.`)}</Text>
          <Row gap={8} wrap>{p.n.in < 31 && <Button size="lg" kind={done(p) ? 'outline' : 'primary'} icon={done(p) ? 'check' : 'gift'} onPress={() => rows.put(p.id, { wished: done(p) ? 0 : p.n.year })}>{done(p) ? 'Present is ready' : 'I have a present'}</Button>}<Button size="lg" kind="outline" onPress={() => setDraft(p)}>Change</Button><Button size="lg" kind="outline" icon="plus" onPress={() => setDraft({ name: '', born: '', note: '' })}>{small ? 'Add' : 'Another candle'}</Button></Row></>
          : <><Text size={big} weight={800} leading={1.05}>Whose birthday would you hate to forget?</Text><Button size="lg" kind="primary" icon="plus" onPress={() => setDraft({ name: '', born: '', note: '' })}>Set the first candle</Button></>}
      </Col>
      <Space />
      <Scroll dir="x" w="fill"><Row gap={0} align="end">
        {people.map((x, i) => { const h = 46 + (H - 214) * Math.min(1, x.n.age / oldest), lit = x.n.in < 31, w = Math.min(46, step * .46), wax = WAX[(x.name.length + i) % 5], y = H - 76 - h, me = x === p
          return <Stack key={x.id} w={step} h={H} onPress={() => setOn(x.id)} label={`${x.name}, ${x.n.age} ${when(x.n)}`}>
            <Draw w={step} h={H}>
              <Rect x={step / 2 - w / 2} y={y} w={w} h={h} r={5} fill={wax} />{Array.from({ length: Math.floor(h / 26) }, (_, k) => <Path key={k} d={`M${step / 2 - w / 2 + 2} ${y + 20 + k * 26}L${step / 2 + w / 2 - 2} ${y + 10 + k * 26}`} stroke={wax === '#fffaf0' ? '#f2503b' : '#fffaf0'} strokeW={4} opacity={.75} />)}
              <Line x1={step / 2} y1={y} x2={step / 2} y2={y - 12} stroke="#2a170a" strokeW={2.5} />
              {lit && <><Path d={`M${step / 2} ${y - 46}Q${step / 2 + 17} ${y - 22} ${step / 2} ${y - 8}Q${step / 2 - 17} ${y - 22} ${step / 2} ${y - 46}Z`} fill="#f2503b" /><Path d={`M${step / 2} ${y - 31}Q${step / 2 + 8} ${y - 17} ${step / 2} ${y - 10}Q${step / 2 - 8} ${y - 17} ${step / 2} ${y - 31}Z`} fill="#fff3c4" /></>}
              <Rect x={0} y={H - 76} w={step + 1} h={76} fill="#2a170a" />{me && <Rect x={6} y={H - 70} w={step - 12} h={52} r={12} stroke="#ffd640" strokeW={2} />}
            </Draw>
            <Col x={0} y={y - (lit ? 82 : 46)} w={step} align="center"><Text size={24} weight={800} leading={1.2}>{x.n.age}</Text></Col>
            <Col x={4} y={H - 62} w={step - 8} align="center" gap={0}><Text size={14} weight={700} color="#ffe486" lines={1}>{x.name.split(' ').at(-1)}</Text><Text size={12} color="#e2bf62" lines={1}>{x.n.in ? x.n.text.split(' ').map(s => s.slice(0, 3)).join(' ') : 'today'}{done(x) ? ', ready' : ''}</Text></Col>
          </Stack> })}</Row></Scroll>
      {people.length > 0 && <Row w="fill" bg="#2a170a" pad={[small ? 16 : 56, 12]}><Text size={14} color="#e2bf62">{month ? `${month} burning: within the next month` : 'No birthdays in the next month'}</Text></Row>}
      {draft && <Dialog title={draft.id ? draft.name : 'Another candle'} w={420} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { rows.remove(draft.id); setOn(null); setDraft(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Col w="fill" gap={12}><Field label="Name"><Input value={draft.name} placeholder="Who" onChange={v => setDraft({ ...draft, name: v })} /></Field><Field label="Born on"><Input type="date" value={draft.born} placeholder="1990-04-26" onChange={v => setDraft({ ...draft, born: v })} /></Field><Field label="A present, or what to remember"><Input value={draft.note} placeholder="Peonies" onChange={v => setDraft({ ...draft, note: v })} /></Field></Col></Dialog>}
    </Col>)
}
