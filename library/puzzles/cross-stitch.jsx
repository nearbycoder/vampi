export const page = { title: 'Cross stitch', icon: 'scissors', about: 'Count the threads, find the picture', style: {
  dark: false, colors: { bg: '#e8dfcf', surface: '#f4eee1', raised: '#dcd0ba', line: '#c4b698', text: '#3b2f2a', muted: '#7a6a58', accent: '#a8323a', onAccent: '#fbf5ea' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 20, card: 10 } } }

// Letters are threads. Each picture has been checked: its counts leave one answer.
const THREAD = { r: '#a8323a', g: '#4d6b3c', b: '#2f4f7d', y: '#d49a2a', k: '#3b2f2a', o: '#c8652c', p: '#8c4a75' }
const PICTURES = [
  { name: 'Tulip', rows: ['...rrrr...', '..rryyrr..', '..ryyyyr..', '..rryyrr..', '...rrrr...', '.g..gg..g.', '.gg.gg.gg.', '..gggggg..', '....gg....', '....gg....'] },
  { name: 'Sailing boat', rows: ['....kb....', '....kbb...', '....kbbb..', '..r.kbbbb.', '.rr.kbbbbb', 'rrr.k.....', '....k.....', 'oooooooooo', '.oooooooo.', '..oooooo..'] },
  { name: 'Teapot', rows: ['....kk....', '....bb....', '..bbbbbb..', '.bbbbbbbbb', 'bbyyyybb.b', 'b.yyyybb.b', 'bbbbbbbbbb', '..bbbbbb..', '..bbbbbb..', '..kkkkkk..'] },
  { name: 'House', rows: ['......kk..', '...rr.kk..', '..rrrrkk..', '.rrrrrrrr.', 'rrrrrrrrrr', '.yyyyyyyy.', '.y..yy..y.', '.y..yy..y.', '.yyykkyyy.', '.yyykkyyy.'] },
  { name: 'Mushroom', rows: ['...rrrr...', '.rrryyrrr.', 'rryrrrryrr', 'rrrrryrrrr', 'ryrrrrrryr', '...kkkk...', '....kk....', '....kk....', '...kkkk...', 'gggggggggg'] },
  { name: 'Anchor', rows: ['....kk....', '...k..k...', '....kk....', '..bbbbbb..', '....bb....', 'b...bb...b', 'bb..bb..bb', '.b..bb..b.', '.bbbbbbbb.', '...bbbb...'] },
  { name: 'Pear tree leaf', rows: ['.......g..', '......g...', '....ggg...', '...yyyy...', '...yyyy...', '..yyyyyy..', '.yyyyyyyy.', '.yyyyyyyy.', '.yyyyyyyy.', '..yyyyyy..'] },
  { name: 'Lighthouse', rows: ['....yy....', '...ryyr...', '....rr....', '...yyyy...', '...rrrr...', '...yyyy...', '..rrrrrr..', '..yyyyyy..', '..rrkkrr..', 'gggggggggg'] },
  { name: 'Cat', rows: ['.k....k...', '.kk..kk...', '.kkkkkk...', '.kykkyk..k', '.kkkkkk..k', '..kkkk...k', '..kkkkkk.k', '.kkkkkkkkk', '.kkkkkkkk.', '.kk.kk.kk.'] },
  { name: 'Key', rows: ['...yyy....', '..yy.yy...', '..y...y...', '..yy.yy...', '...yyy....', '....y.....', '....y.....', '....yyy...', '....y.....', '....yyyy..'] },
  { name: 'Butterfly', rows: ['pp......pp', 'ppp.kk.ppp', 'pppykkyppp', '.pppkkppp.', '..ppkkpp..', '...pkkp...', '..ookkoo..', '.oookkooo.', '.oo.kk.oo.', '.o......o.'] },
]
const runs = l => { const o = []; let n = 0; for (const v of [...l, 0]) if (v) n++; else if (n) { o.push(n); n = 0 } return o.length ? o : [0] }
const linesOf = rows => ({ across: rows.map(r => runs([...r].map(c => c !== '.'))), down: [...rows[0]].map((_, x) => runs(rows.map(r => r[x] !== '.'))) })
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i])

