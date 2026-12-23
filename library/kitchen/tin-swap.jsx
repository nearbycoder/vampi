export const page = { title: 'Wrong tin', icon: 'cake', about: 'Turn a cake for one tin into a cake for another', style: {
  dark: false, colors: { bg: '#f3f6ff', surface: '#ffffff', raised: '#dfe7fd', line: '#b9c8f2', text: '#152454', muted: '#53649a', accent: '#2a4bd0', onAccent: '#ffffff', bad: '#e0457b' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 4, card: 4 } } }
const KINDS = ['round', 'square', 'loaf'], NAMES = { round: 'Round', square: 'Square', loaf: 'Oblong' }, START = '225 g butter\n225 g caster sugar\n4 eggs\n225 g self-raising flour\n2 tbsp milk\n1 tsp vanilla'
const area = t => t.kind === 'round' ? Math.PI * t.a * t.a / 4 : t.a * (t.kind === 'loaf' ? t.b : t.a), vol = t => area(t) * t.h, side = t => t.kind === 'loaf' ? [t.a, t.b] : [t.a, t.a], told = t => t.kind === 'loaf' ? `${t.a} × ${t.b} cm` : `${t.a} cm ${t.kind}`
const read = l => { const m = l.trim().match(/^([\d.]+)\s*(.*)$/); return m ? [+m[1], m[2]] : [0, l.trim()] }
const neat = (n, what) => /^(g|ml)\b/.test(what) ? n < 1 ? n.toFixed(1) : String(Math.round(n / (n > 40 ? 5 : 1)) * (n > 40 ? 5 : 1)) : (() => { const q = Math.max(0.25, Math.round(n * 4) / 4), w = Math.floor(q); return `${w || ''}${['', '¼', '½', '¾'][(q - w) * 4]}` })()

