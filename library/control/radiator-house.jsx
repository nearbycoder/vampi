export const page = { title: 'Rooms and heat', icon: 'thermometer', about: 'A house cut open, with the warmth of every room. Simulated winter day', style: {
  dark: false, colors: { bg: '#e8e2f0', surface: '#fbf9fd', raised: '#d8cfe5', line: '#c2b6d3', text: '#2b2140', muted: '#665b7c', accent: '#d4552b', onAccent: '#ffffff', good: '#2f7d5b', warn: '#a85a00', bad: '#c2331f' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { xs: 12, sm: 14, md: 15, lg: 18, xl: 22, title: 30, hero: 60 }, radius: { control: 16, card: 20 } } }
// x, y, width and height in a house of 100 by 78; how fast the room loses its heat.
const ROOMS = [['Attic study', 22, 5, 56, 15, 0.052], ['Bedroom', 6, 21, 34, 18, 0.03], ['Bath', 41, 21, 18, 18, 0.026], ['Children', 60, 21, 34, 18, 0.03], ['Living room', 6, 40, 50, 20, 0.024], ['Kitchen', 57, 40, 37, 20, 0.028], ['Cellar', 6, 61, 88, 13, 0.012]]
const outside = h => 1.5 + 4 * Math.sin((h - 9) / 24 * 2 * Math.PI)
const PLAN = { Away: [15, 15, 15, 15, 15, 15, 10], Day: [20, 17, 21, 18, 20.5, 19, 12], Evening: [16, 18, 22, 19, 21.5, 20, 12], Night: [14, 16.5, 17, 17, 16, 16, 10] }
const FIRST = { h: 7, temp: [16.2, 17.4, 19.1, 18.2, 17.8, 19.4, 12.3], want: PLAN.Day, open: [false, false, true, false, false, false, false], kwh: 6.4 }
const calls = s => s.temp.map((t, i) => s.want[i] - t > 0.15 ? Math.min(1, (s.want[i] - t) / 1.2) : 0)
const step = s => { const out = outside(s.h), on = calls(s), temp = s.temp.map((t, i) => t + on[i] * 0.42 - (t - out) * ROOMS[i][5] * (s.open[i] ? 3.4 : 1) * 0.4 + (i < 6 ? (14 - t) * 0.004 : 0)); return { ...s, h: (s.h + 1 / 12) % 24, temp, kwh: s.kwh + on.reduce((a, v) => a + v, 0) * 0.14 } }
// Cold rooms are blue, comfortable ones pale, hot ones red.
const mix = (a, b, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - f) + parseInt(b.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('')
const heat = t => t < 18 ? mix('#7fa6d8', '#f6ecd9', Math.max(0, (t - 9) / 9)) : mix('#f6ecd9', '#ef7f4f', Math.min(1, (t - 18) / 6))
const clock = h => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor(h % 1 * 12 + 0.01) * 5).padStart(2, '0')}`

export default function House() {
  const n = screen.narrow
  const [s, setS] = useState(FIRST)
  const [pick, setPick] = useState(4)
  const [run, setRun] = useState(true)
  const [mode, setMode] = useState('Day')
  useInterval(() => setS(step), run ? 900 : null)
  const on = calls(s), fire = on.reduce((a, v) => a + v, 0), room = ROOMS[pick][0], W = n ? screen.width - 24 : Math.min(720, screen.width - 440), H = Math.round(W * 0.86), k = W / 100, top = 9 * k
  const set = d => { setS(q => ({ ...q, want: q.want.map((v, i) => i === pick ? Math.max(8, Math.min(25, v + d)) : v) })); setMode('') }
  const R = i => { const [, x, y, w, h] = ROOMS[i]; return { x: x * k, y: y * k + top, w: w * k, h: h * k } }
  return (
    <Row w="fill" minH={screen.height} wrap={n} justify="center" align={n ? 'start' : 'center'} gap={n ? 20 : 48} pad={n ? 12 : [36, 24]}>
      <Stack w={W} h={H}>
        <Draw x={0} y={0} w={W} h={H} label="The house">
          <Rect x={0} y={60.5 * k + top} w={W} h={H} fill="#bfb1a6" />
          <Rect x={70 * k} y={4.6 * k} w={6 * k} h={12 * k} fill="#5b4a78" />{[0, 1, 2].map(i => <Circle key={i} cx={(74 + i * 4) * k} cy={(3.4 - i * 0.3) * k} r={(1.2 + i * 0.7) * k} fill="surface" opacity={fire ? 0.9 - i * 0.2 : 0} motion="smooth" />)}
          <Path d={`M${2 * k} ${20 * k + top}L${50 * k} ${-7 * k + top}L${98 * k} ${20 * k + top}Z`} fill="#5b4a78" /><Rect x={4 * k} y={20 * k + top} w={92 * k} h={56 * k} fill="#fbf9fd" />
          <Path d={`M${13 * k} ${19 * k + top}L${50 * k} ${-1.5 * k + top}L${87 * k} ${19 * k + top}Z`} fill="#fbf9fd" />
          {ROOMS.map((r, i) => { const b = R(i), ink = heat(s.temp[i]); return i ? <Rect key={r[0]} {...b} r={3} fill={ink} motion="smooth" /> : <Path key={r[0]} d={`M${17 * k} ${18.5 * k + top}L${50 * k} ${0.3 * k + top}L${83 * k} ${18.5 * k + top}Z`} fill={ink} /> })}
          {ROOMS.map((r, i) => { const b = R(i), x = i ? b.x + b.w - 4.5 * k : 66 * k, y = b.y + b.h - (i ? 2 : 3.2) * k; return Array.from({ length: i === 2 ? n ? 1 : 3 : 5 }, (_, j) => <Rect key={i + ':' + j} x={x - j * 1.7 * k} y={y - 4.4 * k} w={1.1 * k} h={4.4 * k} r={2} fill={on[i] ? 'accent' : '#8d83a1'} motion="smooth" />) })}
          {ROOMS.map((r, i) => { const b = R(i); return i > 0 && i < 6 && <Rect key={r[0]} x={b.x + b.w * (i === 2 ? 0.58 : 0.6)} y={b.y + 2.6 * k} w={5.4 * k} h={5.6 * k} r={2} fill={s.open[i] ? '#5f86bf' : '#fdf6df'} stroke="#5b4a78" strokeW={2} /> })}
        </Draw>
        {ROOMS.map((r, i) => { const b = R(i), a = i ? b : { x: 34 * k, y: b.y + 1.2 * k, w: 34 * k, h: b.h - 1.6 * k }; return (
          <Col key={r[0]} {...a} radius={4} border={i === pick ? 'text' : 'text/0'} borderW={3} pad={i ? [8, 5] : [4, 2]} justify="between" onPress={() => setPick(i)} label={`${r[0]}, ${s.temp[i].toFixed(1)} degrees`}>
            <Text size={n ? 11 : 14} weight={700} color="#2b2140" lines={1}>{n ? r[0].split(' ')[i ? 0 : 1].replace('study', 'Study') : r[0]}</Text><Text size={n ? 17 : i ? 28 : 22} weight={800} leading={1} color="#2b2140">{s.temp[i].toFixed(1)}</Text>
          </Col>) })}
      </Stack>
      <Col w={n ? '100%' : 330} gap={20}>
        <Row w="fill"><Col grow gap={0}><Text size={40} weight={800} leading={1}>{clock(s.h)}</Text><Text color="muted">{outside(s.h).toFixed(1)} °C outside</Text></Col><Button size="lg" icon={run ? 'pause' : 'play'} label={run ? 'Pause' : 'Run'} onPress={() => setRun(!run)} /></Row>
        <Col w="fill" bg="surface" radius={20} pad={20} gap={14}>
          <Row w="fill"><Text grow size="xl" weight={800}>{room}</Text><Text color={on[pick] ? 'accent' : 'muted'} weight={700}>{on[pick] ? 'Heating' : 'Resting'}</Text></Row>
          <Row w="fill"><Button size="lg" icon="minus" label="Cooler" onPress={() => set(-0.5)} /><Text grow align="center" size={44} weight={800} leading={1}>{s.want[pick].toFixed(1)}°</Text><Button size="lg" icon="plus" label="Warmer" onPress={() => set(0.5)} /></Row>
          <Switch checked={s.open[pick]} onChange={v => setS(q => ({ ...q, open: q.open.map((o, i) => i === pick ? v : o) }))}>Window open</Switch>
        </Col>
        <Draw w="fill" h={176} label="Now against wanted, room by room">{({ w }) => { const L = 96, X = t => L + (t - 8) / 17 * (w - L - 16); return (<>
          {[10, 15, 20, 25].map(t => <Fragment key={t}><Line x1={X(t)} x2={X(t)} y1={0} y2={156} stroke="line" /><Label x={X(t)} y={172} anchor="center" size={12} color="muted">{t}°</Label></Fragment>)}
          {ROOMS.map((r, i) => <Fragment key={r[0]}><Label x={0} y={12 + i * 22} base="middle" size={14} weight={i === pick ? 800 : 500} color="text">{r[0]}</Label><Line x1={X(s.temp[i])} x2={X(s.want[i])} y1={12 + i * 22} y2={12 + i * 22} stroke="text/30" strokeW={5} /><Circle cx={X(s.want[i])} cy={12 + i * 22} r={5} fill="bg" stroke="text" strokeW={2} /><Circle cx={X(s.temp[i])} cy={12 + i * 22} r={6} fill={on[i] ? 'accent' : 'text'} motion="smooth" /></Fragment>)}</>) }}</Draw>
        <Choice wide value={mode} options={Object.keys(PLAN)} onChange={m => { setMode(m); setS(q => ({ ...q, want: PLAN[m] })) }} />
        <Text color="muted">Boiler at {Math.round(fire / 7 * 100)}%. {s.kwh.toFixed(1)} kWh since midnight.</Text>
      </Col>
    </Row>
  )
}
