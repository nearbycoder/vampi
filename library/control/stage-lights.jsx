export const page = { title: 'Stage lights', icon: 'lamp', about: 'Aim eight lamps, keep the look, and run the evening cue by cue', style: {
  dark: true, colors: { bg: '#0a0a0c', surface: '#141418', raised: '#222228', line: '#35353d', text: '#f1efe9', muted: '#96939a', accent: '#f1efe9', onAccent: '#0a0a0c', good: '#8fd0a0', warn: '#f0c070', bad: '#ff7a68' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 22, title: 28, hero: 60 }, radius: { control: 6, card: 6 } } }
const GELS = ['#ffe9c4', '#ffb14a', '#ff5a3c', '#e8468f', '#8a5cff', '#3f8cff', '#35d0c8', '#7fdc6a']
const lamp = (level, gel, aim) => ({ level, gel, aim }), X = i => 9 + i * 82 / 7
const CUES = [
  { name: 'House open', time: 3, lamps: Array.from({ length: 8 }, (_, i) => lamp(i % 2 ? 22 : 14, 5, X(i))) },
  { name: 'Morning in the kitchen', time: 4, lamps: [lamp(70, 1, 30), lamp(45, 0, 34), lamp(80, 1, 42), lamp(65, 0, 50), lamp(20, 6, 60), lamp(12, 5, 78), lamp(10, 5, 86), lamp(0, 5, 92)] },
  { name: 'The letter', time: 6, lamps: [lamp(0, 5, 10), lamp(12, 5, 20), lamp(0, 5, 50), lamp(95, 0, 58), lamp(40, 0, 60), lamp(0, 5, 60), lamp(12, 5, 84), lamp(0, 5, 92)] },
  { name: 'Storm', time: 1, lamps: Array.from({ length: 8 }, (_, i) => lamp(i % 3 ? 60 : 88, i % 3 ? 5 : 6, 100 - X(i))) },
  { name: 'Dance', time: 2, lamps: [lamp(80, 3, 36), lamp(70, 4, 20), lamp(80, 2, 52), lamp(70, 1, 44), lamp(70, 1, 56), lamp(80, 2, 48), lamp(70, 4, 80), lamp(80, 3, 64)] },
  { name: 'Dark', time: 5, lamps: Array.from({ length: 8 }, (_, i) => lamp(0, 5, X(i))) }].map((c, i) => ({ ...c, id: 'c' + i }))
