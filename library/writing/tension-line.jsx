export const page = { title: 'Tension line', icon: 'activity', about: 'The plan of a novel as one curve you can pull', style: {
  dark: true, colors: { bg: '#121314', surface: '#1b1d1e', raised: '#26292a', line: '#393d3e', text: '#f4f5ee', muted: '#9aa09b', accent: '#dcf14a', onAccent: '#121314' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 13, sm: 16, md: 18 }, radius: { control: 0, card: 0 } } }
export const samples = { './beats': [
  { x: 3, y: 22, title: 'The letter comes', note: 'Nora learns the house in Tarn is hers, and that her aunt lied about the fire.' },
  { x: 16, y: 40, title: 'She goes north', note: 'Tells nobody. Leaves the phone in a drawer.' },
  { x: 27, y: 58, title: 'The locked room', note: 'First sign that someone still lives there.' },
  { x: 41, y: 36, title: 'A week of quiet', note: 'Let the reader like the village. Plant the well, the dog, the ledger.' },
  { x: 53, y: 72, title: 'The ledger names her', note: 'Midpoint. She was in the house that night. Everything before this reads differently now.' },
  { x: 68, y: 50, title: 'She runs', note: 'Back to the city; it does not fit her any more.' },
  { x: 84, y: 95, title: 'The well', note: 'Both of them, at night, one torch.' },
  { x: 96, y: 28, title: 'Snow on the road', note: 'She sells nothing.' } ] }
const ACTS = [[0, 25, 'Act one'], [25, 75, 'Act two'], [75, 100, 'Act three']]
const thousand = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ' ')

export default function TensionLine() {
  const beats = useRecords('./beats').by('x')
  const [words, setWords] = useSaved('words', 90000)
  const [on, setOn] = useState(null)
  const [held, setHeld] = useState(null)
  const beat = beats.get(on) ?? beats[Math.floor(beats.length / 2)], high = Math.round(screen.height * (screen.narrow ? 0.46 : 0.56))
  const now = beats.map(b => held?.id === b.id ? { ...b, ...held } : b).sort((a, b) => a.x - b.x)
  const X = (x, w) => 24 + x / 100 * (w - 48), Y = y => high - 34 - y / 100 * (high - 84)
  const unX = (e, d = 0) => Math.max(0, Math.min(100, (e.x + d - 24) / (e.w - 48) * 100)), unY = e => Math.max(2, Math.min(100, (high - 34 - e.y) / (high - 84) * 100))
  const near = e => now.map(b => [Math.hypot(X(b.x, e.w) - e.x, Y(b.y) - e.y), b.id]).sort((a, b) => a[0] - b[0])[0]
  const drag = e => {
    if (e.phase === 'start') { const n = near(e); if (n && n[0] < 40) { setOn(n[1]); setHeld({ id: n[1] }) } return }
    if (!held) return
    const at = { x: +unX(e).toFixed(1), y: Math.round(unY(e)) }
    if (e.phase === 'end') { beats.put(held.id, at); setHeld(null) } else setHeld({ id: held.id, ...at })
  }
  const press = e => { const n = near(e); setOn(n && n[0] < 40 ? n[1] : beats.add({ x: +unX(e).toFixed(1), y: Math.round(unY(e)), title: 'Something turns', note: '' })) }
  const go = by => { const i = now.findIndex(b => b.id === beat?.id); setOn(now[Math.max(0, Math.min(now.length - 1, i + by))]?.id) }
  useKey('left', () => go(-1)); useKey('right', () => go(1))
  const Side = screen.narrow ? Col : Row
  return (
    <Col w="fill" minH={screen.height}>
      <Draw w="fill" h={high} onPress={press} onDrag={drag} cursor="pointer" label="The curve. Press an empty place for a new beat, pull a point to move it">{({ w }) => {
        const p = now.map(b => [X(b.x, w), Y(b.y)])
        const d = p.map(([x, y], i) => i ? `C${(p[i - 1][0] + x) / 2} ${p[i - 1][1]} ${(p[i - 1][0] + x) / 2} ${y} ${x} ${y}` : `M${x} ${y}`).join('')
        return (
          <>
            {ACTS.map(([a, b, name], i) => <Fragment key={name}>
              {i % 2 === 1 && <Rect x={X(a, w)} y={0} w={X(b, w) - X(a, w)} h={high} fill="surface" />}
              <Label x={X(a, w) + (i ? 12 : 0)} y={32} size={screen.narrow ? 19 : 26} weight={600}>{name}</Label>
              <Label x={X(a, w) + (i ? 12 : 0)} y={51} size={15} color="muted">{thousand((b - a) / 100 * words)}{screen.narrow ? '' : ' words'}</Label>
            </Fragment>)}
            {p.length > 1 && <Path d={`${d}L${p.at(-1)[0]} ${high}L${p[0][0]} ${high}Z`} fill={{ from: 'accent/22', to: 'accent/0' }} />}
            {p.length > 1 && <Path d={d} stroke="accent" strokeW={5} />}
            {now.map((b, i) => <Fragment key={b.id}>
              {b.id === beat?.id && <Line x1={p[i][0]} x2={p[i][0]} y1={p[i][1]} y2={high} stroke="accent" strokeW={1} dash={[3, 5]} />}
              <Circle cx={p[i][0]} cy={p[i][1]} r={b.id === beat?.id ? 12 : 7} fill={b.id === beat?.id ? 'accent' : 'bg'} stroke="accent" strokeW={3} />
            </Fragment>)}
            {!now.length && <Label x={w / 2} y={high / 2} anchor="center" size={22} color="muted">Press anywhere to set the first beat</Label>}
          </>)
      }}</Draw>
      <Side w="fill" bg="accent" minH={screen.height - high} pad={screen.narrow ? [24, 20] : [48, 34]} gap={screen.narrow ? 14 : 48} align="start">
        {beat ? <>
          <Col w={screen.narrow ? 'fill' : 190} gap={0}>
            <Text color="onAccent" size={screen.narrow ? 44 : 72} weight={700} leading={0.95}>{thousand(beat.x / 100 * words)}</Text>
            <Row gap={5}><Text color="onAccent" size={18}>words in, of</Text><Entry type="number" w={74} size={18} weight={700} color="onAccent" value={String(words)} onChange={v => setWords(Math.max(1000, Math.round(+v) || 1000))} label="Length of the book" /></Row>
          </Col>
          <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} gap={8}>
            <Entry color="onAccent" size={screen.narrow ? 32 : 52} weight={700} value={beat.title} onChange={title => beats.put(beat.id, { title })} label="Beat" placeholder="What happens" />
            <Entry color="onAccent" size={20} lines={4} value={beat.note} onChange={note => beats.put(beat.id, { note })} label="Note" placeholder="Why it has to happen here" />
          </Col>
          <Row gap={4}>{[['arrow-left', 'Beat before', () => go(-1)], ['arrow-right', 'Next beat', () => go(1)], ['trash', 'Remove beat', () => { setOn(null); beats.remove(beat.id) }]].map(([icon, label, f]) =>
            <Button key={label} size="lg" icon={icon} label={label} color="onAccent" bg="accent" border="onAccent" hover={{ opacity: 0.7 }} onPress={f} />)}</Row>
        </> : <Text color="onAccent" size={32} weight={700}>A novel of {thousand(words)} words, and nothing has happened in it.</Text>}
      </Side>
    </Col>
  )
}