const Stitch = ({ x, y, c, color }) => {
  const a = c * 0.2, b = c * 0.8
  return <Fragment><Path d={`M${x + a} ${y + b}L${x + b} ${y + a}`} stroke={color} strokeW={c * 0.24} /><Path d={`M${x + a} ${y + a}L${x + b} ${y + b}`} stroke={color} strokeW={c * 0.24} opacity={0.8} /></Fragment>
}
const Swatch = ({ rows, size, plain }) => <Draw w={size} h={size}>{rows.flatMap((r, y) => [...r].map((t, x) => t !== '.' && <Rect key={x + '.' + y} x={x * size / r.length} y={y * size / r.length} w={size / r.length - 0.5} h={size / r.length - 0.5} r={0.5} fill={plain ? 'line' : THREAD[t]} />))}</Draw>

function Hoop({ size, rows, cells, done, onStart, onSew }) {
  const n = rows.length, { across, down } = linesOf(rows), side = size * 0.23, c = (size - side - 6) / n
  const spot = e => { const x = Math.floor((e.x - side) / c), y = Math.floor((e.y - side) / c); return x >= 0 && y >= 0 && x < n && y < n ? y * n + x : -1 }
  const okRow = y => same(across[y], runs(cells.slice(y * n, y * n + n).map(v => v === 1))), okCol = x => same(down[x], runs(rows.map((_, y) => cells[y * n + x] === 1)))
  const num = Math.min(16, c * 0.5)
  return (
    <Draw w={size} h={size} label="Cloth" cursor="crosshair" onPress={e => { const i = spot(e); if (i >= 0) onStart(i, true) }} onDrag={e => { const i = spot(e); if (i >= 0) (e.phase === 'start' ? onStart : onSew)(i) }}>
      <Rect x={side} y={side} w={c * n} h={c * n} fill="#fbf7ee" />
      {rows.flatMap((r, y) => [...r].map((_, x) => <Fragment key={x + '.' + y}>
        {(x + y) % 2 === 0 && <Rect x={side + x * c} y={side + y * c} w={c} h={c} fill="#f1eadb" />}
        {cells[y * n + x] === 1 && <Stitch x={side + x * c} y={side + y * c} c={c} color={done ? THREAD[r[x]] : '#5a4a42'} />}
        {cells[y * n + x] === 2 && !done && <Circle cx={side + (x + 0.5) * c} cy={side + (y + 0.5) * c} r={c * 0.09} fill="#b8a888" />}
      </Fragment>))}
      {Array.from({ length: n + 1 }, (_, k) => <Fragment key={k}><Line x1={side + k * c} x2={side + k * c} y1={side} y2={side + n * c} stroke="line" strokeW={k % 5 ? 0.7 : 2} /><Line y1={side + k * c} y2={side + k * c} x1={side} x2={side + n * c} stroke="line" strokeW={k % 5 ? 0.7 : 2} /></Fragment>)}
      {across.map((l, y) => l.map((v, k) => <Label key={y + '-' + k} x={side - 9 - (l.length - 1 - k) * num * 1.2} y={side + (y + 0.5) * c} anchor="end" base="middle" size={num} weight={600} color={okRow(y) ? '#b3a284' : 'text'}>{v}</Label>))}
      {down.map((l, x) => l.map((v, k) => <Label key={x + '|' + k} x={side + (x + 0.5) * c} y={side - 14 - (l.length - 1 - k) * num * 1.25} anchor="center" base="middle" size={num} weight={600} color={okCol(x) ? '#b3a284' : 'text'}>{v}</Label>))}
    </Draw>
  )
}

