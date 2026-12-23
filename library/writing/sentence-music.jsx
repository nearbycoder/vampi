export const page = { title: 'Sentence music', icon: 'music', about: 'See the rhythm of a paragraph', style: {
  dark: true, colors: { bg: '#2a1fd6', surface: '#3a30e2', raised: '#4a41ea', line: '#6a63f0', text: '#ffffff', muted: '#cfccff', accent: '#ffd23f', onAccent: '#1a1290', bad: '#ff9fc0' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 24, card: 0 } } }
export const samples = { './drafts': [
  { title: 'The ferry', text: 'The ferry was late. The rain was cold. The man was tired. The dog was wet. Then, from somewhere past the end of the breakwater, where the fog had been standing all afternoon like a crowd that could not decide whether to come in, there was a horn. We stood up. Nobody spoke. It came again, longer this time, and closer, and the dog, who had no opinion about boats, began to sing.' },
  { title: 'Office note', text: 'We are writing to tell you about some changes that will be made to the opening hours of the building. The new hours will come into force on the first of the month and will apply to all of the floors. Please make sure that you have told the members of your team about these changes as well.' } ] }
const split = t => t.match(/[^.!?…]+[.!?…]+["”’)]*\s*|[^.!?…]+$/g)?.filter(s => /\w/.test(s)) ?? []
const count = s => s.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length

export default function SentenceMusic() {
  const drafts = useRecords('./drafts')
  const [open, setOpen] = useState(null)
  const [on, setOn] = useState(null)
  const [edit, setEdit] = useState(false)
  const [play, setPlay] = useState(null)
  const d = drafts.get(open) ?? drafts[0], text = d?.text ?? '', all = split(text), n = all.map(count), most = Math.max(12, ...n), mean = n.reduce((a, b) => a + b, 0) / (n.length || 1)
  const spread = Math.sqrt(n.reduce((a, x) => a + (x - mean) ** 2, 0) / (n.length || 1)), part = mean ? spread / mean : 0
  // Three or more of about the same length in a row begin to drone.
  const drone = new Set()
  for (let i = 0; i + 2 < n.length; i++) { const three = n.slice(i, i + 3); if (Math.max(...three) - Math.min(...three) <= Math.max(1, mean * 0.15)) [i, i + 1, i + 2].forEach(k => drone.add(k)) }
  const starts = all.map(s => s.trim().split(/\s+/)[0]?.toLowerCase()), same = starts.findIndex((w, i) => i > 1 && w === starts[i - 1] && w === starts[i - 2])
  useInterval(() => setPlay(p => p + 1 >= n.length ? null : p + 1), play === null ? null : 180 + (n[play] ?? 0) * 70)
  const now = play ?? on, H = screen.narrow ? 270 : 400, ink = i => i === now ? 'accent' : drone.has(i) ? 'bad' : 'text'
  const say = !n.length ? 'Silence' : n.length < 3 ? 'Too short to tell' : drone.size > n.length * 0.6 ? 'It drones' : part > 0.75 ? 'It sings' : part > 0.4 ? 'It has a beat' : 'It is flat'
  const start = () => { const blank = drafts.find(x => !x.text); setOpen(blank ? blank.id : drafts.add({ title: 'Untitled', text: '' })); setEdit(true); setOn(null) }
  const Side = screen.narrow ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={screen.narrow ? [16, 20, 36, 16] : [36, 56, 50, 56]} gap={screen.narrow ? 20 : 30}>
      <Row w="fill" gap={10} align="end" wrap>
        <Text grow minW={220} size={screen.narrow ? 46 : 84} weight={700} leading={0.95} track={-2}>{say}</Text>
        <Button bg="accent" color="onAccent" border="accent" size="lg" icon={play === null ? 'play' : 'stop'} off={!n.length} onPress={() => setPlay(play === null ? 0 : null)}>{play === null ? 'Play it' : 'Stop'}</Button>
        <Button size="lg" onPress={() => { setEdit(!edit); setPlay(null) }}>{edit ? 'Look at it' : 'Rewrite'}</Button>
      </Row>
      <Draw w="fill" h={H} cursor="pointer" label="One bar for each sentence, as tall as it is long" onPress={e => { const i = Math.floor(e.x / e.w * n.length); if (n[i]) setOn(on === i ? null : i) }}>{({ w }) => {
        const each = w / Math.max(1, n.length), wide = Math.min(each - 3, Math.max(each * 0.72, 3)), y = v => (H - 26) * (1 - v / most) + 18
        return <>
          {n.map((v, i) => <Fragment key={i}><Rect x={i * each + (each - wide) / 2} y={y(v)} w={wide} h={H - 4 - y(v)} r={Math.min(wide / 2, 16)} fill={ink(i)} motion="spring" />{(each > 26 || i === now) && <Label x={(i + 0.5) * each} y={y(v) - 7} anchor="center" size={14} weight={700} color={ink(i)}>{v}</Label>}</Fragment>)}
          {n.length > 1 && <Line x1={0} x2={w} y1={y(mean)} y2={y(mean)} stroke="bg" strokeW={2} dash={[2, 6]} />}</>
      }}</Draw>
      <Side w="fill" gap={screen.narrow ? 22 : 60} align="start">
        <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} gap={8}>
          {edit ? <Entry focus lines={screen.narrow ? 11 : 8} size={screen.narrow ? 18 : 21} bg="surface" radius={12} pad={[16, 12]} value={text} onChange={v => d ? drafts.put(d.id, { text: v }) : setOpen(drafts.add({ title: 'Untitled', text: v }))} label="Paragraph" placeholder="Write it, or paste it" />
            : <Text size={screen.narrow ? 18 : 22} leading={1.5}>{all.map((s, i) => <Text key={i} color={now === null ? ink(i) : i === now ? 'accent' : '#9a95f5'} onPress={() => setOn(on === i ? null : i)}>{s}</Text>)}{all.length ? '' : 'Nothing to listen to yet. Press Rewrite and begin.'}</Text>}
        </Col>
        <Col w={screen.narrow ? 'fill' : 300} gap={14}>
          {n.length > 0 && <Text size={17} leading={1.45}>{n.length} sentences of {Math.round(mean)} words on average, from {Math.min(...n)} to {Math.max(...n)}.</Text>}
          {drone.size > 0 && <Text size={17} leading={1.45} color="bad">The pink ones are alike in length and stand together. Join two, or cut one short.</Text>}
          {same > 0 && <Text size={17} leading={1.45}>Three in a row begin with “{starts[same]}”.</Text>}
          <Col w="fill" gap={0}>{drafts.map(x => <Row key={x.id} w="fill" h={44} gap={10} border="line" borders="t" onPress={() => { setOpen(x.id); setOn(null); setPlay(null) }}>{x.id === d?.id ? <Entry grow size={17} weight={700} value={x.title} onChange={title => drafts.put(x.id, { title })} label="Name" placeholder="Name" /> : <Text grow size={17} color="muted">{x.title || 'Untitled'}</Text>}<Text size={14} color="muted">{count(x.text)}</Text>{x.id === d?.id && <Icon name="trash" size={15} color="muted" label="Remove draft" onPress={() => { drafts.remove(x.id); setOpen(null) }} />}</Row>)}
            <Row w="fill" h={44} gap={8} border="line" borders="t" onPress={start} label="Another paragraph"><Icon name="plus" size={16} /><Text size={17}>Another paragraph</Text></Row></Col>
        </Col>
      </Side>
    </Col>
  )
}
