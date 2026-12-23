export const page = { title: 'Branch grammar', icon: 'sprout', about: 'Grow plants and curves from a line of rules', style: {
  dark: false, colors: { bg: '#eef0e2', surface: '#f7f8ee', raised: '#dfe3cd', line: '#b9c09f', text: '#24301c', muted: '#5f6b4e', accent: '#3f6b2a', onAccent: '#f7f8ee' },
  fonts: { body: 'serif', title: 'serif', mono: 'type' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34, hero: 48 }, radius: { control: 2, card: 2 } } }
export const samples = { './species': [
  { name: 'Meadow grass', start: 'X', X: 'F+[[X]-X]-F[-FX]+X', F: 'FF', angle: 25, depth: 5, up: true }, { name: 'Wild shrub', start: 'F', X: '', F: 'FF-[-F+F+F]+[+F-F-F]', angle: 22, depth: 4, up: true },
  { name: 'Seaweed', start: 'F', X: '', F: 'F[+F]F[-F]F', angle: 26, depth: 4, up: true }, { name: 'Snowflake', start: 'F--F--F', X: '', F: 'F+F--F+F', angle: 60, depth: 4 },
  { name: 'Dragon', start: 'FX', X: 'X+YF+', Y: '-FX-Y', F: 'F', angle: 90, depth: 10 }, { name: 'Hilbert', start: 'X', X: '-YF+XFX+FY-', Y: '+XF-YFY-FX+', F: 'F', angle: 90, depth: 5 }] }

const LIMIT = 24000
function grow(s) {
  let word = s.start, depth = 0
  for (; depth < s.depth; depth++) {
    const next = [...word].map(c => c === 'F' ? s.F || 'F' : c === 'X' ? s.X ?? '' : c === 'Y' ? s.Y ?? '' : c).join('')
    if (next.length > LIMIT) break
    word = next
  }
  // F walks a step, + and - turn, [ remembers the place and ] goes back to it.
  // A line is x, y, x, y, … and `null` before the point where the pen comes down anew.
  let x = 0, y = 0, a = s.up ? -90 : 0, dx = Math.cos(a * Math.PI / 180), dy = Math.sin(a * Math.PI / 180), left = 0, top = 0, right = 0, foot = 0, steps = 0, ink
  const back = [], lines = [[], [], [], []], from = at => { ink = lines[Math.min(3, at)]; ink.push(null, x, y) }, face = to => { a = to; dx = Math.cos(a * Math.PI / 180); dy = Math.sin(a * Math.PI / 180) }
  from(0)
  for (const c of word) {
    if (c === 'F') { x += dx; y += dy; steps++; ink.push(x, y); if (x < left) left = x; else if (x > right) right = x; if (y < top) top = y; else if (y > foot) foot = y }
    else if (c === '+') face(a + s.angle)
    else if (c === '-') face(a - s.angle)
    else if (c === '[') { back.push([x, y, a]); from(back.length) }
    else if (c === ']' && back.length) { const p = back.pop(); x = p[0]; y = p[1]; face(p[2]); from(back.length) }
  }
  return { lines, box: [left, top, right, foot], steps, depth, letters: word.length }
}

function Plant({ g, high, bare }) {
  return (
    <Draw w="fill" h={high} label="The plant">
      {({ w, h }) => {
        const pad = bare ? 6 : 34, [a, b, c, d] = g.box, k = Math.min((w - pad * 2) / Math.max(1, c - a), (h - pad * 2) / Math.max(1, d - b)), ox = (w - (c - a) * k) / 2 - a * k, oy = h - pad - d * k - (g.up ? 0 : (h - pad * 2 - (d - b) * k) / 2)
        const heavy = g.lines[1].length > 6, wide = heavy ? [3.4, 2.1, 1.3, 0.9] : [Math.max(0.9, Math.min(2.4, k * 0.4))]
        const path = l => { const out = []; for (let i = 0; i < l.length; i += 2) { const t = l[i] === null ? 'M' : 'L'; if (t === 'M') i++; out.push(`${t}${(l[i] * k + ox).toFixed(1)} ${(l[i + 1] * k + oy).toFixed(1)}`) } return out.join('') }
        return g.lines.map((l, i) => l.length > 3 && <Path key={i} d={path(l)} stroke={['text', '#33491f', 'accent', '#6d9440'][heavy ? i : 0]} strokeW={bare ? 0.9 : wide[i]} />)
      }}
    </Draw>
  )
}

