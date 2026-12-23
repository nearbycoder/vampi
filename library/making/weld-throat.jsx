export const page = { title: 'Weld throat', icon: 'bolt', about: 'A fillet weld in section: size, strength, settings', style: {
  dark: true, colors: { bg: '#101316', surface: '#1b2025', raised: '#2a3138', line: '#3f4953', text: '#eef3f7', muted: '#9fb0bd', accent: '#ff7a1a', onAccent: '#1b0a00', good: '#7fd1a8', bad: '#ff8f7d' },
  fonts: { body: 'mono', title: 'condensed' }, radius: { control: 2, card: 2 } } }
// Strength of the joint per mm² of throat, after EN 1993-1-8: fu / (√3 · β · 1.25). fu is the lower value of the two in use; last, the yield of the plate.
const STEEL = { S235: [360, .8, 235], S275: [410, .85, 275], S355: [470, .9, 355] }

export default function WeldThroat() {
  const n = screen.narrow, [t, setT] = useSaved('plate', 8),
    [leg, setLeg] = useSaved('leg', 6),
    [long, setLong] = useSaved('length', 120),
    [steel, setSteel] = useSaved('steel', 'S275'), [both, setBoth] = useSaved('both', true), [load, setLoad] = useSaved('load', 120),
    [speed, setSpeed] = useSaved('speed', 300)
  const a = leg * Math.SQRT1_2, [fu, beta, fy] = STEEL[steel] ?? STEEL.S275,
    unit = fu / (Math.sqrt(3) * beta * 1.25),
    usable = Math.max(0, long - 2 * a),
    kn = a * usable * unit / 1000 * (both ? 2 : 1), use = load / Math.max(.1, kn), full = t * fy * beta * 1.25 * Math.SQRT2 / fu / (both ? 2 : 1),
    want = Math.ceil(Math.max(3, load * 1000 / (unit * Math.max(1, usable) * (both ? 2 : 1))) * Math.SQRT2 * 2) / 2
  // Where to set a MIG welder first: some 40 A for each millimetre of plate, and 14 V plus a twentieth of the current.
  const amps = Math.min(320, Math.round(t * 40 / 5) * 5), volts = 14 + .05 * amps,
    heat = .8 * amps * volts * 60 / speed / 1000,
    metal = leg * leg / 2 * 1.1 * long * 7.85e-3 * (both ? 2 : 1) / 1000
  const W = n ? screen.width : Math.round(screen.width * .56), H = n ? 380 : screen.height,
    u = Math.min((W - 60) / 74, (H - 60) / 60), cx = W / 2,
    base = H * .62, T = t * u, L = leg * u
  const drag = e => setLeg(Math.max(3, Math.min(20, Math.round((Math.abs(e.x - cx) - T / 2) / u * 2) / 2)))
  const bead = s => { const x = cx + s * T / 2; return `M${x} ${base - L}Q${x + s * L * .62} ${base - L * .6} ${x + s * L} ${base}L${x + s * L * .8} ${base + 2.2 * u}Q${x + s * L * .1} ${base + 3 * u} ${x - s * 2 * u} ${base + 1.4 * u}L${x - s * 1.7 * u} ${base - L * .8}Z` }
  const Row_ = ({ l, v, set, a: lo, b: hi, s = 1, unit: q }) => <Row w="fill" gap={12} h={n ? 38 : 32}><Text w={112} color="muted">{l}</Text>
    <Slider label={l} value={v} min={lo} max={hi} step={s} onChange={set} /><Text w={70} align="end" weight={600}>{v} {q}</Text></Row>
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="stretch">
      <Draw w={W} h={H} label="The joint in section. Drag the toe of the weld" cursor="grab" onDrag={drag} onPress={drag}>
        {[5.4, 3.6, 2.2].map((q, i) => <Circle key={q} cx={cx} cy={base - L * .3} r={L * q + T * .6} fill="#ff7a1a" opacity={[.045, .07, .12][i]} />)}
        <Rect x={cx - 37 * u} y={base} w={74 * u} h={T} fill="#5b6772" /><Rect x={cx - T / 2} y={0} w={T} h={base} fill="#6d7a86" />
        <Path d={Array.from({ length: 40 }, (_, i) => { const x = cx - 37 * u + i * 2.4 * u - T, y0 = base + T; return `M${Math.max(cx - 37 * u, x)} ${y0 - Math.max(0, cx - 37 * u - x)}L${Math.min(cx + 37 * u, x + T)} ${base + Math.max(0, x + T - cx - 37 * u)}` }).slice(0, Math.floor((74 * u + T) / (2.4 * u))).join('')} stroke="#101316" strokeW={1} opacity={.35} />
        {[-1, 1].filter(s => both || s === 1).map(s => <Fragment key={s}><Path d={bead(s)} fill={{ from: '#ffd89a', to: '#ff6a00', angle: 180 }} />
          <Path d={bead(s)} stroke="#ffe9c9" strokeW={1.5} /></Fragment>)}
        <Path d={`M${cx + T / 2} ${base}L${cx + T / 2 + a * u * Math.SQRT1_2} ${base - a * u * Math.SQRT1_2}`} stroke="#101316" strokeW={3} />
          <Path d={`M${cx + T / 2} ${base - L}L${cx + T / 2 + L} ${base}`} stroke="#101316" strokeW={1.5} dash={[5, 4]} />
        <Path d={`M${cx + T / 2} ${base + T + 16}v8m0 -4h${L}m0 -4v8`} stroke="text" strokeW={1.5} />
          <Label x={cx + T / 2 + L + 10} y={base + T + 25} size={n ? 14 : 17} weight={600}>{`leg ${leg}`}</Label>
        <Path d={`M${cx + T / 2 + a * u * .8} ${base - a * u * .8}L${cx + T / 2 + L * .9 + 26} ${base - L * .9 - 26}h20`} stroke="text" strokeW={1.5} />
          <Label x={cx + T / 2 + L * .9 + 52} y={base - L * .9 - 21} size={n ? 18 : 26} weight={700}>{`a ${a.toFixed(1)}`}</Label>
        <Label x={cx} y={24} anchor="center" size={14} color="#101316" weight={700}>{t}</Label>
      </Draw>
      <Col grow minW={n ? screen.width : 0} justify="center" pad={n ? [16, 20] : [36, 36]} gap={n ? 20 : 26} bg="surface">
        <Col gap={4}><Text font="condensed" weight={700} size={n ? 60 : 84} leading={.92} color={use > 1 ? 'bad' : 'text'}>{Math.round(kn)} kN</Text>
          <Text leading={1.5}>{use > 1 ? `Not enough for ${load} kN. A leg of ${want} mm would do.` : `Carries ${load} kN with ${Math.round((1 - use) * 100)}% to spare.`}</Text>{use > 1 && want <= 20 && <Row pad={[0, 8]}><Button kind="primary" onPress={() => setLeg(want)}>Make it {want} mm</Button></Row>}</Col>
        <Col gap={0}><Row_ l="Plate" v={t} set={setT} a={3} b={20} unit="mm" />
          <Row_ l="Weld length" v={long} set={setLong} a={30} b={600} s={10} unit="mm" />
          <Row_ l="Pull" v={load} set={setLoad} a={5} b={600} s={5} unit="kN" />
            <Row_ l="Travel" v={speed} set={setSpeed} a={100} b={700} s={10} unit="mm/m" /></Col>
        <Row w="fill" wrap gap={10}><Choice value={steel} options={Object.keys(STEEL)} onChange={setSteel} />
          <Choice value={both} options={[{ value: true, label: 'Both sides' }, { value: false, label: 'One side' }]} onChange={setBoth} /></Row>
        <Grid cols={n ? 2 : 4} gap={n ? 16 : 20}>{[[`${amps} A`, 'to start with'], [`${volts.toFixed(1)} V`, 'to match'], [`${heat.toFixed(2)}`, 'kJ a mm of heat'], [`${(metal * 1000).toFixed(0)} g`, 'of weld metal']].map(([p, q]) => <Col key={q} gap={2}><Text font="condensed" size={30} weight={700} leading={1}>{p}</Text>
          <Text size={12} color="muted" leading={1.35}>{q}</Text></Col>)}</Grid>
        <Text size={13} color="muted" leading={1.6}>{a >= full ? 'This throat is as strong as the plate, or more.' : `As strong as the plate itself: a throat of ${full.toFixed(1)} mm, leg ${(full * Math.SQRT2).toFixed(1)}.`} Rules of thumb for steel and a sketch. A weld that holds people or loads up needs an engineer and a coded welder.</Text>
      </Col>
    </Row>
  )
}
