export const page = { title: 'Hot sauce', icon: 'flame', about: 'How hot across, how good up', style: {
  dark: true, colors: { bg: '#120404', surface: '#250a08', raised: '#3a120d', line: '#5a211a', text: '#fff0e2', muted: '#cf9a86', accent: '#ff4a1c', onAccent: '#120404' },
  fonts: { body: 'condensed', title: 'black' }, radius: { control: 4, card: 6 }, sizes: { md: 18, sm: 16, xs: 14 } } }
export const samples = { './sauces': [
  { name: 'Sriracha', shu: 2600, love: 66, ink: '#e5301d', left: 0.7, on: 'Eggs, noodles' }, { name: 'Chipotle', shu: 1300, love: 88, ink: '#7a2716', left: 0.4, on: 'Beans, pork' }, { name: 'Louisiana red', shu: 400, love: 60, ink: '#f0532a', left: 0.9, on: 'Fried chicken' }, { name: 'Green jalapeño', shu: 900, love: 34, ink: '#5f9a3a', left: 0.8, on: 'Tacos' },
  { name: 'Yellow habanero', shu: 58000, love: 90, ink: '#ffb31a', left: 0.3, on: 'Fish, mango' }, { name: 'Piri piri', shu: 26000, love: 64, ink: '#ff7a1c', left: 0.6, on: 'Chicken, prawns' }, { name: 'Scotch bonnet', shu: 140000, love: 76, ink: '#ffd84a', left: 0.55, on: 'Jerk anything' }, { name: 'Reaper extract', shu: 950000, love: 16, ink: '#5c0d18', left: 0.95, on: 'A dare' }] }
const LO = 2, HI = 6.2, WORDS = [[0, 'Warm'], [1000, 'Lively'], [5000, 'Hot'], [30000, 'Very hot'], [100000, 'Fierce'], [500000, 'Unwise']], word = s => WORDS.findLast(w => s >= w[0])[1]
const INKS = ['#e5301d', '#ffb31a', '#5f9a3a', '#7a2716', '#ff7a1c', '#5c0d18'], nice = s => { const p = Math.pow(10, Math.floor(Math.log10(s)) - 1); return Math.round(s / p) * p }, say = n => n >= 1e6 ? `${+(n / 1e6).toFixed(2)} million` : n.toLocaleString('en')

