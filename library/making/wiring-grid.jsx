export const page = { title: 'Wiring grid', icon: 'plug', about: 'Draw a circuit on squared blue paper, trace any wire', style: {
  dark: true, colors: { bg: '#164a8a', surface: '#113b70', raised: '#2058a0', line: '#3f74b8', text: '#f1f6ff', muted: '#b5cdee', accent: '#ffe27a', onAccent: '#12315c', bad: '#ffb3a1' },
  fonts: { body: 'mono', title: 'mono' }, radius: { control: 0, card: 0 } } }
const INK = { red: '#ff8877', blue: '#86b9ff', yellow: '#ffe27a', green: '#8fe0a4' }
// Parts are drawn about their middle, two squares each way.
const PART = { battery: ['Battery', 'M-2 0H-.35M.35 0H2M-.35 -1V1M.35 -.5V.5'], fuse: ['Fuse', 'M-2 0H-1M1 0H2M-1 -.42H1V.42H-1ZM-1 0H1'], switch: ['Switch', 'M-2 0H-.8M.8 0H2M-.8 0L.7 -.85'], lamp: ['Lamp', 'M-2 0H-.75M.75 0H2M-.53 -.53L.53 .53M-.53 .53L.53 -.53'], motor: ['Motor', 'M-2 0H-.75M.75 0H2'], earth: ['Earth', 'M0 0V.5M-.7 .5H.7M-.42 .8H.42M-.16 1.1H.16'] }
const P = (id, kind, x, y, up, name) => ({ id, kind, x, y, up: !!up, name })
const START = { parts: [P('a', 'battery', 3, 7, 1, 'B1'), P('b', 'fuse', 7, 3, 0, 'F1 10 A'), P('c', 'switch', 13, 3, 0, 'S1'), P('d', 'lamp', 18, 7, 1, 'H1'), P('e', 'lamp', 22, 7, 1, 'H2'), P('f', 'motor', 11, 7, 1, 'M1 pump'), P('g', 'earth', 3, 12, 0, 'E')],
  wires: [{ ink: 'red', p: [[3, 5], [3, 3], [5, 3]] }, { ink: 'red', p: [[9, 3], [11, 3]] }, { ink: 'yellow', p: [[15, 3], [18, 3], [18, 5]] }, { ink: 'yellow', p: [[18, 3], [22, 3], [22, 5]] }, { ink: 'red', p: [[11, 3], [11, 5]] }, { ink: 'blue', p: [[3, 9], [3, 12]] }, { ink: 'blue', p: [[3, 11], [22, 11], [22, 9]] }, { ink: 'blue', p: [[18, 9], [18, 11]] }] }
const ends = p => (p.kind === 'earth' ? [[p.x, p.y]] : p.up ? [[p.x, p.y - 2], [p.x, p.y + 2]] : [[p.x - 2, p.y], [p.x + 2, p.y]])
const onWire = ([x, y], w) => w.p.some((b, i) => { const a = w.p[i - 1]; return a && x >= Math.min(a[0], b[0]) && x <= Math.max(a[0], b[0]) && y >= Math.min(a[1], b[1]) && y <= Math.max(a[1], b[1]) })
const tips = w => [w.p[0], w.p.at(-1)], joined = (a, b) => tips(a).some(q => onWire(q, b)) || tips(b).some(q => onWire(q, a))

