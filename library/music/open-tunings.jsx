export const page = { title: 'Open tunings', icon: 'wrench', about: 'Which peg to turn, which way and how far', style: {
  dark: true, colors: { bg: '#10291f', surface: '#17372a', raised: '#204737', line: '#33604c', text: '#f1ead7', muted: '#a5bba9', accent: '#d9a441', onAccent: '#1f1503', bad: '#ff8d72' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { md: 16, sm: 14 }, radius: { control: 4, card: 0 } } }
const STD = [40, 45, 50, 55, 59, 64], NOTES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'], note = m => NOTES[m % 12]
export const samples = { './tunings': [
  { name: 'Open D', notes: [38, 45, 50, 54, 57, 62], use: 'Slide, and one-finger majors' }, { name: 'Drop D', notes: [38, 45, 50, 55, 59, 64], use: 'Heavy riffs with one finger' }, { name: 'DADGAD', notes: [38, 45, 50, 55, 57, 62], use: 'Folk drones, neither major nor minor' }, { name: 'Open G', notes: [38, 43, 50, 55, 59, 62], use: 'Blues slide, ringing rhythm' },
  { name: 'Open C', notes: [36, 43, 48, 55, 60, 64], use: 'Deep fingerpicking' }, { name: 'Open E', notes: [40, 47, 52, 56, 59, 64], use: 'Loud slide, more pull on the neck' }, { name: 'Half step down', notes: [39, 44, 49, 54, 58, 63], use: 'Easier bends, lower voice' } ] }
const PEG = [[0, 250], [0, 168], [0, 86], [1, 86], [1, 168], [1, 250]] // side and height of each string's peg, low E first
const chord = notes => { const set = [...new Set(notes.map(x => x % 12))]; for (const r of set) for (const [k, need] of [[' major', [0, 4, 7]], [' minor', [0, 3, 7]], [' suspended', [0, 5, 7]]]) if (set.length === 3 && need.every(i => set.includes((r + i) % 12))) return note(r) + k; return null }

function Head({ now, open, onPeg, wide }) {
  return (
    <Draw w={wide} h={wide * 0.92} view={[400, 368]} cursor="pointer" label="Headstock" onPress={e => { const x = e.x / e.w * 400, y = e.y / e.h * 368; onPeg(PEG.map(([s, h], i) => [Math.hypot((s ? 330 : 70) - x, h - y), i]).sort((a, b) => a[0] - b[0])[0][1]) }}>
      <Path d="M122 40Q160 22 200 34Q240 22 278 40L290 72L274 300L252 368H148L126 300L110 72Z" fill={{ from: '#7c4a24', via: '#5c3316', to: '#44240f' }} stroke="#2a1508" strokeW={2} />
      <Rect x={150} y={350} w={100} h={18} fill="#efe6cf" />
      {now.map((m, i) => { const [s, h] = PEG[i], px = s ? 262 : 138, nx = 159 + i * 16.4, d = m - STD[i]; return <Line key={i} x1={px} y1={h} x2={nx} y2={352} stroke={d ? 'accent' : '#d8d2c2'} strokeW={3.2 - i * 0.36} /> })}
      {now.map((m, i) => { const [s, h] = PEG[i], px = s ? 262 : 138, bx = s ? 330 : 70, d = m - STD[i], on = i === open; return (
        <Fragment key={i}>
          <Rect x={s ? 280 : 90} y={h - 5} w={30} h={10} fill="#b8b3a5" /><Rect x={bx - 26} y={h - 21} w={52} h={42} r={14} fill={d ? 'accent' : '#efe6cf'} stroke={on ? '#ffffff' : '#00000000'} strokeW={4} />
          <Circle cx={px} cy={h} r={11} fill="#cfc9ba" stroke="#4a4437" strokeW={1.5} /><Circle cx={px} cy={h} r={4} fill="#4a4437" />
          <Label x={bx} y={h} anchor="center" base="middle" size={24} font="didone" weight={700} color="#23140a">{note(m)}</Label>
          {!!d && <Path d={`M${s ? 378 : 22} ${h + (d > 0 ? 9 : -9)}v${d > 0 ? -18 : 18}m-6 ${d > 0 ? 7 : -7}l6 ${d > 0 ? -7 : 7}l6 ${d > 0 ? 7 : -7}`} stroke={d > 2 ? 'bad' : 'accent'} strokeW={2.6} />}
        </Fragment>) })}
    </Draw>
  )
}
export default function OpenTunings() {
  const all = useRecords('./tunings'), n = screen.narrow, Box = n ? Col : Row
  const [notes, setNotes] = useSaved('notes', samples['./tunings'][0].notes)
  const [peg, setPeg] = useState(0)
  const [name, setName] = useState('')
  const here = all.find(t => t.notes.join() === notes.join()), std = notes.join() === STD.join(), moved = notes.map((m, i) => ({ i, d: m - STD[i], m })).filter(x => x.d), tight = moved.filter(x => x.d > 2)
  const turn = d => setNotes(notes.map((m, i) => i === peg ? Math.max(STD[i] - 7, Math.min(STD[i] + 5, m + d)) : m))
  useKey('up', () => turn(1)); useKey('down', () => turn(-1)); useKey('left', () => setPeg((peg + 5) % 6)); useKey('right', () => setPeg((peg + 1) % 6))
  const keep = () => { if (name.trim()) { all.add({ name: name.trim(), notes, use: chord(notes) ?? 'My own' }); setName('') } }
  return (
    <Box w="fill" minH={screen.height} gap={n ? 18 : 0} align="stretch">
      <Col w={n ? 'fill' : 590} align="center" justify="center" gap={n ? 12 : 26} pad={n ? [20, 12, 0, 12] : 0} bg={n ? undefined : 'surface'}>
        <Head now={notes} open={peg} onPeg={setPeg} wide={n ? 362 : 520} />
        <Row w="hug" gap={12}><Button icon="minus" label="A half step down" size="lg" onPress={() => turn(-1)} /><Col w={150} align="center" gap={0}><Text size={26} font="title">{note(STD[peg])} to {note(notes[peg])}</Text><Text size="sm" color="muted">string {6 - peg}</Text></Col><Button icon="plus" label="A half step up" size="lg" onPress={() => turn(1)} /></Row>
      </Col>
      <Col grow={!n} pad={n ? [6, 18, 28, 18] : [48, 40]} gap={n ? 18 : 22} justify="center">
        <Col gap={4}><Text font="title" size={n ? 42 : 60} leading={1.05}>{std ? 'Standard' : here ? here.name : 'Your own'}</Text><Text color="muted" size="lg">{std ? 'As the guitar came' : here?.use ?? (chord(notes) ? `Strummed open: ${chord(notes)}` : 'Not a plain chord when strummed open')}</Text></Col>
        <Col w="fill" gap={0}>
          {moved.map(x => <Row key={x.i} w="fill" h={34} gap={12} border="line" borders="b" onPress={() => setPeg(x.i)}><Text w={92}>String {6 - x.i}</Text><Text grow>{note(STD[x.i])} {x.d < 0 ? 'down' : 'up'} to <Text weight={700} color="accent">{note(x.m)}</Text></Text><Text color={x.d > 2 ? 'bad' : 'muted'}>{Math.abs(x.d)} {Math.abs(x.d) === 1 ? 'fret' : 'frets'}</Text></Row>)}
          {!!moved.length && <Text size="sm" color={tight.length ? 'bad' : 'muted'}>{tight.length ? 'More than two frets up can break a string. Use a lighter one.' : `${moved.length} of six strings ${moved.length === 1 ? 'moves' : 'move'}.`}</Text>}
        </Col>
        <Row w="fill" gap={8} wrap><Button kind={std ? 'primary' : 'plain'} onPress={() => setNotes(STD)}>Standard</Button>{all.map(t => <Button key={t.id} kind={t.id === here?.id ? 'primary' : 'plain'} onPress={() => setNotes(t.notes)}>{t.name}</Button>)}{here && <Button kind="quiet" icon="trash" label="Remove this tuning" onPress={() => all.remove(here.id)} />}</Row>
        {!here && !std && <Row w="fill" gap={8}><Input grow placeholder="Name this tuning" value={name} onChange={setName} onEnter={keep} /><Button kind="primary" onPress={keep}>Keep</Button></Row>}
      </Col>
    </Box>
  )
}
