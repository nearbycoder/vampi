export const page = { title: 'Seed posters', icon: 'sprout', about: 'Every number grows a different print', style: {
  dark: false, colors: { bg: '#e7e7e4', surface: '#ffffff', raised: '#d8d8d4', line: '#c2c2bd', text: '#1d1d1b', muted: '#63635e', accent: '#1d1d1b', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'geo' }, radius: { control: 999, card: 0 } } }

const SETS = [['#f4efe3', '#e4572e', '#17252a', '#f2b134', '#2b7a78'], ['#1b1f3b', '#f5e6c8', '#e06c4f', '#4d7ea8', '#f0b84a'], ['#f7f7f2', '#111111', '#d7263d', '#9aa0a6', '#111111'], ['#efd9ce', '#7a2e3a', '#d98c5f', '#33475b', '#f8f1e7'], ['#dfe8dc', '#23422f', '#f07f5a', '#f6d365', '#5e8b7e']]
const KINDS = ['Arcs', 'Strata', 'Orbits', 'Reeds']
const random = seed => { let s = (seed * 7919 + 131) % 2147483647; return () => { s = s * 16807 % 2147483647; return s / 2147483647 } }
const f = v => v.toFixed(1)

// A print is 300 by 420, and the seed decides all of it: kind, colours, and every mark.
const grow = (seed, only) => {
  const r = random(seed), kind = only ?? KINDS[Math.floor(r() * 4)], set = SETS[Math.floor(r() * SETS.length)], ink = () => set[1 + Math.floor(r() * 4)], out = []
  for (let i = 0; i < 4; i++) r()
  if (kind === 'Arcs') {
    const n = 3 + Math.floor(r() * 3), u = 252 / n, rows = Math.floor(348 / u)
    for (let y = 0; y < rows; y++) for (let x = 0; x < n; x++) {
      const X = 24 + x * u, Y = 24 + y * u, q = Math.floor(r() * 4), corner = [[X, Y, 0], [X + u, Y, 90], [X + u, Y + u, 180], [X, Y + u, 270]][q], rings = 1 + Math.floor(r() * 4), c = ink()
      if (r() < 0.16) { out.push({ t: 'r', x: X, y: Y, w: u, h: u, c: ink() }); continue }
      for (let k = rings; k > 0; k--) out.push({ t: 'q', x: corner[0], y: corner[1], a: corner[2], r: u * k / rings, c: k % 2 ? c : set[0] })
    }
  } else if (kind === 'Strata') {
    let y = 60 + r() * 60; const sun = { t: 'c', x: 70 + r() * 160, y: 70 + r() * 70, r: 22 + r() * 34, c: ink() }; out.push(sun)
    for (let i = 0; y < 400; i++) { const a = 6 + r() * 26, w = 0.6 + r() * 1.6, p = r() * 6, pts = Array.from({ length: 25 }, (_, k) => [k * 12.5, y + Math.sin(k / 24 * Math.PI * w + p) * a]); out.push({ t: 'p', c: set[1 + (i + Math.floor(seed)) % 4], d: `M${pts.map(q => q.map(f).join(' ')).join('L')}L300 420L0 420Z` }); y += 16 + r() * 46 }
  } else if (kind === 'Orbits') {
    const cx = 90 + r() * 120, cy = 130 + r() * 130, n = 7 + Math.floor(r() * 7)
    for (let i = 1; i <= n; i++) { const rad = i * (190 / n), from = r() * 360, len = 60 + r() * 270, c = ink(), w = 1.5 + r() * r() * 15; out.push({ t: 'a', x: cx, y: cy, r: rad, from, to: from + len, c, w }); if (r() < 0.55) out.push({ t: 'c', x: cx + Math.cos(from * Math.PI / 180) * rad, y: cy + Math.sin(from * Math.PI / 180) * rad, r: 4 + r() * 11, c: ink() }) }
    out.push({ t: 'c', x: cx, y: cy, r: 7 + r() * 12, c: ink() })
  } else {
    const n = 24 + Math.floor(r() * 26), bend = (r() - 0.5) * 150, by = {}
    for (let i = 0; i < n; i++) { const x = 20 + r() * 260, h = 110 + r() * 250, k = bend * (0.4 + r() * 0.8), c = ink(), w = 1 + r() * 5, top = [x + k, 396 - h]; out.push({ t: 'l', c, w, d: `M${f(x)} 396Q${f(x + k * 0.1)} ${f(396 - h * 0.6)} ${f(top[0])} ${f(top[1])}` }); if (r() < 0.6) out.push({ t: 'c', x: top[0], y: top[1], r: 3 + r() * 13, c: ink() }) }
  }
  return { kind, set, out }
}
function Print({ seed, only, w, ...rest }) {
  const g = useMemo(() => grow(seed, only), [seed, only])
  return (
    <Draw w={w} h={Math.round(w * 1.4)} view={[300, 420]} bg={g.set[0]} label={`Print ${seed}`} {...rest}>
      {g.out.map((s, i) => s.t === 'r' ? <Rect key={i} x={s.x} y={s.y} w={s.w} h={s.h} fill={s.c} /> : s.t === 'c' ? <Circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.c} /> : s.t === 'a' ? <Arc key={i} cx={s.x} cy={s.y} r={s.r} from={s.from} to={s.to} stroke={s.c} strokeW={s.w} /> : s.t === 'l' ? <Path key={i} d={s.d} stroke={s.c} strokeW={s.w} />
        : s.t === 'q' ? <Path key={i} fill={s.c} d={(() => { const a = s.a * Math.PI / 180, p = t => `${f(s.x + s.r * Math.cos(t))} ${f(s.y + s.r * Math.sin(t))}`; return `M${s.x} ${s.y}L${p(a)}A${f(s.r)} ${f(s.r)} 0 0 1 ${p(a + Math.PI / 2)}Z` })()} /> : <Path key={i} d={s.d} fill={s.c} />)}
      <Path d="M0 0H300V420H0ZM12 12V408H288V12Z" fill={g.set[0]} opacity={g.kind === 'Arcs' ? 0 : 1} />
    </Draw>
  )
}
export const samples = { './kept': [{ seed: 1907, only: null }, { seed: 42, only: 'Reeds' }, { seed: 318, only: 'Orbits' }, { seed: 77, only: 'Strata' }] }