export default function BranchGrammar() {
  const species = useRecords('./species')
  const [s, setS] = useSaved('plant', { name: 'Meadow grass', start: 'X', X: 'F+[[X]-X]-F[-FX]+X', F: 'FF', angle: 25, depth: 5, up: true })
  const n = screen.narrow, g = useMemo(() => grow(s), [s.start, s.F, s.X, s.Y, s.angle, s.depth, s.up]), small = useMemo(() => species.map(p => ({ ...grow({ ...p, depth: Math.min(p.depth, p.angle === 90 ? 6 : 3) }), up: p.up })), [species.length])
  const set = k => v => setS({ ...s, [k]: k === 'name' ? v : v.toUpperCase().replace(/[^FXY+\-[\]]/g, '') }), known = species.find(p => p.name === s.name)
  const rule = (k, about) => <Row w="fill" gap={10}><Text w={34} size="lg" italic align="end">{k === 'start' ? '' : k}</Text><Text w={16} color="muted">{k === 'start' ? '' : '='}</Text><Input grow label={about} placeholder={about} value={s[k] ?? ''} onChange={set(k)} font="type" size={16} /></Row>
  const keep = () => { const { id, ...f } = s; if (known) species.put(known.id, f); else if (s.name.trim()) species.add(f) }
  return (
    <Row w="fill" minH={screen.height} align="stretch" gap={0} wrap={n}>
      {!n && <Col w={150} pad={[18, 34]} gap={18} border="line" borders="r">
        {species.map((p, i) => <Col key={p.id} gap={2} align="center" onPress={() => { const { id, ...f } = p; setS(f) }} label={p.name}><Plant g={small[i] ?? g} high={76} bare /><Text size="sm" italic color={p.name === s.name ? 'text' : 'muted'} align="center">{p.name}</Text></Col>)}
      </Col>}
      <Col grow={!n} w={n ? '100%' : undefined}><Plant g={{ ...g, up: s.up }} high={n ? 400 : screen.height} /></Col>
      <Col w={n ? '100%' : 380} pad={n ? 20 : [36, 40]} gap={20} bg="surface" border="line" borders={n ? 't' : 'l'}>
        <Entry w="fill" size={n ? 30 : 36} label="Name" placeholder="Name the plant" value={s.name} onChange={set('name')} />
        {n && <Row w="fill" gap={6} wrap>{species.map(p => <Button key={p.id} size="sm" kind={p.name === s.name ? 'primary' : 'outline'} onPress={() => { const { id, ...f } = p; setS(f) }}>{p.name}</Button>)}</Row>}
        <Text color="muted" leading={1.5}>F takes a step. + and - turn. [ marks a place, ] goes back to it. Every round, each letter is replaced by its rule.</Text>
        <Col w="fill" gap={8}>
          <Row w="fill" gap={10}><Text w={60} italic color="muted" align="end">seed</Text><Input grow label="Seed" placeholder="F" value={s.start} onChange={set('start')} font="type" size={16} /></Row>
          {rule('F', 'FF')}{rule('X', 'nothing')}{(s.X ?? '').includes('Y') && rule('Y', 'nothing')}
        </Col>
        <Col w="fill" gap={4}><Row w="fill"><Text grow>Turn</Text><Text size="xl">{s.angle}°</Text></Row><Slider label="Turn" min={5} max={120} value={s.angle} onChange={v => setS({ ...s, angle: v })} /></Col>
        <Row w="fill"><Text grow>Rounds</Text><Stepper value={s.depth} min={0} max={12} onChange={v => setS({ ...s, depth: v })} /></Row>
        <Switch checked={!!s.up} onChange={v => setS({ ...s, up: v })}>Grows upwards</Switch>
        <Text italic color="muted">{g.steps.toLocaleString('en-US')} steps from {g.letters.toLocaleString('en-US')} letter{g.letters === 1 ? '' : 's'}{g.depth < s.depth ? `. It stopped at round ${g.depth}: the next is too long to draw.` : '.'}</Text>
        <Row gap={8}><Button kind="primary" onPress={keep}>{known ? 'Save changes' : 'Press into the book'}</Button>{known && species.length > 1 && <Button kind="quiet" icon="trash" label="Remove" onPress={() => species.remove(known.id)} />}</Row>
      </Col>
    </Row>
  )
}
