export const page = { title: 'Picture wall', icon: 'image', about: 'Hang the frames here first, then measure once', style: {
  dark: true, colors: { bg: '#2b4439', surface: '#365346', raised: '#426153', line: '#6b8a7a', text: '#f4efdf', muted: '#b9cabd', accent: '#e8c266', onAccent: '#22352c' },
  fonts: { body: 'sans', title: 'didone' }, radius: { control: 4, card: 4 } } }
// Sizes and places in centimetres from the left end of the wall and up from the floor, to the middle of the frame.
export const samples = { './frames': [
  { w: 70, h: 50, x: 118, y: 158, art: 0, wood: 0, name: 'Hills' }, { w: 40, h: 50, x: 188, y: 164, art: 1, wood: 1, name: 'Vase' }, { w: 30, h: 40, x: 60, y: 160, art: 2, wood: 2, name: 'Moon' }, { w: 50, h: 70, x: 247, y: 154, art: 3, wood: 0, name: 'Sails' }, { w: 30, h: 30, x: 176, y: 115, art: 4, wood: 2, name: 'Tile' }] }
const WOODS = ['#d6a94a', '#1f1a17', '#b98a5e', '#f1ece0'], SIZES = [[30, 40], [40, 50], [50, 70], [70, 50], [30, 30], [70, 100], [100, 70]], ROOM = [320, 250]
const ART = [
  '#e9d9b8|M0 62Q30 38 58 60T100 50V100H0Z#7f9a86|M0 78Q40 58 100 76V100H0Z#38594b|M70 26a9 9 0 1 0 .1 0Z#d8743f', '#f0e2d6|M36 54H64L58 90H42Z#b5553a|M50 54Q30 40 34 16Q48 28 50 54Q56 26 70 20Q70 42 50 54Z#466b52|M0 90H100V100H0Z#c9a98c',
  '#22314a|M50 22a24 24 0 1 0 .1 0Z#f0e3c0|M0 80Q50 66 100 80V100H0Z#101a2b', '#dfe8ea|M48 14V74H18Z#c94f36|M54 26V74H80Z#f3f1ea|M12 78H88Q80 90 66 90H30Q18 90 12 78Z#2c3f57|M0 90H100V100H0Z#8fb0bb', '#f2ead6|M0 0H50A50 50 0 0 1 0 50Z#2d5a8a|M100 100H50A50 50 0 0 1 100 50Z#2d5a8a|M50 30L70 50L50 70L30 50Z#d9a13b']
const scaled = (d, x, y, w, h) => { let k = 0, arc = 0, rel = false; return d.replace(/[A-Za-z]|-?[\d.]+/g, t => { // moves a path drawn on 100 by 100 into its frame
  if (/[A-Za-z]/.test(t)) { k = t === 'V' ? 1 : 0; arc = /a/i.test(t) ? 1 : 0; rel = t === 'a'; return t }
  if (arc) { const i = arc++; if (i < 3) return ` ${i === 2 ? t * h / 100 : t * w / 100}`; if (i < 6) return ' ' + t; if (i === 7) arc = 1; return ` ${rel ? t * w / 100 : i === 6 ? x + t * w / 100 : y + t * h / 100}` }
  return ` ${k++ % 2 ? y + t * h / 100 : x + t * w / 100}` }) }

