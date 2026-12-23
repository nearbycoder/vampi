export const page = { title: 'Still Water', icon: 'fish', about: 'An evening on a deep lake', style: {
  dark: true, colors: { bg: '#0d2430', surface: '#12303d', raised: '#1a3f4e', line: '#2f5a69', text: '#eef3ea', muted: '#9dbbbd', accent: '#f0a35e', onAccent: '#1d1206' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 20, card: 4 } } }
export const samples = { './log': [
  { id: 'f1', kind: 'Perch', cm: 27, depth: 4, day: '2026-12-19' }, { id: 'f2', kind: 'Roach', cm: 19, depth: 2, day: '2026-12-19' }, { id: 'f3', kind: 'Pike', cm: 71, depth: 7, day: '2026-12-21' } ] }

const KINDS = [{ name: 'Roach', from: 1.5, to: 5, cm: [12, 30], pull: 0.5, color: '#5f8f96' }, { name: 'Perch', from: 3, to: 8, cm: [16, 44], pull: 0.75, color: '#52807f' }, { name: 'Pike', from: 4, to: 11, cm: [48, 112], pull: 1.35, color: '#426a68' }, { name: 'Trout', from: 8, to: 15, cm: [30, 72], pull: 1.05, color: '#3b6473' }, { name: 'Char', from: 14, to: 21, cm: [28, 66], pull: 1.2, color: '#31536a' }]
const rnd = (a, b) => a + Math.random() * (b - a), DEEP = 22
const view = () => ({ W: screen.width / screen.height * 100, SKY: 30 })
const y = d => 30 + d * 3.05
const fishAt = (k, x) => { const s = KINDS[k], cm = Math.round(rnd(...s.cm) * rnd(0.75, 1)); return { k, cm, x, d: rnd(s.from, s.to), v: (Math.random() < 0.5 ? -1 : 1) * rnd(0.05, 0.13), wary: 0 } }
const fresh = () => ({ lure: 2.4, to: 5, fish: [0, 0, 0, 1, 1, 2, 3, 3, 4, 4, ...(screen.narrow ? [] : [0, 1, 1, 2, 3, 4])].map((k, i) => fishAt(k, (i * 0.31 % 1) * view().W)), state: 'fish', bite: null, tight: 0, out: 0, t: 0, said: 'Lower the lure and wait for the float to dip' })

function tick(n) {
  const { W } = view(), hook = W * 0.42
  n.t += 1
  if (n.state !== 'reel') n.lure += Math.max(-0.09, Math.min(0.09, n.to - n.lure))
  n.fish = n.fish.map((f, i) => {
    if (n.bite?.i === i) return n.state === 'reel' ? { ...f, x: hook + 3 + Math.sin(n.t / 7) * 2.5, d: n.out, v: Math.cos(n.t / 7) * 0.1 } : { ...f, x: f.x + (hook - Math.sign(f.v) * f.cm * 0.06 - f.x) * 0.12, d: f.d + (n.lure - f.d) * 0.12 }
    let { x, v, d } = f
    x += v; d += Math.sin((n.t + i * 90) / 60) * 0.004
    if (n.state === 'fish' && !f.wary && Math.abs(d - n.lure) < 3.5 && Math.abs(x - hook) < 30) { d += (n.lure - d) * 0.006; v = Math.sign(hook - x || 1) * Math.abs(v) } // it has seen the lure
    if (x < -12) v = Math.abs(v); if (x > W + 12) v = -Math.abs(v)
    return { ...f, x, v, d, wary: Math.max(0, f.wary - 1) }
  })
  if (n.state === 'fish' && !n.bite) {
    const i = n.fish.findIndex(f => !f.wary && Math.abs(f.d - n.lure) < 1.6 && Math.abs(f.x - hook) < 9 && Math.sign(f.v) === Math.sign(hook - f.x))
    if (i >= 0 && Math.random() < 0.05) { n.bite = { i, t: 62 }; n.said = 'A bite. Strike!' }
  } else if (n.state === 'fish') {
    n.bite = { ...n.bite, t: n.bite.t - 1 }
    if (n.bite.t <= 0) { const { i } = n.bite; n.fish = n.fish.map((f, j) => (j === i ? { ...f, wary: 400 } : f)); n.bite = null; n.said = 'It let go. Strike while the float is under' }
  } else if (n.state === 'reel') {
    const f = n.fish[n.bite.i], fight = KINDS[f.k].pull * (0.7 + 0.5 * Math.sin(n.t / 23) + 0.25 * Math.sin(n.t / 9)) * (0.6 + f.cm / 90)
    n.tight = Math.max(0, n.tight + Math.max(0, fight) * 0.6 - 0.95); n.out = Math.min(DEEP, n.out + Math.max(0, fight) * 0.018)
    if (n.tight > 100) { n.fish = n.fish.toSpliced(n.bite.i, 1, fishAt(f.k, -12)); n.bite = null; n.state = 'fish'; n.lure = 1; n.said = `The line broke. A ${KINDS[f.k].name.toLowerCase()} of size` }
    else if (n.out < 0.7) { n.caught = { kind: KINDS[f.k].name, cm: f.cm, depth: Math.round(n.from) }; n.state = 'landed'; n.fish = n.fish.toSpliced(n.bite.i, 1, fishAt(f.k, -12)); n.bite = null; n.lure = 1 }
  }
}
function Fish({ x, d, v, cm, k }) {
  const l = cm * 0.12 + 1.6, s = v < 0 ? -1 : 1, t = l * (k === 2 ? 0.13 : 0.2), a = y(d), p = (u, w) => `${(x + u * l * s).toFixed(2)} ${(a + w * t).toFixed(2)}`
  return <Path d={`M${p(0.5, 0)}Q${p(0.2, -1.5)} ${p(-0.3, -0.35)}L${p(-0.55, -1.1)}L${p(-0.47, 0)}L${p(-0.55, 1.1)}L${p(-0.3, 0.35)}Q${p(0.2, 1.4)} ${p(0.5, 0)}ZM${p(0.05, -0.95)}L${p(-0.12, -1.6)}L${p(-0.2, -0.6)}Z`} fill={KINDS[k].color} />
}