function Bottle({ s, x, y, k, on, onPress, onMove }) {
  const w = 52 * k, h = 118 * k, was = useRef(null), base = 0.94 * h, fill = (base - h * 0.36) * s.left
  return (
    <Stack x={x - w / 2 - 24} y={y - h / 2} w={w + 48} h={h + 24} align="center" onPress={onPress} label={`${s.name}, ${say(s.shu)} units`} motion="spring" onDrag={e => { if (e.phase === 'start') was.current = [x, y]; else if (was.current && Math.hypot(e.dx, e.dy) > 5) onMove(was.current[0] + e.dx, was.current[1] + e.dy) }}>
      <Draw x={24} y={0} w={w} h={h} view={[52, 118]}>
        <Path d="M20 14H32V34C32 42 46 44 46 56V106Q46 112 40 112H12Q6 112 6 106V56C6 44 20 42 20 34Z" fill="#ffffff" opacity={0.16} />
        <Path d={`M8 ${110 - (s.left * 60)}H44V104Q44 110 38 110H14Q8 110 8 104Z`} fill={s.ink} />
        <Path d="M20 14H32V34C32 42 46 44 46 56V106Q46 112 40 112H12Q6 112 6 106V56C6 44 20 42 20 34Z" stroke={on ? 'text' : s.ink} strokeW={on ? 3 : 1.6} />
        <Rect x={18} y={2} w={16} h={14} r={3} fill={on ? 'text' : s.ink} /><Rect x={11} y={66} w={30} h={24} r={2} fill="#fff0e2" /><Path d="M26 70C32 77 31 86 26 87C21 86 20 79 26 70Z" fill={s.ink} />
      </Draw>
      <Col x={0} y={h + 2} w={w + 48} align="center"><Text size={k < 0.8 ? 13 : 16} weight={600} lines={1}>{s.name}</Text></Col>
    </Stack>
  )
}
export default function Heat() {
  const sauces = useRecords('./sauces'), small = screen.narrow
  const [at, setAt] = useState(null)
  const [name, setName] = useState('')
  const W = screen.width, H = small ? 520 : screen.height - 190, pad = small ? 44 : 90, k = small ? 0.62 : 1, up = small ? 50 : 76, dn = small ? 80 : 118
  const x = s => pad + (Math.log10(s.shu) - LO) / (HI - LO) * (W - pad * 2), y = s => up + (1 - s.love / 100) * (H - up - dn)
  const move = (s, a, b) => sauces.put(s.id, { shu: nice(Math.pow(10, Math.max(LO, Math.min(HI, LO + (a - pad) / (W - pad * 2) * (HI - LO))))), love: Math.round(Math.max(0, Math.min(100, (1 - (b - up) / (H - up - dn)) * 100))) })
  const s = sauces.get(at), add = () => { if (name.trim() && !sauces.some(q => q.name === name.trim())) setAt(sauces.add({ name: name.trim(), shu: 8000, love: 50, ink: INKS[sauces.length % INKS.length], left: 1, on: '' })); setName('') }
  const fav = [...sauces].sort((a, b) => b.love - a.love)[0], Flow = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Stack w="fill" h={H} clip>
        <Draw x={0} y={0} w={W} h={H}>
          <Rect x={0} y={0} w={W} h={H} fill={{ from: '#1c0705', via: '#7a150b', to: '#ff5a14', angle: 90 }} opacity={0.75} /><Rect x={0} y={0} w={W} h={H} fill={{ from: '#12040400', to: '#120404ff' }} />
          {[2, 3, 4, 5, 6].map(p => { const v = pad + (p - LO) / (HI - LO) * (W - pad * 2); return <Fragment key={p}><Line x1={v} x2={v} y1={0} y2={H - 26} stroke="text" strokeW={1} opacity={0.14} /><Label x={v} y={H - 8} anchor="center" size={small ? 13 : 15} color="muted">{p === 6 ? '1 million' : Math.pow(10, p).toLocaleString('en')}</Label></Fragment> })}
          <Label x={small ? 12 : 26} y={small ? 24 : 34} size={small ? 14 : 17} weight={600} color="text">Would buy again</Label><Label x={small ? 12 : 26} y={H - 34} size={small ? 14 : 17} weight={600} color="muted">Never again</Label>
        </Draw>
        {[...sauces].sort((a, b) => (a.id === at) - (b.id === at)).map(q => <Bottle key={q.id} s={q} x={x(q)} y={y(q)} k={k} on={q.id === at} onPress={() => setAt(q.id === at ? null : q.id)} onMove={(a, b) => move(q, a, b)} />)}
      </Stack>
      <Flow w="fill" grow pad={small ? [18, 16] : [48, 24]} gap={small ? 14 : 40} align={small ? 'stretch' : 'center'}>
        {s ? <>
          <Col grow={!small} gap={0}><Entry label="Sauce" value={s.name} font="title" size={small ? 28 : 40} onChange={v => sauces.put(at, { name: v })} /><Text color="accent" size={22} weight={600}>{word(s.shu)}, {say(s.shu)} Scoville</Text></Col>
          <Col w={small ? 'fill' : 300} gap={8}><Input placeholder="Good on" value={s.on} onChange={on => sauces.put(at, { on })} /><Row w="fill" gap={12}><Text w={104}>{s.left <= 0.05 ? 'Empty' : `${Math.round(s.left * 100)}% left`}</Text><Col grow><Slider value={s.left} min={0} max={1} step={0.05} onChange={left => sauces.put(at, { left })} label="How much is left" /></Col></Row></Col>
          <Row gap={8}>{INKS.map(c => <Col key={c} w={26} h={26} radius={13} bg={c} border={c === s.ink ? 'text' : 'line'} borderW={2} label="Colour" onPress={() => sauces.put(at, { ink: c })}><Text> </Text></Col>)}<Button kind="danger" icon="trash" label="Remove the bottle" onPress={() => { sauces.remove(at); setAt(null) }} /></Row>
        </> : <>
          <Col grow={!small} gap={2}><Text font="title" size={small ? 26 : 40} leading={1.05}>{fav ? `${fav.name} still wins` : 'No bottles yet'}</Text><Text color="muted">{fav ? `${fav.on ? `Good on ${fav.on.toLowerCase()}. ` : ''}Drag a bottle to change your mind.` : 'Add the one in the fridge door.'}</Text></Col>
          <Input w={small ? undefined : 260} placeholder="Another bottle" value={name} onChange={setName} onEnter={add} end={<Icon name="plus" size={18} label="Add the bottle" onPress={add} />} />
        </>}
      </Flow>
    </Col>
  )
}
