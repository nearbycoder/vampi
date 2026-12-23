export const page = { title: 'Time bank', icon: 'hourglass', about: 'Neighbours pay each other in hours, and every hour is worth the same', style: {
  dark: true, colors: { bg: '#232c33', surface: '#2d3841', raised: '#394650', line: '#4e5d68', text: '#eef3ef', muted: '#a7b5b9', accent: '#bfe3cf', onAccent: '#17342a', good: '#bfe3cf', warn: '#f0cf9a', bad: '#f3a99a' },
  fonts: { body: 'sans', title: 'didone' }, radius: { control: 4, card: 4 }, sizes: { md: 16, sm: 14 } } }
const NAMES = ['Halima Yusuf', 'Bertil Ek', 'Coralie Dumas', 'Nikhil Rao', 'Tane Walker', 'Zofia Mazur', 'Ephraim Cole']
export const samples = { './members': NAMES.map((name, at) => ({ name, at })), './deals': [[0, 1, 2, 'Curtains taken up', 1], [3, 0, 1.5, 'Printer brought back to life', 3], [4, 5, 3, 'Shed roof, with felt', 6], [2, 3, 1, 'French, before the interview', 8], [5, 2, 2.5, 'Two trays of pierogi', 11], [0, 6, 1, 'Lift to the eye clinic', 13], [4, 1, 2, 'Apple tree cut back', 19], [6, 4, .5, 'Letter to the council', 22]].map(([a, b, hours, what, d]) => ({ giver: `s${a + 1}`, taker: `s${b + 1}`, hours, what, day: today(-d) })) }
const LIMIT = 8, PAPER = [['#cfe8d8', '#1f5b45'], ['#f2d3cf', '#8a2f3c'], ['#cfe0f0', '#254f7f'], ['#f1e2b8', '#7a5410']], hrs = n => { const a = Math.abs(n), w = Math.floor(a); return (w || a % 1 === 0 ? String(w) : '') + (a % 1 ? '½' : '') }
// The rosette of a banknote: one line that turns twice, once around the note and once around itself.
const rose = (cx, cy, R, r, k, q) => { let d = ''; for (let i = 0; i <= 260; i++) { const a = i / 260 * Math.PI * 2 * q, s = R + r * Math.cos(a * k / q); d += `${i ? 'L' : 'M'}${(cx + s * Math.cos(a)).toFixed(1)} ${(cy + s * Math.sin(a) * .94).toFixed(1)}` } return d }
const ROSES = [rose(470, 140, 62, 30, 29, 3), rose(470, 140, 34, 22, 17, 2)], EDGE = Array.from({ length: 3 }, (_, k) => { let d = ''; for (let x = 24; x <= 596; x += 6) d += `${x === 24 ? 'M' : 'L'}${x} ${(254 + Math.sin(x / 11 + k * 2.1) * 9).toFixed(1)}`; return d })