export default function StillWater() {
  const [g, setG] = useState(fresh)
  const log = useRecords('./log', { sort: '-cm' })
  const [open, setOpen] = useState(false)
  const { W } = view(), small = screen.narrow, hook = W * 0.42
  const act = f => setG(o => { const n = { ...o }; f(n); return n })
  const pull = () => act(n => {
    if (n.state === 'landed') { n.state = 'fish'; n.caught = null; n.said = 'Lower the lure again'; return }
    if (n.state === 'reel') { n.out -= 0.24; n.tight += 7; return }
    if (n.bite && n.bite.t < 50) { n.state = 'reel'; n.from = n.lure; n.out = n.lure; n.tight = 20; n.said = 'Reel in short pulls, rest when it runs' } else { n.bite = null; n.to = Math.max(1, n.to - 1); n.said = 'Too early' }
  })
  const lower = d => act(n => { n.to = Math.max(1, Math.min(DEEP - 1, n.to + d)) })
  useInterval(() => act(tick), g.state === 'landed' ? null : 33)
  useEffect(() => { if (g.caught) log.add({ ...g.caught, day: today() }) }, [g.caught])
  useKey('down', () => lower(1)); useKey('up', () => lower(-1)); useKey(['space', 'enter'], pull)
  const dip = g.bite && g.state === 'fish' ? 1.6 + Math.sin(g.t) * 0.4 : Math.sin(g.t / 14) * 0.25, depth = g.state === 'reel' ? g.out : g.lure, bx = hook - 15
  const best = KINDS.map(k => log.filter(l => l.kind === k.name)[0])
  const say = g.state === 'landed' ? `${g.caught.kind}, ${g.caught.cm} cm` : g.said
  return (
    <Stack w="fill" h={screen.height} clip>
      <Draw w={screen.width} h={screen.height} view={[W, 100]} label="Lake" onPress={pull} onDrag={e => e.phase === 'move' && act(n => { if (n.state === 'fish') n.to = Math.max(1, Math.min(DEEP - 1, (e.y / e.h * 100 - 30) / 3.05)) })}>
        <Rect x={0} y={0} w={W} h={31} fill={{ from: '#2c4257', via: '#a4696a', to: '#f0b073', angle: 180 }} />
        <Circle cx={W * 0.76} cy={26} r={4.2} fill="#ffdc9c" />
        <Path d={`M0 30V22L${W * 0.12} 17L${W * 0.22} 21L${W * 0.36} 14L${W * 0.52} 22L${W * 0.64} 19L${W * 0.82} 24L${W} 18V30Z`} fill="#4d4a5c" />
        <Path d={`M0 30V26L${W * 0.2} 24.5L${W * 0.5} 27L${W * 0.8} 25L${W} 27V30Z`} fill="#2b3646" />
        <Rect x={0} y={30} w={W} h={70} fill={{ from: '#2f6b78', via: '#143c4c', to: '#081a26', angle: 180 }} />
        <Path d={[0, 1, 2, 3].map(i => `M${W * 0.76 - 7 + i * 1.6} ${31.4 + i * 1.5}h${14 - i * 3.2}`).join('')} stroke="#ffdc9c" strokeW={0.45} opacity={0.6} />
        {g.fish.map((f, i) => <Fish key={i} {...f} />)}
        <Path d={`M0 100V96Q${W * 0.2} 93 ${W * 0.45} 97T${W} 95V100Z`} fill="#06131c" />
        <Path d={Array.from({ length: 5 }, (_, i) => `M${W - 3.4} ${y(i * 5)}h2.4`).join('')} stroke="muted" strokeW={0.25} />
        {[5, 10, 15, 20].map(d => <Label key={d} x={W - 4.6} y={y(d)} anchor="end" base="middle" size={small ? 1.7 : 1.9} font="serif" color="muted">{`${d} m`}</Label>)}
        <Path d={`M${bx - 11} 28.6Q${bx - 3} 32.6 ${bx + 7} 28.4L${bx + 5.4} 31.4H${bx - 9}Z`} fill="#1a1c22" />
        <Path d={`M${bx - 3} 28.8L${bx - 2.6} 25.2Q${bx - 1.8} 23.8 ${bx - 1} 25.2L${bx + 0.8} 28.8Z`} fill="#1a1c22" /><Circle cx={bx - 1.6} cy={22.9} r={1.05} fill="#1a1c22" />
        <Path d={`M${bx} 26.4L${hook - 2} 17.6`} stroke="#1a1c22" strokeW={0.35} />
        <Path d={`M${hook - 2} 17.6Q${hook - 1} ${24} ${hook} ${30 + dip}V${y(depth)}`} stroke="#eef3ea" strokeW={0.14} opacity={0.8} />
        <Circle cx={hook} cy={30 + dip} r={0.75} fill="accent" /><Path d={`M${hook - 2.4 - g.t % 40 / 14} ${30.4}h1.4M${hook + 1 + g.t % 40 / 14} 30.4h1.4`} stroke="#eef3ea" strokeW={0.15} opacity={0.6} />
        <Path d={`M${hook} ${y(depth)}v1.2a.6.6 0 0 1-1.2 0`} stroke="accent" strokeW={0.35} />
      </Draw>
      <Col w="fill" h="fill" justify="between" pad={small ? [18, 18] : [36, 28]}>
        <Row w="fill" align="start" justify="between">
          <Col gap={2} maxW={small ? 270 : 560}><Text size={g.state === 'landed' ? (small ? 34 : 48) : small ? 20 : 26} leading={1.15}>{say}</Text><Text size={15} color="text" opacity={0.75}>{g.state === 'landed' ? `From ${g.caught.depth} metres. Tap to fish on` : g.state === 'reel' ? `${g.out.toFixed(1)} m of line out` : `Lure at ${g.lure.toFixed(1)} m`}</Text></Col>
          <Button kind="plain" icon="book" onPress={() => setOpen(true)}>{`${log.length}`}</Button>
        </Row>
        <Col w="fill" gap={12} align={small ? 'stretch' : 'start'}>
          {g.state === 'reel' && <Col w={small ? 'fill' : 420} gap={5}><Text size={14} color={g.tight > 75 ? 'accent' : 'text'}>{g.tight > 75 ? 'Let it run' : 'Line'}</Text><Progress value={g.tight / 100} h={8} color={g.tight > 75 ? 'accent' : 'text'} /></Col>}
          <Row gap={10} w={small ? 'fill' : undefined}><Button icon="arrow-up" label="Raise" onPress={() => lower(-1.5)} /><Button icon="arrow-down" label="Lower" onPress={() => lower(1.5)} /><Button kind="primary" wide={small} onPress={pull}>{g.state === 'reel' ? 'Pull' : g.state === 'landed' ? 'Fish on' : 'Strike'}</Button>{!small && <Text size={14} color="muted">Up and down for depth, space to strike and pull</Text>}</Row>
        </Col>
      </Col>
      {open && <Dialog title="Catch book" onClose={() => setOpen(false)}><Col w="fill" gap={0}>{KINDS.map((k, i) => <Row key={k.name} w="fill" pad={[0, 10]} gap={12} border="line" borders="b"><Draw w={54} h={24} view={[18, 8]}><Path d="M17 4Q11-1 5 3L1 0.6L2 4L1 7.4L5 5Q11 9 17 4Z" fill={k.color} /></Draw><Col grow><Text size={16}>{k.name}</Text><Text size={13} color="muted">{`${k.from} to ${k.to} metres`}</Text></Col><Text size={18} color={best[i] ? 'text' : 'muted'}>{best[i] ? `${best[i].cm} cm` : 'Not yet'}</Text></Row>)}</Col></Dialog>}
    </Stack>
  )
}
