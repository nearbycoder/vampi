export const page = { title: 'Colour steps', icon: 'palette', about: 'Eleven even steps from one colour' }

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950], L0 = [0.975, 0.945, 0.89, 0.82, 0.73, 0.64, 0.55, 0.46, 0.375, 0.29, 0.21]
const toLin = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), toGam = v => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)
// Oklab keeps steps even to the eye.
const lin = (l, c, h) => { const a = c * Math.cos(h * Math.PI / 180), b = c * Math.sin(h * Math.PI / 180), x = (l + 0.3963 * a + 0.2158 * b) ** 3, y = (l - 0.1056 * a - 0.0639 * b) ** 3, z = (l - 0.0895 * a - 1.2915 * b) ** 3; return [4.0767 * x - 3.3077 * y + 0.231 * z, -1.2685 * x + 2.6098 * y - 0.3413 * z, -0.0042 * x - 0.7034 * y + 1.7076 * z] }
const inside = q => q.every(v => v > -0.002 && v < 1.002)
const colour = (l, c, h) => { let q = lin(l, c, h); while (!inside(q) && c > 0.002) { c -= 0.004; q = lin(l, c, h) } return '#' + q.map(v => Math.round(255 * toGam(Math.max(0, Math.min(1, v)))).toString(16).padStart(2, '0')).join('') }
const parts = hex => [1, 3, 5].map(i => toLin(parseInt(hex.slice(i, i + 2), 16) / 255))
const read = hex => { const [r, g, b] = parts(hex), x = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0514 * b), y = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), z = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b), A = 1.978 * x - 2.4286 * y + 0.4506 * z, B = 0.0259 * x + 0.7828 * y - 0.8087 * z; return { c: Math.round(Math.hypot(A, B) * 1000) / 1000, h: Math.round((Math.atan2(B, A) * 180 / Math.PI + 360) % 360) } }
const shine = hex => { const [r, g, b] = parts(hex); return 0.2126 * r + 0.7152 * g + 0.0722 * b }, ratio = (a, b) => { const x = shine(a), y = shine(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
const ramp = q => STEPS.map((_, i) => colour(L0[i], q.c * (0.12 + 0.88 * Math.sin(Math.PI * Math.min(1, (i + 1.1) / 11.8)) ** 1.5), (q.h + (i - 5) * q.turn / 5 + 360) % 360))
export const samples = { './ramps': [{ name: 'Fern', h: 152, c: 0.13, turn: 8 }, { name: 'Clay', h: 42, c: 0.14, turn: -6 }, { name: 'Harbour', h: 240, c: 0.12, turn: 10 }, { name: 'Stone', h: 80, c: 0.014, turn: 0 }] }

export default function ColourSteps() {
  const ramps = useRecords('./ramps')
  const [openId, setOpenId] = useSaved('open', 's1')
  const [on, setOn] = useSaved('on', 1)
  const [at, setAt] = useSaved('step', 7)
  const [typed, setTyped] = useState('')
  const slim = screen.narrow, q = ramps.get(openId) ?? ramps[0]
  const add = () => setOpenId(ramps.add({ name: 'New colour', h: Math.floor(Math.random() * 360), c: 0.13, turn: 0 }))
  if (!q) return <Page title="Colour steps"><Empty icon="palette" title="No colours yet" action={<Button kind="primary" onPress={add}>Start one</Button>} /></Page>
  const cs = ramp(q), save = f => ramps.put(q.id, f), good = /^#?[0-9a-f]{6}$/i.test(typed.trim()), use = () => { if (good) { save(read('#' + typed.trim().replace('#', ''))); setTyped('') } }
  const ground = cs[on], ink = cs[at], r = ratio(ground, ink), first = STEPS.filter((_, i) => Math.abs(i - on) > 0 && ratio(ground, cs[i]) >= 4.5)
  const tell = `${STEPS[at]} on ${STEPS[on]} is ${r.toFixed(1)} to 1. ${r >= 7 ? 'Clear at any size.' : r >= 4.5 ? 'Good for reading text.' : r >= 3 ? 'Large words and icons only.' : 'Too close to read.'}`
  // Every step is a bar; its height is its lightness, so an uneven ramp shows as a broken stair.
  const stair = (
    <Row w="fill" gap={0} align="end" h={slim ? 210 : 330}>{cs.map((c, i) => { const dark = ratio(c, '#ffffff') > 4; return <Col key={i} grow h={(slim ? 60 : 84) + L0[i] * (slim ? 150 : 246)} bg={c} justify="between" align="center" pad={[0, 10]} label={`Step ${STEPS[i]}, ${c}`} tip="Copy" onPress={() => { app.copy(c); app.notify(`${c} copied`) }}><Text size={slim ? 11 : 14} weight={600} color={dark ? '#ffffff' : '#101010'}>{STEPS[i]}</Text>{!slim && <Text size={12} mono color={dark ? '#ffffff' : '#101010'}>{c.slice(1)}</Text>}</Col> })}</Row>
  )
  const Line = ({ name, value, children }) => <Row w="fill" gap={14} h={34}><Text w={slim ? 74 : 80} color="muted">{name}</Text><Col grow>{children}</Col><Text w={40} align="end" mono size={13}>{value}</Text></Row>
  const Pick = ({ name, value, onChange }) => <Row w="fill" gap={14}><Text w={slim ? 74 : 80} color="muted">{name}</Text><Row grow gap={slim ? 2 : 4}>{cs.map((c, i) => <Col key={i} grow h={34} bg={c} border={value === i ? 'text' : c} borderW={value === i ? 3 : 0} label={`${name} ${STEPS[i]}`} onPress={() => onChange(i)} />)}</Row></Row>
  const make = (
    <Col gap={14}><Line name="Hue" value={q.h}><Slider label="Hue" min={0} max={359} value={q.h} onChange={h => save({ h })} /></Line><Line name="Strength" value={Math.round(q.c * 400)}><Slider label="Strength" min={0} max={0.25} step={0.005} value={q.c} onChange={c => save({ c })} /></Line><Line name="Hue drift" value={q.turn}><Slider label="Hue drift from light to dark" min={-30} max={30} value={q.turn} onChange={turn => save({ turn })} /></Line>
      <Row w="fill" gap={8}><Input grow value={typed} label="Start from a hex colour" placeholder="From hex, 2f6f5e" onChange={setTyped} onEnter={use} /><Button off={!good} onPress={use}>Match</Button></Row></Col>
  )
  const test = (
    <Col gap={16}><Col w="fill" bg={ground} pad={slim ? 20 : 26} gap={6}><Text size={slim ? 26 : 32} weight={600} color={ink} leading={1.15}>Late ferry added</Text><Text color={ink}>Extra sailing at 23:40 on Fridays until the end of May.</Text></Col><Pick name="Ground" value={on} onChange={setOn} /><Pick name="Words" value={at} onChange={setAt} />
      <Text color={r < 4.5 ? 'text' : 'muted'}>{tell + (r < 4.5 && first.length ? ` Try ${first[0] > STEPS[on] ? first[0] : first.at(-1)}.` : '')}</Text></Col>
  )
  const list = <Grid cols={slim ? 1 : 4} gap={slim ? 10 : 20}>{ramps.map(o => <Col key={o.id} gap={7} label={`Open ${o.name}`} onPress={() => setOpenId(o.id)}><Row w="fill" h={slim ? 22 : 26} gap={0}>{ramp(o).map((c, i) => <Col key={i} grow h="fill" bg={c} />)}</Row><Text size="sm" weight={o.id === q.id ? 700 : 400} color={o.id === q.id ? 'text' : 'muted'}>{o.name || 'No name'}</Text></Col>)}</Grid>
  return (
    <Col w="fill" minH={screen.height} gap={slim ? 24 : 30} justify="between">
      <Col w="fill" gap={slim ? 14 : 0}><Row w="fill" pad={slim ? [18, 16, 0, 16] : [30, 48, 0, 48]} gap={8}><Entry grow value={q.name} label="Name" size={slim ? 34 : 46} weight={600} onChange={name => save({ name })} /><Button icon="copy" onPress={() => { app.copy(cs.map((c, i) => `${(q.name || 'colour').toLowerCase().replace(/\s+/g, '-')}-${STEPS[i]}: ${c}`).join('\n')); app.notify('Eleven steps copied') }}>{slim ? 'Copy' : 'Copy all'}</Button><Button icon="plus" label="New colour" onPress={add} /><Button kind="quiet" icon="trash" label="Delete" onPress={() => ramps.remove(q.id)} /></Row>{stair}</Col>
      <Grid cols={slim ? 1 : 2} gap={slim ? 30 : 64} pad={slim ? [16, 0] : [48, 0]} align="start">{make}{test}</Grid>
      <Col w="fill" pad={slim ? [0, 16, 24, 16] : [0, 48, 34, 48]}>{list}</Col>
    </Col>
  )
}
