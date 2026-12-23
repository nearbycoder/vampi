export const page = { title: 'Storyboard', icon: 'film', about: 'Shots drawn, timed and put in order', style: {
  dark: true, colors: { bg: '#131313', surface: '#1e1e1d', raised: '#2b2b29', line: '#3d3d3a', text: '#f5f3ec', muted: '#a5a39a', accent: '#ffd84a', onAccent: '#131313' },
  fonts: { body: 'sans', title: 'condensed' }, radius: { control: 4, card: 4 } } }

const TYPES = ['Wide', 'Full', 'Medium', 'Close', 'Detail'], MOVES = ['Still', 'Pan', 'Push in', 'Pull out', 'Follow']
// A frame is 160 by 90. A stroke is a pen (0 line, 1 brush, 2 grey wash) and its points.
const wave = (pen, x0, x1, y, a, n) => [pen, Array.from({ length: 17 }, (_, i) => [Math.round(x0 + (x1 - x0) * i / 16), Math.round((y + Math.sin(i / 16 * Math.PI * n) * a) * 10) / 10]).flat()]
export const samples = { './shots': [
  { n: 1, type: 'Wide', move: 'Still', sec: 4, words: 'Dusk. The lighthouse stands dark for the first time.', lines: [wave(2, 0, 160, 17, 3, 2), wave(2, 30, 160, 29, 2, 3), wave(0, 0, 92, 60, 0.5, 5), wave(0, 8, 60, 67, 0.8, 7), wave(0, 26, 88, 74, 0.8, 7), wave(0, 4, 48, 82, 0.8, 5), wave(0, 84, 160, 68, -9, 1), wave(2, 90, 158, 74, -7, 1), wave(2, 84, 160, 83, -4, 1), [0, [115, 60, 119, 24, 131, 24, 135, 60]], [1, [118, 34, 132, 34]], [1, [117, 46, 133, 46]], [0, [115, 24, 135, 24]], [0, [120, 24, 120, 15, 130, 15, 130, 24]], [0, [118, 15, 125, 8, 132, 15, 118, 15]], [0, [125, 8, 125, 4]], [0, [125, 60, 125, 54, 128, 54, 128, 60]], [0, [40, 38, 44, 35, 47, 38, 50, 35, 54, 38]], [0, [62, 44, 65, 42, 67, 44, 69, 42, 72, 44]]] },
  { n: 2, type: 'Medium', move: 'Follow', sec: 3, words: 'Ines climbs the stairs with a lamp.', lines: [[2, [14, 84, 40, 84, 40, 70, 66, 70, 66, 56, 92, 56, 92, 42, 118, 42]], [0, [0, 88, 27, 88, 27, 74, 53, 74, 53, 60, 79, 60, 79, 46, 105, 46, 105, 32, 140, 32]], [0, [62, 26, 58, 21, 62, 15, 69, 16, 71, 22, 67, 27, 62, 26]], [1, [65, 29, 63, 44]], [0, [64, 33, 76, 36, 82, 31]], [0, [62, 45, 56, 58]], [0, [64, 45, 71, 51, 70, 59]], [0, [80, 31, 85, 31, 86, 39, 79, 39, 80, 31]], [0, [92, 28, 98, 25]], [0, [93, 35, 100, 35]]] },
  { n: 3, type: 'Detail', move: 'Push in', sec: 2, words: 'Her hand turns the old switch. Nothing.', lines: [[0, [56, 14, 104, 14, 104, 76, 56, 76, 56, 14]], [2, [62, 46, 98, 46]], [0, [80, 30, 90, 36, 90, 50, 80, 56, 70, 50, 70, 36, 80, 30]], [1, [80, 34, 80, 50]], [0, [160, 84, 124, 70, 100, 58, 88, 54]], [0, [160, 62, 130, 52, 106, 42, 92, 41, 90, 45, 100, 49]], [0, [100, 49, 90, 50, 89, 54]]] },
  { n: 4, type: 'Close', move: 'Still', sec: 5, words: 'She lifts the lamp to the great lens. Light.', lines: [[0, [40, 6, 26, 26, 24, 50, 32, 72, 44, 86]], [0, [44, 10, 60, 16, 64, 30, 62, 40, 70, 50, 63, 54, 64, 64, 54, 72, 50, 86]], [1, [54, 36, 60, 35]], [0, [52, 31, 61, 30]], [2, [108, 8, 96, 30, 96, 60, 108, 84]], [0, [118, 6, 106, 30, 106, 60, 118, 86]], [0, [132, 4, 122, 30, 122, 60, 132, 88]], [0, [88, 44, 74, 44]], [0, [90, 34, 78, 28]], [0, [90, 54, 78, 60]]] },
] }
const PEN = [[1.1, '#1b1b1b', 1], [3.4, '#1b1b1b', 1], [9, '#8f9090', 0.45]]
const pathOf = p => { let d = `M${p[0]} ${p[1]}`; for (let i = 2; i < p.length - 2; i += 2) d += p.length < 26 ? `L${p[i]} ${p[i + 1]}` : `Q${p[i]} ${p[i + 1]} ${(p[i] + p[i + 2]) / 2} ${(p[i + 1] + p[i + 3]) / 2}`; return d + `L${p.at(-2)} ${p.at(-1)}` }
const Frame = ({ lines, w, live, ...rest }) => <Draw w={w} h={Math.round(w * 9 / 16)} view={[160, 90]} bg="#f7f5ee" {...rest}>{[...lines, ...(live ? [live] : [])].map(([p, pts], i) => <Path key={i} d={pathOf(pts)} stroke={PEN[p][1]} strokeW={PEN[p][0]} opacity={PEN[p][2]} />)}</Draw>
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export default function Storyboard() {
  const shots = useRecords('./shots', { sort: 'n' })
  const [openId, setOpenId] = useSaved('open', 's1')
  const [pen, setPen] = useState(0)
  const [live, setLive] = useState(null)
  const [play, setPlay] = useState(null)
  const slim = screen.narrow, total = shots.reduce((a, s) => a + s.sec, 0)
  useInterval(() => setPlay(play + 0.1 >= total ? null : play + 0.1), play === null ? null : 100)
  let left = play ?? 0; const running = play === null ? null : shots.find(s => { if (left < s.sec) return true; left -= s.sec; return false })
  const s = running ?? shots.get(openId) ?? shots[0]
  const add = () => { const n = (s?.n ?? 0) + 1; shots.forEach(q => { if (q.n >= n) shots.put(q.id, { n: q.n + 1 }) }); setOpenId(shots.add({ n, type: 'Medium', move: 'Still', sec: 3, words: '', lines: [] })) }
  if (!s) return <Page title="Storyboard"><Empty icon="film" title="No shots yet" action={<Button kind="primary" onPress={add}>Draw the first</Button>} /></Page>
  const at = shots.findIndex(q => q.id === s.id), save = f => shots.put(s.id, f), w = slim ? screen.width : 760
  const swap = d => { const o = shots[at + d]; if (o) { shots.put(s.id, { n: o.n }); shots.put(o.id, { n: s.n }) } }
  const draw = e => {
    const x = Math.round(e.x / e.w * 1600) / 10, y = Math.round(e.y / e.h * 900) / 10
    if (e.phase === 'start') setLive([pen, [x, y]])
    else if (e.phase === 'move') setLive(l => l && (Math.hypot(l[1].at(-2) - x, l[1].at(-1) - y) > 1.4 ? [l[0], [...l[1], x, y]] : l))
    else { if (live) save({ lines: [...s.lines, [live[0], [...live[1], x, y]]] }); setLive(null) }
  }
  const strip = (
    <Scroll dir="x" gap={slim ? 10 : 14} pad={slim ? [16, 0] : [40, 0]}>
      {shots.length > 120 && <Text color="muted">The first 120 of {shots.length}</Text>}{shots.slice(0, 120).map(q => <Col key={q.id} w={slim ? 124 : 176} gap={6} label={`Shot ${q.n}`} onPress={() => { setPlay(null); setOpenId(q.id) }}>
        <Col w="fill" border={q.id === s.id ? 'accent' : 'bg'} borderW={3}><Frame lines={q.lines} w={slim ? 118 : 170} /></Col>
        <Row w="fill" gap={6}><Text size="sm" weight={600} color={q.id === s.id ? 'accent' : 'text'}>{q.n}</Text><Text size="sm" color="muted" grow lines={1}>{q.type}</Text><Text size="sm" color="muted">{`${q.sec}s`}</Text></Row>
      </Col>)}
      <Col w={slim ? 90 : 120} h={slim ? 72 : 102} border="line" align="center" justify="center" label="Add a shot after this one" onPress={add}><Icon name="plus" color="muted" /></Col>
    </Scroll>
  )
  const time = <Row w="fill" h={10} gap={2}>{shots.slice(0, 120).map(q => <Col key={q.id} grow={q.sec} h={q.id === s.id ? 10 : 5} bg={q.id === s.id ? 'accent' : 'line'} motion="smooth" label={`Shot ${q.n}, ${q.sec} seconds`} onPress={() => { setPlay(null); setOpenId(q.id) }} />)}</Row>
  const pens = <Row gap={6}>{['Line', 'Brush', 'Wash'].map((n, i) => <Button key={n} kind={pen === i ? 'primary' : 'plain'} onPress={() => setPen(i)}>{n}</Button>)}<Button kind="quiet" icon="undo" label="Undo last stroke" off={!s.lines.length} onPress={() => save({ lines: s.lines.slice(0, -1) })} /></Row>
  const big = <Col w="hug" gap={12}><Frame lines={s.lines} live={live} w={w} label="Frame. Draw here" cursor="crosshair" onDrag={draw} />{!slim && time}{!slim && <Row w="fill">{pens}<Space /><Button icon="arrow-left" label="Earlier" kind="quiet" off={!at} onPress={() => swap(-1)} /><Button icon="arrow-right" label="Later" kind="quiet" off={at === shots.length - 1} onPress={() => swap(1)} /><Button icon="trash" label="Delete shot" kind="quiet" onPress={() => shots.remove(s.id)} /></Row>}</Col>
  const Pick = ({ list, k }) => <Row w="fill" gap={slim ? 12 : 14} wrap>{list.map(t => <Text key={t} size={slim ? 15 : 16} weight={s[k] === t ? 600 : 400} color={s[k] === t ? 'accent' : 'muted'} onPress={() => save({ [k]: t })}>{t}</Text>)}</Row>
  const facts = (
    <Col grow={!slim} w={slim ? 'fill' : undefined} gap={slim ? 16 : 24}>
      <Row w="fill" align="end"><Text font="title" size={slim ? 64 : 120} weight={600} leading={0.82}>{String(s.n).padStart(2, '0')}</Text><Space /><Col gap={0} align="end"><Text weight={600} size={18}>{play === null ? clock(total) : `${clock(play)} / ${clock(total)}`}</Text><Text size="sm" color="muted">{`${shots.length} shots`}</Text></Col></Row>
      <Entry lines={3} value={s.words} label="What happens" placeholder="What happens in this shot?" size={slim ? 18 : 21} onChange={words => save({ words })} />
      <Pick list={TYPES} k="type" /><Pick list={MOVES} k="move" />
      <Row w="fill" gap={12}><Stepper value={s.sec} min={1} max={30} onChange={sec => save({ sec })} /><Text color="muted" grow>seconds</Text><Button kind="primary" icon={play === null ? 'play' : 'stop'} onPress={() => setPlay(play === null ? 0 : null)}>{play === null ? 'Play all' : 'Stop'}</Button></Row>
    </Col>
  )
  if (slim) return <Col w="fill" gap={16} pad={[0, 0, 24, 0]}>{big}<Col pad={[16, 0]} gap={16}>{time}<Row w="fill">{pens}<Space /><Button icon="trash" label="Delete shot" kind="quiet" onPress={() => shots.remove(s.id)} /></Row>{facts}</Col>{strip}</Col>
  return <Col w="fill" minH={screen.height} justify="between" gap={24} pad={[0, 36]}><Row w="fill" gap={44} pad={[40, 0]} align="start">{big}{facts}</Row>{strip}</Col>
}
