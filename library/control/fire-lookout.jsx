export const page = { title: 'Fire lookout', icon: 'flame', about: 'Two towers see smoke; turn their sights, cross the lines and send crews. A made-up forest', style: {
  dark: false, colors: { bg: '#2f4a36', surface: '#3a5742', raised: '#48694f', line: '#6f8a66', text: '#f2ecd2', muted: '#c0c6a5', accent: '#ff9d3c', onAccent: '#241200', good: '#b7dc9a', warn: '#ff9d3c', bad: '#ff9d8a' },
  fonts: { body: 'geo', title: 'type' }, sizes: { sm: 13, md: 15, xl: 23 }, radius: { control: 3, card: 3 } } }
const TOWERS = [['Bald Knob', 14, 20], ['Cedar Rim', 84, 32]], W = 100, H = 74, BASE = [48, 66], rnd = n => { const x = Math.sin(n * 53.9 + 6.1) * 43758.5453; return x - Math.floor(x) }
const FIRES = [[57, 49], [30, 52], [66, 18], [40, 12], [76, 60], [20, 38]], deg = (a, b) => (Math.atan2(b[0] - a[0], a[1] - b[1]) * 180 / Math.PI + 360) % 360
const HILLS = [[620, 14, 20, 240], [560, 86, 30, 330], [420, 46, 30, 150], [300, 28, 64, 200]], height = (x, y) => { let a = 0; for (const h of HILLS) { const p = x - h[1], q = y - h[2]; a += h[0] * Math.exp(-(p * p + q * q) / h[3]) } return a }
// Contour lines, one path for each height, from a grid of heights two units wide.
const LEVELS = [100, 200, 300, 400, 500], LINES = (() => {
  const g = 2, land = Array.from({ length: H / g + 1 }, (_, j) => Array.from({ length: W / g + 1 }, (_, i) => height(i * g, j * g))), out = LEVELS.map(() => [])
  for (let j = 0; j < H / g; j++) for (let i = 0; i < W / g; i++) { const a = land[j][i], b = land[j][i + 1], c = land[j + 1][i + 1], d = land[j + 1][i], low = Math.min(a, b, c, d), high = Math.max(a, b, c, d), x = i * g, y = j * g
    for (let k = 0; k < LEVELS.length; k++) { const z = LEVELS[k]; if (z <= low) continue; if (z >= high) break
      const cut = [], at = (u, v) => `${u.toFixed(1)} ${v.toFixed(1)}`
      if ((a - z) * (b - z) < 0) cut.push(at(x + g * (a - z) / (a - b), y)); if ((b - z) * (c - z) < 0) cut.push(at(x + g, y + g * (b - z) / (b - c)))
      if ((c - z) * (d - z) < 0) cut.push(at(x + g - g * (c - z) / (c - d), y + g)); if ((d - z) * (a - z) < 0) cut.push(at(x, y + g - g * (d - z) / (d - a)))
      if (cut.length === 2) out[k].push(`M${cut[0]}L${cut[1]}`) } }
  return out.map(l => l.join('')) })()
const cross = (a, b) => { const r = d => d * Math.PI / 180, [x1, y1] = [TOWERS[0][1], TOWERS[0][2]], [x2, y2] = [TOWERS[1][1], TOWERS[1][2]], d1 = [Math.sin(r(a)), -Math.cos(r(a))], d2 = [Math.sin(r(b)), -Math.cos(r(b))], k = d1[0] * d2[1] - d1[1] * d2[0]; if (Math.abs(k) < 0.02) return null; const t = ((x2 - x1) * d2[1] - (y2 - y1) * d2[0]) / k, u = ((x2 - x1) * d1[1] - (y2 - y1) * d1[0]) / k; return t > 0 && u > 0 ? [x1 + d1[0] * t, y1 + d1[1] * t] : null }
const FIRST = { t: 0, no: 0, size: 3, crews: [], out: [] }
const step = s => { const t = s.t + 1, fire = FIRES[s.no % 6]; let { size, out, no } = s; const crews = s.crews.map(c => { const d = Math.hypot(c.to[0] - c.at[0], c.to[1] - c.at[1]); return d < 1.2 ? { ...c, at: c.to, there: true } : { ...c, at: c.at.map((v, i) => v + (c.to[i] - v) / d * 1.2) } }), near = crews.filter(c => c.there && Math.hypot(c.at[0] - fire[0], c.at[1] - fire[1]) < 5).length
  size = Math.max(0, Math.min(90, size + 0.05 * Math.sqrt(size) - near * 0.4)); if (size === 0) { out = [...out, fire]; return { t, no: no + 1, size: 3, crews: crews.map(c => ({ ...c, to: BASE, there: false })), out } } return { t, no, size, crews, out } }

