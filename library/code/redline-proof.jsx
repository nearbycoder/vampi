export const page = { title: 'Redline proof', icon: 'pen', about: 'Two versions of a text, corrected as a proofreader would', style: {
  dark: false, colors: { bg: '#dfe3e6', surface: '#ffffff', raised: '#eef0f1', line: '#c3c9cd', text: '#17191b', muted: '#5f676d', accent: '#d01f2e', onAccent: '#ffffff', good: '#1558b0' },
  fonts: { body: 'sans', title: 'didone' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 32, hero: 48 }, radius: { control: 2, card: 0 } } }
const OLD = `Every request must carry a key. Keys are made in the settings of a project and last for one year.

A client may send up to 60 requests in a minute. After that the server answers 429, and the client should wait before it tries again.

Lists are returned in pages of 50. Ask for the next page with the parameter "page".

Fields that are not known are ignored.`
const NEW = `Every request must carry a key. Keys are made in the settings of a workspace and last for ninety days.

A client may send up to 120 requests in a minute. After that the server answers 429 with a Retry-After header, and the client should wait that long before it tries again.

Lists are returned in pages of 100. Ask for the next page with the "cursor" of the last answer.

Dates are always in UTC.

Fields that are not known are refused with 400.`
// The longest common run of parts, then what was taken out and put in between them.
function diff(a, b, same = (x, y) => x === y) {
  let s = 0, ea = a.length, eb = b.length; while (s < ea && s < eb && same(a[s], b[s])) s++; while (ea > s && eb > s && same(a[ea - 1], b[eb - 1])) { ea--; eb-- }
  const n = ea - s, m = eb - s, out = a.slice(0, s).map((t, i) => ({ k: '=', a: t, b: b[i] }))
  if (n * m > 250000) out.push(...a.slice(s, ea).map(t => ({ k: '-', a: t })), ...b.slice(s, eb).map(t => ({ k: '+', b: t })))
  else {
    const L = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = same(a[s + i], b[s + j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1])
    let i = 0, j = 0; while (i < n || j < m) if (i < n && j < m && same(a[s + i], b[s + j])) { out.push({ k: '=', a: a[s + i], b: b[s + j] }); i++; j++ } else if (i < n && (j >= m || L[i + 1][j] >= L[i][j + 1])) out.push({ k: '-', a: a[s + i++] }); else out.push({ k: '+', b: b[s + j++] })
  }
  return [...out, ...a.slice(ea).map((t, i) => ({ k: '=', a: t, b: b[eb + i] }))]
}
const words = l => l.match(/\s+|[\p{L}\p{N}_-]+|[^\s\p{L}\p{N}]/gu) ?? []
const alike = (x, y) => { const a = new Set(words(x.toLowerCase()).filter(w => w.trim())), b = words(y.toLowerCase()).filter(w => w.trim()); return b.length ? b.filter(w => a.has(w)).length / Math.max(a.size, b.length) : 0 }
// Joins neighbouring pieces, so a changed phrase is one mark and not five.
function join(parts) {
  const out = []; parts.forEach((p, i) => { const t = p.a ?? p.b, gap = p.k === '=' && !t.trim() && parts[i - 1]?.k !== '=' && parts[i + 1] && parts[i + 1].k !== '='; for (const k of gap ? ['-', '+'] : [p.k]) { const near = k === '=' ? [out.at(-1)] : [out.at(-1), out.at(-2)], had = near.find((o, q) => o?.k === k && (q === 0 || near[0].k !== '=')); if (had) had.t += t; else out.push({ k, t }) } }); return out
}
function proof(a, b) {
  const raw = diff(a.split('\n'), b.split('\n')), rows = []
  for (let i = 0; i < raw.length;) {
    if (raw[i].k === '=') { rows.push({ k: '=', t: raw[i++].a }); continue }
    const gone = [], came = []; while (raw[i] && raw[i].k !== '=') { if (raw[i].k === '-') gone.push(raw[i].a); else came.push(raw[i].b); i++ }
    for (const g of gone) { let best = -1, how = 0.35; came.forEach((c, q) => { const v = c.trim() && g.trim() ? alike(g, c) : 0; if (v > how) { best = q; how = v } })
      if (best < 0) { if (g.trim() || !came.length) rows.push({ k: '-', t: g }); continue }
      came.splice(0, best).forEach(c => rows.push({ k: '+', t: c })); rows.push({ k: '~', parts: join(diff(words(g), words(came.shift()))) }) }
    came.forEach(c => rows.push({ k: '+', t: c }))
  }
  return rows.map(r => !r.parts && !r.t.trim() ? { k: '=', t: '' } : r)
}

