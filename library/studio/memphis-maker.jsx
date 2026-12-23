export const page = { title: 'Memphis', icon: 'shuffle', about: 'Loud patterns from a few shapes', style: {
  dark: false, colors: { bg: '#fdf3e3', surface: '#ffffff', raised: '#ffe08a', line: '#141414', text: '#141414', muted: '#5f584d', accent: '#ff5a8a', onAccent: '#141414' },
  fonts: { body: 'geo', title: 'black' }, radius: { control: 0, card: 0 }, line: 2 } }

const SETS = [
  { name: 'Milan', bg: '#fdf3e3', inks: ['#ff5a8a', '#19b5a5', '#ffc52e', '#141414', '#4f6bed'] },
  { name: 'Lido', bg: '#8fd8d2', inks: ['#ffffff', '#ff6f59', '#254441', '#ffd23f', '#f7b2bd'] },
  { name: 'Laminate', bg: '#fafafa', inks: ['#141414', '#141414', '#141414', '#e8452c', '#141414'] },
  { name: 'Night bus', bg: '#1d2050', inks: ['#ff5db1', '#33e1c4', '#ffe14d', '#ffffff', '#ff8552'] },
]
const KINDS = ['squiggle', 'triangle', 'half', 'dots', 'cross', 'bars', 'ring', 'pill']
const random = seed => () => { seed = (seed * 16807 + 11) % 2147483647; return seed / 2147483647 }

function Motif({ kind, x, y, r, a, ink, back }) {
  const co = Math.cos(a), si = Math.sin(a), q = (u, v) => [x + (u * co - v * si) * r, y + (u * si + v * co) * r], s = (u, v) => q(u, v).map(n => n.toFixed(1)).join(' ')
  if (kind === 'squiggle') return <Path d={`M${s(-1.2, 0)}Q${s(-0.9, -0.7)} ${s(-0.6, 0)}Q${s(-0.3, 0.7)} ${s(0, 0)}Q${s(0.3, -0.7)} ${s(0.6, 0)}Q${s(0.9, 0.7)} ${s(1.2, 0)}`} stroke={ink} strokeW={r * 0.26} />
  if (kind === 'triangle') return <><Poly closed points={[q(0.12, -0.72), q(0.98, 0.78), q(-0.74, 0.78)]} fill={ink} /><Poly closed points={[q(0, -0.9), q(0.86, 0.6), q(-0.86, 0.6)]} stroke={back} strokeW={r * 0.13} fill="none" /></>
  if (kind === 'half') return <Path d={`M${s(-0.9, 0)}A${r * 0.9} ${r * 0.9} 0 0 1 ${s(0.9, 0)}Z`} fill={ink} />
  if (kind === 'dots') return <Path d={[-1, 0, 1].flatMap(i => [-1, 0, 1].map(j => `M${s(i * 0.6 + (j % 2) * 0.15, j * 0.5)}l.1 0`)).join('')} stroke={ink} strokeW={r * 0.24} />
  if (kind === 'cross') return <Path d={`M${s(-0.6, 0)}L${s(0.6, 0)}M${s(0, -0.6)}L${s(0, 0.6)}`} stroke={ink} strokeW={r * 0.34} cap="butt" />
  if (kind === 'bars') return <Path d={[-2, -1, 0, 1, 2].map(i => `M${s(-0.8, i * 0.3)}L${s(0.8, i * 0.3)}`).join('')} stroke={ink} strokeW={r * 0.13} cap="butt" />
  if (kind === 'ring') return <Circle cx={x} cy={y} r={r * 0.6} stroke={ink} strokeW={r * 0.3} />
  return <Path d={`M${s(-0.7, 0)}L${s(0.7, 0)}`} stroke={ink} strokeW={r * 0.5} />
}

// One loose grid, each cell pushed about and turned, never two of a kind in a row.
function Pattern({ p, w, h, zoom = 1 }) {
  const next = random(p.seed), step = p.gap * zoom, set = SETS[p.set], out = []
  let last = null
  if (p.kinds.length) for (let j = -1; j * step * 0.86 < h + step; j++) for (let i = -1; i * step < w + step; i++) {
    const pool = p.kinds.length > 1 ? p.kinds.filter(k => k !== last) : p.kinds, kind = pool[Math.floor(next() * pool.length)]
    last = kind
    out.push({ kind, x: (i + (j % 2 ? 0.5 : 0) + (next() - 0.5) * p.loose) * step, y: (j + (next() - 0.5) * p.loose) * step * 0.86, a: next() * Math.PI * 2, r: step * 0.3 * (0.7 + next() * 0.5), ink: set.inks[Math.floor(next() * set.inks.length)] })
  }
  return <><Rect x={0} y={0} w={w} h={h} fill={set.bg} />{out.map((m, i) => <Motif key={i} {...m} back={set.inks[3] === m.ink ? set.inks[2] : set.inks[3]} />)}</>
}

