export const page = { title: 'Ferments', icon: 'flask', about: 'Jars on the go, and how sour they are', style: {
  dark: true, colors: { bg: '#2a1430', surface: '#371c3f', raised: '#46264f', line: '#5f3a69', text: '#fbeef4', muted: '#c4a3c4', accent: '#ff9c6b', onAccent: '#2a1430', good: '#c8e07a' },
  fonts: { body: 'geo', title: 'didone' }, radius: { control: 14, card: 24 } } }
export const samples = { './jars': [
  { id: 'j1', name: 'Red kraut', ink: '#c02d74', began: today(-9), days: 21, salt: 2, weight: 1400, warm: 19, notes: [{ day: 3, sour: 1, say: 'Lively. Pushed it back under.' }, { day: 7, sour: 3, say: 'Clean, still crunchy.' }] },
  { id: 'j2', name: 'Kimchi', ink: '#e2552b', began: today(-5), days: 5, salt: 2.5, weight: 1100, warm: 20, notes: [{ day: 2, sour: 1, say: 'Garlic very loud.' }, { day: 5, sour: 4, say: 'There. Move it to the cold.' }] },
  { id: 'j3', name: 'Dill cucumbers', ink: '#8fae3a', began: today(-3), days: 10, salt: 3.5, weight: 1800, warm: 21, notes: [] },
  { id: 'j4', name: 'Hot sauce', ink: '#f0a020', began: today(-17), days: 28, salt: 3, weight: 600, warm: 20, notes: [{ day: 10, sour: 3, say: 'Fruit is coming through.' }] }] }
const INKS = ['#c02d74', '#e2552b', '#8fae3a', '#f0a020', '#efe0c0', '#7b4fb0'], day = 864e5
const age = j => Math.max(0, Math.round((new Date(today()) - new Date(j.began)) / day))

