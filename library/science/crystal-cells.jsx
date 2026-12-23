export const page = { title: 'Crystal cells', icon: 'box', about: 'Turn the smallest block of a crystal in your hand', style: {
  dark: false, colors: { bg: '#e3e1ee', surface: '#efedf7', raised: '#d3d0e4', line: '#aeaacb', text: '#1c1836', muted: '#5b5679', accent: '#5a35d6', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 36, hero: 66 }, radius: { control: 10, card: 0 } } }

const corners = [0, 1].flatMap(x => [0, 1].flatMap(y => [0, 1].map(z => [x, y, z]))), faces = [[0.5, 0.5, 0], [0.5, 0.5, 1], [0.5, 0, 0.5], [0.5, 1, 0.5], [0, 0.5, 0.5], [1, 0.5, 0.5]]
const edges = [[0.5, 0, 0], [0, 0.5, 0], [0, 0, 0.5]].flatMap(e => corners.filter(c => e.every((v, i) => !v || !c[i])).map(c => c.map((v, i) => v + e[i])))
// a: side of the cell in picometres, M: grams a mole of what `per` counts in one cell, r: touching radius over a.
const CELLS = [
  { name: 'Simple cubic', of: 'Polonium', a: 335.9, M: 209, per: 1, near: 6, r: 0.5, at: [[corners, 0]] },
  { name: 'Body centred', of: 'Iron', a: 286.65, M: 55.845, per: 2, near: 8, r: Math.sqrt(3) / 4, at: [[[...corners, [0.5, 0.5, 0.5]], 0]] },
  { name: 'Face centred', of: 'Copper', a: 361.49, M: 63.546, per: 4, near: 12, r: Math.SQRT2 / 4, at: [[[...corners, ...faces], 0]] },
  { name: 'Diamond', of: 'Carbon', a: 356.7, M: 12.011, per: 8, near: 4, r: Math.sqrt(3) / 8, at: [[[...corners, ...faces, [0.25, 0.25, 0.25], [0.75, 0.75, 0.25], [0.75, 0.25, 0.75], [0.25, 0.75, 0.75]], 0]] },
  { name: 'Rock salt', of: 'Sodium chloride', a: 564.0, M: 58.443, per: 4, near: 6, r: 0.321, r2: 0.179, at: [[[...corners, ...faces], 0], [[...edges, [0.5, 0.5, 0.5]], 1]] },
  { name: 'Caesium chloride', of: 'Caesium chloride', a: 412.3, M: 168.36, per: 1, near: 8, r: 0.44, r2: 0.426, at: [[corners, 0], [[[0.5, 0.5, 0.5]], 1]] },
]
const INKS = [{ from: '#9a7bff', to: '#3a1aa0', angle: 145 }, { from: '#ffb27a', to: '#d1481a', angle: 145 }]
const bondOf = c => c.near === 4 ? Math.sqrt(3) / 4 : c.near === 6 ? (c.per === 1 ? 1 : 0.5) : c.near === 8 ? Math.sqrt(3) / 2 : Math.SQRT1_2

function Cell({ c, turn, tilt, full, high, plain, onDrag }) {
  const atoms = c.at.flatMap(([l, kind]) => l.map(p => ({ p, kind })))
  const spin = ([x, y, z]) => { const a = x - 0.5, b = y - 0.5, q = z - 0.5, u = a * Math.cos(turn) - q * Math.sin(turn), v = a * Math.sin(turn) + q * Math.cos(turn); return [u, b * Math.cos(tilt) - v * Math.sin(tilt), b * Math.sin(tilt) + v * Math.cos(tilt)] }
  return (
    <Draw w="fill" h={high} label={`${c.name} cell`} cursor={plain ? undefined : 'grab'} onDrag={onDrag}>
      {({ w, h }) => {
        const k = Math.min(w, h) * (full ? 0.36 : 0.52), P = p => { const [x, y, z] = spin(p), s = k * (1 + z * 0.16); return [w / 2 + x * s, h / 2 + y * s, z, s] }
        const near = bondOf(c), bonds = []
        if (!plain) for (let i = 0; i < atoms.length; i++) for (let j = i + 1; j < atoms.length; j++) { const d = Math.hypot(...atoms[i].p.map((v, q) => v - atoms[j].p[q])); if (Math.abs(d - near) < 0.01) bonds.push([atoms[i].p, atoms[j].p]) }
        const frame = corners.flatMap((a, i) => corners.slice(i + 1).filter(b => a.reduce((s, v, q) => s + Math.abs(v - b[q]), 0) === 1).map(b => [a, b])), line = l => l.map(([a, b]) => `M${P(a).slice(0, 2).map(v => v.toFixed(1)).join(' ')}L${P(b).slice(0, 2).map(v => v.toFixed(1)).join(' ')}`).join('') || 'M0 0'
        const shown = atoms.map(q => ({ at: P(q.p), kind: q.kind })).sort((a, b) => a.at[2] - b.at[2]), size = q => (full ? q.kind ? c.r2 : c.r : q.kind ? 0.075 : 0.1) * q.at[3]
        return (
          <>
            <Path d={line(frame)} stroke="text" strokeW={plain ? 0.8 : 1.4} opacity={0.75} />{!full && <Path d={line(bonds)} stroke="muted" strokeW={5} opacity={0.35} />}
            {shown.map((q, i) => <Fragment key={i}><Circle cx={q.at[0]} cy={q.at[1]} r={size(q)} fill={INKS[q.kind]} stroke="bg" strokeW={plain ? 0.6 : 1.5} opacity={1} />
              {!plain && <Circle cx={q.at[0] - size(q) * 0.32} cy={q.at[1] - size(q) * 0.36} r={size(q) * 0.2} fill="#ffffff" opacity={0.5} />}</Fragment>)}
          </>
        )
      }}
    </Draw>
  )
}

