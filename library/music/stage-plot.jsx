export const page = { title: 'Stage plot', icon: 'layout', about: 'Place the band, and the input list writes itself', style: {
  dark: true, colors: { bg: '#143b66', surface: '#1a4677', raised: '#225488', line: '#4f7dac', text: '#f1f6fb', muted: '#a9c6e2', accent: '#ffd23f', onAccent: '#14263a' },
  fonts: { body: 'mono', title: 'mono' }, sizes: { sm: 12, md: 13, lg: 16 }, radius: { control: 0, card: 0 } } }
const KINDS = { vocal: ['Vocal mic', 'Vocal'], drums: ['Drum kit', 'Kick,Snare,Hi-hat,Rack tom,Floor tom,Overhead L,Overhead R'], guitar: ['Guitar amp', 'Guitar'], bass: ['Bass amp', 'Bass DI,Bass mic'], keys: ['Keyboard', 'Keys L,Keys R'], di: ['DI box', 'DI'], wedge: ['Wedge', ''], power: ['Power', ''] }
const MIC = { Vocal: 'SM58', Kick: 'Beta 52', Snare: 'SM57', 'Hi-hat': 'KM184', 'Rack tom': 'e604', 'Floor tom': 'e604', 'Overhead L': 'KM184', 'Overhead R': 'KM184', Guitar: 'SM57', 'Bass mic': 'D112' }
export const samples = { './items': [
  { kind: 'drums', who: 'Mara', x: 4, y: 1.3 }, { kind: 'bass', who: 'Jonas', x: 6.2, y: 1.5 }, { kind: 'guitar', who: 'Elif', x: 1.7, y: 1.5 }, { kind: 'keys', who: 'Sam', x: 6.9, y: 3.4 }, { kind: 'vocal', who: 'Elif', x: 2.3, y: 4.3 },
  { kind: 'vocal', who: 'Noor', x: 4, y: 4.6 }, { kind: 'di', who: 'Noor, acoustic', x: 4.8, y: 4 }, { kind: 'wedge', who: 'Mix 1', x: 4, y: 5.4 }, { kind: 'wedge', who: 'Mix 2', x: 2.3, y: 5.3 }, { kind: 'wedge', who: 'Mix 3', x: 6.2, y: 4.5 }, { kind: 'power', who: '', x: 2.7, y: 0.6 } ] }
const W = 8, D = 6 // the stage in metres

