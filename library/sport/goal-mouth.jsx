export const page = { title: 'Goalmouth', icon: 'shield', about: 'Where the penalties go, and which ones you save', style: {
  colors: { bg: '#0b1d2e', surface: '#102a43', raised: '#18395a', line: '#35587d', text: '#ffffff', muted: '#a9c1d9', accent: '#c6ff3d', onAccent: '#122000', bad: '#ff6b57' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { md: 15 }, radius: { control: 4, card: 4 } } }
export const samples = { './shots': [[0.08, 0.86, 'goal', 'Right'], [0.14, 0.7, 'saved', 'Right'], [0.9, 0.9, 'goal', 'Right'], [0.86, 0.62, 'saved', 'Left'], [0.5, 0.4, 'goal', 'Right'], [0.06, 0.24, 'goal', 'Right'], [0.2, 0.92, 'saved', 'Right'], [0.12, 0.8, 'goal', 'Right'], [0.93, 0.18, 'goal', 'Left'], [0.78, 0.84, 'saved', 'Left'], [0.1, 0.6, 'goal', 'Right'], [0.88, 0.74, 'goal', 'Left'], [0.55, 0.85, 'saved', 'Right'], [0.17, 0.95, 'goal', 'Right'], [0.95, 0.5, 'goal', 'Left'], [0.24, 0.55, 'saved', 'Right']].map(([x, y, end, foot]) => ({ x, y, end, foot })) }
const NAMES = [['top left', 'top middle', 'top right'], ['low left', 'low middle', 'low right']]

export default function Goalmouth() {
  const all = useRecords('./shots')
  const [foot, setFoot] = useState('All')
  const [end, setEnd] = useState('goal')
  const [last, setLast] = useState(null)
  const small = screen.narrow, shots = foot === 'All' ? all : all.where({ foot }), saved = shots.filter(s => s.end === 'saved').length
  const cell = s => [s.y < 0.5 ? 0 : 1, Math.min(2, Math.floor(s.x * 3))]
  const zones = [0, 1].map(r => [0, 1, 2].map(c => { const l = shots.filter(s => { const [a, b] = cell(s); return a === r && b === c }); return { n: l.length, saved: l.filter(s => s.end === 'saved').length } }))
  const flat = zones.flatMap((r, i) => r.map((z, j) => ({ ...z, name: NAMES[i][j] }))), often = [...flat].sort((a, b) => b.n - a.n)[0], sides = [0, 1, 2].map(c => zones[0][c].n + zones[1][c].n)
  const W = small ? screen.width - 24 : Math.min(1120, screen.width - 80), H = W * (small ? 0.62 : 0.42), post = small ? 8 : 14, L = small ? 20 : 60, gw = W - 2 * L, gh = H - (small ? 34 : 56), top = small ? 14 : 24
  const add = e => {
    const px = e.x / e.w * W, py = e.y / e.h * H, x = (px - L) / gw, y = (py - top) / gh
    const hit = all.find(s => foot === 'All' || s.foot === foot ? Math.hypot(L + s.x * gw - px, top + s.y * gh - py) < 13 : false)
    if (hit) return setLast(hit.id)
    if (x < 0 || x > 1 || y < 0 || y > 1) return
    setLast(all.add({ x, y, end, foot: foot === 'All' ? 'Right' : foot }))
  }
  const pick = all.get(last)
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" pad={small ? [12, 20] : [40, 36]} gap={small ? 20 : 24}>
      <Row w={W} align="end" gap={20} wrap={small}>
        <Row grow={!small} align="end" gap={14}><Text size={small ? 80 : 128} weight={700} leading={0.9} track={-5}>{shots.length ? Math.round(saved / shots.length * 100) : 0}<Text size={small ? 32 : 48} color="muted">%</Text></Text><Text color="muted" maxW={210}>{`saved, ${saved} of ${shots.length} ${foot === 'All' ? 'penalties' : `from the ${foot.toLowerCase()} foot`}`}</Text></Row>
        <Choice value={foot} options={['All', 'Left', 'Right']} onChange={v => { setFoot(v); setLast(null) }} />
      </Row>
      <Draw w={W} h={H} label="Goal. Tap where the ball went" cursor="crosshair" onPress={add}>
        <Rect x={0} y={top + gh} w={W} h={H - top - gh} fill="#2f6b34" />
        <Path d={Array.from({ length: Math.floor(gw / 22) + 1 }, (_, i) => `M${L + i * gw / Math.floor(gw / 22)} ${top}v${gh}`).join('') + Array.from({ length: Math.floor(gh / 22) + 1 }, (_, i) => `M${L} ${top + i * gh / Math.floor(gh / 22)}h${gw}`).join('')} stroke="line" strokeW={1} opacity={0.55} />
        {zones.flatMap((r, i) => r.map((z, j) => z.n > 0 && <Rect key={`${i}${j}`} x={L + j * gw / 3} y={top + i * gh / 2} w={gw / 3} h={gh / 2} fill="bad" opacity={(z.n - z.saved) / Math.max(1, shots.length) * 1.5} />))}
        {zones.flatMap((r, i) => r.map((z, j) => <Label key={`t${i}${j}`} x={L + (j + 0.5) * gw / 3} y={top + i * gh / 2 + (small ? 16 : 26)} anchor="center" base="middle" size={small ? 13 : 20} weight={700} color="#ffffff" opacity={0.9}>{z.n ? `${z.saved} of ${z.n}` : ''}</Label>))}
        {shots.map(s => <Fragment key={s.id}>
          {s.id === last && <Circle cx={L + s.x * gw} cy={top + s.y * gh} r={small ? 13 : 17} stroke="#ffffff" strokeW={2} />}
          <Circle cx={L + s.x * gw} cy={top + s.y * gh} r={small ? 8 : 11} fill={s.end === 'saved' ? 'accent' : 'bad'} stroke="bg" strokeW={2} motion="smooth" />
          {s.end === 'saved' && <Line x1={L + s.x * gw - 4} x2={L + s.x * gw + 4} y1={top + s.y * gh} y2={top + s.y * gh} stroke="#122000" strokeW={2.5} />}</Fragment>)}
        <Path d={`M${L - post / 2} ${top + gh}V${top - post / 2}H${L + gw + post / 2}V${top + gh}`} stroke="#ffffff" strokeW={post} cap="butt" />
      </Draw>
      <Row w={W} gap={small ? 14 : 28} wrap={small} align="center">
        <Row gap={8}><Text color="muted">Next one is a</Text><Choice value={end} options={[{ value: 'goal', label: 'goal' }, { value: 'saved', label: 'save' }]} onChange={setEnd} /></Row>
        <Text grow={!small} w={small ? '100%' : undefined}>{shots.length ? `Most go ${often.name}, ${often.n} of ${shots.length}. Dive ${sides[0] >= sides[2] ? 'left' : 'right'}.` : 'Tap in the goal where the ball went.'}</Text>
        {pick
          ? <Row gap={8}><Button size="sm" onPress={() => all.put(pick.id, { end: pick.end === 'goal' ? 'saved' : 'goal' })}>{pick.end === 'goal' ? 'It was saved' : 'It went in'}</Button><Button size="sm" onPress={() => all.put(pick.id, { foot: pick.foot === 'Left' ? 'Right' : 'Left' })}>{`${pick.foot} foot`}</Button><Button size="sm" kind="quiet" icon="trash" label="Remove shot" onPress={() => all.remove(pick.id)} /></Row>
          : <Text size="sm" color="muted">Tap a ball to change it.</Text>}
      </Row>
    </Col>
  )
}
