export const page = { title: 'Canal lock', icon: 'wave', about: 'Take boats up and down one lock with its paddles and gates. A model', style: {
  dark: false, colors: { bg: '#f3e9cf', surface: '#e9dcb9', raised: '#ddcd9f', line: '#b8a878', text: '#1d3a34', muted: '#5c6650', accent: '#b3261e', onAccent: '#fff8e4', good: '#1f6a4d', warn: '#a35c00', bad: '#b3261e' },
  fonts: { body: 'geo', title: 'slab' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19, xl: 24, title: 34, hero: 54 }, radius: { control: 4, card: 4 } } }
const boat = (id, name, up, tone) => ({ id, name, up, tone }), RISE = 2.4
const NAMES = [['Heron', '#1f5a45'], ['Mary Ellen', '#a02c22'], ['Coal Tit', '#24405e'], ['Plenty', '#8a5a10'], ['Otter', '#54305a'], ['Good Hope', '#2d5f6b']]
// level: 0 low, 1 high. A gate opens only when the water on both its sides is level.
const FIRST = { t: 0, level: 0.38, top: false, low: false, fill: true, drain: false, inside: boat(0, 'Heron', true, '#1f5a45'), above: [boat(1, 'Plenty', false, '#8a5a10')], below: [boat(2, 'Mary Ellen', true, '#a02c22'), boat(3, 'Coal Tit', true, '#24405e')], through: 7, water: 0, next: 4 }
const step = s => {
  const t = s.t + 1, rate = (s.fill ? 0.02 : 0) - (s.drain ? 0.02 : 0); let level = Math.max(0, Math.min(1, s.level + rate * (s.fill ? 0.5 + (1 - s.level) : 0.5 + s.level))); if (s.fill && !s.drain && level > 0.985) level = 1; if (s.drain && !s.fill && level < 0.015) level = 0
  const v = { ...s, t, level, water: s.water + (s.drain ? Math.max(0, s.level - level) * 160 : 0) + (s.fill && s.drain ? 3.2 : 0) }
  if (t % 80 === 0 && s.above.length + s.below.length < 6) { const [name, tone] = NAMES[s.next % 6], up = s.next % 2 === 0, b = boat(s.next, name, up, tone); if (up) v.below = [...s.below, b]; else v.above = [...s.above, b]; v.next++ }
  return v
}

