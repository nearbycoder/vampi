export const page = { title: 'Error budget', icon: 'target', about: 'See which reading spoils the result' }
export const samples = { './readings': [{ name: 'm', value: '213.4', doubt: '0.2', about: 'Mass, g' }, { name: 'd', value: '2.51', doubt: '0.02', about: 'Diameter, cm' }, { name: 'h', value: '4.83', doubt: '0.02', about: 'Height, cm' }] }

const KNOWN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, ln: Math.log, log: Math.log10, exp: Math.exp }
// Turns a formula into a function of the readings, and lists the names it asks for.
function formula(words) {
  const t = words.match(/\d+\.?\d*|\.\d+|[A-Za-z]\w*|[-+*\/^()]|\S/g) ?? [], names = []
  let i = 0
  const atom = () => {
    const c = t[i++]
    if (c === undefined) throw Error('The formula stops too early.')
    if (/^[\d.]/.test(c)) { const v = Number(c); return () => v }
    if (c === 'pi') return () => Math.PI
    if (c === '(') { const f = sum(); if (t[i++] !== ')') throw Error('A bracket is still open.'); return f }
    if (KNOWN[c]) { const g = KNOWN[c], f = power(); return r => g(f(r)) }
    if (/^[A-Za-z]/.test(c)) { if (!names.includes(c)) names.push(c); return r => r[c] }
    throw Error(`"${c}" has no place there.`)
  }
  const power = () => { const a = atom(); if (t[i] !== '^') return a; i++; const b = signed(); return r => Math.pow(a(r), b(r)) }
  const signed = () => { if (t[i] === '-') { i++; const f = signed(); return r => -f(r) } return power() }
  const product = () => { let f = signed(); while (i < t.length && !['+', '-', ')'].includes(t[i])) { const over = t[i] === '/'; if (over || t[i] === '*') i++; const a = f, b = signed(); f = over ? r => a(r) / b(r) : r => a(r) * b(r) } return f }
  const sum = () => { let f = product(); while (t[i] === '+' || t[i] === '-') { const less = t[i++] === '-', a = f, b = product(); f = less ? r => a(r) - b(r) : r => a(r) + b(r) } return f }
  try { const f = sum(); return i < t.length ? { error: 'There is a bracket too many.' } : { f, names } } catch (e) { return { error: e.message } }
}
const num = w => { const v = Number(String(w).trim().replace(',', '.')); return String(w).trim() && isFinite(v) ? v : NaN }
// A doubt keeps one figure, or two when it starts with 1. The result stops at the same place.
function pair(v, s) {
  if (!(s > 0)) return [String(+v.toPrecision(6)), '0']
  const e = Math.floor(Math.log10(s)), lead = s / 10 ** e, places = (lead < 1.95 ? 1 : 0) - e, r = x => places >= 0 ? x.toFixed(Math.min(12, places)) : String(Math.round(x / 10 ** -places) * 10 ** -places)
  return [r(v), r(s)]
}

