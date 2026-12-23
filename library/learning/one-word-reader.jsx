export const page = { title: 'One word at a time', icon: 'eye', about: 'Read without moving your eyes', style: {
  dark: true, colors: { bg: '#000000', surface: '#101010', raised: '#1b1b1b', line: '#2d2d2d', text: '#f5f5f5', muted: '#8c8c8c', accent: '#ff4433', onAccent: '#140000' },
  fonts: { body: 'sans', title: 'mono' }, radius: { control: 999, card: 14 } } }

export const samples = { './texts': [
  { title: 'A Tale of Two Cities', by: 'Charles Dickens, 1859', at: 35, text: 'It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity, it was the season of Light, it was the season of Darkness, it was the spring of hope, it was the winter of despair, we had everything before us, we had nothing before us, we were all going direct to Heaven, we were all going direct the other way.' },
  { title: 'Moby-Dick', by: 'Herman Melville, 1851', at: 0, text: 'Call me Ishmael. Some years ago, never mind how long precisely, having little or no money in my purse, and nothing particular to interest me on shore, I thought I would sail about a little and see the watery part of the world. It is a way I have of driving off the spleen and regulating the circulation.' },
  { title: 'Pride and Prejudice', by: 'Jane Austen, 1813', at: 0, text: 'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered as the rightful property of some one or other of their daughters.' }] }

// The eye rests a little left of the middle of a word; that letter stays in one place.
const pivot = w => { const n = w.replace(/[^\p{L}\p{N}]+$/u, '').length; return n < 2 ? 0 : n < 6 ? 1 : n < 10 ? 2 : n < 14 ? 3 : 4 }
const pause = w => /[.!?]$/.test(w) ? 2.2 : /[,;:]$/.test(w) ? 1.5 : w.length > 9 ? 1.3 : 1