// Both tins to one scale on squared paper: from above, and from the side under it.
function Plan({ from, to, w, h, onSize }) {
  const most = Math.max(30, ...side(from), ...side(to)), k = Math.min((w - 40) / most, (h - 150) / most), cx = w / 2, cy = (h - 110) / 2 + 6, ground = h - 24
  const shape = (t, look) => { const [a, b] = side(t).map(v => v * k); return t.kind === 'round' ? <Circle cx={cx} cy={cy} r={a / 2} {...look} /> : <Rect x={cx - a / 2} y={cy - b / 2} w={a} h={b} r={t.kind === 'loaf' ? 10 : 5} {...look} /> }
  const profile = (t, look, x) => <Path d={`M${x - t.a * k / 2} ${ground - t.h * k}L${x - t.a * k / 2 + 4} ${ground}H${x + t.a * k / 2 - 4}L${x + t.a * k / 2} ${ground - t.h * k}`} {...look} />
  return (
    <Draw w={w} h={h} label="Drag to change your tin" cursor="ew-resize" onDrag={e => { const d = to.kind === 'round' ? Math.hypot(e.x - cx, e.y - cy) : Math.abs(e.x - cx); if (e.phase !== 'start') onSize(Math.max(10, Math.min(40, Math.round(d * 2 / k)))) }}>
      {Array.from({ length: Math.ceil(w / (k * 2)) + 1 }, (_, i) => <Line key={'a' + i} x1={cx % (k * 2) + i * k * 2} x2={cx % (k * 2) + i * k * 2} y1={0} y2={h} stroke="line" strokeW={i % 5 ? 0.4 : 0.8} />)}
      {Array.from({ length: Math.ceil(h / (k * 2)) + 1 }, (_, i) => <Line key={'b' + i} y1={cy % (k * 2) + i * k * 2} y2={cy % (k * 2) + i * k * 2} x1={0} x2={w} stroke="line" strokeW={i % 5 ? 0.4 : 0.8} />)}
      {shape(to, { fill: '#2a4bd026', stroke: 'accent', strokeW: 3 })}{shape(from, { stroke: 'bad', strokeW: 2.5, dash: [7, 7] })}
      <Line x1={cx - side(to)[0] * k / 2} x2={cx + side(to)[0] * k / 2} y1={cy} y2={cy} stroke="accent" strokeW={1.2} /><Rect x={cx - 34} y={cy - 15} w={68} h={30} r={3} fill="bg" /><Label x={cx} y={cy} anchor="center" base="middle" size={18} weight={600} color="accent">{`${side(to)[0]} cm`}</Label>
      <Line x1={12} x2={w - 12} y1={ground + 1} y2={ground + 1} stroke="text" strokeW={1.5} />{profile(to, { fill: '#2a4bd026', stroke: 'accent', strokeW: 3 }, cx)}{profile(from, { stroke: 'bad', strokeW: 2.5, dash: [7, 7] }, cx)}
    </Draw>
  )
}
function Tin({ title, t, ink, onPut }) {
  const row = (label, key, lo, hi) => <Row w="fill" gap={screen.narrow ? 2 : 8}><Text grow color="muted" lines={1}>{label}</Text><Button size="sm" kind="quiet" icon="minus" label={`Less ${label}`} off={t[key] <= lo} onPress={() => onPut({ [key]: t[key] - 1 })} /><Text w={52} align="center" weight={600}>{t[key]} cm</Text><Button size="sm" kind="quiet" icon="plus" label={`More ${label}`} off={t[key] >= hi} onPress={() => onPut({ [key]: t[key] + 1 })} /></Row>
  return (
    <Col gap={8} border={ink} borders="t" borderW={4} pad={[12, 0, 0, 0]}>
      <Text weight={600} size={18}>{title}</Text>
      <Row w="fill" gap={4}>{KINDS.map(k => <Row key={k} grow h={36} justify="center" radius="control" bg={k === t.kind ? ink : 'raised'} onPress={() => onPut({ kind: k })}><Text size="sm" weight={600} color={k === t.kind ? '#ffffff' : 'text'}>{NAMES[k]}</Text></Row>)}</Row>
      {row(t.kind === 'round' ? 'Wide' : 'Long', 'a', 8, 45)}{t.kind === 'loaf' && row('Wide', 'b', 6, 40)}{row('Deep', 'h', 2, 12)}
    </Col>
  )
}
export default function Swap() {
  const [from, setFrom] = useSaved('from', { kind: 'round', a: 20, b: 11, h: 5 })
  const [to, setTo] = useSaved('to', { kind: 'square', a: 23, b: 11, h: 5 })
  const [words, setWords] = useSaved('words', START)
  const [edit, setEdit] = useState(false)
  const small = screen.narrow, k = vol(to) / vol(from), lines = words.split('\n').filter(l => l.trim()).map(read), eggs = lines.find(l => /egg/i.test(l[1])), near = eggs && eggs[0] ? Math.max(1, Math.round(eggs[0] * k)) / eggs[0] : null
  const deep = to.h / from.h, tell = k > 0.93 && k < 1.07 ? 'Near enough. Change nothing.' : area(to) / area(from) > 1.5 ? 'A wider cake bakes quicker. Look ten minutes early.' : deep > 1.25 ? 'Deeper, so 10 °C cooler and a good while longer.' : k > 1 ? 'Give it a few minutes more.' : 'Look at it five minutes early.'
  const Flow = small ? Col : Row, pw = small ? screen.width - 28 : Math.min(600, screen.width - 560), ph = small ? 380 : Math.min(690, screen.height - 80)
  return (
    <Flow w="fill" minH={screen.height} align={small ? 'stretch' : 'center'} justify="center" gap={small ? 20 : 56} pad={small ? [14, 16] : [40, 32]}>
      <Plan from={from} to={to} w={pw} h={ph} onSize={a => setTo({ ...to, a })} />
      <Col w={small ? 'fill' : 440} gap={small ? 18 : 22}>
        <Col gap={2}><Text size={small ? 72 : 108} weight={600} leading={0.9} track={-5} color="accent">× {k.toFixed(2)}</Text><Text size={18} leading={1.4}>From {told(from)} to {told(to)}. {tell}</Text></Col>
        <Grid cols={2} gap={small ? 14 : 24}><Tin title="Recipe’s tin" t={from} ink="bad" onPut={f => setFrom({ ...from, ...f })} /><Tin title="Your tin" t={to} ink="accent" onPut={f => setTo({ ...to, ...f })} /></Grid>
        <Col gap={0} border="text" borders="t" borderW={2} pad={[8, 0, 0, 0]}>
          {edit ? <Input lines={8} label="Ingredients" placeholder="225 g butter" value={words} onChange={setWords} /> : lines.map(([n, what], i) => <Row key={i} w="fill" h={34} gap={14} border="line" borders="b"><Text w={64} align="end" weight={600} size={19} color="accent">{n ? neat(n * k, what) : ''}</Text><Text grow lines={1} size={16}>{what}</Text><Text color="muted" size="sm">{n || ''}</Text></Row>)}
          <Row w="fill" pad={[12, 0, 0, 0]} gap={8}><Button onPress={() => setEdit(!edit)}>{edit ? 'Done' : 'Another recipe'}</Button>{near && Math.abs(near - k) > 0.03 && !edit && <Text size="sm" color="muted" grow>With {Math.round(near * eggs[0])} whole {near * eggs[0] > 1 ? 'eggs' : 'egg'}, multiply by {near.toFixed(2)} instead.</Text>}</Row>
        </Col>
      </Col>
    </Flow>
  )
}
