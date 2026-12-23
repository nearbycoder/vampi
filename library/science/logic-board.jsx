export const page = { title: 'Logic board', icon: 'cpu', about: 'Wire gates, flip switches, read the truth table', style: {
  dark: true, colors: { bg: '#0b3b2a', surface: '#0f4733', raised: '#17573f', line: '#2b7355', text: '#eaf6e6', muted: '#a3c9b3', accent: '#ff5b4a', onAccent: '#2a0703' },
  fonts: { body: 'mono', title: 'mono' }, sizes: { xs: 11, sm: 12, md: 13, lg: 15, xl: 19, title: 24, hero: 40 }, radius: { control: 3, card: 3 } } }

const KINDS = { AND: (a, b) => a & b, OR: (a, b) => a | b, XOR: (a, b) => a ^ b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), NOT: a => 1 - a }
const BOARDS = {
  'Half adder': { ins: ['A', 'B'], gates: [['AND', 'A', 'B'], ['XOR', 'A', 'B']], note: 'Adds two bits: G1 carries, G2 is the sum.' },
  'Full adder': { ins: ['A', 'B', 'C'], gates: [['XOR', 'A', 'B'], ['AND', 'A', 'B'], ['AND', 'G1', 'C'], ['XOR', 'G1', 'C'], ['OR', 'G2', 'G3']], note: 'Adds three bits: G4 is the sum, G5 carries.' },
  'Two to one': { ins: ['A', 'B', 'C'], gates: [['NOT', 'C', 'C'], ['AND', 'A', 'G1'], ['AND', 'B', 'C'], ['OR', 'G2', 'G3']], note: 'C chooses: G4 is A when C is off, B when it is on.' },
  'XOR from NAND': { ins: ['A', 'B'], gates: [['NAND', 'A', 'B'], ['NAND', 'A', 'G1'], ['NAND', 'G1', 'B'], ['NAND', 'G2', 'G3']], note: 'Any gate can be made from NAND alone.' },
}
const solve = (b, on) => { const v = Object.fromEntries(b.ins.map((k, i) => [k, on[i] ? 1 : 0])); b.gates.forEach(([kind, x, y], i) => { v[`G${i + 1}`] = KINDS[kind](v[x], v[y]) }); return v }