function Jar({ j, w, on, tick, onPress }) {
  const h = w * 1.42, at = age(j), done = at >= j.days, mid = w / 2, top = h * 0.16, level = h * 0.26, seed = [...j.name].reduce((a, c) => a + c.charCodeAt(0), 0)
  const live = Math.max(0, 9 - Math.abs(at - 4) * 0.9)
  return (
    <Col w={w} gap={10} align="center" onPress={onPress} label={`${j.name}, day ${at} of ${j.days}`}>
      <Draw w={w} h={h}>
        <Rect x={w * 0.2} y={h * 0.03} w={w * 0.6} h={h * 0.09} r={5} fill={on ? 'accent' : 'line'} motion="smooth" />
        <Path d={`M${w * 0.24} ${h * 0.13}H${w * 0.76}V${top}C${w * 0.95} ${h * 0.2} ${w * 0.95} ${h * 0.24} ${w * 0.95} ${h * 0.32}V${h * 0.9}Q${w * 0.95} ${h * 0.98} ${w * 0.84} ${h * 0.98}H${w * 0.16}Q${w * 0.05} ${h * 0.98} ${w * 0.05} ${h * 0.9}V${h * 0.32}C${w * 0.05} ${h * 0.24} ${w * 0.05} ${h * 0.2} ${w * 0.24} ${top}Z`} fill="surface" stroke={on ? 'accent' : 'line'} strokeW={2} />
        <Path d={`M${w * 0.09} ${level + 6}Q${mid} ${level - 4} ${w * 0.91} ${level + 6}V${h * 0.89}Q${w * 0.91} ${h * 0.95} ${w * 0.83} ${h * 0.95}H${w * 0.17}Q${w * 0.09} ${h * 0.95} ${w * 0.09} ${h * 0.89}Z`} fill={{ from: j.ink + 'aa', to: j.ink }} />
        {!done && Array.from({ length: Math.round(live) }, (_, i) => { const s = (seed * (i + 3) * 37) % 100, up = ((s * 7 + tick * (6 + i % 4)) % 100) / 100; return <Circle key={i} cx={w * (0.16 + s / 100 * 0.68)} cy={h * 0.92 - up * (h * 0.92 - level - 12)} r={2 + (i % 3)} fill="#ffffff" opacity={0.4} /> })}
        <Label x={mid} y={h * 0.56} anchor="center" base="middle" size={w * 0.36} font="didone" color="#ffffff">{String(at)}</Label>
        <Label x={mid} y={h * 0.84} anchor="center" size={13} color="#ffffff">{done ? 'ready' : `of ${j.days} days`}</Label>
      </Draw>
      <Text size={17} weight={600} lines={1}>{j.name}</Text>
    </Col>
  )
}
export default function Ferments() {
  const jars = useRecords('./jars'), small = screen.narrow
  const [at, setAt] = useState('j1')
  const [say, setSay] = useState('')
  const [sour, setSour] = useState(3)
  const tick = Math.floor(useNow(400) / 400) % 1000, j = jars.get(at) ?? jars[0]
  const start = () => setAt(jars.add({ name: 'New jar', ink: INKS[jars.length % INKS.length], began: today(), days: 14, salt: 2.5, weight: 1000, warm: 20, notes: [] }))
  const put = f => jars.put(j.id, f), taste = () => { put({ notes: [...j.notes.filter(n => n.day !== age(j)), { day: age(j), sour, say: say.trim() }] }); setSay('') }
  const w = small ? 148 : Math.min(190, (screen.width - 220) / Math.max(4, jars.length))
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Scroll dir="x" w="fill" gap={small ? 18 : 40} pad={small ? [18, 22] : [64, 40, 28, 64]} align="end">
        {jars.map(x => <Jar key={x.id} j={x} w={w} tick={tick} on={x.id === j?.id} onPress={() => setAt(x.id)} />)}
        {jars.length < 12 && <Col w={w * 0.7} h={w * 1.4} radius={26} border="line" borderW={2} justify="center" align="center" gap={8} onPress={start} label="Start a jar"><Icon name="plus" color="muted" /><Text color="muted">Start a jar</Text></Col>}
      </Scroll>
      <Col w="fill" h={10} bg={{ from: '#8a5a3c', to: '#5a3524' }}><Text> </Text></Col>
      {!j ? <Empty icon="flask" title="An empty shelf" /> : (
        <Grid cols={small ? 1 : ['fill', 'fill', 'fill']} gap={small ? 28 : 56} pad={small ? [20, 26] : [64, 34]}>
          <Col gap={14}>
            <Entry label="Name" value={j.name} size={34} font="title" onChange={name => put({ name })} />
            <Row gap={8}>{INKS.map(c => <Col key={c} w={26} h={26} radius={13} bg={c} border={c === j.ink ? 'text' : 'line'} borderW={2} label="Colour" onPress={() => put({ ink: c })}><Text> </Text></Col>)}</Row>
            <Row w="fill"><Text grow color="muted">Days to go</Text><Stepper value={j.days} min={1} max={365} onChange={days => put({ days })} /></Row>
            <Row w="fill"><Text grow color="muted">Began</Text><Text weight={600}>{j.began.slice(8)}.{j.began.slice(5, 7)}.</Text><Button kind="quiet" size="sm" icon="chevron-left" label="A day earlier" onPress={() => put({ began: new Date(new Date(j.began).getTime() - day).toISOString().slice(0, 10) })} /><Button kind="quiet" size="sm" icon="chevron-right" label="A day later" off={j.began >= today()} onPress={() => put({ began: new Date(new Date(j.began).getTime() + day).toISOString().slice(0, 10) })} /></Row>
            <Row><Button kind="quiet" icon="trash" onPress={() => jars.remove(j.id)}>Empty the jar</Button></Row>
          </Col>
          <Col gap={14}>
            <Row gap={8} align="end"><Text size={54} font="title" leading={1} color="accent">{(j.weight * j.salt / 100).toFixed(1)}</Text><Text color="muted">grams of salt</Text></Row>
            <Row w="fill" gap={10}><Text w={110}>{j.weight} g in the jar</Text><Col grow><Slider value={j.weight} min={100} max={3000} step={50} onChange={weight => put({ weight })} label="Weight with water" /></Col></Row>
            <Row w="fill" gap={10}><Text w={110}>{j.salt}% salt</Text><Col grow><Slider value={j.salt} min={1.5} max={6} step={0.1} onChange={salt => put({ salt })} label="Salt" /></Col></Row>
            <Text size="sm" color="muted" leading={1.5}>{j.salt < 2 ? 'Under 2% is risky. Keep it cool and everything under the brine.' : j.salt > 4 ? 'Slow and salty. Good for whole olives and long keeping.' : 'Weigh vegetables and any water together, then take the salt from that.'}</Text>
          </Col>
          <Col gap={12}>
            <Row w="fill" gap={6}>{[1, 2, 3, 4, 5].map(n => <Row key={n} grow h={38} justify="center" radius={10} bg={n <= sour ? 'accent' : 'raised'} onPress={() => setSour(n)} label={`Sourness ${n}`}><Text weight={600} color={n <= sour ? 'onAccent' : 'muted'}>{n}</Text></Row>)}</Row>
            <Input placeholder={`Taste on day ${age(j)}`} value={say} onChange={setSay} onEnter={taste} end={<Icon name="plus" label="Keep this note" onPress={taste} />} />
            {[...j.notes].reverse().slice(0, 5).map(n => <Row key={n.day} w="fill" gap={14} align="start"><Text size={22} font="title" w={28} color="accent" leading={1.1}>{n.day}</Text><Col grow gap={3}><Text>{n.say || 'Tasted'}</Text><Text size="sm" color="muted">{['', 'Barely sour', 'A little sour', 'Pleasantly sour', 'Properly sour', 'Sharp'][n.sour]}</Text></Col></Row>)}
            {!j.notes.length && <Text color="muted">No tasting notes yet. Day three is a good first try.</Text>}
          </Col>
        </Grid>)}
    </Col>
  )
}
