export const page = { title: 'Strap punch', icon: 'scissors', about: 'A leather belt to size: every hole, fold and stitch', style: {
  dark: false, colors: { bg: '#d3dac4', surface: '#e6ebda', raised: '#c0c9ad', line: '#97a380', text: '#262b1c', muted: '#586046', accent: '#9a4a1c', onAccent: '#fff6ea' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 3, card: 3 }, sizes: { sm: 14, md: 16, lg: 19 } } }
const HIDES = { Cognac: ['#b5672f', '#8f4b1d'], Black: ['#2b2826', '#121110'], Natural: ['#dcb88a', '#b98f5c'], Oxblood: ['#6d2320', '#4a1513'] }
const FOLD = 80, TIP = 110
export const samples = { './people': [{ name: 'Ilse', waist: 840, wide: 30 }, { name: 'Father', waist: 1020, wide: 35 }] }

export default function StrapPunch() {
  const n = screen.narrow, people = useRecords('./people'), [waist, setWaist] = useSaved('waist', 900), [wide, setWide] = useSaved('wide', 35),
    [holes, setHoles] = useSaved('holes', 5), [step, setStep] = useSaved('step', 25), [pitch, setPitch] = useSaved('pitch', 4),
    [round, setRound] = useSaved('stitched', false), [tip, setTip] = useSaved('tip', 'Point'), [hide, setHide] = useSaved('hide', 'Cognac'),
    [name, setName] = useState('')
  // From the bend at the buckle to the middle hole is the size of the waist.
  const total = FOLD + waist + (holes - 1) / 2 * step + TIP,
    marks = Array.from({ length: holes }, (_, i) => FOLD + waist + (i - (holes - 1) / 2) * step), [skin, dark] = HIDES[hide] ?? HIDES.Cognac
  const run = round ? 2 * (total - FOLD - 20) + wide * 2 : 2 * 45 + wide, count = Math.round(run / pitch),
    thread = Math.ceil(run * 4 / 1000 * 10) / 10
  const rows = n ? 5 : 3, W = n ? screen.width : screen.width, inner = W - (n ? 24 : 96), u = inner / (Math.ceil(total / rows / 10) * 10),
    each = inner / u, gap = wide * u + (n ? 46 : 62), H = rows * gap + 14
  const Row_ = r => {
    const from = r * each, x0 = n ? 12 : 48, y = 22 + r * gap, h = wide * u, X = v => x0 + (v - from) * u, end = Math.min(total, from + each),
      last = r === rows - 1, cut = { Point: h * .55, Round: h * .5, Square: h * .12 }[tip] ?? h * .5, out = v => v >= from - .1 && v < from + each
    const shape = last ? `M${X(from)} ${y}H${X(end) - cut}${tip === 'Round' ? `Q${X(end)} ${y} ${X(end)} ${y + h / 2}Q${X(end)} ${y + h} ${X(end) - cut} ${y + h}` : tip === 'Point' ? `L${X(end)} ${y + h / 2}L${X(end) - cut} ${y + h}` : `L${X(end)} ${y + cut}V${y + h - cut}L${X(end) - cut} ${y + h}`}H${X(from)}Z` : `M${X(from)} ${y}H${X(end)}V${y + h}H${X(from)}Z`,
      inset = 4 * u
    const a = round ? Math.max(from, FOLD + 20) : FOLD + 8, b = round ? end - (last ? cut / u + 3 : 0) : FOLD + 53,
      seam = b > a && a >= from - .1 && a < from + each && (round || r === 0)
    return <Fragment key={r}>
      <Path d={shape} fill={skin} /><Path d={`M${X(from)} ${y + 1}H${X(end) - (last ? cut : 0)}M${X(from)} ${y + h - 1}H${X(end) - (last ? cut : 0)}`} stroke={dark} strokeW={2} />
      {seam && <Path d={`M${X(a)} ${y + inset}H${X(b)}M${X(a)} ${y + h - inset}H${X(b)}${!round ? `M${X(b)} ${y + inset}V${y + h - inset}` : ''}`} stroke="#f7ecd2" strokeW={Math.max(1.6, 1.1 * u)} dash={[Math.max(2, pitch * u * .62), Math.max(1.5, pitch * u * .38)]} cap="butt" />}
      {r === 0 && <><Line x1={X(FOLD)} y1={y - 8} x2={X(FOLD)} y2={y + h + 8} stroke="text" strokeW={1.5} dash={[4, 4]} /><Rect x={X(FOLD - 13)} y={y + h / 2 - 2.5 * u} w={26 * u} h={5 * u} r={2.5 * u} fill="bg" /><Label x={X(FOLD)} y={y - 12} anchor="center" size={13} color="muted">fold, slot 26</Label></>}
      {marks.filter(out).map(v => <Fragment key={v}><Circle cx={X(v)} cy={y + h / 2} r={Math.max(3, 2.2 * u)} fill="bg" />{(marks.indexOf(v) === (holes - 1) / 2 || !n) && <Label x={X(v)} y={y + h + 18} anchor="center" size={13} weight={v === FOLD + waist ? 700 : 400} color={v === FOLD + waist ? 'accent' : 'text'}>{v}</Label>}</Fragment>)}
      <Path d={Array.from({ length: Math.floor((end - from) / 50) + 1 }, (_, i) => { const v = (Math.ceil(from / 50) + i) * 50; return v <= end ? `M${X(v)} ${y + h + 3}v${v % 100 ? 4 : 8}` : '' }).join('')} stroke="muted" strokeW={1.2} />
      {r > 0 && !marks.some(v => out(v) && v - from < 45) && <Label x={X(from)} y={y + h + 23} size={13} color="muted">{`from ${Math.round(from)}`}</Label>}
      {last && <Label x={X(end)} y={y - 7} anchor="end" size={13} color="muted">{`cut at ${total}`}</Label>}
    </Fragment>
  }
  return (
    <Col w="fill" minH={screen.height} gap={n ? 18 : 30} pad={[n ? 0 : 0, n ? 18 : 36]} justify="center">
      <Row w="fill" wrap={n} align="end" gap={n ? 4 : 28} pad={[n ? 14 : 48, 0]}>
        <Text size={n ? 54 : 88} weight={600} leading={.95} track={-2}>{total} mm</Text>
        <Text size={18} leading={1.4} grow minW={260}>of leather, {wide} mm wide. {count} stitch holes at {pitch} mm and {thread} m of thread for two needles.</Text>
      </Row>
      <Draw w={W} h={H} label="The belt laid out in rows, from buckle to tip">{Array.from({ length: rows }, (_, r) => Row_(r))}</Draw>
      <Row w="fill" wrap={n} align="start" gap={n ? 20 : 48} pad={[n ? 14 : 48, 0]}>
        <Col grow minW={270} gap={12}>
          <Row w="fill"><Text grow>Waist, over the trousers</Text><Text weight={600}>{(waist / 10).toFixed(0)} cm</Text></Row><Slider label="Waist" value={waist} min={600} max={1400} step={10} onChange={setWaist} />
          <Row w="fill"><Text grow>Holes</Text><Stepper value={holes} min={1} max={9} step={2} onChange={setHoles} /></Row><Row w="fill"><Text grow>Between holes, mm</Text><Stepper value={step} min={15} max={30} step={5} onChange={setStep} /></Row>
        </Col>
        <Col grow minW={270} gap={12}>
          <Row w="fill"><Text grow>Width</Text><Choice value={wide} options={[25, 30, 35, 40].map(v => ({ value: v, label: `${v}` }))} onChange={setWide} /></Row>
          <Row w="fill"><Text grow>Stitch</Text><Choice value={pitch} options={[3, 4, 5].map(v => ({ value: v, label: `${v} mm` }))} onChange={setPitch} /></Row>
          <Row w="fill"><Text grow>Tip</Text><Choice value={tip} options={['Point', 'Round', 'Square']} onChange={setTip} /></Row>
          <Row w="fill"><Text grow>Stitched all round</Text><Switch checked={round} onChange={setRound} label="Stitched all round" /></Row>
        </Col>
        <Col w={n ? 'fill' : 260} minW={240} gap={12}>
          <Row w="fill" gap={8}>{Object.entries(HIDES).map(([k, c]) => <Col key={k} grow h={40} bg={c[0]} radius={3} border={k === hide ? 'text' : c[1]} borderW={k === hide ? 3 : 1} onPress={() => setHide(k)} label={`${k} leather`} />)}</Row>
          <Col gap={0}>{people.map(p => <Row key={p.id} w="fill" h={40} gap={8} border="line" borders="b" onPress={() => { setWaist(p.waist); setWide(p.wide) }} label={`Belt for ${p.name}`}><Text grow weight={600}>{p.name}</Text><Text color="muted">{p.waist / 10} cm, {p.wide}</Text><Icon name="close" size={14} color="muted" label={`Remove ${p.name}`} onPress={() => people.remove(p.id)} /></Row>)}
            <Row w="fill" gap={6} pad={[0, 8]}><Input grow placeholder="Keep this size for" value={name} onChange={setName} /><Button icon="plus" label="Keep" onPress={() => { if (name.trim()) { people.add({ name: name.trim(), waist, wide }); setName('') } }} /></Row></Col>
        </Col>
      </Row>
    </Col>
  )
}
