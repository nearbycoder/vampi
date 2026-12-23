export const page = { title: 'Pigment mixer', icon: 'drop', about: 'Mix paint in parts and write the recipe down', style: {
  dark: false, colors: { bg: '#e6ebe7', surface: '#f8faf7', raised: '#d3dbd5', line: '#aebbb2', text: '#1f2a25', muted: '#55645c', accent: '#1f2a25', onAccent: '#f8faf7' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 999, card: 24 } } }

// Each paint: how much it returns in seven bands from violet to red, and how strongly it colours a mix.
const PAINTS = [
  ['Titanium white', [0.86, 0.94, 0.95, 0.95, 0.95, 0.95, 0.95], 1], ['Lemon yellow', [0.05, 0.08, 0.35, 0.86, 0.9, 0.91, 0.91], 1], ['Yellow ochre', [0.08, 0.1, 0.16, 0.34, 0.56, 0.62, 0.64], 0.8], ['Cadmium red', [0.04, 0.04, 0.04, 0.05, 0.16, 0.78, 0.86], 1.1], ['Crimson', [0.12, 0.1, 0.05, 0.03, 0.05, 0.36, 0.62], 1.3],
  ['Ultramarine', [0.42, 0.5, 0.2, 0.06, 0.03, 0.04, 0.12], 1.5], ['Phthalo blue', [0.2, 0.42, 0.4, 0.12, 0.03, 0.02, 0.02], 2.4], ['Viridian', [0.04, 0.1, 0.34, 0.3, 0.09, 0.03, 0.04], 1.6], ['Burnt umber', [0.04, 0.04, 0.05, 0.07, 0.11, 0.16, 0.19], 1.2], ['Lamp black', [0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03], 2.6],
]
// Paint takes light away, so mix how much each band is absorbed and scattered, not the colours you see.
const EYE = [[0.05, 0.01, 0.3], [0.02, 0.05, 0.42], [-0.05, 0.2, 0.2], [0.02, 0.42, 0.06], [0.3, 0.27, 0.01], [0.46, 0.05, 0.005], [0.2, 0, 0.005]]
const mix = parts => {
  const all = parts.reduce((n, p, i) => n + p * PAINTS[i][2], 0); if (!all) return null
  const band = EYE.map((_, b) => { const k = parts.reduce((n, p, i) => { const r = PAINTS[i][1][b]; return n + p * PAINTS[i][2] / all * (1 - r) ** 2 / (2 * r) }, 0); return 1 + k - Math.sqrt(k * k + 2 * k) })
  return [0, 1, 2].map(c => { const v = Math.max(0, Math.min(1, band.reduce((n, r, b) => n + r * EYE[b][c], 0) / EYE.reduce((n, e) => n + e[c], 0))); return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)) })
}
const hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const lab = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }), t = v => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116), x = t((r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.9505), y = t(r * 0.2126 + g * 0.7152 + b * 0.0722), z = t((r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)] }
const HUE = PAINTS.map((_, i) => hex(mix(PAINTS.map((_, j) => (i === j ? 1 : 0))))), NONE = PAINTS.map(() => 0), of = o => PAINTS.map((_, i) => o[i] ?? 0)
const WANT = [['Sage leaf', of({ 0: 6, 1: 2, 7: 1, 3: 1 })], ['Terracotta', of({ 0: 2, 2: 3, 3: 2, 8: 1 })], ['Winter sky', of({ 0: 9, 5: 1, 8: 1 })], ['Plum skin', of({ 0: 1, 4: 3, 5: 2 })], ['Wet slate', of({ 0: 5, 5: 2, 8: 2 })], ['Straw', of({ 0: 5, 2: 3, 1: 1 })]].map(([n, p]) => [n, hex(mix(p))])
export const samples = { './mixes': [{ name: 'Garden wall', parts: of({ 0: 4, 2: 3, 3: 1 }) }, { name: 'Deep water', parts: of({ 0: 1, 6: 2, 7: 1, 8: 1 }) }, { name: 'Moss', parts: of({ 1: 4, 5: 1, 8: 1 }) }, { name: 'Shadow on snow', parts: of({ 0: 12, 5: 1, 4: 1 }) }] }
// A soft uneven blob for paint on the glass.
const blob = (x, y, r, s) => { const p = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, q = r * (0.9 + 0.16 * Math.sin(a * 2 + s) * 0.6 + 0.07 * Math.cos(a * 3 + s * 2)); return [x + Math.cos(a) * q, y + Math.sin(a) * q] }), m = i => { const a = p[i % 9], b = p[(i + 1) % 9]; return `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}` }; return `M${m(8)}` + p.map((q, i) => `Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${m(i)}`).join('') + 'Z' }

