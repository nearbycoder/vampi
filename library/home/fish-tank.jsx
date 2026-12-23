export const page = { title: 'Fish tank', icon: 'fish', about: 'Water tests, and how much of it to change', style: {
  dark: true, colors: { bg: '#04222b', surface: '#0b323d', raised: '#124452', line: '#2a6473', text: '#e6f6f4', muted: '#94bfc3', accent: '#5fd3c0', onAccent: '#04222b', bad: '#ff8d75', good: '#7fdba0' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 99, card: 20 }, sizes: { sm: 14, md: 16 } } }
// Lowest and highest on the scale, the healthy part, the step, the unit.
const TESTS = { ph: ['pH', 5.5, 8.5, 6.4, 7.4, 0.1, ''], temp: ['Warmth', 18, 32, 23, 26, 0.5, '°'], nitrite: ['Nitrite', 0, 1, 0, 0.05, 0.05, ' mg'], nitrate: ['Nitrate', 0, 80, 0, 25, 5, ' mg'], kh: ['Hardness', 0, 16, 3, 10, 1, '°dH'] }
export const samples = { './tests': [[-28, 6.9, 25, 0, 20, 5], [-21, 7, 25, 0, 30, 5], [-14, 6.8, 24.5, 0, 15, 4], [-7, 6.8, 25, 0, 25, 4]].map(([d, ph, temp, nitrite, nitrate, kh]) => ({ id: today(d), ph, temp, nitrite, nitrate, kh })), './changes': [{ on: today(-20), part: 50 }, { on: today(-7), part: 30 }] }
// name, how many, litres each one wants, body, stripe, size
const FISH = [['Neon tetra', 8, 4, '#3fb6d8', '#e5533d', 0.7], ['Honey gourami', 2, 15, '#e8a33c', '#b8641f', 1.25], ['Corydoras', 5, 8, '#c9b79a', '#5d5346', 0.95]]
const ago = d => { const n = Math.round((Date.parse(today()) - Date.parse(d)) / 864e5); return n < 1 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago` }

function Water({ w, h, t, dirt, fish }) {
  const all = fish.flatMap((f, k) => Array.from({ length: Math.min(12, f[1]) }, (_, i) => ({ f, k, i })))
  return (
    <>
      <Rect x={0} y={0} w={w} h={h} fill={{ from: dirt > 1.3 ? '#3f8068' : dirt > 0.8 ? '#2c8c8d' : '#1f93a8', to: dirt > 1 ? '#0e3f38' : '#073a4c' }} />
      {[0.12, 0.34, 0.58, 0.8].map((x, i) => <Path key={x} d={`M${w * x} 0L${w * (x + 0.09)} 0L${w * (x + 0.02) - 60} ${h}L${w * (x - 0.12) - 60} ${h}Z`} fill="#ffffff" opacity={0.045 + 0.02 * Math.sin(t / 1800 + i)} />)}
      <Path d={`M0 ${h * 0.9}Q${w * 0.25} ${h * 0.84} ${w * 0.5} ${h * 0.9}T${w} ${h * 0.88}V${h}H0Z`} fill="#c9a873" /><Path d={`M${w * 0.62} ${h * 0.92}Q${w * 0.63} ${h * 0.7} ${w * 0.71} ${h * 0.72}Q${w * 0.8} ${h * 0.68} ${w * 0.83} ${h * 0.92}Z`} fill="#3a4f55" /><Path d={`M${w * 0.56} ${h * 0.94}Q${w * 0.58} ${h * 0.83} ${w * 0.64} ${h * 0.84}T${w * 0.7} ${h * 0.94}Z`} fill="#4c646a" />
      {Array.from({ length: 13 }, (_, i) => { const x = w * (0.03 + i * 0.024) + (i > 7 ? w * 0.6 : 0), high = h * (0.28 + ((i * 29) % 13) / 30), sway = Math.sin(t / 1300 + i) * 9; return <Path key={i} d={`M${x} ${h * 0.92}Q${x - 10} ${h * 0.92 - high * 0.5} ${x + sway} ${h * 0.92 - high}Q${x + 12} ${h * 0.92 - high * 0.5} ${x + 8} ${h * 0.92}Z`} fill={i % 2 ? '#3f9a5e' : '#2c7a4c'} /> })}
      {all.map(({ f: [, , , body, stripe, z], k, i }) => {
        const pace = [26, 13, 9][k % 3], wide = w + 160, raw = (t / 1000 * pace * (1 + i * 0.06) + i * wide / 7.3 + k * 210) % (wide * 2), right = raw < wide, x = (right ? raw : wide * 2 - raw) - 80, y = h * [0.34, 0.2, 0.83][k % 3] + ((i * 47) % 9) * h * [0.032, 0.03, 0.006][k % 3] + Math.sin(t / 900 + i * 2) * 5, s = (screen.narrow ? 13 : 19) * z * (right ? 1 : -1), a = Math.abs(s)
        return <Fragment key={k + '-' + i}><Path d={`M${x - s * 1.5} ${y}L${x - s * 2.5} ${y - a * 0.8}L${x - s * 2.2} ${y}L${x - s * 2.5} ${y + a * 0.8}Z`} fill={stripe} /><Path d={`M${x + s * 1.7} ${y}Q${x} ${y - a * 1.25} ${x - s * 1.7} ${y}Q${x} ${y + a * 1.25} ${x + s * 1.7} ${y}Z`} fill={body} /><Path d={`M${x + s * 0.7} ${y + a * 0.12}Q${x - s * 0.4} ${y + a * 0.34} ${x - s * 1.5} ${y}`} stroke={stripe} strokeW={a * 0.24} /><Circle cx={x + s * 1.05} cy={y - a * 0.12} r={a * 0.14} fill="#04222b" /></Fragment>
      })}
    </>
  )
}

export default function FishTank() {
  const tests = useRecords('./tests', { sort: 'id' }), changes = useRecords('./changes', { sort: '-on' })
  const [litres, setLitres] = useSaved('litres', 120)
  const [fish, setFish] = useSaved('fish', FISH)
  const last = tests.at(-1) ?? { ph: 7, temp: 25, nitrite: 0, nitrate: 10, kh: 5 }, [draft, setDraft] = useState(null)
  const t = useNow(60), v = draft ?? last, off = Object.entries(TESTS).filter(([k, [, , , low, high]]) => v[k] < low - 1e-6 || v[k] > high + 1e-6)
  // Changing a part of the water takes the same part of the nitrate out. Nitrite is poison: then it is half, today.
  const part = v.nitrite > 0.1 ? 50 : v.nitrate > 10 ? Math.min(60, Math.max(15, Math.ceil((1 - 12 / v.nitrate) * 10) * 5)) : 0, need = fish.reduce((a, f) => a + f[1] * f[2], 0)
  const save = () => { tests.put(today(), { ph: v.ph, temp: v.temp, nitrite: v.nitrite, nitrate: v.nitrate, kh: v.kh }); setDraft(null) }
  const change = () => { changes.add({ on: today(), part }); tests.put(today(), { ...v, id: today(), nitrate: Math.round(v.nitrate * (1 - part / 100)), nitrite: +(v.nitrite * (1 - part / 100)).toFixed(2) }); setDraft(null) }
  const wide = screen.narrow ? screen.width : screen.width - 380, high = screen.narrow ? 330 : screen.height, Flow = screen.narrow ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} align="stretch">
      <Stack w={wide} h={high}>
        <Draw x={0} y={0} w={wide} h={high} label="The tank"><Water w={wide} h={high} t={t} dirt={v.nitrate / 40 + v.nitrite * 2} fish={fish} /></Draw>
        <Col x={screen.narrow ? 16 : 44} y={screen.narrow ? 16 : 40} gap={4} w={wide - (screen.narrow ? 32 : 88)}>
          <Text size={screen.narrow ? 32 : 58} weight={800} leading={1.02} track={-1}>{part ? `Change ${Math.round(litres * part / 500) * 5} litres` : off.length ? `Watch the ${off[0][1][0].replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase())}` : 'The water is good'}</Text>
          <Text size={screen.narrow ? 15 : 19} maxW={440}>{changes[0] ? `Last changed ${ago(changes[0].on)}, ${changes[0].part}%.` : 'Never changed.'}{need > litres ? ` The fish want ${need} litres, there are ${litres}.` : ''}</Text>
        </Col>
      </Stack>
      <Col w={screen.narrow ? 'fill' : 380} gap={screen.narrow ? 18 : 22} pad={screen.narrow ? [16, 22] : [30, 36]} bg="bg">
        <Row w="fill"><Text grow weight={800} size={20}>{draft ? 'Today’s test' : tests.length ? `Tested ${ago(last.id)}` : 'No test yet'}</Text>{draft && <Button size="sm" kind="primary" onPress={save}>Save</Button>}</Row>
        {Object.entries(TESTS).map(([k, [name, min, max, low, top, step, unit]]) => { const bad = off.some(o => o[0] === k), set = e => { const raw = min + Math.max(0, Math.min(1, e.x / e.w)) * (max - min); setDraft({ ...v, [k]: +(Math.round(raw / step) * step).toFixed(2) }) }
          return (
            <Col key={k} w="fill" gap={4}>
              <Row w="fill"><Text grow>{name}</Text><Text weight={800} color={bad ? 'bad' : 'text'}>{v[k]}{unit}</Text></Row>
              <Draw w="fill" h={28} onPress={set} onDrag={set} label={name} cursor="pointer">{({ w }) => { const x = q => 7 + (q - min) / (max - min) * (w - 14); return <><Rect x={0} y={10} w={w} h={8} r={4} fill="raised" /><Rect x={x(low) - 7} y={10} w={x(top) - x(low) + 14} h={8} r={4} fill="accent" opacity={0.75} /><Circle cx={x(v[k])} cy={14} r={9} fill={bad ? 'bad' : 'text'} stroke="bg" strokeW={3} /></> }}</Draw>
            </Col>) })}
        {part > 0 && <Button wide size="lg" kind="primary" icon="drop" onPress={change}>I changed {part}% of it</Button>}
        <Col w="fill" gap={6}>
          {fish.map((f, i) => <Row key={f[0]} w="fill" gap={10}><Col w={18} h={10} radius={5} bg={f[3]} /><Text grow lines={1}>{f[0]}</Text><Stepper value={f[1]} min={0} max={40} onChange={n => setFish(fish.map((g, j) => j === i ? g.map((q, m) => m === 1 ? n : q) : g))} /></Row>)}
          <Row w="fill"><Text grow color="muted">Litres in the tank</Text><Stepper value={litres} min={20} max={900} step={10} onChange={setLitres} /></Row>
        </Col>
      </Col>
    </Flow>
  )
}
