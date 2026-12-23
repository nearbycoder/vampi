export const page = { title: 'Mixtape sides', icon: 'music', about: 'Fit the songs on side A and side B', style: {
  dark: false, colors: { bg: '#ee6a2c', surface: '#fbf2df', raised: '#f3e3c3', line: '#e0c99c', text: '#2b1610', muted: '#7d5b45', accent: '#157a83', onAccent: '#fdf6e6', bad: '#c2261d' },
  fonts: { body: 'grotesk', title: 'hand' }, radius: { control: 4, card: 4 } } }
export const samples = { './songs': [
  ['A', 'Night Bus', 'The Lanterns', 208], ['A', 'Copper Wire', 'Ines Falk', 251], ['A', 'Seventeen Stairs', 'Low Tide Club', 233], ['A', 'Radio Silence', 'Marlow', 187], ['A', 'Sunday Service', 'Hanna & the Wires', 294], ['A', 'Swimming Hole', 'Okapi', 216], ['A', 'Left on Read', 'Teller', 178],
  ['B', 'Half Past Blue', 'Dora Quist', 264], ['B', 'Telephone Pole', 'Northbound', 222], ['B', 'Good Coat', 'Marlow', 195], ['B', 'The Long Way', 'Low Tide Club', 372], ['B', 'Paper Moon Motel', 'Ines Falk', 241], ['B', 'Closing Time, Again', 'The Lanterns', 287] ].map(([side, title, by, secs], at) => ({ side, title, by, secs, at })) }
const time = s => `${Math.floor(Math.abs(s) / 60)}:${String(Math.abs(s) % 60).padStart(2, '0')}`, STRIPES = ['#c2261d', '#f0a52b', '#157a83']
const secsOf = t => { const [m, s] = t.split(':').map(Number); return Math.min(1800, Math.round((m || 0) * 60 + (s || 0))) }

