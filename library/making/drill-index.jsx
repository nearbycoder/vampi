export const page = { title: 'Drill index', icon: 'tool', about: 'The right drill for every thread and screw', style: {
  dark: false, colors: { bg: '#c9ced1', surface: '#dde1e3', raised: '#b4bbbf', line: '#8f989d', text: '#1a2024', muted: '#475157', accent: '#d8261c', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'condensed' }, radius: { control: 4, card: 6 } } }
// Coarse threads: pitch, tapping drill, and clearance holes after ISO 273, close and medium.
const METAL = [[3, .5, 2.5, 3.2, 3.4], [4, .7, 3.3, 4.3, 4.5], [5, .8, 4.2, 5.3, 5.5], [6, 1, 5, 6.4, 6.6], [8, 1.25, 6.8, 8.4, 9], [10, 1.5, 8.5, 10.5, 11], [12, 1.75, 10.2, 13, 13.5]]
const WOOD = [3, 3.5, 4, 4.5, 5, 6, 8]
const DRILLS = [...Array.from({ length: 26 }, (_, i) => 1 + i / 2), 3.2, 3.3, 3.4, 4.2, 4.3, 5.3, 6.4, 6.6, 6.8, 8.4, 10.2].sort((a, b) => a - b)
const near = d => DRILLS.reduce((a, b) => (Math.abs(b - d) < Math.abs(a - d) ? b : a))
const HOLES = { metal: [['tap', 'To cut a thread'], ['close', 'To pass, close'], ['free', 'To pass, easy']], wood: [['soft', 'Pilot, softwood'], ['hard', 'Pilot, hardwood'], ['shank', 'To pass the shank']] }

