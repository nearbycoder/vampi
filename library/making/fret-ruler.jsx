export const page = { title: 'Fret ruler', icon: 'music', about: 'Where to saw every fret slot, for any scale length', style: {
  dark: false, colors: { bg: '#f1e3c6', surface: '#fbf3e0', raised: '#e4d0a8', line: '#c0a478', text: '#2a1a12', muted: '#6b523c', accent: '#0d6b63', onAccent: '#f4fffb' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 18, card: 6 } } }
// Scale and widths in millimetres. Open strings are half-steps above C0, thickest first.
const MADE = {
  'Classical guitar': { scale: 650, nut: 52, twelfth: 62, frets: 19, open: [28, 33, 38, 43, 47, 52] },
  'Electric guitar': { scale: 647.7, nut: 42, twelfth: 52, frets: 22, open: [28, 33, 38, 43, 47, 52] },
  'Short-scale electric': { scale: 628.5, nut: 43, twelfth: 52, frets: 22, open: [28, 33, 38, 43, 47, 52] },
  'Bass': { scale: 864, nut: 41, twelfth: 56, frets: 20, open: [16, 21, 26, 31] },
  'Soprano ukulele': { scale: 345, nut: 35, twelfth: 42, frets: 12, open: [55, 48, 52, 57] },
  'Mandolin': { scale: 352, nut: 28, twelfth: 36, frets: 20, open: [43, 50, 57, 64] },
}
const NOTES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']
const DOTS = [3, 5, 7, 9, 12, 15, 17, 19, 21]

