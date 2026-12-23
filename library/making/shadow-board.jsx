export const page = { title: 'Shadow board', icon: 'hammer', about: 'Every tool has its shadow, so you see what is out', style: {
  dark: false, colors: { bg: '#e8b83a', surface: '#f4cf66', raised: '#d9a627', line: '#b88812', text: '#211a0a', muted: '#614a10', accent: '#211a0a', onAccent: '#f4cf66', bad: '#8d1f10' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 4, card: 6 } } }
// Shapes are drawn hanging, in a frame 100 wide and as tall as `h`. Two colours: grip and steel.
const KIND = {
  hammer: { h: 220, name: 'Hammer', steel: 'M14 14h50l12 -8v34l-12 -6h-6v14h-16v-14h-28Z', grip: 'M43 48h14l4 160q-11 8 -22 0Z', ink: '#a8662d' },
  saw: { h: 300, name: 'Hand saw', steel: 'M28 84L20 290h22L84 92Z', grip: 'M18 86q-6 -70 34 -74q40 0 40 40l-4 38Zm26 -14h22q4 -34 -12 -36q-14 2 -10 36Z', ink: '#a8662d' },
  driver: { h: 180, name: 'Screwdriver', steel: 'M45 78h10v86l4 12h-18l4 -12Z', grip: 'M34 14q16 -12 32 0l3 44q-4 14 -11 20h-16q-7 -6 -11 -20Z', ink: '#b3261e' },
  spanner: { h: 210, name: 'Spanner', steel: 'M30 8l6 26l28 0l6 -26q22 22 4 44l-14 10v92l12 8q18 22 -4 42l-4 -22h-28l-4 22q-22 -20 -4 -42l12 -8v-92l-14 -10q-18 -22 4 -44Z', grip: '', ink: '#8b949a' },
  pliers: { h: 200, name: 'Pliers', steel: 'M38 6h10l2 40l2 -40h10l10 60l-8 22h-28l-8 -22Z', grip: 'M34 88q-22 50 -14 104h14q0 -50 16 -86q16 36 16 86h14q8 -54 -14 -104Z', ink: '#23608f' },
  chisel: { h: 210, name: 'Chisel', steel: 'M40 92h20v96l-20 14Z', grip: 'M36 8h28l4 14l-6 56l-4 14h-16l-4 -14l-6 -56Z', ink: '#c98b3e' },
  square: { h: 210, name: 'Try square', steel: 'M8 14v24h60v164h24v-188Z', grip: 'M4 6h24v84h-24Z', ink: '#6d3f22' },
  mallet: { h: 220, name: 'Mallet', steel: '', grip: 'M12 12h76l6 68h-88ZM42 80h16l3 128h-22Z', ink: '#c98b3e' },
  clamp: { h: 290, name: 'Clamp', steel: 'M20 8h52v18h-34v254h-18ZM38 190h34v20h-34ZM56 210h8v30h-8Z', grip: 'M50 238h20v44h-20Z', ink: '#b3261e' },
  tape: { h: 100, name: 'Tape', steel: 'M10 78h80v8h-80Z', grip: 'M12 22q0 -12 12 -12h34q32 4 32 34v34h-78Z', ink: '#2f6a4a' },
}
const T = (kind, x, y, size, out, since) => ({ kind, x, y, size, out, since })
export const samples = { './tools': [T('saw', 40, 40, 'Panel, 10 tpi'), T('hammer', 160, 40, '450 g'), T('mallet', 275, 40, 'Beech'), T('square', 395, 40, '225 mm'), T('chisel', 505, 40, '12 mm'), T('chisel', 575, 40, '19 mm'), T('chisel', 645, 40, '25 mm', 'Marta', '2026-12-19'), T('spanner', 150, 300, '13 mm'), T('spanner', 240, 300, '17 mm', 'Own van', '2026-12-08'), T('spanner', 330, 300, '19 mm'), T('driver', 430, 300, 'PZ2'), T('driver', 500, 300, 'Slot, 6 mm'), T('pliers', 585, 300, 'Combination'), T('clamp', 45, 370, '300 mm', 'Jonas', '2026-12-21'), T('tape', 680, 300, '5 m')] }
const S = 25, days = d => Math.round((Date.parse(today()) - Date.parse(d)) / 864e5)

