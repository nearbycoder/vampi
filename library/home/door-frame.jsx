export const page = { title: 'Door frame', icon: 'ruler', about: 'How tall everybody was, in pencil on the wood', style: {
  dark: false, colors: { bg: '#c8d2cf', surface: '#fbfaf6', raised: '#eceae2', line: '#d6d2c6', text: '#2b2f33', muted: '#5c6668', accent: '#35454f', onAccent: '#fbfaf6', bad: '#a8321f' },
  fonts: { body: 'geo', title: 'hand' }, radius: { control: 8, card: 4 } } }
const line = (who, cm, d) => ({ who, cm, on: today(d) })
export const samples = { './marks': [line('Tove', 98.5, -1290), line('Tove', 105, -930), line('Tove', 111.5, -565), line('Tove', 117, -200), line('Tove', 119.5, -12), line('Anton', 124, -1290), line('Anton', 130.5, -930), line('Anton', 136, -565), line('Anton', 141.5, -200), line('Mama', 168, -1290)] }
const INK = ['#35454f', '#a8442f', '#2f6a5a', '#7a5a1e', '#5a4a86'], MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), say = d => `${MON[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`
const years = (a, b) => (Date.parse(b) - Date.parse(a)) / 31557e6

export default function DoorFrame() {
  const marks = useRecords('./marks', { sort: 'on' })
  const [who, setWho] = useState('Tove')
  const [cm, setCm] = useState(127)
  const [name, setName] = useState(null)
  const [pick, setPick] = useState(null)
  const people = [...new Set([...marks.map(m => m.who), who])], inkOf = p => INK[people.indexOf(p) % INK.length]
  const low = Math.floor(Math.min(90, ...marks.map(m => m.cm - 8)) / 10) * 10, top = Math.ceil(Math.max(cm + 6, 150, ...marks.map(m => m.cm + 6)) / 10) * 10
  const tall = Math.max(screen.height, 780), yOf = v => 40 + (top - v) / (top - low) * (tall - 80), back = y => Math.round((top - (y - 40) / (tall - 80) * (top - low)) * 2) / 2
  const mine = marks.filter(m => m.who === who), last = mine.at(-1), prev = mine.at(-2), rate = prev ? (last.cm - prev.cm) / Math.max(0.05, years(prev.on, last.on)) : 0, one = marks.get(pick)
  const slide = e => setCm(Math.max(low, Math.min(top + 5, back(e.y))))
  const save = () => { if (last?.on === today()) marks.put(last.id, { cm }); else marks.add({ who, cm, on: today() }) }
  const swap = p => { setWho(p); setCm(Math.round((marks.filter(m => m.who === p).at(-1)?.cm ?? 100) + 1)); setPick(null) }
  const PW = screen.narrow ? 214 : 330 // the post
  const post = (
    <Draw w={PW} h={tall} onPress={e => { const hit = marks.find(m => Math.abs(yOf(m.cm) - e.y) < 11 && e.x > 60);
      if (hit) setPick(hit.id); else slide(e) }} onDrag={slide} label="The door frame" cursor="pointer">
      <Rect x={0} y={0} w={PW} h={tall} fill={{ from: '#efece2', via: '#fdfcf8', to: '#e2ded1', angle: 90 }} />
      <Path d={`M12 0V${tall}M${PW - 14} 0V${tall}M${PW - 24} 0V${tall}`} stroke="#cfcabc" strokeW={1.5} />
      {Array.from({ length: (top - low) / 5 + 1 }, (_, i) => low + i * 5).map(v => <Fragment key={v}><Line x1={12} x2={v % 10 ? 22 : 32} y1={yOf(v)} y2={yOf(v)} stroke="#a9a595" strokeW={1} />{v % 10 === 0 && <Label x={36} y={yOf(v)} base="middle" size={12} color="#6e6b5e">{v}</Label>}</Fragment>)}
      {marks.map(m => { const y = yOf(m.cm), c = inkOf(m.who), on = m.who === who
        return <Fragment key={m.id}><Path d={`M66 ${y + 1}Q${PW * 0.5} ${y - 1.5} ${PW - 40} ${y + 0.5}`} stroke={c} strokeW={on ? 2.2 : 1.2} opacity={on ? 1 : 0.55} />
          <Label x={70} y={y - 5} font="hand" size={screen.narrow ? 17 : 20} weight={on ? 700 : 400} color={c} opacity={on ? 1 : 0.7}>{`${m.who} ${screen.narrow ? m.on.slice(0, 4) : say(m.on)}`}</Label>{!screen.narrow && <Label x={PW - 40} y={y - 5} anchor="end" font="hand" size={20} color={c} opacity={on ? 1 : 0.7}>{m.cm}</Label>}</Fragment> })}
      <Rect x={0} y={yOf(cm)} w={PW} h={16} fill={{ from: '#dcb377', to: '#c2935a' }} /><Rect x={0} y={yOf(cm)} w={PW} h={1.5} fill="#8a5f2c" />
      <Label x={PW - 12} y={yOf(cm) + 9} anchor="end" base="middle" size={12} weight={600} color="#4a3010">{`${cm} cm`}</Label>
    </Draw>
  )
  const Step = ({ by }) => <Button size="lg" onPress={() => setCm(Math.max(low, Math.min(230, cm + by)))}>{by > 0 ? '+' : '−'} ½ cm</Button>
  return (
    <Row w="fill" align="start" gap={0}>
      {!screen.narrow && (
        <Col w={90} />
      )}
      <Col w={PW} shadow={{ x: 6, y: 0, blur: 24, color: '#2b2f3340' }}>{post}</Col>
      <Col grow gap={screen.narrow ? 18 : 30} pad={screen.narrow ? [16, 22] : [76, 64]}>
        <Row wrap gap={screen.narrow ? 12 : 24} align="end">{people.map(p => <Text key={p} font="hand" size={screen.narrow ? 28 : 40} weight={p === who ? 700 : 400} leading={1} color={p === who ? inkOf(p) : 'muted'} onPress={() => swap(p)}>{p}</Text>)}<Button kind="quiet" icon="plus" label="Add a person" onPress={() => setName('')} /></Row>
        {name !== null && <Input focus placeholder="Name" value={name} onChange={setName} onEnter={() => { if (name.trim()) swap(name.trim());
          setName(null) }} />}
        <Col gap={0}><Text size={screen.narrow ? 54 : 136} weight={300} leading={1} track={-3}>{(last?.cm ?? cm).toFixed(1)}</Text>
          <Text size={screen.narrow ? 14 : 18} color="muted">{last ? `centimetres in ${say(last.on)}` : 'not measured yet'}</Text></Col>
        {prev && <Text size={screen.narrow ? 15 : 20} maxW={460}>{last.cm > prev.cm ? `Up ${(last.cm - prev.cm).toFixed(1)} cm since ${say(prev.on)}, about ${rate.toFixed(1)} cm a year.` : 'No taller than last time.'}{mine.length > 2 ? ` ${(last.cm - mine[0].cm).toFixed(1)} cm since the first line.` : ''}</Text>}
        <Col gap={10} align="start">
          <Text weight={600}>Slide the wooden block down to the head</Text>
          <Row wrap gap={8}><Step by={-0.5} />
          <Step by={0.5} /></Row>
          <Button size="lg" kind="primary" icon="pen" onPress={save}>{screen.narrow ? `Draw ${cm}` : `Draw a line at ${cm} cm`}</Button></Col>
        {one ? <Row wrap gap={8}><Text>{one.who}, {one.cm} cm, {say(one.on)}</Text>
          <Button size="sm" icon="trash" onPress={() => { marks.remove(one.id);
            setPick(null) }}>Rub it out</Button></Row> : <Text size="sm" color="muted">Tap a line to rub it out.</Text>}
      </Col>
    </Row>
  )
}
