export const page = { title: 'Glasshouse climate', icon: 'leaf', about: 'Warmth against moist air for six beds; vents, shade, mist and pipes move it. A simulation', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#f4f6ee', raised: '#e6ebd9', line: '#cfd6bd', text: '#1c2a12', muted: '#5c6a4e', accent: '#2f7a1f', onAccent: '#ffffff', good: '#2f7a1f', warn: '#a35c00', bad: '#bf2f1d' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34, hero: 70 }, radius: { control: 20, card: 0 } } }
// Every plant with the warmth and the moisture (percent) it likes, and how far it bears to be off.
const BEDS = [['Tomatoes', 23, 65, 'T'], ['Cucumbers', 25, 80, 'C'], ['Basil', 22, 60, 'B'], ['Orchids', 24, 72, 'O'], ['Lettuce', 16, 66, 'L'], ['Cuttings', 21, 88, 'S']]
// Dryness of the air in kilopascal: what makes a leaf give off water. 0.4 to 1.2 is where plants grow.
const vpd = (t, rh) => 0.6108 * Math.exp(17.27 * t / (t + 237.3)) * (1 - rh / 100), rad = h => Math.max(0, Math.sin((h - 7) / 12 * Math.PI))
const TINT = [[0.4, '#7fb4d6', 'too moist, mould'], [0.8, '#a9d59a', 'soft growth'], [1.2, '#6fb858', 'strong growth'], [1.6, '#f2d675', 'thirsty'], [9, '#ec9a6b', 'leaves close']], tint = v => TINT.find(q => v < q[0])
const FIRST = { h: 11.5, set: [{ vent: 30, shade: 20, mist: 20, heat: 10 }, { vent: 10, shade: 0, mist: 45, heat: 35 }], air: [[23.4, 62], [26.2, 74]], trail: [[], []] }
const step = s => {
  const h = (s.h + 0.1) % 24, sun = rad(h), outT = 9 + sun * 9, outRh = 78 - sun * 22
  const air = s.air.map(([t, rh], i) => { const q = s.set[i], v = 0.02 + q.vent * 0.0022, dt = sun * (1 - q.shade * 0.007) * 1.25 + q.heat * 0.008 - q.mist * 0.006 - v * (t - outT) * 0.55 - 0.012 * (t - outT), dr = q.mist * 0.05 + sun * 0.5 + 0.35 - v * (rh - outRh * (0.62)) * 0.6 - dt * 1.6 - q.heat * 0.012; return [Math.max(4, Math.min(42, t + dt)), Math.max(18, Math.min(99, rh + dr))] })
  return { ...s, h, air, trail: s.trail.map((q, i) => [...q, s.air[i]].slice(-60)) }
}
let start = FIRST; for (let i = 0; i < 26; i++) start = step(start)

export default function GlasshouseClimate() {
  const n = screen.narrow
  const [s, setS] = useState(start)
  const [house, setHouse] = useState(0)
  const [seat, setSeat] = useSaved('beds', [0, 1, 0, 1, 0, 1]) // which house each plant stands in
  useInterval(() => setS(step), 1000)
  const [t, rh] = s.air[house], q = s.set[house], v = vpd(t, rh), here = BEDS.filter((_, i) => seat[i] === house), glad = b => Math.hypot((b[1] - t) / 4, (b[2] - rh) / 14), sad = here.filter(b => glad(b) > 1)
  const put = c => setS(x => ({ ...x, set: x.set.map((y, i) => i === house ? { ...y, ...c } : y) }))
  const clock = `${Math.floor(s.h)}:${String(Math.floor(s.h % 1 * 60)).padStart(2, '0')}`, T0 = 8, T1 = 36, R0 = 30, R1 = 100
  const map = ({ w, h }) => {
    const L = 34, B = h - 38, X = a => L + (a - T0) / (T1 - T0) * (w - L), Y = r => B - (r - R0) / (R1 - R0) * (B - 6), nx = n ? 28 : 56, ny = n ? 28 : 35, cw = (w - L) / nx, ch = (B - 6) / ny
    return (<>{TINT.map(([, c], k) => <Path key={k} d={Array.from({ length: nx * ny }, (_, i) => { const a = i % nx, b = Math.floor(i / nx), val = vpd(T0 + (a + 0.5) / nx * (T1 - T0), R0 + (b + 0.5) / ny * (R1 - R0)); return tint(val)[1] === c ? `M${(L + a * cw + 0.75).toFixed(1)} ${(B - (b + 1) * ch + 0.75).toFixed(1)}h${(cw - 1.5).toFixed(1)}v${(ch - 1.5).toFixed(1)}h${(1.5 - cw).toFixed(1)}Z` : '' }).join('')} fill={c} opacity={0.75} />)}
      {[10, 15, 20, 25, 30, 35].map(a => <Label key={a} x={X(a)} y={B + 16} anchor="center" size={12} color="muted">{a}°</Label>)}{[40, 60, 80, 100].map(r => <Label key={r} x={L - 7} y={Y(r) + (r === 100 ? 6 : 0)} anchor="end" base="middle" size={12} color="muted">{r}</Label>)}<Label x={w} y={h - 3} anchor="end" size={12} color="muted">warmth</Label><Label x={0} y={h - 3} size={12} color="muted">moisture of the air, %</Label>
      {BEDS.map((b, i) => { const on = seat[i] === house; return <Fragment key={b[0]}><Circle cx={X(b[1])} cy={Y(b[2])} r={n ? 13 : 17} fill={on ? '#ffffff' : 'none'} stroke="text" strokeW={on ? 2 : 1} opacity={on ? 1 : 0.5} /><Label x={X(b[1])} y={Y(b[2]) + 0.5} anchor="center" base="middle" size={n ? 13 : 15} weight={700} color="text" opacity={on ? 1 : 0.6}>{b[3]}</Label></Fragment> })}
      <Poly points={[...s.trail[house], s.air[house]].map(([a, r]) => [X(a), Y(r)])} stroke="text" strokeW={2.5} /><Circle cx={X(t)} cy={Y(rh)} r={n ? 8 : 10} fill="bad" stroke="#ffffff" strokeW={3} motion="smooth" />
      {s.air.map(([a, r], i) => i !== house && <Circle key={i} cx={X(a)} cy={Y(r)} r={6} fill="#ffffff" stroke="bad" strokeW={3} motion="smooth" />)}</>)
  }
  const Lever = ({ icon, name, k, does }) => <Col w="fill" gap={4}><Row w="fill" gap={9}><Icon name={icon} size={19} color="accent" /><Text weight={600}>{name}</Text><Text size="sm" color="muted" grow>{does}</Text><Text weight={600}>{q[k]}%</Text></Row><Slider value={q[k]} min={0} max={100} step={5} label={name} onChange={x => put({ [k]: x })} /></Col>
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="center" gap={n ? 18 : 48} pad={n ? 14 : [40, 30]}>
      <Col grow gap={n ? 12 : 16} minW={n ? 340 : 0}>
        <Text font="rounded" size={n ? 27 : 38} weight={700} leading={1.12}>{sad.length ? `${sad.map(b => b[0]).join(', ').replace(/, ([^,]*)$/, ' and $1')} would like it ${Math.abs(sad[0][1] - t) / 4 > Math.abs(sad[0][2] - rh) / 14 ? sad[0][1] > t ? 'warmer' : 'cooler' : sad[0][2] > rh ? 'moister' : 'drier'}.` : `All is well in the ${house ? 'east' : 'west'} house.`}</Text>
        <Draw w="fill" h={n ? 340 : 540} label="Warmth against moisture. The red dot is the air now, letters are where plants like it">{map}</Draw>
        <Row w="fill" gap={n ? 10 : 18} wrap>{TINT.map(([, c, name]) => <Row key={c} gap={6}><Col w={14} h={14} bg={c} opacity={0.85} /><Text size="sm" color="muted">{name}</Text></Row>)}</Row>
      </Col>
      <Col w={n ? '100%' : 340} gap={n ? 18 : 20}>
        <Row w="fill"><Choice value={house} options={[{ value: 0, label: 'West house' }, { value: 1, label: 'East house' }]} onChange={setHouse} /><Space /><Text color="muted">{clock}</Text></Row>
        <Row gap={24} align="end"><Text size={46} weight={700} leading={1}>{t.toFixed(1)}°</Text><Text size={46} weight={700} leading={1}>{Math.round(rh)}%</Text></Row>
        <Text color="muted">{v.toFixed(2)} kPa of dryness: {tint(v)[2]}.</Text>
        <Lever icon="wind" name="Roof vents" k="vent" does="cooler, drier" /><Lever icon="sun" name="Shade cloth" k="shade" does="less sun" /><Lever icon="drop" name="Mist" k="mist" does="moister" /><Lever icon="flame" name="Pipes" k="heat" does="warmer, drier" />
        <Col w="fill" gap={8}><Text weight={600}>Which plants stand here</Text><Row gap={8} wrap>{BEDS.map((b, i) => <Row key={b[0]} h={n ? 40 : 34} pad={[13, 0]} radius={20} gap={6} bg={seat[i] === house ? glad(b) > 1 ? 'warn' : 'accent' : 'raised'} onPress={() => setSeat(seat.map((x, k) => k === i ? 1 - x : x))} label={`${b[0]}: carry to the other house`}><Text size="sm" weight={600} color={seat[i] === house ? '#ffffff' : 'text'}>{b[0]}</Text></Row>)}</Row></Col>
      </Col>
    </Row>
  )
}
