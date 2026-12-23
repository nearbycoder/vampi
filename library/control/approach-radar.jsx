export const page = { title: 'Approach radar', icon: 'plane', about: 'Turn, lower and slow aircraft onto one runway without bringing two together. A simulation', style: {
  dark: true, colors: { bg: '#22262b', surface: '#0c1a1c', raised: '#343a41', line: '#4a525b', text: '#e8ecee', muted: '#a3adb5', accent: '#f0c75e', onAccent: '#1a1400', good: '#7fd6b4', warn: '#f0c75e', bad: '#ff7a6b' },
  fonts: { body: 'mono', title: 'mono' }, sizes: { xs: 11, sm: 12, md: 14, lg: 16, xl: 20, title: 26, hero: 40 }, radius: { control: 3, card: 3 } } }
// Nautical miles from the runway's threshold, east and north. The runway lies 09: aircraft land heading 90 from the west.
const p = (id, x, y, hdg, alt, kt, tone) => ({ id, x, y, hdg, alt, kt, to: hdg, down: alt, slow: kt, trail: [], tone })
const FIRST = { t: 0, seed: 4, landed: 6, lost: 0, planes: [p('KLN204', -13.5, 0.2, 90, 40, 170), p('SVA71', -17, 9, 150, 60, 210), p('BRT883', 4, 14, 260, 80, 230), p('NOR19', 9, -12, 285, 70, 220), p('GLD506', -6, -8.5, 265, 50, 200)] }
const NEW = [['AVR310', 19, 6, 262], ['TUL44', -14, 17, 160], ['CEN908', 14, -17, 310], ['ISL27', -20, -9, 70], ['PAX615', 2, 19, 215], ['WST122', 20, -3, 275]], rad = a => a * Math.PI / 180
const turn = (a, b, d) => { const k = ((b - a + 540) % 360) - 180; return (a + Math.max(-d, Math.min(d, k)) + 360) % 360 }, near = (v, to, d) => v + Math.max(-d, Math.min(d, to - v))
const step = s => {
  const t = s.t + 1; let { landed, lost, seed } = s, planes = []
  for (const q of s.planes) {
    const on = q.x < -1 && q.x > -14 && Math.abs(q.y) < 0.5 && Math.abs(((q.hdg - 90 + 540) % 360) - 180) < 40 && q.alt <= Math.max(18, -q.x * 3.2 + 12) // caught by the beam
    const hdg = on ? 90 : turn(q.hdg, q.to, 6), alt = on ? Math.min(q.alt, Math.max(0, -q.x * 3.2)) : near(q.alt, q.down, 1), kt = near(q.kt, on ? 140 : q.slow, 4), d = kt / 3600 * 4
    const x = q.x + Math.sin(rad(hdg)) * d, y = on ? q.y * 0.8 : q.y + Math.cos(rad(hdg)) * d
    if (on && x > -0.6) { landed++; continue } if (Math.hypot(x, y) > 24) { lost++; continue }
    planes.push({ ...q, x, y, hdg, alt, kt, on, to: on ? 90 : q.to, down: on ? 0 : q.down, trail: t % 3 ? q.trail : [...q.trail, [q.x, q.y]].slice(-7) })
  }
  if (planes.length < 6 && t % 45 === 0) { const [id, x, y, hdg] = NEW[seed++ % NEW.length]; if (!planes.some(q => q.id === id)) planes.push(p(id, x, y, hdg, 80, 230)) }
  return { t, seed, landed, lost, planes }
}
const close = planes => { const out = []; planes.forEach((a, i) => planes.slice(i + 1).forEach(b => { if (Math.hypot(a.x - b.x, a.y - b.y) < 3 && Math.abs(a.alt - b.alt) < 10) out.push(a.id, b.id) })); return out }
let start = FIRST; for (let i = 0; i < 24; i++) start = step(start)