export default function FretRuler() {
  const n = screen.narrow, [kind, setKind] = useSaved('kind', 'Classical guitar'), [scales, setScales] = useSaved('scales', {}), [on, setOn] = useSaved('fret', 7), [all, setAll] = useState(false)
  const it = MADE[kind] ?? MADE['Classical guitar'], S = scales[kind] ?? it.scale, frets = Array.from({ length: it.frets + 1 }, (_, i) => S * (1 - 2 ** (-i / 12))), at = Math.min(on, it.frets)
  const gap = i => frets[i] - frets[i - 1], old = S * (1 - (17 / 18) ** at)
  useKey('left', () => setOn(Math.max(1, at - 1))); useKey('right', () => setOn(Math.min(it.frets, at + 1)))

  // The neck runs along the page, or down it on a phone: `Q` turns a place on the neck into a place on the drawing.
  const long = n ? 620 : screen.width, u = (long - 60) / (frets.at(-1) + 14), half = d => (it.nut + (it.twelfth - it.nut) * d / (S / 2)) / 2 * u, mid = n ? 100 : half(frets.at(-1)) + 34
  const across = n ? screen.width - 32 : mid * 2 + 8, Q = (d, o) => (n ? [mid + o, 34 + d * u] : [34 + d * u, mid + o]).map(v => +v.toFixed(1))
  const seg = (d, a, b) => `M${Q(d, a).join(' ')}L${Q(d, b).join(' ')}`, tail = frets.at(-1) + 14, strings = it.open.length
  const string = (i, d) => (i / (strings - 1) * 2 - 1) * (half(d) - 4 * u) * (n ? 1 : -1), centre = i => (frets[i] + frets[i - 1]) / 2
  const press = e => { const d = ((n ? e.y : e.x) - 34) / u, i = frets.findIndex(f => f >= d); setOn(i < 1 ? (d <= 0 ? 1 : it.frets) : i) }
  const list = Array.from({ length: it.frets }, (_, i) => i + 1), copy = () => { app.copy([`${kind}, scale ${S} mm`, 'fret\tfrom the nut\tfrom the last', ...list.map(i => `${i}\t${frets[i].toFixed(2)}\t${gap(i).toFixed(2)}`)].join('\n')); app.notify('The list is copied') }

  const neck = (
    <Draw w={n ? across : long} h={n ? long : across} label="The fingerboard. Tap a fret" onPress={press} cursor="pointer">
      <Poly closed points={[Q(0, -half(0)), Q(tail, -half(tail)), Q(tail, half(tail)), Q(0, half(0))]} fill={{ from: '#5a3023', to: '#3a1c14', angle: 90 }} />
      <Poly closed points={[Q(frets[at - 1], -half(frets[at - 1])), Q(frets[at], -half(frets[at])), Q(frets[at], half(frets[at])), Q(frets[at - 1], half(frets[at - 1]))]} fill="#0d6b63" opacity={.75} />
      {DOTS.filter(d => d <= it.frets).flatMap(d => (d === 12 ? [-.5, .5] : [0]).map(o => { const [x, y] = Q(centre(d), o * half(centre(d))); return <Circle key={`${d}${o}`} cx={x} cy={y} r={Math.min(8, gap(d) * u * .22)} fill="#f1e3c6" opacity={.85} /> }))}
      <Path d={frets.slice(1).map(d => seg(d, -half(d), half(d))).join('')} stroke="#e8d9a0" strokeW={n ? 3 : 4} cap="butt" />
      <Path d={seg(0, -half(0), half(0))} stroke="#fffaf0" strokeW={9} cap="butt" />
      {it.open.map((_, i) => <Path key={i} d={`M${Q(-34 / u, string(i, 0)).join(' ')}L${Q(tail + 40 / u, string(i, tail)).join(' ')}`} stroke="#d8d3c4" strokeW={3.4 - i * 2.2 / strings} />)}
      {it.open.map((o, i) => { const [x, y] = Q(centre(at), string(i, centre(at))), r = n ? 9.5 : 11; return <Fragment key={i}><Circle cx={x} cy={y} r={r} fill="#fbf3e0" /><Label x={x} y={y + .5} anchor="center" base="middle" size={n ? 11 : 12} weight={700} color="#0d6b63">{NOTES[(o + at) % 12]}</Label></Fragment> })}
      {list.filter(i => !n || i < 13 || i % 2).map(i => { const [x, y] = Q(frets[i], half(frets[i])); return <Label key={i} x={n ? x + 12 : x} y={n ? y + 5 : y + 20} anchor={n ? 'start' : 'center'} size={n ? 13 : 14} weight={i === at ? 700 : 400} color={i === at ? 'accent' : 'muted'}>{n ? `${i}   ${frets[i].toFixed(1)}` : i}</Label> })}
    </Draw>)
  return (
    <Col w="fill" minH={screen.height} gap={n ? 18 : 26} justify="between" pad={[0, n ? 18 : 40]}>
      <Row w="fill" wrap={n} align="end" gap={n ? 8 : 40} pad={[n ? 16 : 48, 0]}>
        <Col grow minW={280} gap={6}><Text color="muted" size={17}>Fret {at}, from the nut</Text><Text size={n ? 62 : 108} weight={700} leading={.9} track={-3}>{frets[at].toFixed(2)}</Text></Col>
        <Text w={n ? 'fill' : 420} minW={280} size={17} leading={1.5}>{gap(at).toFixed(2)} mm after the {at > 1 ? `slot for fret ${at - 1}` : 'nut'}. Mark each slot from the nut, not from the last one, so that small errors do not add up. The old rule of eighteen would put it {Math.abs(frets[at] - old).toFixed(2)} mm short.</Text>
      </Row>
      {n ? <Row w="fill" pad={[16, 0]}>{neck}</Row> : neck}
      <Row w="fill" wrap={n} align="start" gap={n ? 18 : 48} pad={[n ? 16 : 48, 0]}>
        <Col w={n ? 'fill' : 330} minW={280} gap={14}>
          <Select w="fill" label="Instrument" value={kind} options={Object.keys(MADE)} onChange={setKind} />
          <Row w="fill"><Text grow>Scale, nut to saddle</Text><Text weight={700}>{S} mm</Text></Row>
          <Slider label="Scale" value={S} min={300} max={900} step={.5} onChange={v => setScales({ ...scales, [kind]: v })} />
          <Row w="fill" gap={10}><Button kind="primary" icon="copy" onPress={copy}>Copy the list</Button>{S !== it.scale && <Button kind="plain" onPress={() => setScales({ ...scales, [kind]: it.scale })}>Back to {it.scale}</Button>}</Row>
        </Col>
        <Col grow minW={280} gap={10}>
          <Grid cols={n ? 2 : 5} gap={[n ? 20 : 26, 0]}>
            {list.slice(0, n && !all ? 12 : 30).map(i => <Row key={i} h={n ? 44 : 36} gap={8} border="line" borders="b" onPress={() => setOn(i)} label={`Fret ${i}`}><Text w={22} color={i === at ? 'accent' : 'muted'} weight={i === at ? 700 : 400}>{i}</Text><Text grow align="end" weight={i === at ? 700 : 400} color={i === at ? 'accent' : 'text'}>{frets[i].toFixed(2)}</Text></Row>)}
          </Grid>
          {n && it.frets > 12 && <Button kind="plain" onPress={() => setAll(!all)}>{all ? 'Fewer' : 'All the frets'}</Button>}
          <Text color="muted" size={14} leading={1.5}>Equal temperament. Set the saddle a little beyond {S} mm, some 2 to 3 mm as a rule of thumb, since a pressed string is a stretched one.</Text>
        </Col>
      </Row>
    </Col>
  )
}
