export const page = { title: 'On air', icon: 'radio', about: 'Make the hour end on the news, to the second. A simulated broadcast', style: {
  dark: false, colors: { bg: '#e6e5e0', surface: '#f7f6f2', raised: '#d6d4cd', line: '#bdbab1', text: '#1c1c1a', muted: '#66645c', accent: '#e8590c', onAccent: '#1c0c02', good: '#4b7a3a', warn: '#a35a00', bad: '#c43a12' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 12, sm: 13, md: 15, lg: 17, xl: 22, title: 28, hero: 80 }, radius: { control: 22, card: 14 } } }
const it = (title, kind, sec) => ({ title, kind, sec })
export const samples = { './spare': [it('Weather, long read', 'Talk', 75), it('Interlude for harp', 'Music', 48), it('Listener letter', 'Talk', 110), it('Night Ferry', 'Music', 214), it('Station call', 'Jingle', 12)] }
const HOUR = [it('Slow Harbour', 'Music', 242), it('Welcome back', 'Talk', 65), it('Paper Lanterns', 'Music', 198), it('Interview, the bridge builder', 'Talk', 415), it('Two Rooms', 'Music', 226), it('Station call', 'Jingle', 14), it('Traffic', 'Talk', 80), it('Winter Orchard', 'Music', 251), it('What is on tonight', 'Talk', 145), it('Low Tide', 'Music', 187)]
const INK = { Music: '#1c1c1a', Talk: '#e8590c', Jingle: '#8d8a80' }, START = 3600 - 1880
const time = s => `${Math.floor(Math.abs(s) / 60)}:${String(Math.floor(Math.abs(s) % 60)).padStart(2, '0')}`

function Fader({ name, value, level, on, onChange, h = 170 }) {
  const move = e => onChange(Math.round(Math.max(0, Math.min(100, 100 - (e.y - 14) / (e.h - 28) * 100)))), y = 14 + (100 - value) / 100 * (h - 28), bar = on ? level * value / 100 : 0
  return (
    <Col w="hug" align="center" gap={8}>
      <Draw w={74} h={h} label={name} onPress={move} onDrag={move} cursor="ns-resize">
        {Array.from({ length: 11 }, (_, i) => <Line key={i} x1={14} x2={i % 5 ? 20 : 24} y1={14 + i * (h - 28) / 10} y2={14 + i * (h - 28) / 10} stroke="muted" strokeW={1.2} />)}
        <Rect x={36} y={10} w={4} h={h - 20} r={2} fill="text" /><Rect x={16} y={y - 11} w={44} h={22} r={4} fill="surface" stroke="line" /><Line x1={18} x2={58} y1={y} y2={y} stroke={on ? 'accent' : 'muted'} strokeW={3} />
        {Array.from({ length: 12 }, (_, i) => <Rect key={i} x={66} y={h - 14 - i * (h - 28) / 12 - 8} w={6} h={(h - 28) / 12 - 3} r={1} fill={bar > i * 8 ? i > 9 ? 'bad' : 'text' : 'raised'} />)}
      </Draw>
      <Text size="sm" weight={600} color={on ? 'text' : 'muted'}>{name}</Text>
    </Col>)
}

