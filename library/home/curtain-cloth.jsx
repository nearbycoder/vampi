export const page = { title: 'Curtain cloth', icon: 'scissors', about: 'From the window to the metres of fabric', style: {
  dark: false, colors: { bg: '#eceeed', surface: '#ffffff', raised: '#dde1df', line: '#c3cac7', text: '#22302f', muted: '#5b6968', accent: '#22302f', onAccent: '#ffffff', bad: '#a8321f' },
  fonts: { body: 'sans', title: 'serif' }, radius: { control: 3, card: 0 }, sizes: { sm: 13, md: 15, lg: 18 } } }
// The cloth: ground, second and third colour, how it is woven, width of the roll, repeat, price of a metre.
const CLOTH = { 'Mustard linen': ['#d9a441', '#c08d2f', '#e9bd68', 'plain', 140, 0, 34], 'Blue ticking': ['#f2efe6', '#34557d', '#34557d', 'stripe', 137, 0, 22], 'Red gingham': ['#f7f1ea', '#c8483d', '#c8483d', 'check', 150, 8, 18], 'Willow sprig': ['#e8e6d6', '#56775a', '#b5654a', 'sprig', 137, 32, 48], 'Night velvet': ['#26304a', '#1b2338', '#3a466a', 'plain', 145, 0, 62], 'Rose dot': ['#e8b9b0', '#fff6f0', '#fff6f0', 'dot', 140, 16, 26] }
const HEADS = { 'Pencil pleat': [2, 8], 'Tab top': [1.5, 12], Eyelet: [2, 15], 'Pinch pleat': [2.4, 12] }, m = cm => (cm / 100).toFixed(2)

// Draws the cloth into a box, folds and all. n is the number of folds.
function Hang({ x, y, w, h, cloth, n, s }) {
  const [a, b, c, kind] = CLOTH[cloth], f = w / n, marks = []
  if (kind === 'stripe') for (let i = 0; i < n * 3; i++) marks.push(<Rect key={i} x={x + (i + 0.3) * f / 3} y={y} w={f / 9} h={h} fill={b} />)
  if (kind === 'check') { for (let i = 0; i < n * 2; i++) marks.push(<Rect key={i} x={x + i * f / 2} y={y} w={f / 4} h={h} fill={b} opacity={0.45} />); for (let v = 0; v < h; v += f / 2) marks.push(<Rect key={'v' + v} x={x} y={y + v} w={w} h={Math.min(f / 4, h - v)} fill={b} opacity={0.45} />) }
  if (kind === 'dot' || kind === 'sprig') { const step = Math.max(16, (kind === 'dot' ? 9 : 16) * s); for (let r = 0; r * step < h - 8; r++) for (let i = 0; i < Math.floor(w / step); i++) { const u = x + (i + 0.5 + (r % 2 ? 0.25 : -0.12)) * w / Math.floor(w / step), v = y + r * step + step / 2, q = step * 0.2
    marks.push(kind === 'dot' ? <Circle key={r + '-' + i} cx={u} cy={v} r={q * 0.8} fill={b} /> : <Fragment key={r + '-' + i}><Path d={`M${u} ${v + q * 1.6}Q${u - q} ${v} ${u + q * 0.4} ${v - q * 1.4}M${u - q * 0.3} ${v + q * 0.5}q${-q * 1.6} ${-q * 0.3} ${-q * 1.5} ${-q * 1.4}M${u} ${v}q${q * 1.5} ${-q * 0.1} ${q * 1.7} ${-q}`} stroke={b} strokeW={1.6} /><Circle cx={u + q * 0.4} cy={v - q * 1.5} r={q * 0.42} fill={c} /></Fragment>) } }
  return <><Rect x={x} y={y} w={w} h={h} fill={a} />{marks}{Array.from({ length: n }, (_, i) => <Fragment key={'f' + i}><Rect x={x + i * f} y={y} w={f * 0.42} h={h} fill={{ from: '#00000030', to: '#00000000', angle: 90 }} /><Rect x={x + (i + 0.55) * f} y={y} w={f * 0.3} h={h} fill={{ from: '#ffffff00', via: '#ffffff30', to: '#ffffff00', angle: 90 }} /></Fragment>)}</>
}