function Section({ d, hole, metal, pitch, what }) {
  const h = screen.narrow ? 210 : 300, u = Math.min(26, 190 / d) * (screen.narrow ? .75 : 1), thread = what === 'tap' || what === 'soft' || what === 'hard'
  return (
    <Draw w="fill" h={h} label="The hole in section">
      {({ w }) => {
        const c = w / 2, r = hole * u / 2, R = d * u / 2, top = 58, end = h - 24, step = Math.max(7, (metal ? pitch : d * .42) * u), rows = Math.floor((end - top - (metal ? 0 : 18)) / step), core = thread ? Math.min(r, R - 2) : R * .72
        const side = s => Array.from({ length: rows }, (_, i) => `L${c + s * core} ${top + i * step}L${c + s * R} ${top + (i + .5) * step}`).join('')
        const back = Array.from({ length: rows }, (_, i) => `L${c - core} ${top + (rows - i) * step}L${c - R} ${top + (rows - i - .5) * step}`).join('')
        return <>
          <Rect x={0} y={top} w={w} h={end - top} fill={metal ? '#9aa4aa' : '#d9b27a'} />
          <Path d={Array.from({ length: Math.ceil(w / 14) + 14 }, (_, i) => metal ? `M${i * 14 - 160} ${end}L${i * 14 - 160 + (end - top)} ${top}` : i < 9 ? `M0 ${top + 14 + i * 22}C${w * .3} ${top + 6 + i * 22} ${w * .6} ${top + 24 + i * 22} ${w} ${top + 12 + i * 22}` : '').join('')} stroke={metal ? '#7f8a90' : '#b98d52'} strokeW={1} />
          <Rect x={c - r} y={top} w={r * 2} h={end - top} fill="bg" />
          <Path d={metal ? `M${c - R * 1.75} ${top - 4}V16H${c + R * 1.75}V${top - 4}Z` : `M${c - R * 1.8} ${top - 26}H${c + R * 1.8}L${c + R} ${top}H${c - R}Z`} fill="text" />
          <Path d={`M${c - core} ${top - 4}H${c + core}${side(1)}L${c + core} ${top + rows * step}${metal ? '' : `L${c} ${top + rows * step + 18}`}L${c - core} ${top + rows * step}${back}Z`} fill="#2f383d" stroke="#eef1f2" strokeW={1} />
          <Path d={`M${c - r} ${end + 2}v12m0 -6H${c + r}m0 -6v12`} stroke="accent" strokeW={2} />
          <Label x={c + r + 10} y={end + 14} size={15} weight={600} color="accent">{`${hole} mm`}</Label>
        </>
      }}
    </Draw>
  )
}
export default function DrillIndex() {
  const n = screen.narrow
  const [stuff, setStuff] = useSaved('stuff', 'metal'), [size, setSize] = useSaved('size', 6), [what, setWhat] = useSaved('what', 'tap')
  const blunt = useRecords('./blunt')
  const metal = stuff === 'metal', row = METAL.find(m => m[0] === size) ?? METAL[3], d = metal ? row[0] : WOOD.includes(size) ? size : 4, use = HOLES[stuff].some(h => h[0] === what) ? what : HOLES[stuff][0][0]
  const true_ = metal ? { tap: row[2], close: row[3], free: row[4] }[use] : { soft: d * .6, hard: d * .7, shank: d }[use], hole = near(true_), off = blunt.some(b => b.id === `d${hole}`)
  const pick = x => { setStuff(x); setSize(x === 'metal' ? 6 : 4); setWhat(HOLES[x][0][0]) }
  const cols = n ? 7 : 13, wide = n ? screen.width - 32 : screen.width - 96, cell = wide / cols, rows = Math.ceil(DRILLS.length / cols), tall = n ? 56 : Math.max(84, Math.min(110, (screen.height - 450) / rows)), k = n ? 1.25 : 2.3, mid = n ? 22 : tall * .4
  return (
    <Col w="fill" minH={screen.height} pad={n ? [16, 18] : [48, 36]} gap={n ? 18 : 26}>
      <Row w="fill" wrap={n} gap={n ? 14 : 48} align="start">
        <Col w={n ? 'fill' : 320} minW={280} gap={0}>
          <Text size={17} weight={600}>{metal ? `M${d} × ${row[1]}` : `${d} mm wood screw`}</Text>
          <Row align="baseline" gap={8} w="hug"><Text font="title" weight={700} size={n ? 120 : 168} leading={.86} track={-3} color="accent">{hole.toFixed(1)}</Text><Text size={20} weight={600}>mm</Text></Row>
          <Text color="muted" size={15}>{HOLES[stuff].find(h => h[0] === use)[1]}{off ? '. Yours is blunt or missing.' : '.'}</Text>
        </Col>
        <Col grow minW={280} gap={18}>
          <Row w="fill" gap={8} wrap><Choice value={stuff} options={[{ value: 'metal', label: 'Metal' }, { value: 'wood', label: 'Wood' }]} onChange={pick} /></Row>
          <Row w="fill" gap={6} wrap>{(metal ? METAL.map(m => m[0]) : WOOD).map(x => <Stack key={x} w={n ? 46 : 54} h={44} radius={4} bg={x === d ? 'text' : 'surface'} align="center" justify="center" onPress={() => setSize(x)} label={metal ? `M${x}` : `${x} mm screw`}><Text weight={600} color={x === d ? 'surface' : 'text'}>{metal ? `M${x}` : x}</Text></Stack>)}</Row>
          <Col gap={0}>{HOLES[stuff].map(([id, l]) => { const v = near(metal ? { tap: row[2], close: row[3], free: row[4] }[id] : { soft: d * .6, hard: d * .7, shank: d }[id]); return <Row key={id} w="fill" h={42} gap={12} border="line" borders="b" onPress={() => setWhat(id)} label={l}><Stack w={14} h={14} radius={7} border="text" borderW={2} bg={id === use ? 'accent' : undefined} /><Text grow weight={id === use ? 600 : 400} size={15}>{l}</Text><Text weight={600} size={15}>{v.toFixed(1)}</Text></Row> })}</Col>
        </Col>
        <Col w={n ? 'fill' : 340} minW={280} radius="card" clip><Section d={d} hole={hole} metal={metal} pitch={row[1]} what={use} /></Col>
      </Row>
      <Draw w={wide} h={rows * tall + 20} bg="#3a4449" radius={8} label="The drill case. Tap a drill that is blunt" onPress={e => { const i = Math.floor((e.y - 10) / tall) * cols + Math.floor(e.x / cell), x = DRILLS[i]; if (x) blunt.get(`d${x}`) ? blunt.remove(`d${x}`) : blunt.put(`d${x}`, { size: x }) }}>
        {DRILLS.map((x, i) => { const cx = (i % cols + .5) * cell, cy = 10 + Math.floor(i / cols) * tall, r = Math.max(2, x * k), gone = !!blunt.get(`d${x}`), it = x === hole
          return <Fragment key={x}><Circle cx={cx} cy={cy + mid} r={r + 3.5} fill={it ? 'accent' : '#20272b'} /><Circle cx={cx} cy={cy + mid} r={r} fill={gone ? '#20272b' : '#d5dbde'} stroke={gone ? '#7b878d' : undefined} dash={gone ? [2, 3] : undefined} strokeW={1} />
            {!gone && <Path d={`M${cx - r * .7} ${cy + mid + r * .5}Q${cx} ${cy + mid} ${cx + r * .7} ${cy + mid - r * .5}`} stroke="#6d787e" strokeW={Math.max(1, r * .22)} />}
            <Label x={cx} y={cy + (n ? 54 : tall - 6)} anchor="center" size={12} weight={it ? 700 : 500} color={it ? '#ffffff' : gone ? '#93a0a6' : '#dfe5e8'}>{x.toFixed(1)}</Label></Fragment> })}
      </Draw>
      <Text size="sm" color="muted">{blunt.length ? `To replace: ${[...blunt].map(b => b.size).sort((a, b) => a - b).map(x => x.toFixed(1)).join(', ')} mm. ` : 'Tap a drill in the case when it is blunt or lost. '}{metal ? 'Coarse threads; the tapping drill is the size less the pitch.' : 'Pilot holes are a rule of thumb: six tenths of the screw in softwood, seven in hardwood.'}</Text>
    </Col>
  )
}