function Board({ b, on, v, picked, high, onFlip, onPick }) {
  return (
    <Draw w="fill" h={high} label="Board">
      {({ w, h }) => {
        const deep = {}, spots = {}, cols = []
        b.ins.forEach((k, i) => { deep[k] = 0; spots[k] = { x: 62, y: h * (i + 0.5) / b.ins.length } })
        b.gates.forEach(([, x, y], i) => { const d = 1 + Math.max(deep[x], deep[y]); deep[`G${i + 1}`] = d; (cols[d] ??= []).push(`G${i + 1}`) })
        const last = cols.length - 1, half = screen.narrow ? 19 : 27, step = (w - 62 - half * 2 - 60) / Math.max(1, last)
        cols.forEach((l, d) => l.forEach((k, i) => { spots[k] = { x: 62 + step * d, y: h * (i + 0.5) / l.length + (last < 2 ? 0 : d === 1 ? -h * 0.06 : d < last ? h * 0.08 : 0) } }))
        const used = new Set(b.gates.flatMap(g => [g[1], g[2]]))
        let lane = 0
        const wires = b.gates.flatMap(([kind, x, y], i) => (kind === 'NOT' ? [x] : [x, y]).map((from, q) => {
          const a = spots[from], z = spots[`G${i + 1}`], out = from[0] === 'G' ? a.x + half : a.x + 24, zy = z.y + (kind === 'NOT' ? 0 : q ? half * 0.5 : -half * 0.5), mx = z.x - half - 14 - (lane++ % 4) * 9
          return { key: `${i}${q}`, d: `M${out} ${a.y}H${mx}V${zy}H${z.x - half + 4}`, hot: v[from], x: mx, y: a.y }
        }))
        const shape = (kind, x, y) => { const r = half, nose = kind === 'NAND' || kind === 'NOR' || kind === 'NOT'
          const body = kind === 'NOT' ? `M${x - r} ${y - r * 0.8}L${x + r * 0.7} ${y}L${x - r} ${y + r * 0.8}Z` : kind.endsWith('AND') ? `M${x - r} ${y - r}H${x - r * 0.1}A${r} ${r} 0 0 1 ${x - r * 0.1} ${y + r}H${x - r}Z` : `M${x - r} ${y - r}Q${x + r * 0.35} ${y - r} ${x + r} ${y}Q${x + r * 0.35} ${y + r} ${x - r} ${y + r}Q${x - r * 0.45} ${y} ${x - r} ${y - r}Z`
          return { body, nose: nose && x + r + (kind === 'NOT' ? -r * 0.12 : kind === 'NAND' ? 3 : 4), back: kind === 'XOR' && `M${x - r - 7} ${y - r}Q${x - r * 0.45 - 7} ${y} ${x - r - 7} ${y + r}` } }
        return (
          <>
            <Path d={Array.from({ length: Math.floor(w / 24) * Math.floor(h / 24) }, (_, i) => { const c = Math.floor(w / 24); return `M${12 + i % c * 24} ${12 + Math.floor(i / c) * 24}h0.1` }).join('')} stroke="line" strokeW={2} opacity={0.6} />
            {wires.map(q => <Path key={q.key} d={q.d} stroke={q.hot ? 'accent' : '#c79a3b'} strokeW={q.hot ? 3.4 : 2.2} />)}{wires.map(q => <Circle key={'d' + q.key} cx={q.x} cy={q.y} r={3.4} fill={q.hot ? 'accent' : '#c79a3b'} />)}
            {b.ins.map((k, i) => { const { y } = spots[k]; return <Fragment key={k}><Rect x={28} y={y - 26} w={58} h={52} r={4} fill="#0a0d0b" stroke={on[i] ? 'accent' : 'muted'} strokeW={2} onPress={() => onFlip(i)} /><Rect x={on[i] ? 56 : 36} y={y - 17} w={22} h={34} r={3} fill={on[i] ? 'accent' : '#8fa598'} onPress={() => onFlip(i)} /><Label x={12} y={y} anchor="center" base="middle" size={17} weight={700}>{k}</Label></Fragment> })}
            {b.gates.map(([kind], i) => { const k = `G${i + 1}`, { x, y } = spots[k], g = shape(kind, x, y), end = !used.has(k); return (
              <Fragment key={k}>
                {end && <Line x1={x + half} y1={y} x2={x + half + 26} y2={y} stroke={v[k] ? 'accent' : '#c79a3b'} strokeW={3} />}{end && <Circle cx={x + half + 34} cy={y} r={11} fill={v[k] ? 'accent' : '#3b1712'} stroke="text" strokeW={2} />}
                <Path d={g.body} fill={i === picked ? 'raised' : 'surface'} stroke={i === picked ? '#ffffff' : 'text'} strokeW={i === picked ? 3 : 2} onPress={() => onPick(i)} />{g.back && <Path d={g.back} stroke="text" strokeW={2} />}{g.nose && <Circle cx={g.nose} cy={y} r={4.5} fill="bg" stroke="text" strokeW={2} />}
                <Label x={x} y={y + half + 17} anchor="center" size={12} color="muted">{k} {kind}</Label>
              </Fragment>) })}
          </>
        )
      }}
    </Draw>
  )
}