// The tape itself: what a side has used sits on the left reel, what is left on the right.
function Cassette({ title, side, used, turn, wide }) {
  const reel = (x, full, k) => { const r = 24 + 40 * Math.sqrt(Math.max(0, Math.min(1, full))); return <Fragment key={k}><Circle cx={x} cy={128} r={r} fill="#3a2118" /><Circle cx={x} cy={128} r={21} fill="#fbf2df" />{Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3 + turn; return <Line key={i} x1={x + Math.cos(a) * 21} y1={128 + Math.sin(a) * 21} x2={x + Math.cos(a) * 14} y2={128 + Math.sin(a) * 14} stroke="#3a2118" strokeW={5} cap="butt" /> })}</Fragment> }
  return (
    <Draw w={wide} h={wide * 0.64} view={[400, 256]} label="Cassette">
      <Rect x={2} y={2} w={396} h={252} r={16} fill="#2b1610" /><Rect x={22} y={18} w={356} h={174} r={8} fill="#fbf2df" />
      {STRIPES.map((c, i) => <Rect key={c} x={22} y={146 + i * 13} w={356} h={13} fill={c} />)}
      <Rect x={34} y={28} w={26} h={26} fill="#2b1610" /><Label x={47} y={42} anchor="center" base="middle" size={19} font="black" color="#fbf2df">{side}</Label>
      <Label x={72} y={50} size={30} font="hand" weight={700} color="#2b1610">{title.slice(0, 26)}</Label><Line x1={70} x2={366} y1={57} y2={57} stroke="#d9c08f" strokeW={1.2} />
      <Rect x={84} y={82} w={232} h={92} r={46} fill="#2b1610" /><Rect x={150} y={92} w={100} h={72} r={3} fill="#6e4a38" />
      {reel(130, used, 'l')}{reel(270, 1 - used, 'r')}
      <Poly points={[[84, 254], [98, 208], [302, 208], [316, 254]]} closed fill="#43261b" />{[122, 160, 240, 278].map(x => <Circle key={x} cx={x} cy={234} r={6} fill="#ee6a2c" />)}
      {[[14, 12], [386, 12], [14, 244], [386, 244]].map(([x, y]) => <Circle key={x + ':' + y} cx={x} cy={y} r={3.5} fill="#8a6a58" />)}
    </Draw>
  )
}
export default function MixtapeSides() {
  const songs = useRecords('./songs', { sort: 'at' }), n = screen.narrow, Box = n ? Col : Row
  const [title, setTitle] = useSaved('title', 'For the drive north')
  const [long, setLong] = useSaved('long', 60)
  const [side, setSide] = useState('A')
  const [open, setOpen] = useState(null)
  const [name, setName] = useState('')
  const [secs, setSecs] = useState('3:40')
  const [turn, setTurn] = useState(0)
  const [play, setPlay] = useState(false)
  useInterval(() => setTurn(t => t + 0.12), play ? 60 : null)
  const each = long * 30, of = s => songs.filter(x => x.side === s), sum = s => of(s).reduce((a, x) => a + x.secs, 0)
  const add = () => { if (!name.trim()) return; const [t, by] = name.split(' - '); songs.add({ side, title: t.trim(), by: (by ?? '').trim(), secs: secsOf(secs) || 220, at: songs.length ? songs.at(-1).at + 1 : 0 }); setName('') }
  const move = (list, i, d) => { const a = list[i], b = list[i + d]; if (a && b) { songs.put(a.id, { at: b.at }); songs.put(b.id, { at: a.at }) } }
  return (
    <Box w="fill" minH={screen.height} gap={n ? 18 : 44} pad={n ? [14, 18] : [44, 40]} align={n ? 'stretch' : 'center'}>
      <Col w={n ? 'fill' : 430} gap={16} align={n ? 'center' : 'start'}>
        <Col onPress={() => setPlay(!play)} label={play ? 'Stop the reels' : 'Turn the reels'}><Cassette title={title} side={side} used={sum(side) / each} turn={turn} wide={n ? 356 : 430} /></Col>
        <Row w="fill" gap={8}><Input grow value={title} onChange={setTitle} placeholder="Name of the tape" /><Choice value={long} options={[46, 60, 90].map(v => ({ value: v, label: `C${v}` }))} onChange={setLong} /></Row>
        <Col w="fill" gap={8} pad={14} bg="surface" radius="card">
          <Row w="fill" gap={8}><Input grow placeholder="Song - Artist" value={name} onChange={setName} onEnter={add} /><Input w={70} label="Length" value={secs} onChange={setSecs} onEnter={add} /></Row>
          <Button kind="primary" wide icon="plus" onPress={add}>Record on side {side}</Button>
        </Col>
      </Col>
      <Box grow={!n} w={n ? 'fill' : undefined} gap={n ? 14 : 2} align="stretch">
        {['A', 'B'].map(s => { const list = of(s), rest = each - sum(s); return (
          <Col key={s} grow={!n} w={n ? 'fill' : undefined} minH={n ? 0 : 640} bg="surface" pad={n ? 14 : [22, 20]} gap={6} onPress={() => setSide(s)} label={`Side ${s}`}>
            <Row w="fill" gap={10} align="end"><Text font="black" size={52} leading={0.9} color={s === side ? 'accent' : 'text'}>{s}</Text><Col grow align="end" gap={0}><Text weight={600}>{time(sum(s))} of {long / 2} min</Text><Text size="sm" color={rest < 0 ? 'bad' : 'muted'} weight={rest < 0 ? 600 : 400}>{rest < 0 ? `${time(rest)} will be cut off` : `${time(rest)} of blank tape`}</Text></Col></Row>
            <Row w="fill" h={8} gap={2}>{list.map((x, i) => <Col key={x.id} grow={x.secs} h={8} bg={STRIPES[i % 3]} />)}{rest > 0 && <Col grow={rest} h={8} bg="raised" />}</Row>
            {list.map((x, i) => (
              <Col key={x.id} w="fill" gap={0} border="line" borders="b">
                <Row w="fill" gap={8} h={n ? 42 : 44} onPress={() => { setSide(s); setOpen(open === x.id ? null : x.id) }} label={x.title}><Text grow lines={1} font="hand" size={n ? 23 : 21} weight={600} leading={1.1}>{i + 1}. {x.title}  <Text weight={400} color="muted" size={n ? 19 : 16}>{x.by}</Text></Text><Text font="hand" size={20}>{time(x.secs)}</Text></Row>
                {open === x.id && <Row w="fill" gap={4} pad={[0, 0, 8, 0]} enter="fade"><Button size="sm" onPress={() => songs.put(x.id, { side: s === 'A' ? 'B' : 'A' })}>To side {s === 'A' ? 'B' : 'A'}</Button><Space /><Button size="sm" icon="chevron-up" label="Earlier" onPress={() => move(list, i, -1)} /><Button size="sm" icon="chevron-down" label="Later" onPress={() => move(list, i, 1)} /><Button size="sm" icon="trash" label="Remove song" onPress={() => songs.remove(x.id)} /></Row>}
              </Col>
            ))}
            {!list.length && <Text font="hand" size={22} color="muted">Nothing recorded yet</Text>}
          </Col>) })}
      </Box>
    </Box>
  )
}