export const samples = { './swatches': [{ seed: 71, set: 1, gap: 90, loose: 0.4, kinds: ['squiggle', 'dots', 'half'] }, { seed: 12, set: 2, gap: 70, loose: 0.7, kinds: ['squiggle', 'cross', 'triangle'] }, { seed: 5, set: 3, gap: 110, loose: 0.3, kinds: KINDS }] }

export default function Memphis() {
  const swatches = useRecords('./swatches')
  const [p, setP] = useSaved('pattern', { seed: 2084, set: 0, gap: 104, loose: 0.45, kinds: ['squiggle', 'triangle', 'half', 'dots', 'cross', 'bars', 'ring'] })
  const slim = screen.narrow, set = f => setP(q => ({ ...q, ...f }))
  const flip = k => set({ kinds: p.kinds.includes(k) ? p.kinds.filter(x => x !== k) : [...p.kinds, k] })
  const high = slim ? 330 : screen.height
  useKey('space', () => set({ seed: Math.floor(Math.random() * 9000) + 1000 }))
  const panel = (
    <Col w={slim ? 'fill' : 316} gap={16} pad={20} bg="surface" border="line" borderW={3} shadow={{ x: 10, y: 10, blur: 0, color: '#141414' }}>
      <Row w="fill"><Text font="title" size={26} grow>Memphis</Text><Text size="sm" weight={600}>{`No. ${p.seed}`}</Text></Row>
      <Grid cols={4} gap={8}>{KINDS.map((k, i) => { const on = p.kinds.includes(k); return (
        <Draw key={k} w={slim ? 70 : 60} h={52} view={[60, 52]} bg={on ? 'raised' : 'surface'} label={k} onPress={() => flip(k)}><Motif kind={k} x={30} y={26} r={17} a={-0.3} ink={on ? '#141414' : '#b9b2a4'} back={on ? '#ff5a8a' : '#e4ddcf'} /><Rect x={1} y={1} w={58} h={50} stroke={on ? 'line' : '#d9d2c4'} strokeW={2} /></Draw>) })}</Grid>
      <Row w="fill" gap={8}>{SETS.map((s, i) => <Col key={s.name} grow gap={5} label={s.name} onPress={() => set({ set: i })}><Row w="fill" h={30} bg={s.bg} border="line" borderW={p.set === i ? 4 : 1.5} justify="center">{s.inks.slice(0, 3).map((c, j) => <Col key={j} w={10} h={10} radius={5} bg={c} />)}</Row><Text size="xs" weight={p.set === i ? 700 : 500} lines={1}>{s.name}</Text></Col>)}</Row>
      <Col gap={4}><Text size="sm" weight={600}>Size</Text><Slider label="Size" min={60} max={180} step={2} value={p.gap} onChange={gap => set({ gap })} /></Col>
      <Col gap={4}><Text size="sm" weight={600}>Scatter</Text><Slider label="Scatter" min={0} max={1} step={0.05} value={p.loose} onChange={loose => set({ loose })} /></Col>
      <Row w="fill" gap={8}><Button kind="primary" icon="shuffle" grow onPress={() => set({ seed: Math.floor(Math.random() * 9000) + 1000 })}>Shuffle</Button><Button icon="plus" onPress={() => swatches.add(p)}>Keep</Button></Row>
      <Scroll dir="x" gap={8}>
        {swatches.length > 120 && <Text color="muted">The first 120 of {swatches.length}</Text>}{swatches.slice(0, 120).map(s => <Stack key={s.id} w={64} h={64} align="end"><Draw w={64} h={64} label="Use this swatch" onPress={() => setP({ seed: s.seed, set: s.set, gap: s.gap, loose: s.loose, kinds: s.kinds })}><Pattern p={s} w={64} h={64} zoom={0.3} /><Rect x={1} y={1} w={62} h={62} stroke="line" strokeW={2} /></Draw>
          <Stack w={22} h={22} bg="surface" border="line" align="center" justify="center" label="Remove swatch" onPress={() => swatches.remove(s.id)}><Icon name="close" size={12} /></Stack></Stack>)}
        {!swatches.length && <Text size="sm" color="muted">Kept swatches stay here</Text>}
      </Scroll>
    </Col>
  )
  const art = <Draw w="fill" h={high} label="Pattern">{({ w, h }) => <Pattern p={p} w={w} h={h} zoom={slim ? 0.7 : 1} />}</Draw>
  if (slim) return <Col w="fill" gap={0}>{art}<Col pad={[14, 24, 26, 14]}>{panel}</Col></Col>
  return <Stack w="fill" h={screen.height} align="end" justify="center">{art}<Col w="hug" pad={[0, 48, 0, 0]}>{panel}</Col></Stack>
}