export default function Bank() {
  const members = useRecords('./members', { sort: 'at' }), deals = useRecords('./deals', { sort: '-day' }), small = screen.narrow
  const [giver, setGiver] = useState('s4')
  const [taker, setTaker] = useState('s2')
  const [hours, setHours] = useState(1.5)
  const [what, setWhat] = useState('')
  const [name, setName] = useState('')
  const who = id => members.get(id)?.name ?? 'Somebody who left', bal = id => deals.reduce((n, d) => n + (d.giver === id ? d.hours : 0) - (d.taker === id ? d.hours : 0), 0)
  const rows = members.map(m => ({ ...m, n: bal(m.id) })).sort((a, b) => b.n - a.n), top = Math.max(4, ...rows.map(r => Math.abs(r.n))), total = deals.reduce((n, d) => n + d.hours, 0)
  const enter = () => {
    if (!members.get(giver) || !members.get(taker) || giver === taker) { app.notify('Two different people'); return }
    if (!what.trim()) { app.notify('What was done?'); return }
    if (bal(taker) - hours < -LIMIT) { app.notify(`${who(taker)} would owe more than ${LIMIT} hours. Something has to be given first.`); return }
    deals.add({ giver, taker, hours, what: what.trim(), day: today() }); setWhat('')
  }
  const add = () => { if (!name.trim()) return; members.add({ name: name.trim(), at: (members.at(-1)?.at ?? 0) + 1 }); setName('') }
  const W = small ? screen.width - 24 : Math.min(620, screen.width * .53), k = W / 620, [paper, ink] = PAPER[Math.max(0, members.findIndex(m => m.id === giver)) % 4], days = d => { const n = Math.round((Date.parse(today()) - Date.parse(d)) / 864e5); return n < 1 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago` }
  const note = (
    <Stack w={W} h={280 * k} bg={paper} radius={4 * k} shadow={{ y: 10, blur: 26, color: '#00000059' }}>
      <Draw w={W} h={280 * k} view={[620, 280]}><Rect x={12} y={12} w={596} h={256} stroke={ink} strokeW={1.5} /><Rect x={17} y={17} w={586} h={246} stroke={ink} strokeW={.7} />{EDGE.map((d, i) => <Path key={i} d={d} stroke={ink} strokeW={.8} opacity={.7} />)}{ROSES.map((d, i) => <Path key={i} d={d} stroke={ink} strokeW={.8} opacity={.75} />)}<Circle cx={470} cy={140} r={26} fill={paper} /><Path d="M458 122H482L472 140L482 158H458L468 140Z" stroke={ink} strokeW={2} /></Draw>
      <Col x={36 * k} y={22 * k} w={330 * k} gap={0}><Text size={Math.max(12, 15 * k)} color={ink}>The bearer is owed</Text><Row gap={12 * k} align="end"><Text font="title" size={124 * k} weight={700} leading={1.1} color={ink}>{hrs(hours)}</Text><Text font="title" size={34 * k} weight={700} color={ink} leading={2}>{hours > 1 ? 'hours' : 'hour'}</Text></Row></Col>
      <Text x={36 * k} y={190 * k} w={330 * k} font="script" size={30 * k} color={ink} lines={1}>{who(giver)}</Text>
    </Stack>)
  const people = members.map(m => ({ value: m.id, label: m.name })), bw = small ? 104 : 150, Frame = small ? Col : Row
  return (
    <Frame w="fill" minH={screen.height} align="start" justify="center" gap={small ? 26 : 56} pad={small ? [12, 16] : [40, 44]}>
      <Col w={W} gap={small ? 16 : 22}>
        {note}
        <Row w="fill" gap={8}><Col grow><Field label="Who gave the time"><Select w="fill" value={giver} options={people} onChange={setGiver} /></Field></Col><Col grow><Field label="Who received it"><Select w="fill" value={taker} options={people} onChange={setTaker} /></Field></Col></Row>
        <Row w="fill" gap={8}><Input grow h={44} placeholder="What was done" value={what} onChange={setWhat} onEnter={enter} /><Stepper value={hours} min={.5} max={8} step={.5} onChange={setHours} /></Row>
        <Button size="lg" wide kind="primary" onPress={enter}>Enter it in the book</Button>
      </Col>
      <Col w={small ? 'fill' : 400} gap={small ? 20 : 26}>
        <Col gap={2}><Text font="title" size={small ? 30 : 40} weight={700} leading={1.1}>{hrs(total) || 0} hours given</Text><Text color="muted">{rows[0]?.n > 0 ? `${rows[0].name} is owed the most.` : 'Everything is even.'}</Text></Col>
        <Col w="fill" gap={0}>{rows.map(r => <Row key={r.id} w="fill" minH={small ? 44 : 34} gap={10} onPress={() => setGiver(r.id)} label={`${r.name}, ${r.n} hours`}><Text grow lines={1}>{r.name}</Text><Draw w={bw} h={16}><Line x1={bw / 2} y1={0} x2={bw / 2} y2={16} stroke="muted" strokeW={1} />{r.n !== 0 && <Rect x={r.n > 0 ? bw / 2 : bw / 2 + r.n / top * bw / 2} y={4} w={Math.abs(r.n) / top * bw / 2} h={8} fill={r.n > 0 ? 'good' : 'bad'} />}</Draw><Text w={44} align="end" weight={600} color={r.n < 0 ? 'bad' : 'text'}>{r.n < 0 ? '−' : ''}{hrs(r.n)}</Text></Row>)}<Input w="fill" icon="plus" placeholder="A new member" value={name} onChange={setName} onEnter={add} /></Col>
        <Col w="fill" gap={0}>{deals.slice(0, 5).map(d => <Row key={d.id} w="fill" gap={10} border="line" borders="t" pad={[0, 9]}><Col grow gap={0}><Text lines={1}>{d.what}</Text><Text size="sm" color="muted" lines={1}>{who(d.giver).split(' ')[0]} for {who(d.taker).split(' ')[0]}, {days(d.day)}</Text></Col><Text weight={600}>{hrs(d.hours)}</Text><Button kind="quiet" size="sm" icon="undo" label={`Strike out ${d.what}`} onPress={() => deals.remove(d.id)} /></Row>)}{!deals.length && <Text color="muted">No hours in the book yet.</Text>}</Col>
      </Col>
    </Frame>)
}