export default function FireLookout() {
  const n = screen.narrow, small = n ? 3.6 : 1.9, big = n ? 3.9 : 2.3
  const [s, setS] = useState(FIRST)
  const [aim, setAim] = useState([137, 243])
  const [who, setWho] = useState(0)
  useInterval(() => setS(step), 700)
  const fire = FIRES[s.no % 6], at = cross(aim[0], aim[1]), seen = TOWERS.map(q => deg([q[1], q[2]], fire)), off = aim.map((a, i) => ((a - seen[i] + 540) % 360) - 180), free = 3 - s.crews.filter(c => c.to !== BASE).length, there = s.crews.filter(c => c.there && c.to !== BASE).length
  const turn = (i, d) => { setWho(i); setAim(aim.map((a, k) => k === i ? (a + d + 360) % 360 : a)) }
  const inside = at && at[0] > 0 && at[0] < W && at[1] > 0 && at[1] < H, miss = inside ? Math.hypot(at[0] - fire[0], at[1] - fire[1]) : 99
  const send = () => { if (!inside) return app.notify('The lines do not cross on the map.'); const c = s.crews.find(q => q.to === BASE) ?? (s.crews.length < 3 ? { at: BASE } : null); if (!c) return app.notify('All three crews are out.'); setS(v => ({ ...v, crews: [...v.crews.filter(q => q !== c), { at: c.at, to: at, there: false }] })) }
  const say = there && miss < 5 ? 'The crew is at the fire.' : there ? 'No fire there. Aim again.' : s.crews.some(c => c.to !== BASE) ? 'A crew is on the way.' : off.every(d => Math.abs(d) < 1.5) ? 'Both towers have the smoke. Send a crew.' : `Smoke. Turn ${TOWERS[Math.abs(off[0]) < 1.5 ? 1 : 0][0]} onto it.`
  const grid = p => `${'ABCDEFGHIJ'[Math.min(9, Math.floor(p[0] / 10))]}${Math.min(8, Math.floor(p[1] / 10) + 1)}`
  const far = (i, a) => [TOWERS[i][1] + Math.sin(a * Math.PI / 180) * 140, TOWERS[i][2] - Math.cos(a * Math.PI / 180) * 140]
  const press = e => { setAim(aim.map((a, i) => i === who ? Math.round(deg([TOWERS[i][1], TOWERS[i][2]], [e.x, e.y]) * 2) / 2 : a)) }
  const sight = i => ({ w, h }) => { const X = d => w / 2 + d / 60 * w, ridge = k => Array.from({ length: 31 }, (_, j) => { const d = (j - 15) * 2 + aim[i]; return `${j ? 'L' : 'M'}${(j / 30 * w).toFixed(1)} ${(h * (0.46 + k * 0.17) - (Math.sin(d * (0.09 + k * 0.05) + i * 2 + k) + Math.sin(d * 0.21 + k * 3)) * h * 0.055).toFixed(1)}` }).join('') + `L${w} ${h}L0 ${h}Z`, x = X(-off[i]), wide = 6 + Math.sqrt(s.size) * 2.4; return (<><Rect x={0} y={0} w={w} h={h} fill="#d9dfc4" />{Math.abs(off[i]) < 34 && <Path d={`M${x} ${h * 0.62}c${-wide / 2} -21 ${wide} -31 ${wide * 0.4} -48c${wide} -14 ${wide * 2.6} -6 ${wide * 1.8} 4C${x + wide * 2} 42 ${x + wide * 0.8} 47 ${x + 5} 65Z`} fill="#6d6d66" opacity={0.75} motion="smooth" />}<Path d={ridge(0)} fill="#8fa583" /><Path d={ridge(1)} fill="#648260" /><Path d={ridge(2)} fill="#3d5b41" /><Line x1={w / 2} x2={w / 2} y1={0} y2={h} stroke="#c4320e" strokeW={1.5} />{Array.from({ length: 7 }, (_, k) => { const d = Math.ceil((aim[i] - 30) / 10) * 10 + k * 10; return d < aim[i] + 27 && d > aim[i] - 27 ? <Fragment key={d}><Line x1={X(d - aim[i])} x2={X(d - aim[i])} y1={h - 24} y2={h - 17} stroke="#f2ecd2" /><Label x={X(d - aim[i])} y={h - 5} anchor="center" size={12} color="#f2ecd2">{(d + 360) % 360}</Label></Fragment> : null })}</>) }
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="center" gap={n ? 16 : 32} pad={n ? 12 : [32, 26]}>
      <Col grow gap={12} minW={n ? 340 : 0}>
        <Text font="type" size={n ? 24 : 34} leading={1.2}>{say}</Text>
        <Draw w="fill" h={n ? 271 : 525} view={[W, H]} bg="#f2ecd2" label="The map. Press where the tower should look" onPress={press} onDrag={press}>
          {LINES.map((d, i) => <Path key={i} d={d} stroke="#a57a42" strokeW={i === 2 ? 0.34 : 0.17} />)}<Path d="M0 58C18 52 26 44 38 46S58 62 72 56S90 46 100 50" stroke="#5b93ab" strokeW={0.9} /><Path d="M48 66C44 58 52 48 60 42S70 20 64 0M48 66C36 62 24 58 20 46S6 34 0 34" stroke="#2f2a1c" strokeW={0.35} dash={[1.4, 0.8]} />
          <Path d={Array.from({ length: 9 }, (_, i) => `M${i * 10 + 10} 0V${H}${i < 7 ? `M0 ${i * 10 + 10}H${W}` : ''}`).join('')} stroke="#8d8a5f" strokeW={0.1} />
          {Array.from({ length: 10 }, (_, i) => <Label key={i} x={i * 10 + 5} y={n ? 4 : 2.6} anchor="center" size={small} color="#5d5a36">{'ABCDEFGHIJ'[i]}</Label>)}{Array.from({ length: 7 }, (_, i) => <Label key={i} x={1} y={i * 10 + 6} size={small} color="#5d5a36">{i + 1}</Label>)}
          {s.out.map((q, i) => <Circle key={i} cx={q[0]} cy={q[1]} r={1.6} fill="#5a4a36" />)}
          {TOWERS.map((q, i) => { const p = far(i, aim[i]); return <Fragment key={q[0]}><Line x1={q[1]} y1={q[2]} x2={p[0]} y2={p[1]} stroke="#c4320e" strokeW={who === i ? 0.5 : 0.28} /><Path d={`M${q[1]} ${q[2] - 2.4}l2.1 3.8h-4.2Z`} fill="#2f2a1c" /><Label x={q[1]} y={q[2] - 3.4} anchor="center" size={big} weight={600} color="#2f2a1c">{q[0]}</Label></Fragment> })}
          <Rect x={BASE[0] - 1.3} y={BASE[1] - 1.3} w={2.6} h={2.6} fill="#2f2a1c" /><Label x={BASE[0] + 2.4} y={BASE[1] + 1} size={big} color="#2f2a1c">Station</Label>
          {inside && <Circle cx={at[0]} cy={at[1]} r={2.6} stroke="#c4320e" strokeW={0.45} />}{s.crews.map((c, i) => <Circle key={i} cx={c.at[0]} cy={c.at[1]} r={1.3} fill="#1f5f8a" stroke="#ffffff" strokeW={0.35} motion="smooth" />)}
        </Draw>
      </Col>
      <Col w={n ? '100%' : 380} gap={n ? 14 : 18}>
        {TOWERS.map((q, i) => <Col key={q[0]} w="fill" gap={8}><Row w="fill" onPress={() => setWho(i)} label={q[0]}><Text grow weight={600} color={who === i ? 'accent' : 'text'}>{q[0]}</Text><Text font="type" size="xl">{aim[i].toFixed(1).padStart(5, '0')}°</Text></Row><Draw w="fill" h={104} label={`What ${q[0]} sees`} onPress={e => turn(i, Math.round((e.x / e.w - 0.5) * 60 * 2) / 2)}>{sight(i)}</Draw><Row w="fill" gap={6}>{[-10, -1, 1, 10].map(d => <Button key={d} wide onPress={() => turn(i, d)}>{d > 0 ? `+${d}°` : `−${-d}°`}</Button>)}</Row></Col>)}
        <Row w="fill" gap={12}><Button kind="primary" size="lg" icon="truck" onPress={send}>{inside ? `Crew to ${grid(at)}` : 'Send a crew'}</Button><Text color="muted" leading={1.4} grow>{free} of 3 crews free, {s.size.toFixed(1)} hectares burn, {s.out.length} put out</Text></Row>
      </Col>
    </Row>
  )
}