export default function LogicBoard() {
  const n = screen.narrow
  const [b, setB] = useSaved('board', BOARDS['Full adder'])
  const [on, setOn] = useSaved('on', [true, false, true])
  const [at, setAt] = useState(3)
  const picked = Math.min(at, b.gates.length - 1), gate = b.gates[picked], v = solve(b, on), used = new Set(b.gates.flatMap(g => [g[1], g[2]])), outs = b.gates.map((_, i) => `G${i + 1}`).filter(k => !used.has(k))
  const set = (i, x) => setB({ ...b, note: '', gates: b.gates.map((g, k) => k === picked ? g.map((q, j) => j === i ? x : q) : g) })
  const before = [...b.ins, ...b.gates.slice(0, picked).map((_, i) => `G${i + 1}`)], load = k => { setB(BOARDS[k]); setAt(0) }
  const add = () => { const top = b.gates.length ? `G${b.gates.length}` : 'A'; setB({ ...b, note: '', gates: [...b.gates, ['AND', top, b.ins[0]]] }); setAt(b.gates.length) }
  const table = Array.from({ length: 2 ** b.ins.length }, (_, r) => { const s = b.ins.map((_, i) => r >> (b.ins.length - 1 - i) & 1); return { s, v: solve(b, s), now: s.every((q, i) => q === (on[i] ? 1 : 0)) } })
  return (
    <Col w="fill" minH={screen.height} pad={n ? 12 : [36, 28]} gap={n ? 16 : 22}>
      <Row w="fill" gap={12} wrap={n}><Text size={n ? 22 : 26} weight={700} grow minW={200}>{b.ins.map((k, i) => `${k} ${on[i] ? 1 : 0}`).join('  ')}{'  gives  '}{outs.map(k => `${k} ${v[k]}`).join('  ')}</Text>
        <Row gap={6} wrap>{Object.keys(BOARDS).map(k => <Button key={k} size="sm" kind={BOARDS[k].note === b.note ? 'primary' : 'outline'} onPress={() => load(k)}>{k}</Button>)}</Row></Row>
      <Col w="fill" border="line" borderW={2} radius="card"><Board b={b} on={on} v={v} picked={picked} high={n ? 300 : 420} onFlip={i => setOn([0, 1, 2].map(k => k === i ? !on[k] : on[k]))} onPick={setAt} /></Col>
      <Row w="fill" gap={n ? 20 : 48} align="start" wrap={n}>
        <Col grow gap={14} minW={300}>
          <Text color="muted">{b.note || 'Your own board. Press a gate to change it, press a switch to flip it.'}</Text>
          {gate && <><Row w="fill" gap={8} wrap><Text w={34} weight={700}>G{picked + 1}</Text>{Object.keys(KINDS).map(k => <Button key={k} size="sm" kind={gate[0] === k ? 'primary' : 'plain'} onPress={() => set(0, k)}>{k}</Button>)}</Row>
            <Row gap={10} wrap><Text color="muted">takes</Text><Select label="First input" value={gate[1]} options={before} onChange={x => set(1, x)} />{gate[0] !== 'NOT' && <><Text color="muted">and</Text><Select label="Second input" value={gate[2]} options={before} onChange={x => set(2, x)} /></>}</Row></>}
          <Row gap={8} wrap><Button icon="plus" off={b.gates.length > 6} onPress={add}>Add a gate</Button><Button kind="quiet" icon="trash" off={b.gates.length < 2} onPress={() => { setB({ ...b, note: '', gates: b.gates.slice(0, -1) }) }}>Take off G{b.gates.length}</Button></Row>
        </Col>
        <Col w={n ? '100%' : 440} gap={0}>
          <Row w="fill" minH={26} border="line" borders="b">{[...b.ins, ...outs].map(k => <Text key={k} grow align="center" color="muted">{k}</Text>)}</Row>
          {table.map((r, i) => <Row key={i} w="fill" minH={n ? 30 : 25} bg={r.now ? 'raised' : undefined} onPress={() => setOn([0, 1, 2].map(k => !!r.s[k]))} label={`Row ${i + 1}`}>{r.s.map((q, k) => <Text key={k} grow align="center">{q}</Text>)}{outs.map(k => <Text key={k} grow align="center" weight={700} color={r.v[k] ? '#ff8d80' : 'muted'}>{r.v[k]}</Text>)}</Row>)}
        </Col>
      </Row>
    </Col>
  )
}