export default function CurtainCloth() {
  const [win, setWin] = useSaved('win', { track: 220, drop: 235, pair: true, head: 'Pencil pleat', hem: 15 })
  const [cloth, setCloth] = useSaved('cloth', 'Willow sprig')
  const [open, setOpen] = useState(0.62)
  const [lining, setLining] = useSaved('lining', true)
  const [full, top] = HEADS[win.head], [, , , , roll, repeat, price] = CLOTH[cloth], set = v => setWin({ ...win, ...v })
  // Every width is cut long enough to match the pattern at the seams: rounded up to whole repeats.
  const flat = win.track * full + (win.pair ? 4 : 2) * 5, widths = Math.max(win.pair ? 2 : 1, Math.ceil(flat / (roll - 3))), cut0 = win.drop + win.hem + top, cut = repeat ? Math.ceil(cut0 / repeat) * repeat : cut0, metres = Math.ceil(widths * cut / 10) / 10, waste = Math.round(widths * (cut - cut0)), linings = Math.ceil(widths * (win.drop + 8) / 10) / 10
  const wide = screen.narrow ? screen.width : screen.width - 400, high = screen.narrow ? 400 : screen.height
  const view = (
    <Draw w={wide} h={high} label="The window with its curtains" cursor="ew-resize" onPress={e => setOpen(Math.max(0, Math.min(1, Math.abs(e.x / e.w - 0.5) * 2.4)))} onDrag={e => setOpen(Math.max(0, Math.min(1, Math.abs(e.x / e.w - 0.5) * 2.4)))}>
      {(() => {
        const s = Math.min((wide - 70) / (win.track + 24), (high - 90) / (win.drop + 24)), W = win.track * s, H = win.drop * s, x = (wide - W) / 2, y = high - H - 34, half = W / (win.pair ? 2 : 1), w = half * (1 - open * 0.68), n = Math.max(4, Math.round(win.track * (win.pair ? 0.5 : 1) / 11)), wx = x + W * 0.1, ww = W * 0.8, wh = H * 0.72, wy = y + 14
        return (
          <>
            <Rect x={0} y={0} w={wide} h={high} fill="#dfe3e0" /><Rect x={0} y={high - 26} w={wide} h={26} fill="#b99c78" />
            <Rect x={wx} y={wy} w={ww} h={wh} fill={{ from: '#bcd6e4', to: '#e9f1ec' }} stroke="#ffffff" strokeW={10} /><Path d={`M${wx} ${wy + wh * 0.78}Q${wx + ww * 0.3} ${wy + wh * 0.62} ${wx + ww * 0.55} ${wy + wh * 0.76}T${wx + ww} ${wy + wh * 0.7}V${wy + wh}H${wx}Z`} fill="#8fae8e" /><Path d={`M${wx + ww / 2} ${wy}V${wy + wh}M${wx} ${wy + wh * 0.4}H${wx + ww}`} stroke="#ffffff" strokeW={7} /><Rect x={wx - 12} y={wy + wh} w={ww + 24} h={9} fill="#ffffff" />
            <Hang x={x} y={y} w={w} h={H} cloth={cloth} n={n} s={s} />{win.pair && <Hang x={x + W - w} y={y} w={w} h={H} cloth={cloth} n={n} s={s} />}
            <Rect x={x - 14} y={y - 9} w={W + 28} h={8} r={4} fill="#4a3a2a" /><Circle cx={x - 16} cy={y - 5} r={8} fill="#4a3a2a" /><Circle cx={x + W + 16} cy={y - 5} r={8} fill="#4a3a2a" />
            <Label x={wide / 2} y={y - 20} anchor="center" size={14} weight={600}>{`${win.track} cm`}</Label>
          </>
        )
      })()}
    </Draw>
  )
  const Flow = screen.narrow ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} align="stretch">
      {view}
      <Col w={screen.narrow ? 'fill' : 400} gap={screen.narrow ? 20 : 22} pad={screen.narrow ? [16, 22] : [36, 34]} bg="surface">
        <Col gap={4}><Text size={64} font="serif" weight={400} leading={1} track={-1.5}>{metres.toFixed(1)} m</Text><Text size="lg">of {cloth.toLowerCase()}, €{Math.round(metres * price)}{lining ? `, and ${linings.toFixed(1)} m of lining` : ''}</Text></Col>
        <Grid cols={3} gap={8}>{Object.keys(CLOTH).map(k => <Col key={k} gap={5} onPress={() => setCloth(k)} label={k}><Draw w="fill" h={62}>{({ w }) => <><Hang x={0} y={0} w={w} h={62} cloth={k} n={5} s={1.1} />{k === cloth && <Rect x={1.5} y={1.5} w={w - 3} h={59} stroke="text" strokeW={3} />}</>}</Draw><Text size="sm" weight={k === cloth ? 600 : 400} lines={1}>{k}</Text></Col>)}</Grid>
        <Col w="fill" gap={9}>
          {[['track', 'Rail, cm', 60, 600, 5], ['drop', 'Rail to hem, cm', 60, 350, 1], ['hem', 'Hem, cm', 4, 30, 1]].map(([k, l, min, max, step]) => <Row key={k} w="fill"><Text grow>{l}</Text><Stepper value={win[k]} min={min} max={max} step={step} onChange={v => set({ [k]: v })} /></Row>)}
          <Row w="fill"><Text grow>Heading</Text><Select value={win.head} options={Object.keys(HEADS)} onChange={head => set({ head })} /></Row>
          <Row w="fill"><Choice value={win.pair} options={[{ value: true, label: 'A pair' }, { value: false, label: 'One' }]} onChange={pair => set({ pair })} /><Space /><Choice value={lining} options={[{ value: true, label: 'Lined' }, { value: false, label: 'Unlined' }]} onChange={setLining} /></Row>
        </Col>
        <Divider />
        <Text leading={1.5}>Cut {widths} {widths === 1 ? 'length' : 'lengths'} of {m(cut)} m from the {roll} cm roll. {repeat ? `The pattern repeats every ${repeat} cm, which costs ${m(waste)} m.` : 'No pattern to match.'} Turn {win.hem} cm up below and {top} cm over at the top.</Text>
      </Col>
    </Flow>
  )
}