export default function WiringGrid() {
  const n = screen.narrow, [sheet, setSheet] = useSaved('sheet', START), [tool, setTool] = useState('look'), [ink, setInk] = useState('red'), [on, setOn] = useState(null), [line, setLine] = useState(null), [was, setWas] = useState([])
  const rows = 15, s = n ? 32 : Math.min(48, (screen.width - 32) / 26, (screen.height - 150) / rows), cols = n ? 26 : Math.floor((screen.width - 32) / s), W = cols * s, H = rows * s, { parts, wires } = sheet
  const change = f => { setWas([...was, sheet]); setSheet(f); setOn(null) }
  // A net: every wire reached from the first, by an end lying on another.
  const net = i => { const got = new Set([i]); for (let go = true; go;) { go = false; wires.forEach((w, j) => { if (!got.has(j) && [...got].some(k => joined(w, wires[k]))) { got.add(j); go = true } }) } return got }
  const lit = on?.wire !== undefined && wires[on.wire] ? net(on.wire) : new Set(), loose = parts.flatMap(p => ends(p).filter(e => !wires.some(w => onWire(e, w))).map(e => [p, e])), it = parts.find(p => p.id === on?.part)
  const reach = parts.flatMap(p => ends(p).flatMap((e, i) => ([...lit].some(k => onWire(e, wires[k])) ? p.name + (p.kind === 'battery' ? [' minus', ' plus'][i] : p.kind === 'earth' ? '' : ` ${i + 1}`) : [])))
  const patch = v => setSheet({ ...sheet, parts: parts.map(p => (p === it ? { ...p, ...v } : p)) })
  const fit = (v, a, b) => Math.max(a, Math.min(b - 1 - a, Math.round(v)))
  const at = e => [fit(e.x / s - .5, 0, cols), fit(e.y / s - .5, 0, rows)]
  const path = (a, b) => (a[0] === b[0] || a[1] === b[1] ? [a, b] : Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]) ? [a, [b[0], a[1]], b] : [a, [a[0], b[1]], b])
  const drag = e => { const q = at(e); if (e.phase === 'start') setLine([q, q]); else if (line && e.phase === 'move') setLine([line[0], q]); else if (line) { if (`${line[0]}` !== `${line[1]}`) change({ ...sheet, wires: [...wires, { ink, p: path(...line) }] }); setLine(null) } }
  const press = e => {
    if (tool === 'wire') return
    const q = at(e)
    if (PART[tool]) { const k = parts.filter(p => p.kind === tool).length + 1; change({ ...sheet, parts: [...parts, P(`p${now()}`, tool, fit(q[0], 2, cols), fit(q[1], 2, rows), false, `${PART[tool][0][0]}${k}`)] }); setTool('look'); return }
    const p = parts.find(p => Math.abs(p.x - q[0]) <= (p.up ? .9 : 1.4) && Math.abs(p.y - q[1]) <= (p.up ? 1.4 : .9)), w = wires.findIndex(w => onWire(q, w)); setOn(p ? { part: p.id } : w >= 0 ? { wire: w } : null)
  }
  const side = p => p.up || p.kind === 'earth', tint = p => (on?.part === p.id ? 'accent' : 'text')
  const X = v => (v + .5) * s, draw = p => PART[p.kind][1].replace(/([MLHVZhv])([^MLHVZhv]*)/g, (_, c, r) => { const v = r.trim().split(/\s+/).filter(Boolean).map(Number), up = p.up && p.kind !== 'earth', f = c => c * s
    if (c === 'Z') return 'Z'; if (c === 'H') return up ? `V${X(p.y) + f(v[0])}` : `H${X(p.x) + f(v[0])}`; if (c === 'V') return up ? `H${X(p.x) - f(v[0])}` : `V${X(p.y) + f(v[0])}`; if (c === 'v') return up ? `h${-f(v[0])}` : `v${f(v[0])}`; return up ? `${c}${X(p.x) - f(v[1])} ${X(p.y) + f(v[0])}` : `${c}${X(p.x) + f(v[0])} ${X(p.y) + f(v[1])}` })
  const dots = wires.flatMap((w, i) => tips(w).filter(q => wires.some((o, j) => j !== i && onWire(q, o) && !tips(o).some(z => `${z}` === `${q}`))))
  const pt = p => p.map(([x, y]) => [X(x), X(y)])
  return (
    <Col w="fill" minH={screen.height} pad={n ? [0, 12] : 16} gap={12}>
      <Scroll dir="x" w="fill">
        <Draw w={W} h={H} bg="surface" label="The drawing. Drag to lay a wire, tap to choose" onDrag={tool === 'wire' ? drag : undefined} onPress={press} cursor={tool === 'look' ? 'pointer' : 'crosshair'}>
          <Path d={Array.from({ length: cols }, (_, i) => `M${X(i)} 0V${H}`).join('') + Array.from({ length: rows }, (_, i) => `M0 ${X(i)}H${W}`).join('')} stroke="line" strokeW={.7} opacity={.6} /><Rect x={6} y={6} w={W - 12} h={H - 12} stroke="text" strokeW={2} />
          {wires.map((w, i) => <Fragment key={i}>{lit.has(i) && <Poly points={pt(w.p)} stroke="#ffffff" strokeW={11} opacity={.4} />}<Poly points={pt(w.p)} stroke={INK[w.ink]} strokeW={3} /></Fragment>)}
          {line && <Poly points={pt(path(...line))} stroke={INK[ink]} strokeW={3} dash={[7, 6]} />}
          {dots.map((d, i) => <Circle key={i} cx={X(d[0])} cy={X(d[1])} r={5} fill="text" />)}
          {parts.map(p => <Fragment key={p.id}><Path d={draw(p)} stroke={tint(p)} strokeW={2.4} />{/lamp|motor/.test(p.kind) && <Circle cx={X(p.x)} cy={X(p.y)} r={s * .75} stroke={tint(p)} strokeW={2.4} />}{p.kind === 'motor' && <Label x={X(p.x)} y={X(p.y)} anchor="center" base="middle" size={s * .7} weight={700}>M</Label>}
            <Label x={X(p.x) + (side(p) ? s * 1.15 : 0)} y={X(p.y) + (side(p) ? 4 : -s * 1.05)} anchor={side(p) ? 'start' : 'center'} size={n ? 12 : 14} color={tint(p)}>{p.name}</Label></Fragment>)}
          {loose.map(([p, e], i) => <Circle key={i} cx={X(e[0])} cy={X(e[1])} r={6} stroke="bad" strokeW={2} fill="surface" />)}
        </Draw>
      </Scroll>
      <Row w="fill" wrap gap={8} pad={n ? [12, 0] : 0}>
        <Choice value={tool === 'wire' ? 'wire' : 'look'} options={[{ value: 'look', label: 'Look' }, { value: 'wire', label: 'Wire' }]} onChange={setTool} />
        {tool === 'wire' && Object.entries(INK).map(([k, c]) => <Col key={k} w={30} h={30} bg={c} border={ink === k ? 'text' : undefined} borderW={4} onPress={() => setInk(k)} label={`${k} wire`} />)}
        {tool !== 'wire' && Object.entries(PART).map(([k, v]) => <Row key={k} h={34} pad={[8, 0]} gap={7} border={tool === k ? 'accent' : 'line'} onPress={() => setTool(tool === k ? 'look' : k)} label={`Place: ${v[0]}`}><Text size={13} color={tool === k ? 'accent' : 'text'}>{v[0]}</Text></Row>)}
        <Space /><Button icon="undo" kind="outline" label="Undo" off={!was.length} onPress={() => { setSheet(was.at(-1)); setWas(was.slice(0, -1)); setOn(null) }} />
      </Row>
      <Row w="fill" wrap gap={10} minH={44} pad={n ? [12, 0] : 0}>
        {it ? <><Input w={170} label="Name of the part" value={it.name} onChange={name => patch({ name })} /><Button icon="refresh" onPress={() => { setWas([...was, sheet]); patch({ up: !it.up }) }}>Turn</Button><Button icon="trash" onPress={() => change({ ...sheet, parts: parts.filter(p => p !== it) })}>Take out</Button></>
          : lit.size ? <><Text minW={240} grow leading={1.5}>This wire joins {reach.length ? reach.join(', ') : 'nothing yet'}.</Text><Button icon="trash" onPress={() => change({ ...sheet, wires: wires.filter((_, i) => i !== on.wire) })}>Take out this piece</Button></>
          : <Text minW={240} grow leading={1.5} color={loose.length && tool === 'look' ? 'bad' : 'muted'}>{PART[tool] ? `Tap where the ${PART[tool][0].toLowerCase()} goes.` : tool === 'wire' ? 'Drag along the squares. A wire joins where it ends, not where it crosses.' : loose.length ? `${loose.length} loose end${loose.length > 1 ? 's' : ''}: ${[...new Set(loose.map(l => l[0].name))].join(', ')}.` : 'Every end is wired. Tap a wire to follow it.'}</Text>}
      </Row>
    </Col>
  )
}