const hex = (a, b, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - f) + parseInt(b.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('')
const between = (a, b, f) => a.map((l, i) => ({ level: l.level + (b[i].level - l.level) * f, aim: l.aim + (b[i].aim - l.aim) * f, gel: b[i].gel, ink: hex(l.ink ?? GELS[l.gel], GELS[b[i].gel], f) }))

function Fader({ value, ink, on, name, onChange, onPick }) {
  const h = 150, move = e => onChange(Math.round(Math.max(0, Math.min(100, 100 - (e.y - 12) / (e.h - 24) * 100)))), y = 12 + (100 - value) / 100 * (h - 24)
  return (
    <Col grow align="center" gap={6}>
      <Draw w="fill" h={h} label={`Lamp ${name}`} cursor="ns-resize" onPress={move} onDrag={move}>{({ w }) => <><Rect x={w / 2 - 2} y={8} w={4} h={h - 16} r={2} fill="raised" /><Rect x={w / 2 - 2} y={y} w={4} h={h - 8 - y} r={2} fill={ink} /><Rect x={w / 2 - Math.min(17, w / 2 - 2)} y={y - 8} w={Math.min(34, w - 4)} h={16} r={3} fill={on ? 'text' : '#7b7982'} /><Line x1={w / 2 - 11} x2={w / 2 + 11} y1={y} y2={y} stroke="bg" strokeW={2} /></>}</Draw>
      <Row w="fill" h={screen.narrow ? 40 : 30} justify="center" radius={4} bg={on ? 'raised' : undefined} border={on ? 'text' : 'line'} onPress={onPick} label={`Choose lamp ${name}`}><Text size="sm" weight={600}>{Math.round(value)}</Text></Row>
    </Col>)
}

export default function StageLights() {
  const n = screen.narrow
  const [cues, setCues] = useSaved('cues', CUES)
  const [at, setAt] = useState(1)
  const [now1, setNow] = useState(() => CUES[1].lamps.map(l => ({ ...l, ink: GELS[l.gel] })))
  const [fade, setFade] = useState(null) // { from, to, f, time }
  const [pick, setPick] = useState(2)
  const [name, setName] = useState('')
  useInterval(() => { const f = Math.min(1, fade.f + 0.05 / fade.time); setNow(between(fade.from, fade.to, f * f * (3 - 2 * f))); setFade(f >= 1 ? null : { ...fade, f }) }, fade ? 50 : null)
  const go = i => { const c = cues[i]; if (!c) return; setAt(i); setFade({ from: now1, to: c.lamps, f: 0, time: c.time }) }
  const set = (i, d) => { setFade(null); setPick(i); setNow(now1.map((l, k) => k === i ? { ...l, ...d } : l)) }
  const look = () => now1.map(l => lamp(Math.round(l.level), l.gel, Math.round(l.aim))), cue = cues[at]
  useKey('space', () => go((at + 1) % cues.length)); useKey('left', () => go(Math.max(0, at - 1)))
  const aim = e => { const x = Math.max(0, Math.min(100, e.x / e.w * 100)); if (e.phase === 'start') { const i = now1.map((l, k) => [Math.min(Math.abs(X(k) - x) + (e.y > 60 ? 50 : 0), Math.abs(l.aim - x) + (e.y > 60 ? 0 : 50)), k]).sort((a, b) => a[0] - b[0])[0][1]; setPick(i) } else if (e.phase === 'move') set(pick, { aim: x }) }
  const same = JSON.stringify(look()) === JSON.stringify(cue?.lamps)
  const stage = ({ w, h }) => {
    const F = h - (n ? 60 : 96), P = v => v / 100 * w, T = 34, spread = n ? 26 : 62
    return (<>
      <Rect x={0} y={0} w={w} h={h} fill="#0d0c10" /><Path d={`M0 ${F}H${w}V${h}H0Z`} fill="#1a171a" />
      {[...now1.keys()].map(i => { const l = now1[i], x = P(X(i)), a = P(l.aim), v = l.level / 100; return <Path key={i} d={`M${x - 5} ${T}L${x + 5} ${T}L${a + spread} ${F + 26}H${a - spread}Z`} fill={{ from: l.ink + Math.round(v * 190).toString(16).padStart(2, '0'), to: l.ink + Math.round(v * 34).toString(16).padStart(2, '0') }} /> })}
      {[...now1.keys()].map(i => { const l = now1[i], a = P(l.aim), v = l.level / 100, ry = n ? 11 : 20, y = F + (n ? 24 : 38); return <Path key={i} d={`M${a - spread} ${y}a${spread} ${ry} 0 1 0 ${spread * 2} 0a${spread} ${ry} 0 1 0 ${-spread * 2} 0Z`} fill={l.ink} opacity={v * 0.5} /> })}
      {[[0.42, 0.24], [0.58, 0.3]].map(([x, s], i) => { const y = F + (n ? 26 : 42), k = h * s, lit = Math.min(1, now1.reduce((b, l) => b + l.level / 100 * Math.max(0, 1 - Math.abs(l.aim / 100 - x) * 5), 0)); return <Path key={i} d={`M${w * x - k * 0.13} ${y}L${w * x - k * 0.1} ${y - k * 0.62}Q${w * x} ${y - k * 0.86} ${w * x + k * 0.1} ${y - k * 0.62}L${w * x + k * 0.13} ${y}ZM${w * x} ${y - k * 0.74}m${-k * 0.075} ${-k * 0.09}a${k * 0.075} ${k * 0.09} 0 1 0 ${k * 0.15} 0a${k * 0.075} ${k * 0.09} 0 1 0 ${-k * 0.15} 0Z`} fill={hex('#050506', '#c9a58a', lit * 0.75)} /> })}
      <Rect x={0} y={14} w={w} h={5} fill="#4a4852" /><Path d={Array.from({ length: 30 }, (_, i) => `M${i * w / 30} 19l${w / 60} -5l${w / 60} 5`).join('')} stroke="#4a4852" strokeW={1} />
      {now1.map((l, i) => <Fragment key={i}><Rect x={P(X(i)) - 9} y={17} w={18} h={18} r={3} fill={l.level > 1 ? l.ink : '#3a3942'} stroke={i === pick ? 'text' : '#0d0c10'} strokeW={2.5} /><Label x={P(X(i))} y={52} anchor="center" size={13} weight={i === pick ? 700 : 500} color="text">{i + 1}</Label></Fragment>)}
    </>)
  }
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="stretch" gap={0}>
      <Col grow={!n} w={n ? '100%' : undefined} gap={n ? 12 : 18} pad={n ? 0 : [0, 0, 26, 0]}>
        <Draw w="fill" h={n ? 330 : Math.max(380, screen.height - 250)} label="The stage. Drag a pool of light to aim its lamp" cursor="ew-resize" onDrag={aim}>{stage}</Draw>
        <Row w="fill" gap={n ? 4 : 16} pad={n ? [10, 0] : [30, 0]}>{now1.map((l, i) => <Fader key={i} name={i + 1} value={l.level} ink={l.ink} on={i === pick} onPick={() => setPick(i)} onChange={level => set(i, { level })} />)}</Row>
      </Col>
      <Col w={n ? '100%' : 330} pad={n ? [14, 18] : [26, 28]} gap={18} bg="surface">
        <Row gap={6} wrap>{GELS.map((g, i) => <Col key={g} w={29} h={n ? 40 : 29} radius={15} bg={g} border={now1[pick].gel === i ? 'text' : 'surface'} borderW={3} onPress={() => set(pick, { gel: i, ink: g })} label={`Colour ${i + 1}`} />)}</Row>
        <Col w="fill" gap={2}>{cues.map((c, i) => <Row key={c.id} w="fill" minH={n ? 46 : 42} gap={12} pad={[12, 0]} radius={6} bg={i === at ? 'text' : undefined} onPress={() => go(i)} label={`Go to ${c.name}`} motion="smooth"><Text w={18} color={i === at ? 'bg' : 'muted'}>{i + 1}</Text><Text grow lines={1} weight={i === at ? 600 : 400} color={i === at ? 'bg' : 'text'}>{c.name}</Text><Text size="sm" color={i === at ? 'bg' : 'muted'}>{c.time} s</Text></Row>)}</Col>
        <Progress value={fade ? fade.f : 1} h={3} color="text" />
        <Button kind="primary" size="lg" wide onPress={() => go((at + 1) % cues.length)}>Go</Button>
        {cue && <Row w="fill"><Text grow>Fade in seconds</Text><Stepper value={cue.time} min={1} max={30} onChange={time => setCues(cues.map((c, i) => i === at ? { ...c, time } : c))} /></Row>}
        <Row gap={8} wrap><Button kind="outline" off={same || !!fade || !cue} onPress={() => setCues(cues.map((c, i) => i === at ? { ...c, lamps: look() } : c))}>Keep in this cue</Button><Button kind="quiet" icon="trash" label="Delete this cue" off={cues.length < 2} onPress={() => { setCues(cues.filter((_, i) => i !== at)); setAt(Math.max(0, at - 1)) }} /></Row>
        <Row w="fill" gap={8}><Input grow placeholder="Keep as a new cue" value={name} onChange={setName} onEnter={() => { if (!name.trim()) return; setCues([...cues.slice(0, at + 1), { id: 'n' + now(), name: name.trim(), time: 3, lamps: look() }, ...cues.slice(at + 1)]); setAt(at + 1); setName('') }} /></Row>
      </Col>
    </Row>
  )
}