export default function ErrorBudget() {
  const n = screen.narrow, list = useRecords('./readings')
  const [words, setWords] = useSaved('formula', '4 m / (pi d^2 h)')
  const [unit, setUnit] = useSaved('unit', 'g/cm³')
  const { f, names = [], error } = useMemo(() => formula(words), [words])
  const at = Object.fromEntries(list.map(q => [q.name, num(q.value)])), lost = names.filter(k => !list.some(q => q.name === k)), bad = names.filter(k => !lost.includes(k) && isNaN(at[k]))
  const value = f && !lost.length && !bad.length ? f(at) : NaN, fine = isFinite(value)
  // What each doubt does to the result by itself: half the change from one side of it to the other.
  const share = list.filter(q => names.includes(q.name)).map(q => { const s = Math.abs(num(q.doubt)) || 0, step = (s || Math.abs(at[q.name]) || 1) * 1e-3; return { ...q, s, does: fine ? Math.abs((f({ ...at, [q.name]: at[q.name] + step }) - f({ ...at, [q.name]: at[q.name] - step })) / (2 * step)) * s : 0 } })
  const all = Math.sqrt(share.reduce((a, q) => a + q.does ** 2, 0)), order = [...share].sort((a, b) => b.does - a.does), top = order[0], better = top ? Math.sqrt(Math.max(0, all ** 2 - 0.75 * top.does ** 2)) : 0
  const [V, S] = fine ? pair(value, all) : ['', ''], part = q => all ? q.does ** 2 / all ** 2 : 0, tone = id => ['accent', 'accent/55', 'accent/30', 'accent/15'][Math.min(3, order.findIndex(q => q.id === id))]
  const free = () => 'abcdefghijklmnopqrstuvwxyz'.split('').find(c => !list.some(q => q.name === c)) ?? 'x1'
  const Cellar = ({ q, k, w, label, ...rest }) => <Entry w={w} label={label} value={q[k]} onChange={v => list.put(q.id, { [k]: v })} {...rest} />
  return (
    <Col w="fill" align="center" pad={n ? [18, 24] : [48, 52]}>
      <Col w={Math.min(960, screen.width - (n ? 36 : 96))} gap={n ? 24 : 34}>
        <Col w="fill" gap={8}>
          <Row w="fill" gap={12} pad={[0, 0, 10, 0]} border={error ? 'bad' : 'line'} borders="b" borderW={2}><Entry grow size={n ? 24 : 32} weight={500} label="Formula" placeholder="4 m / (pi d^2 h)" value={words} onChange={setWords} /><Entry w={n ? 76 : 120} align="end" size={n ? 17 : 22} color="muted" label="Unit of the result" placeholder="unit" value={unit} onChange={setUnit} /></Row>
          {error && <Text color="bad">{error}</Text>}
          {lost.map(k => <Row key={k} gap={12}><Text color="muted">{k} has no reading yet.</Text><Button size="sm" kind="outline" icon="plus" onPress={() => list.add({ name: k, value: '1', doubt: '0.1', about: '' })}>Add {k}</Button></Row>)}
          {bad.map(k => <Text key={k} color="bad">The reading of {k} is not a number.</Text>)}
        </Col>
        <Col w="fill" gap={8}>
          <Row gap={n ? 10 : 16} align="end" wrap><Text size={n ? 56 : 92} weight={700} leading={1} track={-2}>{fine ? V : 'No result'}</Text>{fine && <Text size={n ? 30 : 44} weight={500} color="accent" leading={1.15}>± {S}</Text>}{fine && <Text size={n ? 18 : 24} color="muted" leading={1.6}>{unit}</Text>}</Row>
          {fine && value !== 0 && <Text color="muted">A doubt of {+(all / Math.abs(value) * 100).toPrecision(2)} %, one standard deviation. The readings are taken to err independently.</Text>}
        </Col>
        {fine && all > 0 && <Col w="fill" gap={14}>
          <Row w="fill" h={n ? 44 : 56} gap={2}>{order.filter(q => part(q) > 0.002).map(q => <Col key={q.id} w={`${part(q) * 100}%`} h="fill" bg={tone(q.id)} justify="center" align="center" motion="smooth">{part(q) > 0.08 && <Text weight={700} color={q === top ? 'onAccent' : 'text'}>{q.name}</Text>}</Col>)}</Row>
          <Text size={n ? 'lg' : 'xl'} weight={600} leading={1.3}>{order.length > 1 ? `Measure ${top.name} better first.` : `Everything rests on ${top.name}.`} With half its doubt the result is good to ± {pair(value, better)[1]}.</Text>
        </Col>}
        <Col w="fill" gap={0} border="line" borders="t">
          {list.map(q => { const used = share.find(s => s.id === q.id); return (
            <Row key={q.id} w="fill" minH={56} gap={n ? 8 : 18} border="line" borders="b" opacity={used ? 1 : 0.55}>
              <Cellar q={q} k="name" w={n ? 28 : 48} size={n ? 20 : 24} weight={700} label="Name" />
              {!n && <Cellar q={q} k="about" grow color="muted" placeholder="What it is, and its unit" label="About" />}
              <Cellar q={q} k="value" w={n ? 84 : 120} align="end" size={n ? 18 : 22} label="Reading" /><Text color="muted">±</Text><Cellar q={q} k="doubt" w={n ? 58 : 90} size={n ? 18 : 22} color="accent" label="Doubt" />
              {n && <Space w={1} />}<Text grow={n} w={n ? undefined : 150} align="end" color="muted">{!used ? 'not used' : `${+(part(used) * 100).toFixed(part(used) < 0.01 ? 2 : 0)} %`}</Text>
              <Icon name="trash" size={15} color="muted" label="Remove" onPress={() => list.remove(q.id)} />
            </Row>) })}
          {!list.length && <Text color="muted">No readings yet. Name one as it stands in the formula.</Text>}
          <Row pad={[0, 12]}><Button kind="quiet" icon="plus" onPress={() => list.add({ name: free(), value: '1', doubt: '0.1', about: '' })}>Another reading</Button></Row>
        </Col>
      </Col>
    </Col>
  )
}