export default function OnAir() {
  const n = screen.narrow, spare = useRecords('./spare')
  const [t, setT] = useState(START + 96)
  const [begin, setBegin] = useState(START)
  const [list, setList] = useState(() => HOUR.map((x, i) => ({ ...x, id: 'h' + i })))
  const [mic, setMic] = useState(false)
  const [gain, setGain] = useState([80, 72, 60])
  const [draft, setDraft] = useState('')
  useInterval(() => { if (t >= 3600) return; const next = t + 1; if (list[0] && next - begin >= list[0].sec) { setList(list.slice(1)); setBegin(next) } setT(next) }, 1000)
  const left = list.reduce((a, x) => a + x.sec, 0) - (t - begin), over = Math.round(t + left - 3600), playing = list[0], wob = i => 58 + 30 * Math.sin(t * 2.1 + i * 2) + 12 * Math.sin(t * 5.3 + i)
  const put = (i, d) => { const l = [...list], [x] = l.splice(i, 1); l.splice(i + d, 0, x); setList(l) }
  const drop = i => { const x = list[i]; spare.add({ title: x.title, kind: x.kind, sec: x.sec }); setList(list.filter((_, k) => k !== i)) }
  const add = x => { setList([...list, { title: x.title, kind: x.kind, sec: x.sec, id: x.id + ':' + t }]); spare.remove(x.id) }
  const fit = over < 0 ? [...spare].sort((a, b) => Math.abs(a.sec + over) - Math.abs(b.sec + over))[0]?.id : null
  const save = () => { const m = draft.match(/^(.*\S)\s+(\d+):(\d\d)$/); if (!m) { app.notify('Write a title and its length, as in: Book of the week 3:20'); return } spare.add({ title: m[1], kind: 'Talk', sec: +m[2] * 60 + +m[3] }); setDraft('') }
  let at = begin
  const tape = ({ w, h }) => { const from = begin, span = Math.max(3600, t + left) - from, X = s => (s - from) / span * w; let p = begin; return (<>
    {list.map((x, i) => { const a = X(p), b = X(p + x.sec); p += x.sec; return <Fragment key={x.id}><Rect x={a} y={0} w={Math.max(1, b - a - 2)} h={h - 24} r={3} fill={INK[x.kind]} opacity={i ? 0.85 : 1} />{x.title.length * 7.6 + 16 < b - a && <Label x={a + 9} y={22} size={13} weight={600} color={x.kind === 'Talk' ? '#1c0c02' : '#f7f6f2'}>{x.title}</Label>}</Fragment> })}
    <Line x1={X(3600) - 1.5} x2={X(3600) - 1.5} y1={0} y2={h} stroke="bad" strokeW={3} /><Label x={X(3600) - 8} y={h - 6} anchor="end" size={13} weight={600} color="bad">News</Label>
    <Rect x={X(t) - 1.5} y={0} w={3} h={h - 18} fill="#f7f6f2" stroke="text" strokeW={1} /><Label x={Math.max(2, X(t))} y={h - 6} size={13} color="text">now</Label></>) }
  return (
    <Col w="fill" minH={screen.height} pad={n ? 14 : [44, 32]} gap={n ? 18 : 26} justify="center">
      <Row w="fill" gap={n ? 16 : 36} wrap={n}>
        <Stack w={n ? 96 : 128} h={n ? 96 : 128} radius={64} bg={mic ? 'accent' : 'surface'} border={mic ? 'accent' : 'line'} borderW={2} align="center" justify="center" motion="smooth" shadow={{ y: 6, blur: 16, color: '#00000022' }} onPress={() => setMic(!mic)} label={mic ? 'Microphone on' : 'Microphone off'}><Text weight={600} size={n ? 15 : 18} color={mic ? 'onAccent' : 'text'}>{mic ? 'Mic live' : 'Mic off'}</Text></Stack>
        <Col grow gap={2} minW={n ? 200 : 0}><Text color="muted">{playing ? `${playing.kind} on air` : 'Nothing on air'}</Text><Text size={n ? 24 : 38} weight={600} leading={1.1} lines={2}>{playing?.title ?? (t >= 3600 ? 'The news' : 'Silence. Add something')}</Text><Text color="muted" size={17}>{playing ? `${time(playing.sec - (t - begin))} left` : ''}</Text></Col>
        <Col w="hug" align={n ? 'start' : 'end'} gap={0}><Text size={n ? 56 : 76} weight={300} leading={1} track={-3} color={Math.abs(over) <= 5 ? 'good' : 'bad'}>{over > 0 ? '+' : over < 0 ? '−' : ''}{time(over)}</Text><Text color="muted">{Math.abs(over) <= 5 ? 'lands on the news' : over > 0 ? 'too long before the news' : 'of silence before the news'}</Text></Col>
      </Row>
      <Draw w="fill" h={92} label="The hour as it will run">{tape}</Draw>
      <Row w="fill" gap={n ? 24 : 40} wrap={n} align="start">
        <Col grow minW={n ? 340 : 0} gap={0}>{list.map((x, i) => { const start = at; at += x.sec; return (
          <Row key={x.id} w="fill" h={n ? 46 : 36} gap={10} border="line" borders="b"><Col w={8} h={8} radius={4} bg={INK[x.kind]} /><Text w={46} color="muted">{time(start)}</Text><Text grow lines={1} weight={i ? 400 : 600}>{x.title}</Text><Text>{time(x.sec)}</Text>
            {i > 0 && <Icon name="arrow-up" size={18} color={i > 1 ? 'muted' : 'line'} label={`${x.title} earlier`} onPress={() => i > 1 && put(i, -1)} />}{i > 0 ? <Icon name="close" size={18} color="muted" label={`Take out ${x.title}`} onPress={() => drop(i)} /> : <Icon name="skip-forward" size={18} color="muted" label="Fade out now" onPress={() => { setList(list.slice(1)); setBegin(t) }} />}
          </Row>) })}</Col>
        <Col w={n ? '100%' : 270} gap={6}><Text weight={600}>On the shelf</Text>{spare.map(x => <Row key={x.id} w="fill" minH={n ? 42 : 34} gap={8} pad={[12, 0]} radius={17} bg={x.id === fit ? 'accent' : 'surface'} onPress={() => add(x)} label={`Add ${x.title}`}><Text grow lines={1} color={x.id === fit ? 'onAccent' : 'text'}>{x.title}</Text><Text color={x.id === fit ? 'onAccent' : 'muted'}>{time(x.sec)}</Text></Row>)}<Input placeholder="Book of the week 3:20" value={draft} onChange={setDraft} onEnter={save} /></Col>
        <Row w="hug" gap={6}>{['Mic', 'Music', 'Line'].map((k, i) => <Fader key={k} name={k} value={gain[i]} on={i === 0 ? mic : i === 1 ? playing?.kind === 'Music' : playing?.kind === 'Talk'} level={wob(i)} onChange={v => setGain(gain.map((g, j) => j === i ? v : g))} />)}</Row>
      </Row>
    </Col>
  )
}