export default function CanalLock() {
  const n = screen.narrow
  const [s, setS] = useState(FIRST)
  const put = f => setS(v => ({ ...v, ...f(v) }))
  useInterval(() => setS(step), 200)
  const gate = which => put(v => {
    const need = which === 'top' ? 1 : 0, open = v[which]
    if (!open && Math.abs(v.level - need) > 0.001) { app.notify(which === 'top' ? 'The water presses on the top gates. Fill the lock first.' : 'The water presses on the bottom gates. Empty the lock first.'); return {} }
    if (!open && (which === 'top' ? v.low || v.drain : v.top || v.fill)) { app.notify('Close the other end first.'); return {} }
    return { [which]: !open }
  })
  const paddle = which => put(v => { if (!v[which] && (which === 'fill' ? v.low : v.top)) { app.notify('Close the gates at the other end first.'); return {} } return { [which]: !v[which] } })
  const move = () => put(v => {
    if (!v.top && !v.low) { app.notify('A boat can move when gates are open.'); return {} }
    if (v.inside) { const out = v.inside; if (out.up !== v.top) { app.notify(`${out.name} wants to go ${out.up ? 'up' : 'down'}.`); return {} } return { inside: null, through: v.through + 1 } }
    const line = v.top ? 'above' : 'below'; if (!v[line].length) { app.notify('Nobody waits on this side.'); return {} } return { inside: v[line][0], [line]: v[line].slice(1) }
  })
  const b = s.inside, say = s.fill && s.drain ? 'Both paddles are up. The canal runs away.' : s.fill && s.level < 1 ? 'The lock fills.' : s.drain && s.level > 0 ? 'The lock empties.' : s.top ? b ? b.up ? `${b.name} can leave at the top.` : 'Close the top gates and empty the lock.' : 'The top gates stand open.' : s.low ? b ? b.up ? 'Close the bottom gates and fill the lock.' : `${b.name} can leave at the bottom.` : 'The bottom gates stand open.' : s.level === 1 ? 'Level with the top. Its gates will open.' : s.level === 0 ? 'Level with the bottom. Its gates will open.' : 'The water stands still, part of the way.'
  const view = ({ w, h }) => {
    const A = w * (n ? 0.27 : 0.31), B = w * (n ? 0.73 : 0.69), hi = h * 0.36, lo = h * 0.66, bed = h * 0.86, sill = h * 0.52, y = lo + (hi - lo) * s.level, water = '#6fa79a', len = n ? 84 : 200, wall = h * 0.29
    const Boat = ({ q, x, y: at, L = len }) => { const d = q.up ? 1 : -1, k = L / 200, X = v => x + d * v * k, Y = v => at + v * (n ? 0.62 : 1); return <><Path d={`M${X(-100)} ${Y(-14)}H${X(72)}Q${X(94)} ${Y(-16)} ${X(100)} ${Y(-24)}L${X(90)} ${Y(12)}H${X(-96)}Z`} fill="#1d1d1a" motion="smooth" /><Path d={`M${X(-84)} ${Y(-14)}V${Y(-38)}H${X(36)}L${X(42)} ${Y(-14)}Z`} fill={q.tone} motion="smooth" />{(n ? [-60, -10] : [-68, -40, -12, 16]).map(v => <Rect key={v} x={X(v) - 6 * k - 2} y={Y(-32)} w={12 * k + 4} h={n ? 6 : 10} fill="#f7e7b4" motion="smooth" />)}<Rect x={X(-76) - 3} y={Y(-50)} w={6} h={n ? 8 : 12} fill="#1d1d1a" motion="smooth" /></> }
    const Gate = ({ x, open, from, to, name }) => <><Rect x={x - (open ? 3 : 9)} y={from} w={open ? 6 : 18} h={to - from} fill={open ? '#8d8464' : '#3a2f1f'} motion="smooth" />{!open && [0.25, 0.5, 0.75].map(k => <Line key={k} x1={x - 9} x2={x + 9} y1={from + (to - from) * k} y2={from + (to - from) * k} stroke="#6b5a3b" strokeW={2} />)}<Line x1={x - 4} x2={x + (name === 'top' ? -1 : 1) * (n ? 44 : 110)} y1={from - 8} y2={from - 12} stroke="#fffaf0" strokeW={n ? 6 : 10} /><Line x1={x - 4} x2={x + (name === 'top' ? -1 : 1) * (n ? 30 : 80)} y1={from - 8} y2={from - 11} stroke="#1d1d1a" strokeW={n ? 6 : 10} /></>
    const row = (list, x, d, at) => list.slice(0, n ? 1 : 2).map((q, i) => <Boat key={q.id} q={q} x={x + d * i * (n ? 60 : 130)} y={at} L={n ? 74 : 116} />)
    return (<><Rect x={0} y={hi} w={A} h={sill - hi} fill={water} /><Rect x={A} y={y} w={B - A} h={bed - y} fill={water} motion="smooth" /><Rect x={B} y={lo} w={w - B} h={bed - lo} fill={water} />
      <Path d={`M0 ${sill}H${A}V${bed}H${w}V${h}H0Z`} fill="#8b7f5f" />{Array.from({ length: 5 }, (_, i) => <Line key={i} x1={0} x2={A} y1={sill + (bed - sill) * i / 4} y2={sill + (bed - sill) * i / 4} stroke="#75694b" strokeW={1} />)}
      {row(s.above, A * (n ? 0.42 : 0.72), -1, hi)}{row(s.below, B + (w - B) * (n ? 0.55 : 0.3), 1, lo)}{b && <Boat q={b} x={(A + B) / 2} y={y} />}
      <Gate x={A} name="top" open={s.top} from={wall} to={sill} /><Gate x={B} name="low" open={s.low} from={wall} to={bed} />
      {[0, 0.5, 1, 1.5, 2].map(m => <Fragment key={m}><Line x1={B - 16} x2={B - (m % 1 ? 24 : 32)} y1={lo + (hi - lo) * m / RISE} y2={lo + (hi - lo) * m / RISE} stroke="text" strokeW={1.5} />{m % 1 === 0 && <Label x={B - 37} anchor="end" y={lo + (hi - lo) * m / RISE} base="middle" size={12} color="text">{m}</Label>}</Fragment>)}
      {s.fill && s.level < 1 && [0, 1, 2].map(i => <Path key={i} d={`M${A + 10} ${sill + 18 + i * 9}q18 ${(s.t + i) % 2 ? -7 : 7} 34 0t34 0`} stroke="#f3fbf4" strokeW={2.5} />)}{s.drain && s.level > 0 && [0, 1, 2].map(i => <Path key={i} d={`M${B + 12} ${bed - 14 - i * 9}q18 ${(s.t + i) % 2 ? -7 : 7} 34 0t34 0`} stroke="#f3fbf4" strokeW={2.5} />)}</>)
  }
  const End = ({ title, note, g, k }) => <Col grow w={n ? '100%' : undefined} gap={8} border="text" borders="t" borderW={2} pad={[12, 0, 0, 0]}><Row w="fill" align="baseline"><Text font="slab" size="lg" weight={600} grow>{title}</Text><Text size="sm" color="muted">{note}</Text></Row><Row gap={8} wrap><Button kind={s[k] ? 'primary' : undefined} onPress={() => paddle(k)}>{s[k] ? 'Drop paddles' : 'Raise paddles'}</Button><Button kind={s[g] ? 'primary' : undefined} onPress={() => gate(g)}>{s[g] ? 'Close gates' : 'Open gates'}</Button></Row></Col>
  return (
    <Col w="fill" minH={screen.height} justify="between" gap={n ? 16 : 20} pad={[0, n ? 18 : 34]}>
      <Row w="fill" wrap={n} pad={[n ? 14 : 44, 0]} gap={n ? 8 : 40} align="end"><Text grow minW={n ? 340 : 0} font="slab" size={n ? 28 : 44} weight={600} leading={1.12}>{say}</Text><Text size={n ? 15 : 17} leading={1.4} w={n ? '100%' : 270} color="muted">{s.through} boats through today. {Math.round(s.water)} tonnes of water let down.</Text></Row>
      <Draw w="fill" h={n ? 280 : 430} label="The lock from the side">{view}</Draw>
      <Row w="fill" wrap={n} pad={[n ? 14 : 44, 0]} gap={n ? 18 : 40} align="start"><End title="Top" note={s.above.length ? `${s.above.map(q => q.name).join(', ')} waiting` : 'nobody waits'} g="top" k="fill" /><Col gap={8} w={n ? '100%' : 210} align="center"><Text font="slab" size="xl" weight={600} leading={1.2}>{(s.level * RISE).toFixed(1)} m</Text><Button wide size="lg" icon="ship" onPress={move}>{b ? `${b.name} out` : 'Next boat in'}</Button></Col><End title="Bottom" note={s.below.length ? `${s.below.map(q => q.name).join(', ')} waiting` : 'nobody waits'} g="low" k="drain" /></Row>
    </Col>
  )
}