export default function OneWordReader() {
  const texts = useRecords('./texts')
  const [id, setId] = useSaved('text', null)
  const [speed, setSpeed] = useSaved('speed', 280)
  const [on, setOn] = useState(false)
  const [wait, setWait] = useState(0)
  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const t = texts.get(id) ?? texts[0], words = (t?.text ?? '').split(/\s+/).filter(Boolean), at = Math.min(t?.at ?? 0, Math.max(0, words.length - 1)), word = words[at] ?? ''
  const go = n => t && texts.put(t.id, { at: Math.max(0, Math.min(words.length - 1, n)) })
  useInterval(() => {
    if (wait > 0) { setWait(wait - 1); return }
    if (at >= words.length - 1) { setOn(false); return }
    go(at + 1); setWait(Math.round((pause(words[at + 1]) - 1) * 4))
  }, on ? (wait > 0 ? 15000 / speed : 60000 / speed) : null)
  const play = () => { if (at >= words.length - 1) go(0); setOn(!on) }
  useKey('space', play); useKey('left', () => go(at - 5)); useKey('right', () => go(at + 5)); useKey('up', () => setSpeed(Math.min(900, speed + 20))); useKey('down', () => setSpeed(Math.max(100, speed - 20)))
  const p = pivot(word), size = screen.narrow ? 38 : 112, cw = size * 0.6, cx = screen.narrow ? 130 : screen.width * 0.4
  const left = Math.ceil((words.length - at) / speed * 60)
  const add = () => { if (body.trim()) { setId(texts.add({ title: title.trim() || 'Untitled', by: 'your own text', text: body.trim(), at: 0 })); setAdding(false); setTitle(''); setBody('') } }
  return (
    <Col w="fill" minH={screen.height} justify="between" pad={screen.narrow ? [0, 20] : [0, 32]}>
      <Row w="fill" gap={22} pad={[screen.narrow ? 16 : 48, 0]} align="start">
        <Scroll dir="x" grow gap={26}>
          {texts.map(x => <Col key={x.id} gap={2} opacity={on ? 0.35 : 1} onPress={() => { setId(x.id); setOn(false) }} motion="smooth"><Text lines={1} weight={600} color={x.id === t?.id ? 'text' : 'muted'}>{x.title}</Text><Text size="xs" color="muted" lines={1}>{x.by}</Text></Col>)}
        </Scroll>
        <Button kind="quiet" icon="plus" label="Add a text" onPress={() => { setAdding(true); setOn(false) }} />
        {t && <Button kind="quiet" icon="trash" label="Remove this text" onPress={() => { texts.remove(t.id); setOn(false) }} />}
      </Row>
      <Draw w="fill" h={screen.narrow ? 260 : 400} onPress={play} label={on ? 'Pause' : 'Read'}>
        {({ w, h }) => <>
          <Line x1={0} x2={w} y1={h / 2 - size * 0.9} y2={h / 2 - size * 0.9} stroke="line" strokeW={1} /><Line x1={0} x2={w} y1={h / 2 + size} y2={h / 2 + size} stroke="line" strokeW={1} />
          <Line x1={cx} x2={cx} y1={h / 2 - size * 0.9} y2={h / 2 - size + 14} stroke="accent" strokeW={2} /><Line x1={cx} x2={cx} y1={h / 2 + size - 14} y2={h / 2 + size} stroke="accent" strokeW={2} />
          {[...word].map((c, i) => <Label key={i} x={cx + (i - p) * cw} y={h / 2} anchor="center" base="middle" font="mono" size={size} weight={500} color={i === p ? 'accent' : 'text'}>{c}</Label>)}
          {!on && words.slice(Math.max(0, at - 6), at).length > 0 && <Label x={cx} y={h / 2 + size + 26} anchor="center" size={14} color="muted">{`${words.slice(Math.max(0, at - (screen.narrow ? 4 : 8)), at).join(' ')} ...`}</Label>}
        </>}
      </Draw>
      <Col w="fill" gap={20} pad={[screen.narrow ? 16 : 48, 0]}>
        <Draw w="fill" h={24} label="Place in the text" cursor="pointer" onPress={e => go(Math.round(e.x / e.w * words.length))} onDrag={e => go(Math.round(e.x / e.w * words.length))}>
          {({ w }) => <><Rect x={0} y={11} w={w} h={2} fill="line" /><Rect x={0} y={11} w={w * (at + 1) / Math.max(1, words.length)} h={2} fill="text" />{words.map((x, i) => /[.!?]$/.test(x) && <Rect key={i} x={w * (i + 1) / words.length - 1} y={7} w={1.5} h={10} fill="muted" />)}</>}
        </Draw>
        <Row w="fill" gap={16} wrap>
          <Button kind="primary" size="lg" icon={on ? 'pause' : 'play'} onPress={play}>{on ? 'Pause' : 'Read'}</Button>
          <Button size="lg" icon="skip-back" label="Back to the start" onPress={() => { go(0); setOn(false) }} />
          <Text size="sm" color="muted" grow minW={90}>{left >= 60 ? `${Math.floor(left / 60)} min ${left % 60} s left` : `${left} s left`}</Text>
          <Row w={screen.narrow ? screen.width - 32 : 360} gap={14}><Text size={24} font="mono" weight={600} w={56}>{speed}</Text><Col grow><Slider value={speed} min={100} max={900} step={10} onChange={setSpeed} label="Words a minute" /></Col><Text size="sm" color="muted" lines={1}>words a minute</Text></Row>
        </Row>
      </Col>
      <Dialog open={adding} title="Paste a text" w={560} onClose={() => setAdding(false)} actions={<Button kind="primary" off={!body.trim()} onPress={add}>Keep it</Button>}>
        <Field label="Title" value={title} onChange={setTitle} placeholder="Chapter three" />
        <Field label="Text" value={body} onChange={setBody} lines={8} placeholder="Paste the words here" />
      </Dialog>
    </Col>
  )
}
