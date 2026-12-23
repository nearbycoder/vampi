export const page = { title: 'Bead loom', icon: 'watch', about: 'Bracelets in offset rows of glass beads', style: {
  dark: true, colors: { bg: '#1d1417', surface: '#2a1e22', raised: '#3a2a2f', line: '#4d393f', text: '#f6ebe2', muted: '#b8a199', accent: '#e8b04a', onAccent: '#1d1417' },
  fonts: { body: 'sans', title: 'didone' }, radius: { control: 999, card: 12 } } }

const COLS = 48, ROWS = 11
const GLASS = [['Bone', '#efe4d0'], ['Turquoise', '#2aa39a'], ['Coral', '#e2593f'], ['Amber', '#e8b04a'], ['Lapis', '#2f4fa8'], ['Garnet', '#7f1f33'], ['Jet', '#40383a'], ['Moss', '#7c9a4e']]
// One repeat is drawn and the bracelet carries it on.
const PLANS = {
  Zigzag: (x, y) => [0, 1, 4, 1, 0, 3][(y + Math.abs((x % 12) - 6)) % 6], Diamonds: (x, y) => { const d = Math.abs((x % 12) - 6) + Math.abs(y - 5); return d < 2 ? 3 : d < 4 ? 2 : d < 6 ? 5 : d === 6 ? 0 : 1 },
  Tide: (x, y) => { const v = y - 5 - Math.sin(x / 24 * Math.PI * 2) * 3; return v < -2.6 ? 0 : v < -0.6 ? 1 : v < 1.6 ? 4 : v < 3 ? 1 : 0 }, Plain: () => 0,
}
const make = f => Array.from({ length: COLS * ROWS }, (_, i) => f(i % COLS, Math.floor(i / COLS))).join('')
const colsOf = (px, c) => [...px].filter(q => +q === c).length

function Beads({ px, u, from = 0, to = COLS, grid }) {
  const by = {}, w = u * 0.94, h = u * 1.1
  for (let y = 0; y < ROWS; y++) for (let x = from; x < to; x++) { const c = px[y * COLS + x], X = (x - from) * u + u * 0.03, Y = y * u * 1.16 + (x % 2 ? u * 0.58 : 0), r = u * 0.24
    by[c] = (by[c] ?? '') + `M${(X + r).toFixed(1)} ${Y.toFixed(1)}h${(w - 2 * r).toFixed(1)}a${r} ${r} 0 0 1 ${r} ${r}v${(h - 2 * r).toFixed(1)}a${r} ${r} 0 0 1 ${-r} ${r}h${(2 * r - w).toFixed(1)}a${r} ${r} 0 0 1 ${-r} ${-r}v${(2 * r - h).toFixed(1)}a${r} ${r} 0 0 1 ${r} ${-r}Z`
    by.shine = (by.shine ?? '') + `M${(X + w * 0.3).toFixed(1)} ${(Y + h * 0.26).toFixed(1)}h${(w * 0.3).toFixed(1)}` }
  return <>{Object.entries(by).filter(([k]) => k !== 'shine').map(([k, d]) => <Path key={k} d={d} fill={GLASS[k][1]} />)}{grid && <Path d={by.shine ?? ''} stroke="#ffffff" strokeW={u * 0.12} opacity={0.4} />}</>
}