export default function ApproachRadar() {
  const n = screen.narrow
  const [s, setS] = useState(start)
  const [sel, setSel] = useState('SVA71')
  const [run, setRun] = useState(true)
  useInterval(() => setS(step), run ? 1000 : null)
  const bad = close(s.planes), me = s.planes.find(q => q.id === sel), put = c => setS(v => ({ ...v, planes: v.planes.map(q => q.id === sel ? { ...q, ...c } : q) })), size = n ? 366 : Math.min(740, screen.height - 50), three = v => String(Math.round(v) % 360 || 360).padStart(3, '0')
  useKey('left', () => me && put({ to: (me.to + 350) % 360 })); useKey('right', () => me && put({ to: (me.to + 10) % 360 }))
  const aim = e => { const k = e.w / 44, x = (e.x - e.w / 2) / k, y = (e.w / 2 - e.y) / k, hit = s.planes.map(q => [Math.hypot(q.x - x, q.y - y), q.id]).sort((a, b) => a[0] - b[0])[0]; if (hit && hit[0] < 2) setSel(hit[1]); else if (me && !me.on) put({ to: Math.round((Math.atan2(x - me.x, y - me.y) * 180 / Math.PI + 360) % 360 / 5) * 5 }) }
  const scope = ({ w }) => {
    const c = w / 2, k = w / 44, X = x => c + x * k, Y = y => c - y * k, a = rad(s.t * 24)
    return (<><Circle cx={c} cy={c} r={c - 2} fill="surface" stroke="line" strokeW={2} />{[5, 10, 15, 20].map(r => <Fragment key={r}><Circle cx={c} cy={c} r={r * k} stroke="#2f5753" strokeW={1} /><Label x={c + r * k * 0.707 + 4} y={c - r * k * 0.707 - 4} size={11} color="#7fa8a2">{r}</Label></Fragment>)}
      {[0, 90, 180, 270].map(h => <Label key={h} x={c + Math.sin(rad(h)) * (c - 16)} y={c - Math.cos(rad(h)) * (c - 16)} anchor="center" base="middle" size={12} color="#7fa8a2">{three(h)}</Label>)}
      <Path d={`M${c} ${c}L${c + Math.sin(a) * (c - 3)} ${c - Math.cos(a) * (c - 3)}A${c - 3} ${c - 3} 0 0 0 ${c + Math.sin(a - 0.5) * (c - 3)} ${c - Math.cos(a - 0.5) * (c - 3)}Z`} fill="#7fd6b4" opacity={0.07} />
      <Path d={`M${X(-1)} ${Y(0)}L${X(-14)} ${Y(0.9)}L${X(-13.4)} ${Y(0)}L${X(-14)} ${Y(-0.9)}Z`} stroke="#7fd6b4" strokeW={1} fill="#7fd6b4" opacity={0.35} /><Line x1={X(-0.6)} x2={X(0.8)} y1={c} y2={c} stroke="text" strokeW={4} cap="butt" />
      {s.planes.map(q => { const hot = bad.includes(q.id), ink = hot ? 'bad' : q.id === sel ? 'accent' : q.on ? 'good' : 'text', x = X(q.x), y = Y(q.y), left = q.x > 11 || (q.hdg > 180 && q.x > -11); return <Fragment key={q.id}>{q.trail.map(([a, b], i) => <Circle key={i} cx={X(a)} cy={Y(b)} r={1.6} fill={ink} opacity={0.15 + i * 0.09} />)}
        {q.id === sel && !q.on && <Line x1={x} y1={y} x2={x + Math.sin(rad(q.to)) * 60} y2={y - Math.cos(rad(q.to)) * 60} stroke="accent" strokeW={1} dash={[3, 4]} />}{hot && <Circle cx={x} cy={y} r={1.5 * k} stroke="bad" strokeW={1.5} />}
        <Rect x={x - 4} y={y - 4} w={8} h={8} fill={ink} motion="smooth" /><Label x={x + (left ? -10 : 10)} y={y - 8} anchor={left ? 'end' : 'start'} size={n ? 11 : 12} weight={600} color={ink}>{q.id}</Label><Label x={x + (left ? -10 : 10)} y={y + 6} anchor={left ? 'end' : 'start'} size={n ? 11 : 12} color={ink}>{`${String(Math.round(q.alt)).padStart(2, '0')}${q.down < q.alt - 0.5 ? '↓' : ' '}${Math.round(q.kt / 10)}`}</Label></Fragment> })}</>)
  }
  const Knob = ({ name, value, a, b, off }) => <Row w="fill" gap={8}><Text color="muted" w={78}>{name}</Text><Button off={off} icon="minus" label={`${name}, less`} onPress={a} /><Text grow align="center" size="xl" weight={600}>{value}</Text><Button off={off} icon="plus" label={`${name}, more`} onPress={b} /></Row>
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="center" gap={n ? 14 : 30} pad={n ? 12 : [30, 25]}>
      <Draw w={size} h={size} label="Radar. Press an aircraft, then a point to send it there" onPress={aim}>{scope}</Draw>
      <Col grow gap={n ? 14 : 18} minW={n ? 340 : 0}>
        <Text size={n ? 17 : 20} leading={1.35} color={bad.length ? 'bad' : 'text'}>{bad.length ? `${bad[0]} and ${bad[1]} are too close. Turn one away or change its height.` : `${s.landed} landed${s.lost ? `, ${s.lost} left unserved` : ''}. Bring them to the wedge in the west below 5,000 feet; the beam does the rest.`}</Text>
        <Col w="fill" gap={5}>{s.planes.map(q => <Row key={q.id} w="fill" h={n ? 42 : 40} gap={10} pad={[12, 0]} bg={q.id === sel ? '#f0c75e' : '#e9e4d2'} onPress={() => setSel(q.id)} label={q.id}><Text w={72} weight={700} color="#1c1a14">{q.id}</Text><Text w={44} color="#1c1a14">{three(q.to)}°</Text><Text grow color="#1c1a14">{(Math.round(q.alt) * 100).toLocaleString('en-US')} ft</Text><Text color={bad.includes(q.id) ? '#a3150a' : '#4b4636'}>{bad.includes(q.id) ? 'too close' : q.on ? 'on the beam' : `${Math.round(q.kt)} kt`}</Text></Row>)}</Col>
        {me ? <Col w="fill" gap={8}><Knob name="Heading" off={me.on} value={`${three(me.to)}°`} a={() => put({ to: (me.to + 350) % 360 })} b={() => put({ to: (me.to + 10) % 360 })} /><Knob name="Height" off={me.on} value={`${(Math.round(me.down) * 100).toLocaleString('en-US')} ft`} a={() => put({ down: Math.max(20, Math.round(me.down / 10) * 10 - 10) })} b={() => put({ down: Math.min(120, Math.round(me.down / 10) * 10 + 10) })} /><Knob name="Speed" off={me.on} value={`${Math.round(me.slow)} kt`} a={() => put({ slow: Math.max(150, me.slow - 10) })} b={() => put({ slow: Math.min(250, me.slow + 10) })} /></Col> : <Text color="muted">Press an aircraft to speak to it.</Text>}
        <Row gap={8}><Button icon={run ? 'pause' : 'play'} onPress={() => setRun(!run)}>{run ? 'Hold time' : 'Go on'}</Button><Button kind="quiet" icon="refresh" onPress={() => { setS(start); setSel('SVA71') }}>Start again</Button></Row>
      </Col>
    </Row>
  )
}