export default function RedlineProof() {
  const n = screen.narrow
  const [a, setA] = useSaved('old', OLD)
  const [b, setB] = useSaved('new', NEW)
  const [view, setView] = useState('Proof')
  const [only, setOnly] = useState(false)
  const rows = useMemo(() => proof(a, b), [a, b]), changed = rows.filter(r => r.k !== '='), count = k => rows.reduce((s, r) => s + (r.k === k ? words(r.t).filter(w => w.trim()).length : (r.parts ?? []).filter(p => p.k === k).reduce((q, p) => q + words(p.t).filter(w => w.trim()).length, 0)), 0)
  const shown = only ? rows.filter((r, i) => r.k !== '=' || rows[i - 1]?.parts || rows[i + 1]?.parts) : rows
  const Mark = ({ k, children }) => <Text font="serif" size={n ? 17 : 19} strike={k === '-'} underline={k === '+'} color={k === '-' ? 'accent' : k === '+' ? 'good' : 'text'}>{children}</Text>
  return (
    <Row w="fill" minH={screen.height} pad={n ? 10 : [36, 32]} gap={n ? 14 : 36} align="start" wrap={n}>
      <Col w={n ? '100%' : 230} gap={n ? 14 : 22} pad={n ? 6 : [20, 0, 0, 0]}>
        <Row gap={20} align="end"><Text font="didone" size={n ? 52 : 92} weight={700} leading={0.9} color={changed.length ? 'accent' : 'text'}>{changed.length}</Text><Text size={n ? 'md' : 'sm'} color="muted">{changed.length === 1 ? 'line changed' : 'lines changed'}</Text></Row>
        <Col gap={4}><Text><Text color="good" weight={600}>{count('+')}</Text> {count('+') === 1 ? 'word' : 'words'} put in</Text><Text><Text color="accent" weight={600}>{count('-')}</Text> {count('-') === 1 ? 'word' : 'words'} struck out</Text></Col>
        <Choice wide={n} value={view} options={['Proof', 'Texts']} onChange={setView} />
        <Switch checked={only} onChange={setOnly}>Changes only</Switch>
        <Row gap={6}><Button size="sm" icon="shuffle" onPress={() => { setA(b); setB(a) }}>Swap</Button><Button size="sm" kind="quiet" onPress={() => { setA(''); setB(''); setView('Texts') }}>Clear</Button></Row>
      </Col>
      <Col w={n ? '100%' : undefined} grow={!n} maxW={n ? undefined : 860} minH={n ? 500 : screen.height - 64} bg="surface" pad={n ? [18, 24] : [28, 48, 70, 0]} gap={0} shadow={{ y: 6, blur: 26, color: '#2b353c33' }}>
        {view === 'Texts' ? <Col w="fill" gap={18} pad={n ? 0 : [44, 0, 0, 0]}><Text size="sm" weight={600}>Before</Text><Entry w="fill" lines={11} font="serif" size={16} label="Before" placeholder="The older text" value={a} onChange={setA} bg="raised" pad={14} /><Text size="sm" weight={600}>After</Text><Entry w="fill" lines={11} font="serif" size={16} label="After" placeholder="The newer text" value={b} onChange={setB} bg="raised" pad={14} /></Col>
          : shown.slice(0, 300).map((r, i) => (
            <Row key={i} w="fill" gap={n ? 10 : 20} align="stretch" minH={r.k === '=' && !r.t ? 20 : 34}>
              <Row w={n ? 14 : 44} justify="end" align="start" pad={[0, 5]}>{r.k !== '=' && <Text font="hand" size={n ? 20 : 26} leading={1} weight={700} color={r.k === '+' ? 'good' : 'accent'}>{r.k === '+' ? '+' : r.k === '-' ? '–' : '/'}</Text>}</Row>
              <Col grow border={r.k === '=' ? 'line' : r.k === '+' ? 'good' : 'accent'} borders="l" borderW={r.k === '=' ? 1 : 2} pad={[n ? 10 : 20, 4]}>
                <Text w="fill" font="serif" size={n ? 17 : 19} leading={1.6}>{r.parts ? r.parts.map((p, k) => <Mark key={k} k={p.k}>{p.t}</Mark>) : <Mark k={r.k}>{r.t || ' '}</Mark>}</Text></Col>
            </Row>))}
        {view === 'Proof' && !changed.length && <Text w="fill" align="center" color="muted">{a || b ? 'The two texts are the same.' : 'Both texts are empty. Put them in under Texts.'}</Text>}
      </Col>
    </Row>
  )
}