export default function PigmentMixer() {
  const mixes = useRecords('./mixes')
  const [parts, setParts] = useSaved('parts', of({ 0: 4, 1: 2, 7: 1 }))
  const [goal, setGoal] = useSaved('goal', 0)
  const [name, setName] = useState('')
  const slim = screen.narrow, made = mix(parts), want = WANT[goal], total = parts.reduce((a, b) => a + b, 0)
  const A = made && lab(made), B = lab(rgb(want[1])), far = made ? Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]) : 100
  const words = !made ? 'Press a paint to put a part on the glass.' : far < 3 ? 'A match. Hold it to the light and you would not see the join.' : [Math.abs(A[0] - B[0]) > 3 ? (A[0] > B[0] ? 'too light' : 'too dark') : '', Math.abs(A[1] - B[1]) > 3 ? (A[1] > B[1] ? 'too red' : 'too green') : '', Math.abs(A[2] - B[2]) > 3 ? (A[2] > B[2] ? 'too yellow' : 'too blue') : ''].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase()) + '.'
  const set = (i, n) => setParts(p => p.map((v, k) => (k === i ? Math.max(0, Math.min(20, n(v))) : v)))
  const keep = () => { mixes.add({ name: name.trim() || `Near ${want[0].toLowerCase()}`, parts }); setName('') }
  const recipe = p => p.map((n, i) => (n ? `${n} ${PAINTS[i][0].toLowerCase()}` : '')).filter(Boolean).join(', ')
  const G = slim ? screen.width - 32 : 600, GH = slim ? 330 : 470, used = parts.map((n, i) => [n, i]).filter(q => q[0])
  const glass = (
    <Draw w={G} h={GH} view={[600, slim ? 553 : 470]} bg={{ from: '#fdfefd', to: '#dfe8e2', angle: 150 }} radius={slim ? 22 : 34} label="The mixing glass">
      <Path d="M-10 150L190 -10H270L-10 214Z" fill="#ffffff" opacity={0.6} />
      {used.map(([n, i], k) => { const a = (k + 0.5) / used.length * 6.283 - 1.6, x = 300 + Math.cos(a) * 218, y = (slim ? 276 : 220) + Math.sin(a) * (slim ? 208 : 156), r = 16 + Math.sqrt(n) * 11; return <Fragment key={i}><Path d={`M${x} ${y}Q${(x + 300) / 2 + 24} ${(y + 220) / 2} 300 ${slim ? 276 : 220}`} stroke={HUE[i]} strokeW={r * 0.7} opacity={0.75} /><Path d={blob(x, y, r, i)} fill={HUE[i]} /></Fragment> })}
      {made && <><Path d={blob(300, slim ? 276 : 220, 128, 2)} fill={hex(made)} /><Path d={`M${230} ${slim ? 240 : 184}Q300 ${slim ? 190 : 134} 372 ${slim ? 246 : 190}`} stroke="#ffffff" strokeW={7} opacity={0.22} /></>}
    </Draw>
  )
  const tubes = <Grid cols={slim ? 1 : 2} gap={slim ? 8 : 10}>{PAINTS.map(([n], i) => <Row key={n} h={48} gap={12} pad={[6, 0]} bg={parts[i] ? 'surface' : undefined} border={parts[i] ? 'surface' : 'line'} radius={24} label={`${n}, one part more`} onPress={() => set(i, v => v + 1)}><Col w={34} h={34} radius={17} bg={HUE[i]} border="line" /><Text grow>{n}</Text>{parts[i] > 0 && <><Text weight={700}>{parts[i]}</Text><Button size="sm" kind="quiet" icon="minus" label={`${n}, one part less`} onPress={() => set(i, v => v - 1)} /></>}</Row>)}</Grid>
  const match = (
    <Col w="fill" gap={14}><Row w="fill" gap={0} h={slim ? 76 : 96}><Col grow h="fill" bg={made ? hex(made) : 'raised'} radius={[24, 0, 0, 24]} pad={16} justify="end"><Text color={A && A[0] > 58 ? '#1f2a25' : '#ffffff'}>{made ? 'Yours' : ''}</Text></Col><Col grow h="fill" bg={want[1]} radius={[0, 24, 24, 0]} pad={16} justify="end"><Text color={B[0] > 58 ? '#1f2a25' : '#ffffff'}>{want[0]}</Text></Col></Row>
      <Text size="lg" lines={2}>{words}</Text><Row w="fill" gap={8} wrap>{WANT.map(([n, c], i) => <Col key={n} w={42} h={42} radius={21} bg={c} border={goal === i ? 'text' : 'surface'} borderW={3} label={`Match ${n}`} tip={n} onPress={() => setGoal(i)} />)}</Row></Col>
  )
  const book = <Grid cols={slim ? 1 : 4} gap={slim ? 14 : 20}>{mixes.slice(-(slim ? 12 : 8)).map(m => <Row key={m.id} gap={12} label={`Mix ${m.name} again`} onPress={() => setParts(m.parts)}><Draw w={50} h={50} view={[50, 50]}><Path d={blob(25, 25, 22, m.name.length)} fill={hex(mix(m.parts) ?? [255, 255, 255])} /></Draw><Col grow gap={1}><Text weight={600} lines={1}>{m.name}</Text><Text size="sm" color="muted" lines={2}>{recipe(m.parts)}</Text></Col><Button size="sm" kind="quiet" icon="close" label={`Forget ${m.name}`} onPress={() => mixes.remove(m.id)} /></Row>)}</Grid>
  const bar = <Row w="fill" gap={10} wrap={slim}><Input grow w={slim ? 'fill' : undefined} value={name} label="Name of this mix" placeholder="Name of this mix" onChange={setName} onEnter={keep} /><Button kind="primary" off={!made} onPress={keep}>Write it down</Button><Button off={!made} onPress={() => setParts(NONE)}>Wipe</Button></Row>
  if (slim) return <Col w="fill" gap={20} pad={[16, 18]}>{glass}{match}{tubes}{bar}{mixes.length ? book : <Text color="muted">Mixes you write down stay here.</Text>}</Col>
  return <Col w="fill" minH={screen.height} pad={[44, 36]} gap={26} justify="between"><Row w="fill" gap={44} align="start"><Col w={G} gap={18}>{glass}{bar}</Col><Col grow gap={24}>{match}{tubes}</Col></Row>{mixes.length ? book : <Text color="muted">Mixes you write down stay here.</Text>}</Col>
}