export default function CrossStitch() {
  const [at, setAt] = useSaved('at', 0)
  const [cloth, setCloth] = useSaved('cloth', {})
  const [tool, setTool] = useState(1)
  const [brush, setBrush] = useState(1)
  const rows = PICTURES[at].rows, n = rows.length, cells = cloth[at] ?? Array(n * n).fill(0)
  const isDone = (i, l) => !!l && PICTURES[i].rows.every((r, y) => [...r].every((t, x) => (t !== '.') === (l[y * r.length + x] === 1)))
  const done = isDone(at, cells), finished = PICTURES.map((_, i) => isDone(i, cloth[i]))
  const sew = (i, v) => { if (!done && cells[i] !== v) setCloth({ ...cloth, [at]: cells.with(i, v) }) }
  const begin = i => { const v = cells[i] === tool ? 0 : tool; setBrush(v); sew(i, v) }
  useKey('x', () => setTool(tool === 1 ? 2 : 1))
  const small = screen.narrow, size = small ? screen.width - 20 : Math.min(screen.height - 70, screen.width - 440, 720), Flow = small ? Col : Row
  const tools = (
    <Row w="fill" gap={8} wrap>
      {[[1, 'Stitch'], [2, 'Leave bare']].map(([v, l]) => (
        <Row key={v} h={44} pad={[16, 0]} gap={8} radius={22} bg={tool === v ? 'text' : 'surface'} color={tool === v ? 'surface' : 'text'} onPress={() => setTool(v)} label={l}>
          <Icon name={v === 1 ? 'close' : 'minus'} size={16} /><Text weight={600} size={15}>{l}</Text>
        </Row>
      ))}
      <Row h={44} pad={[14, 0]} radius={22} onPress={() => setCloth({ ...cloth, [at]: Array(n * n).fill(0) })} label="Unpick all"><Text size={15} underline color="muted">Unpick all</Text></Row>
    </Row>
  )
  return (
    <Flow w="fill" minH={screen.height} align={small ? 'center' : 'start'} justify={small ? 'start' : 'center'} gap={small ? 14 : 48} pad={small ? [10, 18] : [40, 35]}>
      {small && <Text w="fill" align="center" size={26} weight={600} font="slab">{done ? PICTURES[at].name : `Sampler ${at + 1}`}</Text>}
      <Hoop size={size} rows={rows} cells={cells} done={done} onStart={(i, tap) => begin(i)} onSew={i => sew(i, brush)} />
      <Col w={small ? 'fill' : 330} gap={small ? 14 : 24} pad={small ? [10, 0] : [0, 20]}>
        {!small && <Col gap={8}><Text size={46} weight={500} leading={1.05}>{done ? PICTURES[at].name : `Sampler ${at + 1}`}</Text>
          <Text size={16} leading={1.5} color="muted">{done ? 'Every count is right, and the thread takes its colours.' : 'The numbers are runs of stitches, in order, with at least one bare square between them. Press or drag to sew.'}</Text></Col>}
        {done ? <Row gap={8}><Button size="lg" kind="primary" iconEnd="chevron-right" onPress={() => setAt((at + 1) % PICTURES.length)}>Next sampler</Button><Button size="lg" kind="quiet" onPress={() => setCloth({ ...cloth, [at]: Array(n * n).fill(0) })}>Sew it again</Button></Row> : tools}
        <Grid cols={small ? 4 : 3} gap={10}>
          {PICTURES.map((p, i) => (
            <Col key={p.name} h={small ? 78 : 98} align="center" justify="center" radius={6} bg="surface" border={i === at ? 'accent' : 'line'} borderW={i === at ? 2 : 1} onPress={() => setAt(i)} label={finished[i] ? p.name : `Sampler ${i + 1}`}>
              {finished[i] ? <Swatch rows={p.rows} size={small ? 54 : 74} /> : <Text size={26} color="muted">{i + 1}</Text>}
            </Col>
          ))}
        </Grid>
        <Text size={14} color="muted">{finished.filter(Boolean).length} of {PICTURES.length} finished</Text>
      </Col>
    </Flow>
  )
}