export default function ShadowBoard() {
  const tools = useRecords('./tools'), n = screen.narrow, [on, setOn] = useState(null), [drag, setDrag] = useState(null), [who, setWho] = useState(''), [adding, setAdding] = useState(false)
  const W = 800, wide = n ? screen.width * 1.75 : Math.min(screen.width - 380, screen.height * 1.15), u = wide / W, H = n ? 700 : Math.max(700, screen.height / u), it = on && tools.get(on), away = tools.filter(t => t.out)
  const hit = (x, y) => [...tools].reverse().find(t => x > t.x + 4 && x < t.x + 86 && y > t.y && y < t.y + KIND[t.kind].h * .9 + 10)
  const move = e => {
    const x = e.x / u, y = e.y / u
    if (e.phase === 'start') { const t = hit(x, y); setDrag(t ? { id: t.id, x: t.x, y: t.y, dx: x - t.x, dy: y - t.y } : null) }
    else if (drag && e.phase === 'move') setDrag({ ...drag, x: x - drag.dx, y: y - drag.dy })
    else if (drag) { tools.put(drag.id, { x: Math.max(5, Math.min(W - 95, Math.round(drag.x / 5) * 5)), y: Math.max(0, Math.min(H - KIND[tools.get(drag.id).kind].h * .9, Math.round(drag.y / 5) * 5)) }); setDrag(null) }
  }
  // A path of the frame moved to its place: only its first point is absolute in each piece, so scaling is done by the numbers.
  const put = (d, x, y) => d.replace(/([MLHVZhvlqQ])([^MLHVZhvlqQ]*)/g, (_, c, r) => { const v = r.trim().split(/\s+/).filter(Boolean).map(Number), k = .9 * u; return c + v.map((q, i) => c === 'H' ? x * u + q * k : c === 'V' ? y * u + q * k : c === 'M' || c === 'L' ? (i % 2 ? y : x) * u + q * k : q * k).map(q => q.toFixed(1)).join(' ') })
  const lend = () => { if (it && who.trim()) { tools.put(it.id, { out: who.trim(), since: today() }); setWho('') } }
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="stretch">
      <Scroll dir="x" w={n ? screen.width : wide}>
        <Draw w={wide} h={H * u} bg="#f0c650" label="The board. Tap a tool, or drag it to another peg" cursor="grab" onDrag={move} onPress={e => setOn(hit(e.x / u, e.y / u)?.id ?? null)}>
          {Array.from({ length: Math.floor(H / S) }, (_, r) => <Line key={r} x1={S * u / 2} y1={(r + .5) * S * u} x2={W * u} y2={(r + .5) * S * u} stroke="#c4931a" strokeW={5 * u} dash={[.1, S * u]} />)}
          {tools.map(t => { const k = KIND[t.kind], p = drag?.id === t.id ? drag : t, both = put(k.steel + k.grip, t.x, t.y); return <Fragment key={t.id}>
            <Path d={both} fill="text" stroke="text" strokeW={7 * u} />
            {!t.out && <><Path d={put(k.steel, p.x + 2, p.y - 2)} fill="#dfe4e6" stroke="#59636a" strokeW={1} /><Path d={put(k.grip, p.x + 2, p.y - 2)} fill={k.ink} stroke="#2a1a08" strokeW={1} /></>}
            {on === t.id && <Rect x={t.x * u} y={(t.y - 6) * u} w={92 * u} h={(k.h * .9 + 12) * u} r={6} stroke="text" strokeW={2} dash={[5, 5]} />}
            {t.out && <Label x={(t.x + 46) * u} y={(t.y + k.h * .9 + 18) * u} anchor="center" size={12} weight={700} color="bad">{t.out}</Label>}
          </Fragment> })}
        </Draw>
      </Scroll>
      <Col grow minW={280} bg="text" color="#f6e3ae" pad={n ? [18, 24] : [30, 40]} gap={20}>
        <Col gap={0}><Text size={n ? 64 : 88} weight={700} leading={.9} color="bg">{away.length}</Text><Text size={19}>{away.length === 1 ? 'tool is' : 'tools are'} not on the board</Text></Col>
        <Col gap={0}>{away.map(t => <Row key={t.id} w="fill" minH={52} gap={10} border="#5b4a1c" borders="t"><Col grow gap={0} onPress={() => setOn(t.id)} label={`Show ${KIND[t.kind].name}`}><Text weight={600}>{KIND[t.kind].name}, {t.size}</Text><Text size="sm" color="#c9b06b">{t.out}, {days(t.since) < 1 ? 'since today' : `for ${days(t.since)} days`}</Text></Col><Button size="sm" onPress={() => tools.put(t.id, { out: '', since: '' })}>Back</Button></Row>)}</Col>
        {it ? <Col gap={10} pad={16} bg="surface" color="text" radius="card">
          <Row w="fill"><Text grow size={18} weight={700}>{KIND[it.kind].name}</Text><Icon name="trash" size={16} color="muted" label="Take it off for good" onPress={() => { tools.remove(it.id); setOn(null) }} /></Row>
          <Input value={it.size} label="Size or name" onChange={size => tools.put(it.id, { size })} />
          {!it.out && <><Input placeholder="Lend it to" value={who} onChange={setWho} onEnter={lend} /><Button kind="primary" off={!who.trim()} onPress={lend}>It leaves the board</Button></>}
        </Col> : <Text color="#c9b06b" leading={1.5}>Tap a tool to lend it out. Drag it to another peg and its shadow goes with it.</Text>}
        <Button kind="primary" icon="plus" bg="bg" color="text" onPress={() => setAdding(true)}>Hang another tool</Button>
      </Col>
      {adding && <Dialog title="Which tool" onClose={() => setAdding(false)}><Row w="fill" wrap gap={8}>{Object.entries(KIND).map(([id, k]) => <Button key={id} onPress={() => { setOn(tools.add(T(id, 690, 430, 'New'))); setAdding(false) }}>{k.name}</Button>)}</Row></Dialog>}
    </Row>
  )
}