export default function BeadLoom() {
  const [px, setPx] = useSaved('beads', make(PLANS.Diamonds))
  const [ink, setInk] = useSaved('ink', 2)
  const [same, setSame] = useSaved('same', true)
  const [wrist, setWrist] = useSaved('wrist', 17)
  const [past, setPast] = useState([])
  const [page2, setPage2] = useState(0)
  const kept = useRecords('./patterns')
  const slim = screen.narrow, Box = slim ? Col : Row, shown = slim ? 16 : COLS, u = slim ? (screen.width - 24) / 16 : (screen.width - 48) / COLS, from = slim ? page2 * 16 : 0, h = ROWS * u * 1.16 + u * 0.62
  const paint = e => {
    if (e.phase !== 'move' && e.phase !== 'end') setPast(p => [...p.slice(-40), px])
    const x = from + Math.max(0, Math.min(shown - 1, Math.floor(e.x / e.w * shown))), y = Math.max(0, Math.min(ROWS - 1, Math.floor((e.y / e.h * h - (x % 2 ? u * 0.58 : 0)) / (u * 1.16))))
    setPx(p => { const a = [...p]; for (let k = 0; k < COLS; k++) if (same ? k % 12 === x % 12 : k === x) a[y * COLS + k] = String(ink); return a.join('') })
  }
  // Beads of size 11 are 1.3 mm wide on the string; about 190 of them weigh a gram.
  const long = Math.round((wrist - 2.5) * 10 / 1.3), total = long * ROWS, sum = COLS * ROWS
  const list = GLASS.map(([name, hex], i) => ({ name, hex, i, n: Math.ceil(colsOf(px, i) / sum * total) }))
  const lay = f => { setPast(p => [...p.slice(-40), px]); setPx(make(f)) }
  const strip = (
    <Col w="fill" gap={0} bg="#120b0d" pad={[slim ? 12 : 24, slim ? 18 : 34]}>
      <Draw w={shown * u} h={h} label="Beads. Drag to string another colour" cursor="crosshair" onPress={paint} onDrag={paint}><Path d={Array.from({ length: shown + 1 }, (_, i) => `M${(i * u).toFixed(1)} -20V${h + 20}`).join('')} stroke="#5d474d" strokeW={1} /><Beads px={px} u={u} from={from} to={from + shown} grid /></Draw>
    </Col>
  )
  return (
    <Col w="fill" minH={screen.height} gap={0} justify="between">
      <Row w="fill" pad={slim ? [16, 18] : [40, 34]} gap={16} wrap={slim} align="end">
        <Col grow gap={4} minW={200}><Text font="title" size={slim ? 34 : 54} leading={1}>Bead loom</Text><Text color="muted">{same ? 'Each bead you change repeats every twelve columns' : 'Each bead stands alone'}</Text></Col>
        <Row gap={8} wrap>{Object.keys(PLANS).map(k => <Button key={k} kind="outline" onPress={() => lay(PLANS[k])}>{k}</Button>)}</Row>
      </Row>
      {slim && <Row w="fill" pad={[16, 8]} justify="between"><Button kind="quiet" icon="chevron-left" label="Earlier columns" off={!page2} onPress={() => setPage2(page2 - 1)} /><Text size="sm" color="muted">{`Columns ${from + 1} to ${from + 16} of ${COLS}`}</Text><Button kind="quiet" icon="chevron-right" label="Later columns" off={page2 === 2} onPress={() => setPage2(page2 + 1)} /></Row>}
      {strip}
      <Box w="fill" pad={slim ? [16, 18] : [40, 24]} gap={slim ? 18 : 48} align="start">
        <Grid cols={slim ? 2 : 4} gap={[slim ? 10 : 22, 8]} grow={!slim}>
          {list.map(b => <Row key={b.name} w="fill" gap={12} pad={[10, 8]} radius="card" bg={ink === b.i ? 'raised' : undefined} label={`String ${b.name}`} onPress={() => setInk(b.i)}><Draw w={24} h={28}><Rect x={1} y={1} w={22} h={26} r={7} fill={b.hex} /><Line x1={8} x2={14} y1={8} y2={8} stroke="#ffffff" strokeW={3} opacity={0.4} /></Draw><Col grow gap={0}><Text weight={600} lines={1}>{b.name}</Text><Text size="sm" color="muted">{b.n ? `${b.n}, ${Math.max(0.1, b.n / 190).toFixed(1)} g` : 'none'}</Text></Col></Row>)}
        </Grid>
        <Col w={slim ? 'fill' : 300} gap={14}>
          <Row w="fill" gap={10}><Text grow>Wrist</Text><Text color="muted" size="sm">{`${total} beads`}</Text><Stepper value={wrist} min={12} max={24} onChange={setWrist} /></Row>
          <Switch checked={same} onChange={setSame}>Repeat every twelve</Switch>
          <Row w="fill" gap={8}><Button icon="undo" kind="quiet" label="Undo" off={!past.length} onPress={() => { setPx(past.at(-1)); setPast(past.slice(0, -1)) }} /><Button kind="primary" icon="plus" onPress={() => kept.add({ px })}>Keep pattern</Button></Row>
          <Row w="fill" gap={10} wrap>{kept.map(k => <Row key={k.id} gap={4}><Draw w={76} h={38} radius={4} bg="#120b0d" label="String this pattern" onPress={() => setPx(k.px)}><Beads px={k.px} u={3.1} to={24} /></Draw><Icon name="close" size={14} color="muted" label="Remove pattern" onPress={() => kept.remove(k.id)} /></Row>)}</Row>
        </Col>
      </Box>
    </Col>
  )
}