export default function SeedPosters() {
  const kept = useRecords('./kept')
  const [seed, setSeed] = useSaved('seed', 1964)
  const [only, setOnly] = useSaved('only', null)
  const [words, setWords] = useState('')
  const slim = screen.narrow, w = slim ? 286 : 380, go = d => setSeed(Math.max(1, Math.min(99999, seed + d))), kind = grow(seed, only).kind, had = kept.find(k => k.seed === seed && (k.only ?? null) === only)
  useKey('left', () => go(-1)); useKey('right', () => go(1))
  // A word is a seed too: each letter moves the number on.
  const plant = () => { const t = words.trim(); if (!t) return; setSeed(/^\d{1,5}$/.test(t) ? Math.max(1, +t) : [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7) + 1); setWords('') }
  const frame = { y: 18, blur: 40, color: '#1d1d1b44' }
  const card = (
    <Col w={slim ? 'fill' : 230} gap={10} bg="surface" pad={18} shadow={{ y: 2, blur: 6, color: '#1d1d1b22' }}>
      <Text font="title" size={26} weight={600} leading={1.05}>{`No. ${seed}`}</Text><Text size="sm" color="muted">{`${kind}, ${only ? 'chosen by hand' : 'chosen by the seed'}. The same number always gives the same print.`}</Text>
      <Row w="fill" gap={6}><Entry grow value={words} label="A number or a name" placeholder="A number or a name" onChange={setWords} onEnter={plant} border="line" borderW={1} radius={999} pad={[12, 8]} /><Button icon="sprout" label="Plant" kind="primary" onPress={plant} /></Row>
      <Row w="fill" gap={8}><Button icon="shuffle" grow onPress={() => setSeed(1 + Math.floor(Math.random() * 99998))}>Any</Button><Button icon={had ? 'check' : 'plus'} grow onPress={() => (had ? kept.remove(had.id) : kept.add({ seed, only }))}>{had ? 'Kept' : 'Keep'}</Button></Row>
    </Col>
  )
  const kinds = <Row gap={slim ? 14 : 20} w="hug">{[[null, 'Any kind'], ...KINDS.map(k => [k, k])].map(([k, n]) => <Text key={n} weight={only === k ? 700 : 400} color={only === k ? 'text' : 'muted'} onPress={() => setOnly(k)}>{n}</Text>)}</Row>
  const shelf = <Scroll dir="x" gap={14} w="fill">{kept.length > 120 && <Text color="muted">The first 120 of {kept.length}</Text>}{kept.slice(0, 120).map(k => <Col key={k.id} gap={5} align="center" label={`Hang print ${k.seed}`} onPress={() => { setSeed(k.seed); setOnly(k.only ?? null) }}><Print seed={k.seed} only={k.only ?? undefined} w={slim ? 64 : 70} /><Text size="xs" color="muted">{k.seed}</Text></Col>)}{!kept.length && <Text size="sm" color="muted">Kept prints lean here</Text>}</Scroll>
  const main = <Col w="hug" shadow={frame} bg="surface" pad={slim ? 10 : 14}><Print seed={seed} only={only ?? undefined} w={w} /></Col>
  if (slim) return <Col w="fill" gap={18} pad={[16, 20]} align="center"><Row w="fill" justify="between"><Button kind="quiet" icon="chevron-left" label="The seed before" onPress={() => go(-1)} />{kinds}<Button kind="quiet" icon="chevron-right" label="The next seed" onPress={() => go(1)} /></Row>{main}{card}{shelf}</Col>
  return (
    <Col w="fill" minH={screen.height} justify="between" pad={[0, 30]} gap={18}>
      <Col pad={[40, 0]}>{kinds}</Col>
      <Row w="fill" justify="between" align="end" pad={[40, 0]}>
        <Print seed={Math.max(1, seed - 1)} only={only ?? undefined} w={170} opacity={0.6} onPress={() => go(-1)} />{main}<Print seed={seed + 1} only={only ?? undefined} w={170} opacity={0.6} onPress={() => go(1)} />{card}
      </Row>
      <Col pad={[40, 0]}>{shelf}</Col>
    </Col>
  )
}