export default function PictureWall() {
  const frames = useRecords('./frames')
  const [id, setId] = useState('s2')
  const [drag, setDrag] = useState(null)
  const [drop, setDrop] = useSaved('drop', 6)
  const list = frames.map(f => drag?.id === f.id ? { ...f, x: drag.x, y: drag.y } : f), one = list.find(f => f.id === id)
  const W = screen.width, H = screen.narrow ? 400 : screen.height - 110, s = Math.min(W / ROOM[0], (H - 8) / (ROOM[1] - 40)), X = x => (W - ROOM[0] * s) / 2 + x * s, Y = y => H - (y - 22) * s
  const over = f => list.some(o => o.id !== f.id && Math.abs(o.x - f.x) < (o.w + f.w) / 2 && Math.abs(o.y - f.y) < (o.h + f.h) / 2)
  // A frame clicks into line with the middles and edges of the others when it comes within two centimetres.
  const snap = (f, x, y) => { const near = (v, half, all) => { for (const o of all) for (const d of [0, half, -half]) if (Math.abs(v + d - o) < 2) return o - d; return Math.round(v) }, rest = frames.filter(o => o.id !== f.id)
    return { x: near(x, f.w / 2, rest.flatMap(o => [o.x, o.x - o.w / 2, o.x + o.w / 2])), y: near(y, f.h / 2, [150, ...rest.flatMap(o => [o.y, o.y - o.h / 2, o.y + o.h / 2])]) } }
  const hold = e => {
    const x = (e.x - X(0)) / s, y = (H - e.y) / s + 22
    if (e.phase === 'end') { if (drag) frames.put(drag.id, { x: drag.x, y: drag.y }); return setDrag(null) }
    if (e.phase === 'move') { if (drag) setDrag({ ...drag, ...snap(frames.get(drag.id), Math.max(10, Math.min(310, x - drag.dx)), Math.max(40, Math.min(230, y - drag.dy))) }); return }
    const hit = [...list].reverse().find(f => Math.abs(f.x - x) < f.w / 2 + 2 && Math.abs(f.y - y) < f.h / 2 + 2)
    setId(hit?.id ?? null); if (hit && e.phase === 'start') setDrag({ id: hit.id, x: hit.x, y: hit.y, dx: x - hit.x, dy: y - hit.y })
  }
  const right = one && list.filter(o => o.id !== one.id && o.x > one.x && Math.abs(o.y - one.y) < (o.h + one.h) / 2).sort((a, b) => a.x - b.x)[0], gap = right && Math.round(right.x - right.w / 2 - one.x - one.w / 2)
  const nail = f => Math.round(f.y + f.h / 2 - drop), change = v => frames.put(one.id, v)
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Draw w="fill" h={H} onDrag={hold} onPress={e => hold({ ...e, phase: 'tap' })} label="The wall" cursor="pointer">
        <Rect x={0} y={0} w={W} h={H} fill={{ from: '#2b4439', to: '#33503f' }} /><Rect x={0} y={Y(36)} w={W} h={H} fill="#e7e2d0" /><Rect x={0} y={Y(36)} w={W} h={3} fill="#c9c3ad" />
        <Line x1={0} x2={W} y1={Y(150)} y2={Y(150)} stroke="line" strokeW={1} dash={[3, 7]} /><Label x={12} y={Y(150) - 7} size={12} color="muted">Eye height, 150 cm</Label>
        {list.map(f => {
          const x = X(f.x - f.w / 2), y = Y(f.y + f.h / 2), w = f.w * s, h = f.h * s, b = Math.max(4, 2.4 * s), m = Math.min(w, h) * 0.13 + b, [paper, ...bits] = ART[f.art].split('|')
          return (
            <Fragment key={f.id}>
              <Rect x={x + 5} y={y + 9} w={w} h={h} fill="#0000003d" /><Rect x={x} y={y} w={w} h={h} fill={WOODS[f.wood]} /><Rect x={x + b} y={y + b} w={w - b * 2} h={h - b * 2} fill="#f8f5ec" /><Rect x={x + m} y={y + m} w={w - m * 2} h={h - m * 2} fill={paper} />
              {bits.map((t, i) => { const [d, c] = t.split('#'); return <Path key={i} d={scaled(d, x + m, y + m, w - m * 2, h - m * 2)} fill={'#' + c} /> })}
              {(f.id === id || over(f)) && <Rect x={x - 4} y={y - 4} w={w + 8} h={h + 8} stroke={over(f) ? '#ff8f6b' : 'accent'} strokeW={2} />}
            </Fragment>
          )
        })}
        {one && <><Path d={`M${X(one.x)} ${Y(nail(one))}V${Y(36)}M${X(0)} ${Y(nail(one))}H${X(one.x)}`} stroke="accent" strokeW={1.2} dash={[4, 4]} /><Circle cx={X(one.x)} cy={Y(nail(one))} r={4.5} fill="accent" /><Label x={X(one.x) + (X(one.x) > W - 64 ? -8 : 8)} y={Y(70)} anchor={X(one.x) > W - 64 ? 'end' : 'start'} size={14} weight={600} color="accent">{`${nail(one)} cm`}</Label><Label x={X(one.x / 2)} y={Y(nail(one)) - 8} anchor="center" size={14} weight={600} color="accent">{`${Math.round(one.x)} cm`}</Label></>}
      </Draw>
      <Row w="fill" grow={screen.narrow ? undefined : 1} gap={screen.narrow ? 14 : 26} pad={screen.narrow ? [16, 18] : [36, 20]} wrap={screen.narrow} align="center" bg="#22352c">
        {one ? <>
          <Col gap={4} w={screen.narrow ? 358 : 290}><Text size={22} font="didone">Nail {nail(one)} cm up, {Math.round(one.x)} cm in</Text><Text size="sm" color={over(one) ? '#ff9d7d' : 'muted'}>{over(one) ? 'It hangs over another frame' : gap !== undefined && gap >= 0 ? `${gap} cm of wall before the next frame` : 'Nothing hangs to its right'}</Text></Col>
          <Select value={`${one.w} × ${one.h}`} options={[...new Set([`${one.w} × ${one.h}`, ...SIZES.map(z => z.join(' × '))])]} onChange={v => { const [w, h] = v.split(' × ').map(Number); change({ w, h }) }} />
          <Row gap={8}>{WOODS.map((c, i) => <Col key={c} w={30} h={30} radius={3} bg={c} border={one.wood === i ? 'accent' : 'line'} borderW={2} label={`Frame colour ${i + 1}`} onPress={() => change({ wood: i })} />)}</Row>
          <Row gap={6}><Button icon="image" label="Other picture" onPress={() => change({ art: (one.art + 1) % 5 })} /><Button kind="quiet" icon="trash" label="Take it down" onPress={() => frames.remove(one.id)} /></Row>
        </> : <Text color="muted" grow minW={240}>{frames.length ? 'Drag the frames. They click into line with each other and with eye height.' : 'A bare wall. Add a frame.'}</Text>}
        {!screen.narrow && <Space />}
        <Row gap={10}><Text size="sm" color="muted">Hook drop, cm</Text><Stepper value={drop} min={0} max={30} onChange={setDrop} /></Row>
        <Button kind="primary" icon="plus" onPress={() => setId(frames.add({ w: 40, h: 50, x: 290, y: 150, art: frames.length % 5, wood: 0 }))}>Frame</Button>
      </Row>
    </Col>
  )
}
