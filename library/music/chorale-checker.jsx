const TREBLE = 'M31 -80Q30 -85 29 -91Q28 -96 28 -101Q28 -106 29 -110Q30 -114 31 -118Q32 -122 34 -125Q36 -129 39 -131Q41 -133 43 -133Q45 -133 49 -125Q51 -121 52 -116Q53 -111 53 -105Q53 -98 52 -91Q50 -84 46 -78Q42 -71 37 -67L41 -50Q42 -50 43 -50Q51 -50 56 -47Q60 -43 63 -38Q66 -32 66 -25Q66 -18 62 -12Q58 -5 50 -2Q51 -1 53 12Q55 21 55 22Q55 28 52 31Q50 35 46 38Q41 40 36 40Q31 40 27 38Q23 36 21 32Q18 29 18 24Q18 20 21 16Q24 13 29 13Q33 13 36 16Q38 19 38 24Q38 27 36 30Q33 33 29 33H28Q31 36 36 36Q43 36 47 32Q51 28 51 20Q50 13 47 -1Q44 0 39 0Q30 0 22 -5Q14 -10 10 -18Q5 -27 5 -36Q5 -45 9 -53Q13 -61 19 -68Q25 -74 31 -80ZM34 -83Q42 -90 44 -94Q49 -107 49 -111Q49 -118 44 -118Q38 -114 36 -110Q32 -98 32 -93Q32 -90 34 -83ZM40 -38Q29 -34 29 -25Q29 -17 38 -12Q33 -13 30 -15Q24 -21 24 -29Q24 -42 37 -49L34 -64Q12 -46 12 -28Q12 -3 38 -3L46 -4ZM50 -6Q59 -10 59 -23Q59 -38 43 -38Z'
const BASS = 'M5 -12Q22 -23 29 -30Q34 -35 37 -41Q41 -47 43 -54Q45 -60 45 -67Q45 -87 30 -87Q18 -87 14 -76L16 -75L21 -76Q30 -76 30 -67Q30 -59 20 -59Q8 -59 8 -70Q8 -90 32 -90Q40 -90 46 -87Q52 -83 56 -78Q59 -72 59 -65Q59 -46 39 -30Q34 -26 6 -10ZM69 -81Q74 -81 74 -75Q74 -70 69 -70Q63 -70 63 -75Q63 -81 69 -81ZM69 -59Q74 -59 74 -53Q74 -48 69 -48Q63 -48 63 -53Q63 -59 69 -59Z'
const place = (d, x, y, s) => d.replace(/(-?\d+) (-?\d+)/g, (_, a, b) => (x + a * s).toFixed(1) + ' ' + (y + b * s).toFixed(1))
export const page = { title: 'Chorale checker', icon: 'layers', about: 'Write four voices and have the faults marked', style: {
  dark: false, colors: { bg: '#fbf9f2', surface: '#ffffff', raised: '#efebdd', line: '#cfc8b4', text: '#17150f', muted: '#6d6754', accent: '#17150f', onAccent: '#fbf9f2', bad: '#c3261c' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { md: 16, sm: 14 }, radius: { control: 2, card: 0 } } }
// Notes are white keys counted from C2: 14 is middle C.
export const samples = { './phrases': [
  { name: 'Morning phrase', notes: [[21, 18, 16, 7], [21, 19, 17, 10], [20, 18, 15, 11], [21, 18, 16, 7]].flatMap(c => [c, c]) },
  { name: 'Lesson 4 repair', notes: [[21, 18, 16, 7], [22, 19, 17, 8], [23, 20, 18, 9], [22, 19, 17, 10], [21, 19, 17, 10], [20, 18, 15, 11], [20, 15, 18, 11], [21, 18, 16, 7]] } ] }
const VOICES = ['Soprano', 'Alto', 'Tenor', 'Bass'], low = v => VOICES[v].toLowerCase(), RANGE = [[14, 26], [11, 22], [7, 18], [2, 15]], semis = p => Math.floor(p / 7) * 12 + [0, 2, 4, 5, 7, 9, 11][p % 7], letter = p => 'CDEFGAB'[p % 7]
const chordOf = c => { const set = [...new Set(c.map(p => p % 7))], root = set.find(r => set.every(p => [0, 2, 4, 6].includes((p - r + 7) % 7)) && set.includes((r + 2) % 7)); return root === undefined ? '?' : 'I ii iii IV V vi vii°'.split(' ')[root] + (set.includes((root + 6) % 7) ? { 0: '7', 2: '6/5', 4: '4/3', 6: '4/2' } : { 0: '', 2: '6', 4: '6/4' })[(c[3] - root + 7) % 7] }
const faultsOf = notes => notes.flatMap((c, i) => {
  const out = [], was = notes[i - 1]
  c.forEach((p, v) => {
    if (p < RANGE[v][0] || p > RANGE[v][1]) out.push({ i, v: [v], text: `${VOICES[v]} out of range` })
    if (v < 3 && c[v + 1] > p) out.push({ i, v: [v, v + 1], text: `${VOICES[v]} and ${low(v + 1)} cross` })
    if (v < 2 && p - c[v + 1] > 7) out.push({ i, v: [v, v + 1], text: `${VOICES[v]} and ${low(v + 1)} more than an octave apart` })
    if (was) for (let w = v + 1; w < 4; w++) {
      const gap = (semis(p) - semis(c[w]) + 48) % 12, before = (semis(was[v]) - semis(was[w]) + 48) % 12
      if (gap === before && [0, 7].includes(gap) && p !== was[v] && (p > was[v]) === (c[w] > was[w])) out.push({ i, v: [v, w], line: true, text: `Parallel ${gap ? 'fifths' : 'octaves'}, ${low(v)} and ${low(w)}` })
    }
  })
  return out
})
const TOP = 60, S = 7, yAt = (p, v) => v < 2 ? TOP + (24 - p) * S : TOP + 148 + (12 - p) * S

function Score({ notes, bads, at, onPick, onMove }) {
  const from = 62, press = (e, go) => {
    const i = Math.max(0, Math.min(notes.length - 1, Math.floor((e.x - from) / ((e.w - from - 8) / notes.length)))), near = notes[i].map((p, v) => [Math.abs(yAt(p, v) - e.y), v]).sort((a, b) => a[0] - b[0])[0][1]
    go(i, near, e.y)
  }
  return (
    <Draw w="fill" h={310} cursor="pointer" label="Score" onPress={e => press(e, onPick)} onDrag={e => e.phase === 'start' ? press(e, onPick) : e.phase === 'move' && at && onMove(Math.round(at[1] < 2 ? 24 - (e.y - TOP) / S : 12 - (e.y - TOP - 148) / S))}>
      {({ w }) => {
        const step = (w - from - 8) / notes.length, x = i => from + (i + 0.5) * step
        return (
          <>
            {[0, 1, 2, 3, 4].map(l => [TOP, TOP + 148].map(t => <Line key={t + l} x1={2} x2={w - 2} y1={t + l * 14} y2={t + l * 14} stroke="text" strokeW={0.9} />))}
            {[2, w - 7, w - 2, from + step * 4].map((a, k) => <Line key={k} x1={a} x2={a} y1={TOP} y2={TOP + 204} stroke="text" strokeW={k === 2 ? 4 : 1.1} cap="butt" />)}
            <Path d={place(TREBLE, 10, TOP + 56, 0.56)} fill="text" strokeW={0} /><Path d={place(BASS, 10, TOP + 201, 0.62)} fill="text" strokeW={0} />
            {bads.filter(f => f.line).map((f, k) => f.v.map(v => <Line key={k + ':' + v} x1={x(f.i - 1)} y1={yAt(notes[f.i - 1][v], v)} x2={x(f.i)} y2={yAt(notes[f.i][v], v)} stroke="bad" strokeW={2} />))}
            {at && <Rect x={x(at[0]) - step / 2 + 2} y={TOP - 34} w={step - 4} h={272} fill="raised" opacity={0.55} />}
            {notes.map((c, i) => c.map((p, v) => {
              const y = yAt(p, v), up = v === 0 || v === 2, bad = bads.some(f => f.i === i && f.v.includes(v)), top = v < 2 ? TOP : TOP + 148, ink = bad ? 'bad' : 'text', on = at && at[0] === i && at[1] === v
              const led = []; for (let l = top - 14; l >= y - 1; l -= 14) led.push(l); for (let l = top + 70; l <= y + 1; l += 14) led.push(l)
              return <Fragment key={i + ':' + v}>{led.map(l => <Line key={l} x1={x(i) - 13} x2={x(i) + 13} y1={l} y2={l} stroke="text" strokeW={1.1} />)}
                <Path d={`M${x(i) - 7.5} ${y + 3}C${x(i) - 9} ${y - 4} ${x(i) + 4} ${y - 9} ${x(i) + 7.5} ${y - 3}C${x(i) + 9} ${y + 4} ${x(i) - 4} ${y + 9} ${x(i) - 7.5} ${y + 3}Z`} fill={ink} strokeW={0} />
                <Line x1={x(i) + (up ? 7.3 : -7.3)} x2={x(i) + (up ? 7.3 : -7.3)} y1={y} y2={y + (up ? -44 : 44)} stroke={ink} strokeW={1.4} />{on && <Circle cx={x(i)} cy={y} r={14} stroke={ink} strokeW={1.2} dash={[3, 3]} />}</Fragment>
            }))}
            {notes.map((c, i) => <Label key={i} x={x(i)} y={TOP + 246} anchor="center" size={14}>{chordOf(c)}</Label>)}
          </>
        )
      }}
    </Draw>
  )
}
export default function ChoraleChecker() {
  const all = useRecords('./phrases'), n = screen.narrow
  const [open, setOpen] = useSaved('open', 's2')
  const [at, setAt] = useState([2, 1])
  const one = all.get(open) ?? all[0], notes = one?.notes ?? [], bads = faultsOf(notes)
  const move = p => { if (one && p >= 0 && p <= 28) all.put(one.id, { notes: notes.map((c, i) => i === at[0] ? c.map((q, v) => v === at[1] ? p : q) : c) }) }
  const step = d => notes[at[0]] && move(notes[at[0]][at[1]] + d)
  useKey('up', () => step(1)); useKey('down', () => step(-1))
  const fresh = () => setOpen(all.add({ name: 'New', notes: Array.from({ length: 8 }, () => [21, 18, 16, 7]) }))
  if (!one) return <Page><Empty icon="pen" title="No phrases yet" action={<Button kind="primary" onPress={fresh}>New phrase</Button>} /></Page>
  const Box = n ? Col : Row
  return (
    <Page gap={n ? 16 : 22} pad={n ? [14, 24] : [80, 48]}>
      <Col w="fill" align="center" gap={2}>
        <Entry value={one.name} onChange={name => all.put(one.id, { name })} label="Name" size={n ? 28 : 40} align="center" weight={500} w="fill" />
        <Text italic color="muted">Press a note, then drag it or use the arrows.</Text>
      </Col>
      <Score notes={notes} bads={bads} at={at} onPick={(i, v) => setAt([i, v])} onMove={move} />
      <Row w="fill" gap={8} wrap border="text" borders="t" pad={[14, 0, 0, 0]}>
        <Text grow minW={150}>{VOICES[at[1]]}, chord {at[0] + 1}: <Text weight={700}>{letter(notes[at[0]][at[1]])}</Text></Text>
        <Button icon="chevron-down" label="Down" onPress={() => step(-1)} /><Button icon="chevron-up" label="Up" onPress={() => step(1)} />
      </Row>
      <Box w="fill" gap={36} align="start">
        <Col grow={!n} gap={4}>
          {bads.length ? bads.map((f, k) => <Text key={k} font="hand" size={24} color="bad" weight={600} leading={1.25} onPress={() => setAt([f.i, f.v[0]])}>{f.i + 1}. {f.text}</Text>)
            : <Text font="hand" size={28} color="#256b3f" weight={600}>Clean. No faults found.</Text>}
        </Col>
        <Col w={n ? 'fill' : 260} gap={2}>
          {all.map(p => <Row key={p.id} w="fill" minH={40} gap={8} border="line" borders="b" onPress={() => { setOpen(p.id); setAt([0, 0]) }}><Text grow lines={1} weight={p.id === one.id ? 700 : 400}>{p.name || 'Untitled'}</Text><Text size="sm" color={faultsOf(p.notes).length ? 'bad' : 'muted'}>{faultsOf(p.notes).length || 'clean'}</Text>{p.id === one.id && <Icon name="trash" size={16} color="muted" label="Remove" onPress={() => { all.remove(p.id); setAt([0, 0]) }} />}</Row>)}
          <Button kind="quiet" icon="plus" onPress={fresh}>New phrase</Button>
        </Col>
      </Box>
    </Page>
  )
}