// Everything seen from above, `m` points to the metre.
function Symbol({ kind, x, y, m, on }) {
  const ink = on ? 'accent' : 'text', s = { stroke: ink, strokeW: on ? 2.2 : 1.5, fill: 'bg' }, B = (w, h, r = 0) => <Rect x={x - w * m / 2} y={y - h * m / 2} w={w * m} h={h * m} r={r} {...s} />
  if (kind === 'drums') return <><Circle cx={x} cy={y + m * 0.25} r={m * 0.42} {...s} />{[[-0.62, 0.05, 0.24], [0.6, 0.1, 0.28], [-0.24, -0.34, 0.22], [0.24, -0.34, 0.22]].map(([a, b, r], i) => <Circle key={i} cx={x + a * m} cy={y + b * m} r={r * m} {...s} />)}{[[-0.95, -0.3], [0.95, -0.35]].map(([a, b], i) => <Circle key={i} cx={x + a * m} cy={y + b * m} r={0.3 * m} {...s} fill="none" dash={[3, 3]} />)}</>
  if (kind === 'guitar' || kind === 'bass') return <>{B(kind === 'bass' ? 0.9 : 0.75, 0.42)}<Line x1={x - m * 0.3} x2={x + m * 0.3} y1={y + m * 0.1} y2={y + m * 0.1} stroke={ink} strokeW={1.5} />{kind === 'bass' && <Circle cx={x} cy={y - m * 0.06} r={m * 0.09} {...s} />}</>
  if (kind === 'keys') return <>{B(1.3, 0.36)}{Array.from({ length: 11 }, (_, i) => <Line key={i} x1={x + (i - 5) * m * 0.11} x2={x + (i - 5) * m * 0.11} y1={y} y2={y + m * 0.18} stroke={ink} strokeW={1} />)}</>
  if (kind === 'wedge') return <Poly points={[[x - m * 0.32, y + m * 0.16], [x + m * 0.32, y + m * 0.16], [x + m * 0.2, y - m * 0.16], [x - m * 0.2, y - m * 0.16]]} closed {...s} />
  if (kind === 'vocal') return <><Circle cx={x} cy={y} r={m * 0.11} {...s} fill={ink} /><Line x1={x} x2={x} y1={y} y2={y + m * 0.4} stroke={ink} strokeW={1.5} /><Line x1={x - m * 0.16} x2={x + m * 0.16} y1={y + m * 0.4} y2={y + m * 0.4} stroke={ink} strokeW={1.5} /></>
  return <>{B(0.32, 0.32)}{kind === 'power' ? <Path d={`M${x + m * 0.05} ${y - m * 0.12}l${-m * 0.1} ${m * 0.14}h${m * 0.1}l${-m * 0.05} ${m * 0.1}`} stroke={ink} strokeW={1.6} /> : <Line x1={x - m * 0.16} y1={y + m * 0.16} x2={x + m * 0.16} y2={y - m * 0.16} stroke={ink} strokeW={1.5} />}</>
}
export default function StagePlot() {
  const items = useRecords('./items'), n = screen.narrow, Box = n ? Col : Row
  const [open, setOpen] = useState('s6')
  const held = useRef(null), one = items.get(open)
  const drag = e => {
    const m = e.w / W, x = e.x / m, y = (e.y - 14) / m
    if (e.phase === 'start') { const near = items.map(i => [Math.hypot(i.x - x, i.y - y), i]).sort((a, b) => a[0] - b[0])[0]; held.current = near && near[0] < 0.9 ? near[1].id : null; setOpen(held.current) }
    else if (held.current && e.phase === 'move') items.put(held.current, { x: Math.round(Math.max(0.2, Math.min(W - 0.2, x)) * 10) / 10, y: Math.round(Math.max(0.2, Math.min(D - 0.1, y)) * 10) / 10 })
  }
  const inputs = ['drums', 'bass', 'guitar', 'keys', 'di', 'vocal'].flatMap(k => items.filter(i => i.kind === k).sort((a, b) => a.x - b.x)).flatMap(i => KINDS[i.kind][1].split(',').map(name => ({ id: i.id, name, who: i.who })))
  return (
    <Box w="fill" minH={screen.height} gap={0} align="stretch">
      <Col grow={!n} pad={n ? [14, 18] : [36, 32]} gap={16}>
        <Row w="fill" gap={12}><Text grow size={n ? 18 : 22} weight={600}>Stage plot</Text><Text color="muted">8 x 6 m, audience below</Text></Row>
        <Draw w="fill" h={n ? 306 : 594} cursor="pointer" label="Stage" onDrag={drag} onPress={e => drag({ ...e, phase: 'start' })}>
          {({ w }) => { const m = w / W, h = D * m; return (
            <>
              {Array.from({ length: W + 1 }, (_, i) => <Line key={'v' + i} x1={i * m} x2={i * m} y1={14} y2={14 + h} stroke="line" strokeW={i === W / 2 ? 1.6 : 0.6} dash={i === W / 2 ? [8, 5] : undefined} />)}
              {Array.from({ length: D + 1 }, (_, i) => <Line key={'h' + i} x1={0} x2={w} y1={14 + i * m} y2={14 + i * m} stroke="line" strokeW={0.6} />)}
              <Path d={`M1 ${14 + h * 0.94}V14H${w - 1}V${14 + h * 0.94}Q${w / 2} ${14 + h * 1.05} 1 ${14 + h * 0.94}Z`} stroke="text" strokeW={2} />
              {one && <><Line x1={0} x2={one.x * m} y1={14 + one.y * m} y2={14 + one.y * m} stroke="accent" strokeW={1} dash={[4, 4]} /><Line x1={one.x * m} x2={one.x * m} y1={14 + one.y * m} y2={14 + h} stroke="accent" strokeW={1} dash={[4, 4]} />
                <Label x={6} y={14 + one.y * m - 6} size={12} color="accent">{one.x.toFixed(1)} m</Label></>}
              {items.map(i => <Fragment key={i.id}><Symbol kind={i.kind} x={i.x * m} y={14 + i.y * m} m={m} on={i.id === open} />{!n && !!i.who && <Label x={i.x * m} y={14 + i.y * m + m * (i.kind === 'drums' ? 0.9 : i.kind === 'vocal' ? 0.6 : 0.42)} anchor="center" size={12} color={i.id === open ? 'accent' : 'muted'}>{i.who}</Label>}</Fragment>)}
            </>) }}
        </Draw>
        <Row w="fill" gap={6} wrap>{Object.entries(KINDS).map(([k, [name]]) => <Button key={k} kind="outline" size="sm" icon="plus" onPress={() => setOpen(items.add({ kind: k, who: '', x: W / 2, y: D / 2 }))}>{name}</Button>)}</Row>
      </Col>
      <Col w={n ? 'fill' : 400} bg="surface" pad={n ? [14, 20] : [24, 32]} gap={16}>
        {one ? <Col w="fill" gap={8}><Text color="accent">{KINDS[one.kind][0]}, {(D - one.y).toFixed(1)} m from the front</Text><Row w="fill" gap={8}><Input grow placeholder="Who or what" value={one.who} onChange={who => items.put(one.id, { who })} /><Button icon="trash" label="Remove from the stage" onPress={() => { items.remove(one.id); setOpen(null) }} /></Row></Col>
          : <Text color="muted">Press something on the stage to name or move it.</Text>}
        <Row w="fill"><Text grow size="lg" weight={600}>Input list</Text><Text color="muted">{inputs.length} channels</Text></Row>
        <Col w="fill" gap={0} border="line" borders="t">
          {inputs.map((c, i) => <Row key={i} w="fill" h={30} gap={10} border="line" borders="b" onPress={() => setOpen(c.id)} label={c.name}><Text w={22} color="muted">{String(i + 1).padStart(2, '0')}</Text><Text grow lines={1} color={c.id === open ? 'accent' : 'text'}>{c.name}{c.who && ['Vocal', 'Guitar', 'DI'].includes(c.name) ? ` ${c.who}` : ''}</Text><Text color="muted">{MIC[c.name] ?? 'DI'}</Text></Row>)}
          {!inputs.length && <Text color="muted">Nothing on stage needs a channel yet.</Text>}
        </Col>
        {inputs.length > 0 && <Button icon="copy" onPress={() => { app.copy(inputs.map((c, i) => `${i + 1} ${c.name} ${c.who} ${MIC[c.name] ?? 'DI'}`).join('\n')); app.notify('Input list copied') }}>Copy the list</Button>}
      </Col>
    </Box>
  )
}
