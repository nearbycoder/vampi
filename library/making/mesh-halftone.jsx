export const page = { title: 'Mesh and halftone', icon: 'drop', about: 'Which dots a screen can hold, under the loupe', style: {
  dark: false, colors: { bg: '#ffd84d', surface: '#fff6d0', raised: '#ffe88f', line: '#c9a200', text: '#1c1433', muted: '#5a4b52', accent: '#d8174f', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'black' }, radius: { control: 0, card: 0 }, line: 2 } }
const MESH = [43, 55, 62, 77, 90, 100, 120, 140, 165], INKS = ['#24158a', '#0b6b4f', '#1c1433', '#c2185b']

export default function MeshHalftone() {
  const n = screen.narrow, [lpi, setLpi] = useSaved('lines', 45), [mesh, setMesh] = useSaved('mesh', 77), [angle, setAngle] = useSaved('angle', 22.5), [ink, setInk] = useSaved('ink', INKS[0]), [lamp, setLamp] = useSaved('lamp', [.36, .26]), [threads, setThreads] = useSaved('threads', true)
  const W = screen.width, H = n ? 400 : screen.height, u = n ? 44 : 58, cell = 25.4 / lpi, pitch = 10 / mesh
  // A dot stands if it is two threads wide on every side: any smaller and it falls between them.
  const least = Math.PI * pitch * pitch / (cell * cell), ratio = mesh * 2.54 / lpi, need = MESH.find(m => m * 2.54 >= 4.5 * lpi)
  const [cx, cy, R] = n ? [W / 2, 190, 140] : [W * .37, H * .49, Math.min(H * .37, W * .27)]

  // A ball lit from where you drag the lamp, with its shadow on the floor: how much ink each place wants, 0 to 1.
  const tone = (x, y) => {
    const X = (x - cx) / R, Y = (y - cy) / R, q = X * X + Y * Y, lx = (lamp[0] * W - cx) / R, ly = (lamp[1] * H - cy) / R
    if (q < 1) { const z = Math.sqrt(1 - q), k = Math.hypot(lx, ly, 1.1), d = (X * lx + Y * ly + z * 1.1) / k; return Math.max(.015, Math.min(.96, .95 - .95 * Math.max(0, d) ** .8)) }
    const s = Math.hypot((X + lx * .35) / 1.15, (Y - 1.02 + ly * .06) / .3)
    return Y > .3 ? .8 * Math.max(0, 1.15 - s) : 0
  }
  const drawn = useMemo(() => {
    const a = angle * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), step = cell * u, far = Math.ceil(Math.hypot(W, H) / 2 / step) + 1, kept = [], lost = []
    for (let i = -far; i <= far; i++) for (let j = -far; j <= far; j++) {
      const x = W / 2 + (i * c - j * s) * step, y = H / 2 + (i * s + j * c) * step
      if (x < -step || y < -step || x > W + step || y > H + step) continue
      const p = tone(x, y); if (p < .008) continue
      const r = step * Math.min(.72, Math.sqrt(p / Math.PI)), d = `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0`
      ;(p < least ? lost : kept).push(d)
    }
    return { kept: kept.join(''), lost: lost.join(''), share: lost.length / Math.max(1, lost.length + kept.length) }
  }, [lpi, mesh, angle, lamp, W, H])
  const weave = useMemo(() => { const g = pitch * u; return Array.from({ length: Math.ceil(W / g) }, (_, i) => `M${(i * g).toFixed(1)} 0V${H}`).join('') + Array.from({ length: Math.ceil(H / g) }, (_, i) => `M0 ${(i * g).toFixed(1)}H${W}`).join('') }, [mesh, W, H])
  const off = Math.min(angle % 45, 45 - angle % 45), move = e => setLamp([Math.max(0, Math.min(1, e.x / e.w)), Math.max(0, Math.min(1, e.y / e.h))])
  const verdict = ratio >= 4.5 ? 'It will hold' : ratio >= 3.5 ? 'Just about' : 'Mesh too coarse'
  const Line_ = ({ l, v, children }) => <Col w="fill" gap={6}><Row w="fill"><Text grow>{l}</Text><Text weight={700}>{v}</Text></Row>{children}</Col>

  const panel = (
    <Col w={n ? 'fill' : 330} gap={16} pad={n ? [16, 18] : 22} bg="surface" border={n ? undefined : 'text'} borderW={2}>
      <Text font="black" size={36} leading={1}>{verdict}</Text>
      <Text leading={1.5}>{ratio.toFixed(1)} threads to each line of dots. {ratio >= 4.5 ? `Dots under ${Math.round(least * 100)}% still fall through.` : need ? `Rule of thumb: 4.5 or more, so mesh ${need}.` : 'No mesh here is fine enough; use fewer lines.'} <Text color="accent" weight={700}>The red ones, {Math.round(drawn.share * 100)}% of all, will be lost.</Text></Text>
      <Line_ l="Lines to the inch" v={lpi}><Slider label="Lines to the inch" value={lpi} min={20} max={75} step={5} onChange={setLpi} /></Line_>
      <Line_ l="Threads to the cm" v={`${mesh}, ${Math.round(mesh * 2.54)} an inch`}>
        <Row w="fill" gap={4}>{MESH.map(m => <Col key={m} grow h={36} align="center" justify="center" bg={m === mesh ? 'text' : 'raised'} onPress={() => setMesh(m)} label={`Mesh ${m}`}><Text size={12} weight={700} color={m === mesh ? 'surface' : 'text'}>{m}</Text></Col>)}</Row></Line_>
      <Line_ l="Angle" v={`${angle}°`}><Slider label="Angle" value={angle} min={0} max={90} step={2.5} onChange={setAngle} /></Line_>
      <Text size={14} color={off < 7 ? 'accent' : 'muted'} leading={1.45}>{off < 7 ? 'So near to the run of the threads, or to their diagonal, you may see a pattern of bands. 22.5° is the usual way out.' : 'Well away from the threads: little risk of bands.'}</Text>
      <Row w="fill" gap={8} wrap>{INKS.map(c => <Col key={c} w={34} h={34} bg={c} border={c === ink ? 'accent' : 'surface'} borderW={4} onPress={() => setInk(c)} label={`Ink ${INKS.indexOf(c) + 1}`} />)}<Space /><Row gap={8}><Text>Threads</Text><Switch label="Show the threads" checked={threads} onChange={setThreads} /></Row></Row>
    </Col>)
  return (
    <Stack w="fill" minH={screen.height}>
      <Col w="fill" gap={0}>
        <Draw w={W} h={H} label="The print, many times as large. Drag the light" cursor="grab" onDrag={move} onPress={move}>
          <Path d={drawn.kept} fill={ink} /><Path d={drawn.lost} fill="accent" />
          {threads && <Path d={weave} stroke="#fff6d0" strokeW={1.5} opacity={.42} />}
          <Circle cx={lamp[0] * W} cy={lamp[1] * H} r={15} fill="#fff6d0" stroke="text" strokeW={3} />
          <Path d={`M${n ? 16 : 40} ${H - 30}v10h${5 * u}v-10`} stroke="text" strokeW={3} /><Rect x={(n ? 16 : 40) + 8} y={H - 54} w={52} h={24} fill="bg" /><Label x={(n ? 16 : 40) + 14} y={H - 36} size={15} weight={700}>5 mm</Label>
        </Draw>
        {n && panel}
      </Col>
      {!n && <Col x={W - 370} y={40} w={330}>{panel}</Col>}
    </Stack>
  )
}