export default function CrystalCells() {
  const n = screen.narrow
  const [at, setAt] = useSaved('cell', 2)
  const [full, setFull] = useSaved('full', false)
  const [turn, setTurn] = useSaved('turn', { a: 0.52, b: 0.36 })
  const from = useRef({ a: 0, b: 0 })
  const c = CELLS[at], fill = 4 / 3 * Math.PI * c.r ** 3 * c.per + (c.r2 ? 4 / 3 * Math.PI * c.r2 ** 3 * c.per : 0), dense = c.per * c.M / 6.02214e23 / (c.a * 1e-10) ** 3
  const drag = e => { if (e.phase === 'start') from.current = turn; else setTurn({ a: from.current.a - e.dx / 130, b: Math.max(-1.5, Math.min(1.5, from.current.b - e.dy / 130)) }) }
  const facts = [[`${c.near}`, 'nearest neighbours'], [`${Math.round(fill * 100)} %`, 'of the room is filled'], [`${c.per}`, c.r2 ? 'pairs in one cell' : 'atoms in one cell'], [`${dense.toFixed(2)}`, 'grams in a cubic centimetre']]
  return (
    <Col w="fill" minH={screen.height} pad={n ? 16 : [48, 36]} gap={n ? 14 : 20} justify="between">
      <Row w="fill" align="start" gap={16} wrap={n}>
        <Col grow gap={2} minW={230}><Text size={n ? 34 : 54} weight={700} leading={1} track={-1}>{c.name}</Text><Text size="lg" color="muted">as in {c.of.toLowerCase()}, {(c.a / 1000).toFixed(3)} nm along the edge</Text></Col>
        <Choice value={full} options={[{ value: false, label: 'Open' }, { value: true, label: 'True size' }]} onChange={setFull} />
      </Row>
      <Row w="fill" gap={n ? 10 : 30} wrap={n} align="center">
        <Col w={n ? '100%' : undefined} grow={!n}><Cell c={c} turn={turn.a} tilt={turn.b} full={full} high={n ? 340 : 430} onDrag={drag} /></Col>
        <Grid w={n ? '100%' : 330} cols={n ? 2 : 1} gap={n ? 12 : 18}>{facts.map(([v, k]) => <Col key={k} gap={0} pad={[0, 0, n ? 4 : 12, 0]} border="line" borders="b"><Text size={n ? 34 : 50} weight={300} leading={1}>{v}</Text><Text color="muted">{k}</Text></Col>)}</Grid>
      </Row>
      <Grid cols={n ? 3 : 6} gap={n ? 8 : 12}>{CELLS.map((q, i) => <Col key={q.name} gap={2} pad={[6, 10]} align="center" radius="control" bg={i === at ? 'surface' : undefined} border={i === at ? 'accent' : 'line'} borderW={i === at ? 2 : 1} onPress={() => setAt(i)} label={q.name}><Cell c={q} turn={0.52} tilt={0.36} high={n ? 60 : 74} plain /><Text size="sm" weight={500} align="center">{q.name}</Text></Col>)}</Grid>
    </Col>
  )
}
