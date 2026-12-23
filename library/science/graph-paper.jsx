export const page = { title: 'Graph paper', icon: 'pen', about: 'Plot formulas in pencil', style: {
  dark: false, colors: { bg: '#fbfaf4', surface: '#ffffff', raised: '#e8eef2', line: '#a9c6d4', text: '#33343a', muted: '#62656e', accent: '#c23a2b', onAccent: '#ffffff' },
  fonts: { body: 'hand', title: 'hand' }, sizes: { xs: 15, sm: 18, md: 20, lg: 23, xl: 27, title: 38, hero: 60 }, radius: { control: 3, card: 3 } } }
export const samples = { './curves': [{ words: 'x^2/4 - 3', ink: 0 }, { words: '3 sin(x)', ink: 1 }, { words: '6/(1+x^2)', ink: 2 }] }

const INKS = ['#33343a', '#c23a2b', '#1f5fa8', '#2f7d4f', '#8a4f9e']
const KNOWN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, ln: Math.log, log: Math.log10, exp: Math.exp, abs: Math.abs, atan: Math.atan }

// Turns words into a function of x, or says what is wrong. "2x", "3 sin(x)" and "-x^2" mean what they do on paper.
function formula(words) {
  const t = words.toLowerCase().match(/\d+\.?\d*|\.\d+|[a-z]+|[-+*\/^()]|\S/g) ?? []
  let i = 0
  const atom = () => {
    const c = t[i++]
    if (c === undefined) throw Error('It stops too early')
    if (/^[\d.]/.test(c)) { const v = Number(c); return () => v }
    if (c === 'x') return x => x
    if (c === 'pi') return () => Math.PI
    if (c === 'e') return () => Math.E
    if (c === '(') { const f = sum(); if (t[i++] !== ')') throw Error('A bracket is open'); return f }
    if (KNOWN[c]) { const g = KNOWN[c], f = power(); return x => g(f(x)) }
    throw Error(`"${c}" is not known here`)
  }
  const power = () => { const a = atom(); if (t[i] !== '^') return a; i++; const b = signed(); return x => Math.pow(a(x), b(x)) }
  const signed = () => { if (t[i] === '-') { i++; const f = signed(); return x => -f(x) } return power() }
  const product = () => {
    let f = signed()
    while (i < t.length && !['+', '-', ')'].includes(t[i])) {
      const over = t[i] === '/'
      if (over || t[i] === '*') i++
      const a = f, b = signed()
      f = over ? x => a(x) / b(x) : x => a(x) * b(x)
    }
    return f
  }
  const sum = () => { let f = product(); while (t[i] === '+' || t[i] === '-') { const less = t[i++] === '-', a = f, b = product(); f = less ? x => a(x) - b(x) : x => a(x) + b(x) } return f }
  try { const f = sum(); if (i < t.length) throw Error('A bracket too many'); return { f } } catch (e) { return { error: e.message } }
}

export default function GraphPaper() {
  const curves = useRecords('./curves')
  const [view, setView] = useSaved('view', { x: 0, y: 1, unit: 44 })
  const [words, setWords] = useState('')
  const [read, setRead] = useState(2)
  const from = useRef(null)
  const n = screen.narrow, high = n ? 500 : screen.height, typed = words.trim() ? formula(words) : null
  const plots = curves.map(c => ({ ...c, ...formula(c.words) }))
  const add = () => { if (typed?.f) { curves.add({ words: words.trim(), ink: curves.length % INKS.length }); setWords('') } }
  const pan = e => {
    if (e.phase === 'start') from.current = view
    else if (from.current) setView({ ...from.current, x: from.current.x - e.dx / view.unit, y: from.current.y + e.dy / view.unit })
  }
  const zoom = by => setView({ ...view, unit: Math.max(11, Math.min(176, view.unit * by)) })
  const paper = ({ w, h }) => {
    const u = view.unit, X = x => w / 2 + (x - view.x) * u, Y = y => h / 2 - (y - view.y) * u
    const step = u >= 88 ? 0.5 : u >= 40 ? 1 : u >= 20 ? 2 : 5, cell = step * u / 5
    const rule = gap => { let d = ''; for (let x = ((X(0) % gap) + gap) % gap; x < w; x += gap) d += `M${x.toFixed(1)} 0V${h}`; for (let y = ((Y(0) % gap) + gap) % gap; y < h; y += gap) d += `M0 ${y.toFixed(1)}H${w}`; return d }
    const trace = f => { let d = '', last = NaN; for (let px = 0; px <= w + 3; px += 3) { const y = Y(f(view.x + (px - w / 2) / u)); if (!isFinite(y) || Math.abs(y) > 9000) { last = NaN; continue } d += (isNaN(last) || Math.abs(y - last) > h ? 'M' : 'L') + px + ' ' + y.toFixed(1); last = y } return d || 'M0 0' }
    const range = (a, b) => { const l = []; for (let v = Math.ceil(a / step); v * step <= b; v++) if (v) l.push(v * step); return l }
    return (
      <>
        <Path d={rule(cell)} stroke="line" strokeW={0.5} opacity={0.7} />
        <Path d={rule(cell * 5)} stroke="line" strokeW={1.1} />
        <Path d={`M0 ${Y(0)}H${w}M${X(0)} 0V${h}`} stroke="text" strokeW={1.8} />
        {range(view.x - w / 2 / u, view.x + w / 2 / u).map(v => <Label key={'x' + v} x={X(v)} y={Y(0) + 17} anchor="center" size={16} color="muted">{v}</Label>)}
        {range(view.y - h / 2 / u, view.y + h / 2 / u).map(v => <Label key={'y' + v} x={X(0) - 7} y={Y(v)} anchor="end" base="middle" size={16} color="muted">{v}</Label>)}
        {plots.map(p => p.f && <Path key={p.id} d={trace(p.f)} stroke={INKS[p.ink]} strokeW={2.2} opacity={0.88} />)}
        {typed?.f && <Path d={trace(typed.f)} stroke="muted" strokeW={2} dash={[7, 6]} />}
        <Line x1={X(read)} x2={X(read)} y1={0} y2={h} stroke="accent" strokeW={1} dash={[2, 5]} />
        {plots.map(p => { const y = p.f ? Y(p.f(read)) : NaN; return isFinite(y) && <Circle key={p.id} cx={X(read)} cy={y} r={5} fill="bg" stroke={INKS[p.ink]} strokeW={2.2} /> })}
      </>
    )
  }
  return (
    <Stack w="fill">
      <Draw w="fill" h={high} label="Paper: drag to move, press to read a value" cursor="crosshair" onDrag={pan}
        onPress={e => setRead(Math.round((view.x + (e.x - e.w / 2) / view.unit) * 20) / 20)}>{paper}</Draw>
      <Col x={n ? 0 : 34} y={n ? high : 34} w={n ? screen.width : 316} pad={[20, 14]} gap={4} bg="surface" border="line" shadow={n ? undefined : { x: 2, y: 5, blur: 14, color: '#33343a22' }}>
        <Row w="fill" gap={4}>
          <Text size="lg" weight={700} grow>at x = {read}</Text>
          <Button kind="quiet" size="sm" icon="minus" label="Smaller" onPress={() => zoom(0.5)} />
          <Button kind="quiet" size="sm" icon="plus" label="Larger" onPress={() => zoom(2)} />
          <Button kind="quiet" size="sm" icon="target" label="Back to the middle" onPress={() => setView({ x: 0, y: 1, unit: 44 })} />
        </Row>
        {plots.map(p => (
          <Row key={p.id} w="fill" gap={10} minH={36} border="line" borders="t">
            <Col w={18} h={4} radius={2} bg={INKS[p.ink]} label="Change the pencil" onPress={() => curves.put(p.id, { ink: (p.ink + 1) % INKS.length })} />
            <Text grow lines={1} size="lg">{p.words}</Text>
            <Text weight={700}>{p.f && isFinite(p.f(read)) ? String(+p.f(read).toFixed(3)) : 'none'}</Text>
            <Icon name="trash" size={15} color="muted" label="Remove" onPress={() => curves.remove(p.id)} />
          </Row>
        ))}
        {!plots.length && <Text color="muted">Write a formula of x below.</Text>}
        <Row w="fill" gap={8} pad={[8, 0, 0, 0]}>
          <Input grow placeholder="2x - 1, sin(x)/x ..." label="Formula" value={words} onChange={setWords} onEnter={add} />
          <Button kind="primary" icon="plus" label="Draw it" off={!typed?.f} onPress={add} />
        </Row>
        {typed?.error && <Text size="sm" color="accent">{typed.error}</Text>}
      </Col>
      {n && <Space h={high + 170 + plots.length * 40} />}
    </Stack>
  )
}
